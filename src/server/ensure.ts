import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  EmbedBuilder,
  OverwriteType,
  PermissionsBitField,
  type Guild,
  type GuildBasedChannel,
  type GuildChannelCreateOptions,
  type Role,
  type TextChannel,
} from "discord.js";
import type { ChannelConfig, ServerConfig } from "../config.ts";
import { VERIFY_BUTTON_ID } from "../constants.ts";
import { emojiId, emojiUrl } from "../discord/emojis.ts";
import {
  buildOverwrites,
  mergeOverwrites,
  normalizeName,
  overwritesEqual,
  requiredBotPermissions,
  type Overwrite,
  type RoleIds,
} from "./overwrites.ts";

/**
 * Brings the guild in line with config/server-config.json. With `apply: false`
 * nothing is written: every would-be change is only returned as a line of text.
 * Never deletes anything, so channels and roles added by hand survive a re-run.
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

  // ── roles ────────────────────────────────────────────────────────────
  const roleIds = new Map<string, string>(); // name → id ("new:<name>" in a dry run)
  const roles = new Map<string, Role>();
  const ensureRole = async (name: string) => {
    const existing = guild.roles.cache.find((r) => r.name === name);
    if (existing) {
      roleIds.set(name, existing.id);
      roles.set(name, existing);
      return;
    }
    note(`+ role "${name}"`);
    if (apply) {
      const created = await guild.roles.create({ name, mentionable: false });
      roleIds.set(name, created.id);
      roles.set(name, created);
    } else roleIds.set(name, `new:${name}`);
  };
  await ensureRole(config.roles.instructor);
  await ensureRole(config.roles.verified);
  await ensureRole(config.roles.bot);
  for (const badge of config.roles.badges) await ensureRole(badge.name);

  const ids: RoleIds = {
    everyone: guild.roles.everyone.id,
    instructor: roleIds.get(config.roles.instructor)!,
    verified: roleIds.get(config.roles.verified)!,
    bot: roleIds.get(config.roles.bot)!,
  };

  // Jessie must hold the Bot role for the Bot overwrites to apply to her.
  const me = guild.members.me;
  const botRole = roles.get(config.roles.bot);
  if (me && !(botRole && me.roles.cache.has(botRole.id))) {
    note(`~ assign role "${config.roles.bot}" to Jessie`);
    if (apply && botRole) await me.roles.add(botRole);
  }

  // ── permissions Jessie needs, and role order ─────────────────────────
  if (me) {
    const required = new PermissionsBitField(requiredBotPermissions(config.categories));
    const missing = required.missing(me.permissions);
    if (missing.length)
      note(
        `! Jessie's role is missing permissions: ${missing.join(", ")}. Re-invite her with the link printed below (or tick them on her role).`,
      );
    const top = me.roles.highest.position;
    const assignable = [config.roles.verified, ...config.roles.badges.map((b) => b.name)];
    const tooHigh = assignable.filter((n) => {
      const r = roles.get(n);
      return r && r.position >= top;
    });
    if (tooHigh.length)
      note(
        `! These roles sit at or above Jessie's own role, so she can't assign them: ${tooHigh.join(", ")}. Server Settings → Roles → drag Jessie's role above them.`,
      );
  }

  // ── categories and channels ──────────────────────────────────────────
  const typeFor = (t: ChannelConfig["type"]) =>
    t === "text" ? ChannelType.GuildText : t === "voice" ? ChannelType.GuildVoice : ChannelType.GuildForum;

  for (const category of config.categories) {
    let categoryChannel = guild.channels.cache.find(
      (c) =>
        c.type === ChannelType.GuildCategory &&
        normalizeName(c.name) === normalizeName(category.name),
    );
    if (!categoryChannel) {
      note(`+ category "${category.name}"`);
      if (apply)
        categoryChannel = await guild.channels.create({
          name: category.name,
          type: ChannelType.GuildCategory,
        });
    }

    for (const cfg of category.channels) {
      const want = typeFor(cfg.type);
      const overwrites = buildOverwrites(category, cfg, ids);
      const existing = categoryChannel
        ? guild.channels.cache.find(
            (c) =>
              c.parentId === categoryChannel!.id &&
              c.type === want &&
              normalizeName(c.name) === normalizeName(cfg.name),
          )
        : undefined;

      if (!existing) {
        note(`+ #${cfg.name} (${cfg.type}) in ${category.name}`);
        if (apply && categoryChannel) {
          const options = {
            name: cfg.name,
            type: want,
            parent: categoryChannel.id,
            permissionOverwrites: overwrites.map(toResolvable),
            ...(cfg.topic ? { topic: cfg.topic } : {}),
          } as GuildChannelCreateOptions;
          await guild.channels.create(options);
        }
        continue;
      }

      const current = readOverwrites(existing);
      const merged = mergeOverwrites(current, overwrites);
      if (!overwritesEqual(current, merged)) {
        note(`~ permissions on #${existing.name}`);
        if (apply && "permissionOverwrites" in existing)
          await existing.permissionOverwrites.set(merged.map(toResolvable));
      }
      if (cfg.topic && "topic" in existing && existing.topic !== cfg.topic) {
        note(`~ guidelines on #${existing.name}`);
        if (apply && "setTopic" in existing) await existing.setTopic(cfg.topic);
      }
    }
  }

  // ── welcome content ──────────────────────────────────────────────────
  await ensureStartHere(guild, config, apply, note);
  await ensureVerify(guild, config, apply, note);

  return changes;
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
    .setColor(0x5865f2);
  const thumb = emojiUrl("coding");
  if (thumb) embed.setThumbnail(thumb);

  const existing = await ownMessage(channel);
  if (!existing) {
    note(`+ welcome message in #${channel.name}`);
    if (apply) await channel.send({ embeds: [embed] });
  } else if (
    existing.embeds[0]?.title !== config.startHere.title ||
    existing.embeds[0]?.description !== config.startHere.message ||
    (thumb && !existing.embeds[0]?.thumbnail)
  ) {
    note(`~ welcome message in #${channel.name}`);
    if (apply) await existing.edit({ embeds: [embed] });
  }
}

async function ensureVerify(
  guild: Guild,
  config: ServerConfig,
  apply: boolean,
  note: (line: string) => void,
) {
  const channel = findText(guild, config.verification.channel);
  if (!channel) {
    note(`· #${config.verification.channel}: verify button will be posted once the channel exists`);
    return;
  }
  const embed = new EmbedBuilder()
    .setTitle(config.verification.title)
    .setDescription(config.verification.message)
    .setColor(0x57f287);
  const emoji = emojiId("happy");
  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(VERIFY_BUTTON_ID)
      .setLabel(config.verification.buttonLabel)
      .setEmoji(emoji)
      .setStyle(ButtonStyle.Success),
  );

  const existing = await ownMessage(channel);
  if (!existing) {
    note(`+ verify button in #${channel.name}`);
    if (apply) await channel.send({ embeds: [embed], components: [row] });
    return;
  }
  const button = existing.components[0] && "components" in existing.components[0]
    ? existing.components[0].components[0]
    : undefined;
  const sameButton =
    button !== undefined &&
    "label" in button &&
    button.label === config.verification.buttonLabel;
  if (
    existing.embeds[0]?.title !== config.verification.title ||
    existing.embeds[0]?.description !== config.verification.message ||
    !sameButton
  ) {
    note(`~ verify message in #${channel.name}`);
    if (apply) await existing.edit({ embeds: [embed], components: [row] });
  }
}
