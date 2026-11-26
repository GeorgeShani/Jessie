import { ChannelType, DiscordAPIError, type Guild, type TextChannel } from "discord.js";
import type { ServerConfig } from "../core/config.ts";
import { normalizeName } from "./names.ts";

export type InviteResult = {
  /** Lines in the setup script's `+ ~ ! ·` format. Empty when nothing needs doing. */
  lines: string[];
  /** The permanent invite link, when one exists (or was just created). */
  url?: string;
};

/**
 * Makes sure there is ONE permanent, unlimited invite whose channel is #general-chat.
 *
 * Discord drops a new member into the channel their invite was created for, so this is
 * how "everyone lands in #general-chat" is achieved. A reusable invite found on that
 * channel — yours or Jessie's — is kept as it is; otherwise one is created. Invites die
 * with the channel they point at, so after a `teardown` the old links no longer work
 * and this makes a fresh one.
 */
export async function ensureInvite(
  guild: Guild,
  config: ServerConfig,
  apply: boolean,
): Promise<InviteResult> {
  const target = config.channels.generalChat;
  const channel = guild.channels.cache.find(
    (c): c is TextChannel =>
      c.type === ChannelType.GuildText && normalizeName(c.name) === normalizeName(target),
  );
  if (!channel)
    return { lines: [`· invite link: will be created once #${target} exists`] };

  let invites;
  try {
    invites = await channel.fetchInvites();
  } catch (error) {
    if (error instanceof DiscordAPIError && error.code === 50013)
      return {
        lines: [
          `! Jessie can't list invites (she needs Manage Channels). Make one by hand: right-click #${channel.name} → Invite People → set "Expire after" to Never.`,
        ],
      };
    throw error;
  }

  // Permanent (never expires), unlimited uses, and members aren't kicked when they go offline.
  const reusable = invites.find((i) => i.maxAge === 0 && i.maxUses === 0 && !i.temporary);
  if (reusable) return { lines: [], url: reusable.url };

  const lines = [`+ permanent invite link → #${channel.name}`];
  if (!apply) return { lines };

  try {
    const created = await channel.createInvite({
      maxAge: 0,
      maxUses: 0,
      temporary: false,
      unique: false,
      reason: "Student invite: new members land in #general-chat",
    });
    return { lines, url: created.url };
  } catch (error) {
    if (error instanceof DiscordAPIError && error.code === 50013)
      return {
        lines: [
          `! Jessie can't create invites in #${channel.name}. Give her "Create Invite" (re-invite her with the link setup prints), or make one by hand.`,
        ],
      };
    throw error;
  }
}
