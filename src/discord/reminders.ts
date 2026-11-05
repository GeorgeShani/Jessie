import { EmbedBuilder, type Client } from "discord.js";
import { env } from "../config.ts";
import { findTextChannel, type Ctx } from "../context.ts";
import { dueReminder } from "../sessions.ts";
import { emojiUrl } from "./emojis.ts";

/**
 * Posts "session N is tomorrow" in #announcements. Checked every minute: it fires
 * once the local reminder hour has passed, and a row in `reminders_sent` makes it
 * idempotent across restarts and deploys.
 */
export function startReminders(client: Client, ctx: Ctx): () => void {
  let running = false;

  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const sent = new Set(
        ctx.db
          .query<{ session: number }, []>("SELECT session FROM reminders_sent")
          .all()
          .map((r) => r.session),
      );
      const session = dueReminder({
        now: new Date(),
        sessions: ctx.config.sessions,
        timeZone: ctx.config.timezone,
        hour: ctx.config.reminderHour,
        alreadySent: sent,
      });
      if (!session) return;

      const guild = client.guilds.cache.get(env.guildId());
      const channel = guild && findTextChannel(guild, ctx.config.channels.announcements);
      if (!channel) {
        console.warn("Reminder due but #announcements was not found.");
        return;
      }

      const embed = new EmbedBuilder()
        .setTitle(`Session ${session.number} is tomorrow`)
        .setDescription(
          `**${session.title}** — week ${session.week}${session.time ? ` at ${session.time}` : ""}.\nSee you in the voice channel.`,
        )
        .setColor(0xfee75c);
      const thumb = emojiUrl("coding");
      if (thumb) embed.setThumbnail(thumb);

      await channel.send({ embeds: [embed] });
      ctx.db
        .query("INSERT OR IGNORE INTO reminders_sent (session, sent_at) VALUES (?, ?)")
        .run(session.number, new Date().toISOString());
      console.log(`📅 Posted the reminder for session ${session.number}.`);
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
