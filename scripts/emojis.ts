/**
 * Lists Jessie's application emojis and shows how each key in
 * config/server-config.json resolves. Uses the REST API only, so it never opens a
 * second gateway session next to the running bot.
 *
 *   bun run emojis:list                       print names, IDs and resolved keys
 *   bun run emojis:list --post=<channelId>    also post all five in a channel (render check)
 */
import { REST, Routes } from "discord.js";
import { EMOJI_KEYS, env, loadServerConfig } from "../src/core/config.ts";
import {
  emojiString,
  fetchApplicationEmojis,
  resolveEmojis,
} from "../src/discord/shared/emojis.ts";

async function main() {
  const rest = new REST({ version: "10" }).setToken(env.discordToken());
  const config = loadServerConfig();
  const available = await fetchApplicationEmojis(rest);

  console.log(`Application emojis (${available.length}):`);
  for (const e of available)
    console.log(`  ${e.name.padEnd(40)} ${e.id}  ${e.animated ? "animated" : "static"}`);

  const { found, missing } = resolveEmojis(config.emojis, available);
  console.log("\nConfig keys:");
  for (const key of EMOJI_KEYS) {
    const hit = found.get(key);
    console.log(
      hit
        ? `  ✓ ${key.padEnd(10)} → ${hit.name}  ${emojiString(hit)}`
        : `  ✗ ${key.padEnd(10)} → not found (tried: ${config.emojis[key].join(", ")}) — Unicode fallback will be used`,
    );
  }

  const post = process.argv.find((a) => a.startsWith("--post="))?.slice(7);
  if (post) {
    const content = EMOJI_KEYS.map((k) => {
      const hit = found.get(k);
      return `${k}: ${hit ? emojiString(hit) : "(missing)"}`;
    }).join("\n");
    await rest.post(Routes.channelMessages(post), { body: { content } });
    console.log(`\nPosted a render check to channel ${post}.`);
  }
  if (missing.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error("emojis:list failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
