import { Client, GatewayIntentBits, Partials } from "discord.js";

/**
 * The bot's gateway client. Intents are kept to what Jessie uses:
 *  - GuildMembers (privileged): learning who joined, to give them the Student role
 *  - MessageContent (privileged): reading follow-up messages and the text after a mention
 *  - GuildMessageReactions: the Instructor's ✅ on a homework submission
 */
export function createBotClient(): Client {
  return new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.GuildMessageReactions,
      GatewayIntentBits.MessageContent,
    ],
    partials: [Partials.Message, Partials.Reaction, Partials.Channel],
  });
}

/** The setup script only needs to read the guild and manage it; no message events. */
export function createSetupClient(): Client {
  return new Client({ intents: [GatewayIntentBits.Guilds] });
}

export async function loginAndWaitUntilReady(
  client: Client,
  token: string,
): Promise<void> {
  const ready = new Promise<void>((resolve) => client.once("clientReady", () => resolve()));
  await client.login(token);
  await ready;
}
