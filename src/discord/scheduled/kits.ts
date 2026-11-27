import {
  ChannelType,
  EmbedBuilder,
  MessageFlags,
  type ChatInputCommandInteraction,
  type Client,
  type Guild,
} from "discord.js";
import { colorToInt, env } from "../../core/config.ts";
import { findTextChannel, isInstructor, type Ctx } from "../../core/context.ts";
import { kitEmbedData, loadKit } from "../../workshop/kit.ts";
import { normalizeName } from "../../server/names.ts";
import { dueKit } from "../../workshop/sessions.ts";
import { e, emojiUrl } from "../shared/emojis.ts";

export type PostResult = "posted" | "no-kit" | "no-channel";

let pinWarned = false;

function kitEmbed(guild: Guild, ctx: Ctx, session: number) {
  const kit = loadKit(session);
  if (!kit) return undefined;
  const homework = guild.channels.cache.find(
    (c) => c.type === ChannelType.GuildForum && normalizeName(c.name) === normalizeName(ctx.config.channels.homework),
  );
  const data = kitEmbedData(kit, { homeworkChannel: homework ? `<#${homework.id}>` : undefined });
  const embed = new EmbedBuilder()
    .setTitle(data.title)
    .setDescription(data.description)
    .setColor(colorToInt(ctx.config.roles.student.color));
  const thumb = emojiUrl("coding");
  if (thumb) embed.setThumbnail(thumb);
  return embed;
}

/**
 * Posts a session's kit (the one idea, the homework, the acceptance line) in
 * #session-N and pins it. Pinning needs the Pin Messages permission; without it the
 * kit is still posted and Jessie says so once in the log.
 */
export async function postKit(guild: Guild, ctx: Ctx, session: number): Promise<PostResult> {
  const embed = kitEmbed(guild, ctx, session);
  if (!embed) return "no-kit";
  const channel = findTextChannel(guild, `session-${session}`);
  if (!channel) return "no-channel";

  const message = await channel.send({ embeds: [embed] });
  await message.pin().catch(() => {
    if (pinWarned) return;
    pinWarned = true;
    console.warn(
      "⚠️  Posted the session kit but couldn't pin it: give Jessie the Pin Messages permission (re-invite her with the link `bun run setup` prints), or pin it yourself.",
    );
  });
  return "posted";
}

/**
 * Posts each session's kit once, shortly after the session: `kitDelayMinutes` after
 * its start `time`, or at `kitHour` when there is no time. Checked every minute; the
 * `kits_sent` table keeps it to once, across restarts and deploys.
 */
export function startKits(client: Client, ctx: Ctx): () => void {
  let running = false;
  const missing = new Set<number>();

  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const sent = new Set(
        ctx.db.query<{ session: number }, []>("SELECT session FROM kits_sent").all().map((r) => r.session),
      );
      const session = dueKit({
        now: new Date(),
        sessions: ctx.config.sessions,
        timeZone: ctx.config.timezone,
        defaultHour: ctx.config.kitHour,
        delayMinutes: ctx.config.kitDelayMinutes,
        alreadySent: sent,
      });
      const guild = client.guilds.cache.get(env.guildId());
      if (!session || !guild) return;

      const result = await postKit(guild, ctx, session.number);
      if (result === "posted") {
        ctx.db.query("INSERT OR IGNORE INTO kits_sent (session, sent_at) VALUES (?, ?)").run(session.number, new Date().toISOString());
        console.log(`📘 Posted the kit for session ${session.number}.`);
      } else if (!missing.has(session.number)) {
        missing.add(session.number);
        console.warn(`Kit for session ${session.number} not posted: ${result === "no-channel" ? `#session-${session.number} not found (run setup)` : "no curriculum file"}.`);
      }
    } catch (error) {
      console.error("Kit check failed:", (error as Error).message);
    } finally {
      running = false;
    }
  };

  void tick();
  const timer = setInterval(() => void tick(), 60_000);
  return () => clearInterval(timer);
}

type Interaction = ChatInputCommandInteraction<"cached">;

/** /homework — any student, private: the spec and when it counts as done. */
export async function handleHomework(ctx: Ctx, interaction: Interaction) {
  const session = interaction.options.getInteger("session", true);
  const embed = kitEmbed(interaction.guild, ctx, session);
  if (!embed) {
    await interaction.reply({ content: `${e("error")} I don't have a kit for session ${session}.`, flags: MessageFlags.Ephemeral });
    return;
  }
  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}

/** /kit — Instructor: post a session's kit in its channel right now (also for re-posting). */
export async function handleKit(ctx: Ctx, interaction: Interaction) {
  if (!isInstructor(interaction.member, ctx.config)) {
    await interaction.reply({ content: "Only the Instructor can do that.", flags: MessageFlags.Ephemeral });
    return;
  }
  const session = interaction.options.getInteger("session", true);
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const result = await postKit(interaction.guild, ctx, session);
  if (result === "posted") {
    // Posting by hand counts: the automatic one must not post it a second time.
    ctx.db.query("INSERT OR REPLACE INTO kits_sent (session, sent_at) VALUES (?, ?)").run(session, new Date().toISOString());
    await interaction.editReply(`${e("happy")} Posted the session ${session} kit in #session-${session}.`);
  } else {
    await interaction.editReply(
      `${e("error")} ${result === "no-channel" ? `I can't find #session-${session}. Run \`bun run setup --apply\`.` : `No curriculum file for session ${session}.`}`,
    );
  }
}
