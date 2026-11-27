/**
 * Deletes what `bun run setup` created, so you can rebuild the server from scratch.
 *
 *   bun run teardown                                  dry run: lists what WOULD be deleted
 *   bun run teardown --apply --confirm=<server id>    actually deletes
 *
 * It only touches roles, channels and categories named in config/server-config.json
 * (plus the two names the very first version created). Channels and roles you made by
 * hand are left alone, and a category is removed only if nothing else is in it.
 * DELETING A CHANNEL DELETES ITS MESSAGES AND POSTS — there is no undo.
 */
import { env, loadServerConfig } from "../src/core/config.ts";
import { createSetupClient, loginAndWaitUntilReady } from "../src/discord/shared/client.ts";
import { describePlan, planTeardown, runTeardown } from "../src/server/teardown.ts";
import { decorateLine, summarize } from "../src/server/report.ts";

const apply = process.argv.includes("--apply");
const confirm = process.argv.find((a) => a.startsWith("--confirm="))?.slice(10);

async function main() {
  const config = loadServerConfig();
  const client = createSetupClient();
  console.log("🤖 Logging in...");
  await loginAndWaitUntilReady(client, env.discordToken());

  try {
    const guild = await client.guilds.fetch(env.guildId()).catch(() => null);
    if (!guild) {
      console.error(`❌ Jessie isn't in the server with ID ${env.guildId()}.`);
      process.exitCode = 1;
      return;
    }
    await Promise.all([guild.roles.fetch(), guild.channels.fetch()]);

    const plan = planTeardown(guild, config);
    const lines = describePlan(plan);
    console.log(`🔌 "${guild.name}" — ${guild.memberCount} member(s)\n`);
    if (lines.length === 0) console.log("✅ Nothing to delete.");
    for (const line of lines) console.log(decorateLine(line));
    const { changes } = summarize(lines);

    if (!apply) {
      console.log(
        `\n🔍 Dry run: ${changes} item(s) would be deleted, with all their messages.\n   To delete: bun run teardown --apply --confirm=${guild.id}`,
      );
      return;
    }
    if (confirm !== guild.id) {
      console.error(`\n🛑 Refusing to delete: add --confirm=${guild.id} to confirm this is the right server.`);
      process.exitCode = 1;
      return;
    }
    await runTeardown(guild, plan);
    console.log(`\n🗑️ Deleted ${changes} item(s). Now run: bun run setup --apply`);
  } finally {
    await client.destroy();
  }
}

main().catch((error) => {
  console.error("Teardown failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
