import type { Guild, GuildMember, TextChannel } from "discord.js";
import { ChannelType } from "discord.js";
import type { AiGuard } from "../ai/guard.ts";
import type { Faq, ServerConfig } from "./config.ts";
import type { Db } from "./db.ts";
import { normalizeName } from "../server/names.ts";

/** Everything the handlers share; built once in index.ts. */
export type Ctx = {
  config: ServerConfig;
  faq: Faq;
  db: Db;
  guard: AiGuard;
};

/** The Instructor role, or the server owner (who may not have the role assigned). */
export function isInstructor(member: GuildMember, config: ServerConfig): boolean {
  return (
    member.id === member.guild.ownerId ||
    member.roles.cache.some((r) => r.name === config.roles.instructor.name)
  );
}

export function findTextChannel(guild: Guild, name: string): TextChannel | undefined {
  return guild.channels.cache.find(
    (c): c is TextChannel =>
      c.type === ChannelType.GuildText && normalizeName(c.name) === normalizeName(name),
  );
}

/** A quiet note in #instructor-notes; never throws. */
export async function notifyInstructor(guild: Guild, config: ServerConfig, text: string) {
  try {
    const channel = findTextChannel(guild, config.channels.instructorNotes);
    if (!channel) return console.warn(`#${config.channels.instructorNotes} not found; dropped note: ${text}`);
    await channel.send({ content: text, allowedMentions: { parse: [] } });
  } catch (error) {
    console.error("Could not post to #instructor-notes:", (error as Error).message);
  }
}
