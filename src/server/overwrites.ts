import { PermissionFlagsBits as P } from "discord.js";
import type { CategoryConfig, ChannelConfig } from "../core/config.ts";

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
  student: string;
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

/** Everything that creates content in a text channel or forum. */
const NO_POSTING = all(
  P.SendMessages,
  P.SendMessagesInThreads,
  P.CreatePublicThreads,
  P.CreatePrivateThreads,
);

const STUDENT_VOICE = all(
  P.ViewChannel,
  P.Connect,
  P.Speak,
  P.Stream,
  P.UseVAD,
  P.ReadMessageHistory,
  P.SendMessages,
  P.EmbedLinks,
  P.AttachFiles,
);

const role = (id: string, allow = 0n, deny = 0n): Overwrite => ({
  id,
  type: 0,
  allow,
  deny,
});

/**
 * Permission overwrites for one channel.
 *
 * The server is public: **everyone can see and read every channel** except the staff
 * one. What the Student role (given automatically to everyone who joins) adds is the
 * right to post, react and speak. Taking the role away is therefore a simple way to
 * mute someone.
 *
 * Note on threads: `SendMessages` has no effect inside a thread — people (and
 * Jessie) need `SendMessagesInThreads` to talk in forum posts and threads, which
 * is why PARTICIPATE includes both.
 */
export function buildOverwrites(channel: ChannelConfig, ids: RoleIds): Overwrite[] {
  // The Instructor role is a label here. As server owner you already hold every
  // permission; keeping overwrites to what Jessie herself holds also means she is
  // never asked to hand out a permission she doesn't have (Discord forbids that).
  const instructor = role(ids.instructor, PARTICIPATE);
  const bot = role(ids.bot, PARTICIPATE);

  if (channel.staffOnly) {
    return [
      role(ids.everyone, 0n, P.ViewChannel),
      role(ids.student, 0n, P.ViewChannel),
      instructor,
      bot,
    ];
  }

  // The Collab Room: hidden from people who haven't joined yet; students talk, share video and screens there.
  // The instructor can join (to moderate in an emergency) but is not there as a rule.
  if (channel.membersOnly) {
    return channel.type === "voice"
      ? [
          role(ids.everyone, 0n, P.ViewChannel),
          role(ids.student, STUDENT_VOICE),
          role(ids.instructor, all(P.ViewChannel, P.Connect, P.Speak, P.Stream, P.SendMessages)),
          role(ids.bot, all(P.ViewChannel, P.Connect)),
        ]
      : [role(ids.everyone, 0n, P.ViewChannel), role(ids.student, PARTICIPATE), instructor, bot];
  }

  if (channel.type === "voice") {
    return [
      // Anyone can see the room (and who's in it); joining is for students.
      role(ids.everyone, P.ViewChannel, all(P.Connect, P.Speak)),
      role(ids.student, STUDENT_VOICE),
      role(ids.instructor, all(P.ViewChannel, P.Connect, P.Speak, P.Stream, P.SendMessages)),
      // Jessie never joins voice, but Discord only lets someone edit a voice channel (rename it,
      // fix its permissions) if they hold Connect there. Without it, setup could create this
      // channel but never change it again ("Missing Access"), and a lost Bot role could not be repaired.
      role(ids.bot, all(P.ViewChannel, P.Connect)),
    ];
  }

  const everyone = role(ids.everyone, VIEW_AND_READ, NO_POSTING | P.AddReactions);
  if (channel.readOnly) {
    return [
      everyone,
      role(ids.student, all(VIEW_AND_READ, P.AddReactions), NO_POSTING),
      instructor,
      bot,
    ];
  }
  // Text channels and forums: students post (a forum post needs SendMessages), reply
  // inside posts (SendMessagesInThreads), and may open threads.
  return [everyone, role(ids.student, PARTICIPATE | P.CreatePublicThreads), instructor, bot];
}

/**
 * Every permission bit any overwrite allows or denies, plus Manage Roles and
 * Manage Channels. Discord only lets a bot set overwrites for permissions it holds
 * itself, so this is exactly what Jessie's role needs — no Administrator.
 */
export function requiredBotPermissions(categories: CategoryConfig[]): bigint {
  const dummy: RoleIds = { everyone: "e", instructor: "i", student: "s", bot: "b" };
  // CreateInstantInvite: setup makes the permanent invite that lands people in #general-chat.
  // PinMessages: pinning each session's kit. It is a ROLE permission only (not in any overwrite),
  // so `setup --apply` never needs it; without it the kit is posted but not pinned.
  // CreateGuildExpressions: setup copies her application emojis into the server so everyone can use them.
  let bits = all(
    P.ManageRoles,
    P.ManageChannels,
    P.ViewChannel,
    P.CreateInstantInvite,
    P.PinMessages,
    P.CreateGuildExpressions,
  );
  for (const category of categories)
    for (const channel of category.channels)
      for (const o of buildOverwrites(channel, dummy)) bits |= o.allow | o.deny;
  return bits;
}

/**
 * Existing overwrites for targets we don't manage (a member added by hand, say)
 * survive; the ones we manage are replaced by the desired values.
 */
export function mergeOverwrites(existing: Overwrite[], desired: Overwrite[]): Overwrite[] {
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
