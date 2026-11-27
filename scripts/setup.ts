/**
 * Builds (and rebuilds) the workshop server from config/server-config.json.
 *
 *   bun run setup            dry run: lists what WOULD change, writes nothing
 *   bun run setup --apply    makes the changes
 *
 * Idempotent: a second `--apply` reports nothing to do. Never deletes anything,
 * so channels and roles you add by hand survive.
 */
import { env, loadServerConfig } from "../src/core/config.ts";
import { createSetupClient, loginAndWaitUntilReady } from "../src/discord/shared/client.ts";
import { fetchApplicationEmojis, loadEmojis } from "../src/discord/shared/emojis.ts";
import { ensureServerEmojis } from "../src/server/emoji-sync.ts";
import { ensureServer } from "../src/server/ensure.ts";
import { ensureInvite } from "../src/server/invite.ts";
import { requiredBotPermissions } from "../src/server/overwrites.ts";
import { decorateLine, summarize } from "../src/server/report.ts";

const apply = process.argv.includes("--apply");

async function main() {
  const config = loadServerConfig();
  const client = createSetupClient();
  console.log("🤖 Logging in...");
  await loginAndWaitUntilReady(client, env.discordToken());

  try {
    const permissions = requiredBotPermissions(config.categories);
    const invite = `https://discord.com/oauth2/authorize?client_id=${client.application?.id ?? "YOUR_APPLICATION_ID"}&scope=bot%20applications.commands&permissions=${permissions}`;

    const guild = await client.guilds.fetch(env.guildId()).catch(() => null);
    if (!guild) {
      console.error(
        `❌ Jessie isn't in the server with ID ${env.guildId()} (or DISCORD_GUILD_ID is wrong).\n` +
          `   1. Discord → User Settings → Advanced → Developer Mode on, then right-click your server → Copy Server ID.\n` +
          `   2. Invite Jessie with exactly the permissions she needs (no Administrator):\n   ${invite}`,
      );
      process.exitCode = 1;
      return;
    }
    console.log(
      `🔌 Connected to "${guild.name}" ${apply ? "— ✍️ APPLYING changes" : "— 🔍 dry run, nothing will be written"}\n`,
    );

    await loadEmojis(client.rest, config.emojis);
    const changes = await ensureServer(guild, config, apply);
    // Her application emojis, copied into the server so students can use them too.
    try {
      changes.push(...(await ensureServerEmojis(guild, await fetchApplicationEmojis(client.rest), apply)));
    } catch (error) {
      changes.push(`! Couldn't copy the emojis into the server: ${(error as Error).message}`);
    }
    // After the channels exist: the permanent invite whose channel is #general-chat.
    const studentInvite = await ensureInvite(guild, config, apply);
    changes.push(...studentInvite.lines);

    if (changes.length === 0) console.log("✅ Nothing to do — the server already matches the config.");
    for (const line of changes) console.log(decorateLine(line));

    const { changes: made, warnings } = summarize(changes);
    const attention = warnings ? ` ⚠️ ${warnings} warning(s) need your attention.` : "";
    console.log(
      apply
        ? `\n🎉 Applied ${made} change(s).${attention} Run it again to confirm: it should report nothing to do.`
        : `\n🔍 ${made} change(s) would be made.${attention} Re-run with --apply to make them.`,
    );

    if (studentInvite.url)
      console.log(
        `\n👋 Student invite link — everyone who joins with it lands in #${config.channels.generalChat}:\n${studentInvite.url}`,
      );
    console.log(`\n🔗 Invite link with exactly the permissions Jessie needs (no Administrator):\n${invite}`);
    console.log(
      `\n🎓 Reminder: in the Developer Portal → Bot, turn ON "Server Members Intent" and "Message Content Intent" so Jessie can give new members the Student role.`,
    );
  } finally {
    await client.destroy();
  }
}

main().catch((error) => {
  console.error("Setup failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
