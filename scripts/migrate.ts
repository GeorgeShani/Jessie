/**
 * Renames badge roles in place, BEFORE `setup` runs, so members keep the badges they earned.
 *
 *   bun run migrate            dry run: shows what would be renamed, writes nothing
 *   bun run migrate --apply    renames the roles
 *
 * Which roles: the badge renames of the ten-session revision (see RENAMED_BADGES in server/migrate.ts).
 * Safe to run twice: the second run finds nothing left to rename.
 */
import { env, loadServerConfig } from "../src/core/config.ts";
import { createSetupClient, loginAndWaitUntilReady } from "../src/discord/shared/client.ts";
import { describeOutcomes, migrateRoles, renamesFor } from "../src/server/migrate.ts";
import { decorateLine } from "../src/server/report.ts";

const apply = process.argv.includes("--apply");

async function main() {
  const config = loadServerConfig();
  const renames = renamesFor(config);
  if (renames.length === 0) {
    console.log("✅ Nothing to migrate: none of the known badge renames applies to this config.");
    return;
  }

  const client = createSetupClient();
  console.log("🤖 Logging in...");
  await loginAndWaitUntilReady(client, env.discordToken());
  try {
    const guild = await client.guilds.fetch(env.guildId()).catch(() => null);
    if (!guild) {
      console.error(`❌ Jessie isn't in the server with ID ${env.guildId()} (or DISCORD_GUILD_ID is wrong).`);
      process.exitCode = 1;
      return;
    }
    console.log(`🔌 Connected to "${guild.name}" ${apply ? "— ✍️ APPLYING changes" : "— 🔍 dry run, nothing will be written"}\n`);

    const outcomes = await migrateRoles(guild, renames, apply);
    for (const line of describeOutcomes(outcomes, apply, guild.members.me?.roles.highest.name ?? "Jessie")) console.log(decorateLine(line));

    const count = (kind: string) => outcomes.filter((o) => o.kind === kind).length;
    console.log(
      `\n${apply ? "Renamed" : "Would rename"}: ${count("renamed")} · already migrated: ${count("already")} · conflicts: ${count("conflict")} · blocked: ${count("blocked")} · not found: ${count("missing")}`,
    );
    if (count("conflict") || count("blocked")) process.exitCode = 1;
    else if (!apply && count("renamed")) console.log("Re-run with --apply to rename them, then run `bun run setup --apply`.");
    else if (apply) console.log("Now run `bun run setup --apply` to create the new badge and channels.");
  } finally {
    await client.destroy();
  }
}

main().catch((error) => {
  console.error("Migration failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
