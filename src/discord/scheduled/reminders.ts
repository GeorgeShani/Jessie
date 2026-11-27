import { EmbedBuilder, type Client } from "discord.js";
import { env } from "../../core/config.ts";
import { findTextChannel, type Ctx } from "../../core/context.ts";
import { dueReminder, type ReminderKind } from "../../workshop/sessions.ts";
import { emojiUrl } from "../shared/emojis.ts";

const reminderTables: Record<ReminderKind, string> = {
  "day-before": "reminders_sent",
  "four-hours-before": "session_start_reminders_sent",
};

/**
 * Checks every minute for reminders to post in #announcements. SQLite tracks
 * each reminder separately so restarting Jessie preserves both send records.
 */
export function startReminders(client: Client, ctx: Ctx): () => void {
  let running = false;

  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const reminder = dueReminder({
        now: new Date(),
        sessions: ctx.config.sessions,
        timeZone: ctx.config.timezone,
        hour: ctx.config.reminderHour,
        wasSent: (session, kind) => Boolean(ctx.db
          .query(`SELECT 1 FROM ${reminderTables[kind]} WHERE session = ?`)
          .get(session)),
      });
      if (!reminder) return;
      const { session, kind } = reminder;

      const guild = client.guilds.cache.get(env.guildId());
      const channel = guild && findTextChannel(guild, ctx.config.channels.announcements);
      if (!channel) {
        console.warn("Reminder due but #announcements was not found.");
        return;
      }

      const embed = new EmbedBuilder()
        .setTitle(kind === "day-before"
          ? `Session ${session.number} is tomorrow`
          : `Session ${session.number} starts soon`)
        .setDescription(
          `**${session.title}**${session.time ? ` — at ${session.time}` : ""}.\nSee you in the voice channel.`,
        )
        .setColor(0xfee75c);
      const thumb = emojiUrl("coding");
      if (thumb) embed.setThumbnail(thumb);

      await channel.send({ embeds: [embed] });
      ctx.db
        .query(`INSERT OR IGNORE INTO ${reminderTables[kind]} (session, sent_at) VALUES (?, ?)`)
        .run(session.number, new Date().toISOString());
      console.log(`📅 Posted the ${kind} reminder for session ${session.number}.`);
    } catch (error) {
      console.error("Reminder check failed:", (error as Error).message);
    } finally {
      running = false;
    }
  };

  void tick();
  const timer = setInterval(() => void tick(), 60_000);
  return () => clearInterval(timer);
}
