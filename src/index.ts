/**
 * Jessie — the Discord assistant for the Node.js workshop series.
 * One long-running process; it only ever connects OUT (Discord, OpenAI, GitHub).
 *
 *   bun run start
 */
import { join } from "node:path";
import { AiGuard } from "./ai/guard.ts";
import { aiEnabled } from "./ai/client.ts";
import { env, loadFaq, loadServerConfig, projectRoot } from "./core/config.ts";
import { type Ctx, notifyInstructor } from "./core/context.ts";
import { openDb } from "./core/db.ts";
import { createBotClient } from "./discord/shared/client.ts";
import { commands } from "./discord/commands/definitions.ts";
import { e, loadEmojis } from "./discord/shared/emojis.ts";
import { selfCheck } from "./discord/shared/health.ts";
import { handleInteraction } from "./discord/commands/interactions.ts";
import { handleMemberAdd, sweepStudents } from "./discord/events/members.ts";
import { handleMention } from "./discord/events/mentions.ts";
import { handleReactionAdd } from "./discord/events/reactions.ts";
import { startKits } from "./discord/scheduled/kits.ts";
import { startReminders } from "./discord/scheduled/reminders.ts";

function gitSha(): string {
  try {
    const out = Bun.spawnSync(["git", "rev-parse", "--short", "HEAD"], { cwd: projectRoot });
    return out.exitCode === 0 ? out.stdout.toString().trim() : "unknown";
  } catch {
    return "unknown";
  }
}

const config = loadServerConfig();
const guildId = env.guildId();
const db = openDb(join(env.dataDir(), "jessie.sqlite"));
const ctx: Ctx = {
  config,
  faq: loadFaq(),
  db,
  guard: new AiGuard(db, {
    dailyLimit: env.aiDailyLimit(),
    cooldownSeconds: env.aiCooldownSeconds(),
  }),
};

const client = createBotClient();
let stopReminders: (() => void) | undefined;
let stopKits: (() => void) | undefined;

client.once("clientReady", async (ready) => {
  let guild;
  try {
    guild = await ready.guilds.fetch(guildId);
    await Promise.all([guild.roles.fetch(), guild.channels.fetch()]);
    await loadEmojis(ready.rest, config.emojis);
    await guild.commands.set(commands);
  } catch (error) {
    console.error(
      `❌ Could not start: ${(error as Error).message}\n   Is Jessie invited to the server with DISCORD_GUILD_ID=${guildId}? Run \`bun run setup\` for the invite link.`,
    );
    process.exit(1); // systemd restarts (and gives up after the start limit); a deploy's health check fails and rolls back
  }
  // Without her "Bot" role Jessie answers slash commands but silently can't post anywhere else.
  const problems = await selfCheck(guild, config).catch((error) => [`Self-check failed: ${(error as Error).message}`]);
  for (const problem of problems) console.warn(`⚠️  ${problem}`);

  stopReminders = startReminders(ready, ctx);
  stopKits = startKits(ready, ctx);

  // Anyone who joined while Jessie was offline still becomes a Student.
  const caughtUp = await sweepStudents(guild, ctx).catch((error) => {
    console.error("Student role catch-up failed:", (error as Error).message);
    return 0;
  });
  if (caughtUp) console.log(`🎓 Gave the Student role to ${caughtUp} existing member(s).`);

  // The deploy script's health check looks for exactly this line.
  console.log(
    `✅ Logged in as ${ready.user.tag}; ${commands.length} slash commands registered in "${guild.name}". Model: ${env.model()} (AI ${aiEnabled() ? "on" : "OFF — no OPENAI_API_KEY"}).`,
  );
  if (!config.sessions.some((s) => s.date))
    console.warn("⚠️  No session dates in config/server-config.json — reminders and date-based badge fallback are off.");

  await notifyInstructor(guild, config, `${e("wave")} Jessie is online · \`${gitSha()}\``);
});

client.on("guildMemberAdd", (member) => {
  if (member.guild.id !== guildId) return;
  handleMemberAdd(ctx, member).catch((error) =>
    console.error("Member-join handler error:", (error as Error).message),
  );
});

client.on("interactionCreate", (interaction) => {
  if (interaction.guildId !== guildId) return;
  void handleInteraction(ctx, interaction);
});

client.on("messageReactionAdd", (reaction, user) => {
  if (reaction.message.guildId !== guildId) return;
  handleReactionAdd(ctx, reaction, user).catch((error) =>
    console.error("Reaction handler error:", (error as Error).message),
  );
});

client.on("messageCreate", (message) => {
  if (!message.inGuild() || message.guildId !== guildId) return;
  handleMention(ctx, message).catch((error) =>
    console.error("Mention handler error:", (error as Error).message),
  );
});

// ── lifecycle ─────────────────────────────────────────────────────────

let stopping = false;
async function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  console.log(`${signal} received — shutting down.`);
  setTimeout(() => process.exit(1), 10_000).unref(); // never hang a deploy
  stopReminders?.();
  stopKits?.();
  await client.destroy();
  db.close();
  process.exit(0);
}
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("unhandledRejection", (reason) =>
  console.error("Unhandled rejection:", reason instanceof Error ? reason.message : reason),
);
process.on("uncaughtException", (error) => {
  const message = error instanceof Error ? error.message : String(error);
  if (/disallowed intents/i.test(message))
    console.error(
      "❌ Discord refused the connection: a privileged intent is off.\n   Developer Portal → your app → Bot → Privileged Gateway Intents → turn ON both SERVER MEMBERS INTENT (to give joiners the Student role) and MESSAGE CONTENT INTENT → Save.",
    );
  else if (/invalid token/i.test(message))
    console.error("❌ Discord rejected DISCORD_BOT_TOKEN. Developer Portal → Bot → Reset Token, then update .env.");
  else console.error("Uncaught exception:", error);
  process.exit(1); // systemd restarts us (and stops after the start-limit if it keeps failing)
});

await client.login(env.discordToken());
