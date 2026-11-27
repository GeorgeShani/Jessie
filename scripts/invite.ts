/**
 * Prints the student invite link, creating it if the server doesn't have one yet.
 *
 *   bun run invite            show the link (creates a permanent one if missing)
 *   bun run invite --dry      only report; never create
 *
 * The link's channel is #general-chat, so everyone who joins with it lands there.
 * Safe to run any time: it reuses an existing permanent invite instead of piling up new ones.
 */
import { env, loadServerConfig } from "../src/core/config.ts";
import { createSetupClient, loginAndWaitUntilReady } from "../src/discord/shared/client.ts";
import { ensureInvite } from "../src/server/invite.ts";
import { decorateLine } from "../src/server/report.ts";

const apply = !process.argv.includes("--dry");

async function main() {
  const config = loadServerConfig();
  const client = createSetupClient();
  await loginAndWaitUntilReady(client, env.discordToken());
  try {
    const guild = await client.guilds.fetch(env.guildId()).catch(() => null);
    if (!guild) {
      console.error("❌ Jessie isn't in that server. Run `bun run setup` for the invite link.");
      process.exitCode = 1;
      return;
    }
    await guild.channels.fetch();
    const { lines, url } = await ensureInvite(guild, config, apply);
    for (const line of lines) console.log(decorateLine(line));
    if (url) console.log(`👋 Everyone who joins with this link lands in #${config.channels.generalChat}:\n${url}`);
    else if (!lines.length) console.log("No invite yet.");
    if (lines.some((l) => l.startsWith("!"))) process.exitCode = 1;
  } finally {
    await client.destroy();
  }
}

main().catch((error) => {
  console.error("invite failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
