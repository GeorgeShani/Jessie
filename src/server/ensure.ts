import {
  ChannelType,
  EmbedBuilder,
  OverwriteType,
  PermissionFlagsBits,
  PermissionsBitField,
  type Guild,
  type GuildBasedChannel,
  type GuildChannelCreateOptions,
  type Role,
  type TextChannel,
} from "discord.js";
import { colorToInt, type ChannelConfig, type RoleSpec, type ServerConfig } from "../core/config.ts";
import { emojiUrl } from "../discord/shared/emojis.ts";
import { legacyNamesOf } from "./migrate.ts";
import { categoryDisplayName, channelDisplayName, normalizeName } from "./names.ts";
import {
  buildOverwrites,
  mergeOverwrites,
  overwritesEqual,
  requiredBotPermissions,
  type Overwrite,
  type RoleIds,
} from "./overwrites.ts";

/**
 * Brings the guild in line with config/server-config.json. With `apply: false`
 * nothing is written: every would-be change is only returned as a line of text.
 * Never deletes anything, so channels and roles added by hand survive a re-run.
 *
 * Lines start with a symbol the caller relies on: `+` create, `~` change,
 * `!` needs your attention, `·` informational.
 */
export async function ensureServer(
  guild: Guild,
  config: ServerConfig,
  apply: boolean,
): Promise<string[]> {
  const changes: string[] = [];
  const note = (line: string) => changes.push(line);

  await guild.roles.fetch();
  await guild.channels.fetch();

  // ── roles: created, then recoloured if the config says so ────────────
  const roleIds = new Map<string, string>(); // name → id ("new:<name>" in a dry run)
  const roles = new Map<string, Role>();
  const ensureRole = async (spec: RoleSpec) => {
    const color = colorToInt(spec.color);
    const hoist = spec.hoist ?? false;
    const existing = guild.roles.cache.find((r) => r.name === spec.name);
    if (existing) {
      roleIds.set(spec.name, existing.id);
      roles.set(spec.name, existing);
      // `color` / `setColor` are deprecated in discord.js; the colour now lives in `colors`.
      if (existing.colors.primaryColor !== color) {
        note(`~ colour of role "${spec.name}" → ${spec.color}`);
        if (apply) await existing.setColors({ primaryColor: color });
      }
      if (existing.hoist !== hoist) {
        note(`~ role "${spec.name}" ${hoist ? "listed separately" : "no longer listed separately"}`);
        if (apply) await existing.setHoist(hoist);
      }
      return;
    }
    // A badge that was renamed still exists under its old name: creating a new role now would leave
    // the old one (and everyone who holds it) behind. `bun run migrate` renames it in place instead.
    const legacy = legacyNamesOf(spec.name).map((n) => guild.roles.cache.find((r) => r.name === n)).find(Boolean);
    if (legacy) {
      note(
        `! Role "${legacy.name}" is the old name of "${spec.name}". Run \`bun run migrate --apply\` first: it renames the role in place so its holders keep it. Setup did not create a duplicate.`,
      );
      roleIds.set(spec.name, legacy.id);
      roles.set(spec.name, legacy);
      return;
    }
    note(`+ role "${spec.name}" (${spec.color})`);
    if (apply) {
      const created = await guild.roles.create({
        name: spec.name,
        colors: { primaryColor: color },
        hoist,
        mentionable: false,
      });
      roleIds.set(spec.name, created.id);
      roles.set(spec.name, created);
    } else roleIds.set(spec.name, `new:${spec.name}`);
  };
  await ensureRole(config.roles.instructor);
  await ensureRole(config.roles.student);
  await ensureRole(config.roles.bot);
  for (const badge of config.roles.badges) await ensureRole(badge);
  await ensureRole(config.roles.graduate);

  const ids: RoleIds = {
    everyone: guild.roles.everyone.id,
    instructor: roleIds.get(config.roles.instructor.name)!,
    student: roleIds.get(config.roles.student.name)!,
    bot: roleIds.get(config.roles.bot.name)!,
  };

  // Jessie must hold the Bot role for the Bot overwrites to apply to her.
  const me = guild.members.me;
  const botRole = roles.get(config.roles.bot.name);
  if (me && !(botRole && me.roles.cache.has(botRole.id))) {
    note(`~ assign role "${config.roles.bot.name}" to Jessie`);
    if (apply && botRole) await me.roles.add(botRole);
  }

  // ── permissions Jessie needs, and role order ─────────────────────────
  if (me) {
    const required = new PermissionsBitField(requiredBotPermissions(config.categories));
    // `a.missing(b)` lists what `a` lacks from `b`, so ask HER permissions what they lack of the required set.
    const missing = me.permissions.missing(required);
    if (missing.length)
      note(
        `! Jessie's role is missing permissions: ${missing.join(", ")}. Re-invite her with the link printed below (or tick them on her role).`,
      );
    const top = me.roles.highest.position;
    const assignable = [
      config.roles.student.name,
      ...config.roles.badges.map((b) => b.name),
      config.roles.graduate.name,
    ];
    const tooHigh = assignable.filter((n) => {
      const r = roles.get(n);
      return r && r.position >= top;
    });
    if (tooHigh.length)
      note(
        `! These roles sit at or above Jessie's own role, so she can't assign them: ${tooHigh.join(", ")}. Server Settings → Roles → drag Jessie's role above them.`,
      );
  }

  // ── categories and channels: created, renamed (emoji), permissions synced ──
  const typeFor = (t: ChannelConfig["type"]) =>
    t === "text" ? ChannelType.GuildText : t === "voice" ? ChannelType.GuildVoice : ChannelType.GuildForum;

  for (const category of config.categories) {
    const categoryName = categoryDisplayName(category);
    let categoryChannel = guild.channels.cache.find(
      (c) =>
        c.type === ChannelType.GuildCategory &&
        normalizeName(c.name) === normalizeName(category.name),
    );
    if (!categoryChannel) {
      note(`+ category "${categoryName}"`);
      if (apply)
        categoryChannel = await guild.channels.create({
          name: categoryName,
          type: ChannelType.GuildCategory,
        });
    } else if (categoryChannel.name !== categoryName) {
      note(`~ rename category "${categoryChannel.name}" → "${categoryName}"`);
      if (apply) await categoryChannel.setName(categoryName);
    }

    for (const cfg of category.channels) {
      const want = typeFor(cfg.type);
      const displayName = channelDisplayName(cfg);
      const overwrites = buildOverwrites(cfg, ids);
      const existing = categoryChannel
        ? guild.channels.cache.find(
            (c) =>
              c.parentId === categoryChannel!.id &&
              c.type === want &&
              normalizeName(c.name) === normalizeName(cfg.name),
          )
        : undefined;

      if (!existing) {
        note(`+ #${displayName} (${cfg.type}) in ${categoryName}`);
        if (apply && categoryChannel) {
          const options = {
            name: displayName,
            type: want,
            parent: categoryChannel.id,
            permissionOverwrites: overwrites.map(toResolvable),
            ...(cfg.topic ? { topic: cfg.topic } : {}),
          } as GuildChannelCreateOptions;
          await guild.channels.create(options);
        }
        continue;
      }

      // One channel Jessie can't edit must not stop the rest from being fixed: report it and move on.
      try {
        if (existing.name !== displayName) {
          note(`~ rename #${existing.name} → #${displayName}`);
          if (apply) await existing.setName(displayName);
        }
        const current = readOverwrites(existing);
        const merged = mergeOverwrites(current, overwrites);
        if (!overwritesEqual(current, merged)) {
          note(`~ permissions on #${displayName}`);
          if (apply && "permissionOverwrites" in existing)
            await existing.permissionOverwrites.set(merged.map(toResolvable));
        }
        if (cfg.topic && "topic" in existing && existing.topic !== cfg.topic) {
          note(`~ guidelines on #${displayName}`);
          if (apply && "setTopic" in existing) await existing.setTopic(cfg.topic);
        }
      } catch (error) {
        note(`! Couldn't update #${displayName}: ${explainChannelError(error, cfg.type, config.roles.bot.name)}`);
      }
    }
  }

  // ── default channel ──────────────────────────────────────────────────
  // The server's "System Messages Channel" (join notices, boost messages) is the
  // closest thing Discord has to a default channel. Needs Manage Server, which Jessie
  // deliberately doesn't hold, so without it we print the manual step instead.
  const general = findText(guild, config.channels.generalChat);
  if (general && guild.systemChannelId !== general.id) {
    const canSet = me?.permissions.has(PermissionFlagsBits.ManageGuild) ?? false;
    if (apply && canSet) {
      await guild.setSystemChannel(general);
      note(`~ default (system messages) channel → #${general.name}`);
    } else if (canSet) {
      note(`~ default (system messages) channel → #${general.name}`);
    } else {
      note(
        `! Set #${general.name} as the default channel by hand: Server Settings → Overview → System Messages Channel. (Jessie lacks Manage Server on purpose.)`,
      );
    }
  } else if (!general && !apply) {
    note(`· #${config.channels.generalChat}: will be set as the default channel once it exists`);
  }

  // ── welcome content ──────────────────────────────────────────────────
  await ensureStartHere(guild, config, apply, note);

  return changes;
}

/**
 * Why Discord refused to edit a channel, in words that say what to do. The common one:
 * Discord won't let anyone edit a VOICE channel unless they hold Connect in it, so if Jessie
 * lost her Bot role (which grants it) she is locked out of that channel until a person
 * restores it by hand.
 */
export function explainChannelError(error: unknown, type: ChannelConfig["type"], botRole: string): string {
  const code = (error as { code?: number } | null)?.code;
  const message = error instanceof Error ? error.message : String(error);
  if ((code === 50001 || code === 50013) && type === "voice")
    return `${message}. Discord only lets a bot edit a voice channel if it can Connect to it. Fix it once by hand: right-click the channel → Edit Channel → Permissions → add the "${botRole}" role → allow View Channel and Connect. Then run setup again.`;
  if (code === 50001 || code === 50013)
    return `${message}. Check that Jessie's "${botRole}" role has access to this channel, and that her own role sits above the roles it mentions.`;
  return message;
}

const toResolvable = (o: Overwrite) => ({
  id: o.id,
  type: o.type === 0 ? OverwriteType.Role : OverwriteType.Member,
  allow: o.allow,
  deny: o.deny,
});

function readOverwrites(channel: GuildBasedChannel): Overwrite[] {
  if (!("permissionOverwrites" in channel)) return [];
  return [...channel.permissionOverwrites.cache.values()].map((o) => ({
    id: o.id,
    type: o.type === OverwriteType.Role ? 0 : 1,
    allow: o.allow.bitfield,
    deny: o.deny.bitfield,
  }));
}

function findText(guild: Guild, name: string): TextChannel | undefined {
  return guild.channels.cache.find(
    (c): c is TextChannel =>
      c.type === ChannelType.GuildText && normalizeName(c.name) === normalizeName(name),
  );
}

/** The bot's own previous message in a channel, so re-runs edit instead of duplicating. */
async function ownMessage(channel: TextChannel) {
  const messages = await channel.messages.fetch({ limit: 20 });
  return messages.find((m) => m.author.id === channel.client.user.id && m.embeds.length > 0);
}

/** The embed field that carries the Collab Room rules. */
const collabText = (rules?: string[]) => (rules?.length ? rules.map((r) => `• ${r}`).join("\n") : undefined);
const COLLAB_FIELD = "🤝 Collab Room";

async function ensureStartHere(
  guild: Guild,
  config: ServerConfig,
  apply: boolean,
  note: (line: string) => void,
) {
  const channel = findText(guild, config.startHere.channel);
  if (!channel) {
    note(`· #${config.startHere.channel}: welcome message will be posted once the channel exists`);
    return;
  }
  const embed = new EmbedBuilder()
    .setTitle(config.startHere.title)
    .setDescription(config.startHere.message)
    .setColor(colorToInt(config.roles.student.color));
  const rules = config.startHere.collabRules;
  const collab = collabText(rules);
  if (collab) embed.addFields({ name: COLLAB_FIELD, value: collab });
  const thumb = emojiUrl("coding");
  if (thumb) embed.setThumbnail(thumb);

  const existing = await ownMessage(channel);
  if (!existing) {
    note(`+ welcome message in #${channel.name}`);
    if (apply) await channel.send({ embeds: [embed] });
  } else if (
    existing.embeds[0]?.title !== config.startHere.title ||
    existing.embeds[0]?.description !== config.startHere.message ||
    existing.embeds[0]?.fields?.find((f) => f.name === COLLAB_FIELD)?.value !== collabText(rules) ||
    (thumb && !existing.embeds[0]?.thumbnail)
  ) {
    note(`~ welcome message in #${channel.name}`);
    if (apply) await existing.edit({ embeds: [embed] });
  }
}
