import { PermissionFlagsBits as P } from "discord.js";
import type { CategoryConfig, ChannelConfig } from "../config.ts";

/** A permission overwrite in a form that is easy to compare and test. */
export type Overwrite = {
  id: string;
  type: 0 | 1; // 0 = role, 1 = member
  allow: bigint;
  deny: bigint;
};

export type RoleIds = {
  everyone: string;
  instructor: string;
  verified: string;
  bot: string;
};

const all = (...flags: bigint[]) => flags.reduce((a, b) => a | b, 0n);

/** Reading, reacting and posting — in the channel AND inside its threads. */
const PARTICIPATE = all(
  P.ViewChannel,
  P.ReadMessageHistory,
  P.SendMessages,
  P.SendMessagesInThreads,
  P.AddReactions,
  P.EmbedLinks,
  P.AttachFiles,
);

const VIEW_AND_READ = all(P.ViewChannel, P.ReadMessageHistory);

/** Everything that creates content, for channels students may only read. */
const NO_POSTING = all(
  P.SendMessages,
  P.SendMessagesInThreads,
  P.CreatePublicThreads,
  P.CreatePrivateThreads,
);

const role = (id: string, allow = 0n, deny = 0n): Overwrite => ({
  id,
  type: 0,
  allow,
  deny,
});

/**
 * Permission overwrites for one channel, following Part VII of the playbook.
 *
 * Note on threads: `SendMessages` has no effect inside a thread — people (and
 * Jessie) need `SendMessagesInThreads` to talk in forum posts and threads, which
 * is why PARTICIPATE includes both.
 */
export function buildOverwrites(
  category: CategoryConfig,
  channel: ChannelConfig,
  ids: RoleIds,
): Overwrite[] {
  // The Instructor role is a label here. As server owner you already hold every
  // permission; keeping overwrites to what Jessie itself holds also means she is
  // never asked to hand out a permission she doesn't have (Discord forbids that).
  const instructor = role(ids.instructor, PARTICIPATE);
  const bot = role(ids.bot, PARTICIPATE);

  if (channel.staffOnly) {
    return [
      role(ids.everyone, 0n, P.ViewChannel),
      role(ids.verified, 0n, P.ViewChannel),
      instructor,
      bot,
    ];
  }

  if (category.public) {
    // Welcome: everyone can read; only Instructor and Bot can post.
    return [
      role(ids.everyone, VIEW_AND_READ, NO_POSTING),
      instructor,
      bot,
    ];
  }

  // Member-facing: invisible until Verified.
  const overwrites: Overwrite[] = [role(ids.everyone, 0n, P.ViewChannel)];

  if (channel.type === "voice") {
    overwrites.push(
      role(
        ids.verified,
        all(
          P.ViewChannel,
          P.Connect,
          P.Speak,
          P.Stream,
          P.UseVAD,
          P.ReadMessageHistory,
          P.SendMessages,
          P.EmbedLinks,
          P.AttachFiles,
        ),
      ),
    );
    // Jessie only needs to see that the voice channel exists.
    return [
      ...overwrites,
      role(ids.instructor, all(P.ViewChannel, P.Connect, P.Speak, P.Stream, P.SendMessages)),
      role(ids.bot, P.ViewChannel),
    ];
  }

  if (channel.readOnly) {
    overwrites.push(
      role(ids.verified, all(VIEW_AND_READ, P.AddReactions), NO_POSTING),
    );
  } else {
    // Text channels and forums: students post (a forum post needs SendMessages),
    // reply inside posts (SendMessagesInThreads), and may open threads.
    overwrites.push(
      role(ids.verified, PARTICIPATE | P.CreatePublicThreads),
    );
  }

  return [...overwrites, instructor, bot];
}

/**
 * Every permission bit any overwrite allows or denies, plus Manage Roles and
 * Manage Channels. Discord only lets a bot set overwrites for permissions it holds
 * itself, so this is exactly what Jessie's role needs — no Administrator.
 */
export function requiredBotPermissions(
  categories: CategoryConfig[],
): bigint {
  const dummy: RoleIds = { everyone: "e", instructor: "i", verified: "v", bot: "b" };
  let bits = all(P.ManageRoles, P.ManageChannels, P.ViewChannel);
  for (const category of categories)
    for (const channel of category.channels)
      for (const o of buildOverwrites(category, channel, dummy))
        bits |= o.allow | o.deny;
  return bits;
}

/**
 * Existing overwrites for targets we don't manage (a member added by hand, say)
 * survive; the ones we manage are replaced by the desired values.
 */
export function mergeOverwrites(
  existing: Overwrite[],
  desired: Overwrite[],
): Overwrite[] {
  const managed = new Set(desired.map((d) => d.id));
  return [...existing.filter((o) => !managed.has(o.id)), ...desired];
}

/** Order-insensitive equality, so a second `setup --apply` changes nothing. */
export function overwritesEqual(a: Overwrite[], b: Overwrite[]): boolean {
  if (a.length !== b.length) return false;
  const key = (o: Overwrite) => `${o.id}:${o.type}:${o.allow}:${o.deny}`;
  const left = a.map(key).sort();
  const right = b.map(key).sort();
  return left.every((k, i) => k === right[i]);
}

/** "Workshop Voice", "workshop-voice" and "Workshop_Voice" are the same channel. */
export const normalizeName = (name: string) =>
  name.trim().toLowerCase().replace(/[\s_-]+/g, "-");
