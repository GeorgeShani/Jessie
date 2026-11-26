import { ChannelType, type Guild, type GuildBasedChannel, type Role } from "discord.js";
import type { ServerConfig } from "../core/config.ts";
import { normalizeName } from "./names.ts";

/**
 * Names the FIRST version of the setup created that the config no longer lists
 * (the verify button channel and the "Verified" role). Listed here so a teardown of an
 * older server still cleans them up.
 */
const LEGACY_ROLES = ["Verified"];
const LEGACY_CHANNELS = ["verify"];

export type TeardownPlan = {
  channels: GuildBasedChannel[];
  categories: GuildBasedChannel[];
  roles: Role[];
  /** Things that match by name but are deliberately left alone, with the reason. */
  kept: string[];
};

const CONTENT_TYPES = [ChannelType.GuildText, ChannelType.GuildVoice, ChannelType.GuildForum];

/**
 * Works out what the setup script created — and ONLY that:
 *  - roles named in the config (or legacy), never bot-managed ones or @everyone;
 *  - channels named in the config inside their own category;
 *  - a category only if nothing else is left in it afterwards.
 * Anything you made by hand survives.
 */
export function planTeardown(guild: Guild, config: ServerConfig): TeardownPlan {
  const plan: TeardownPlan = { channels: [], categories: [], roles: [], kept: [] };

  const roleNames = new Set([
    config.roles.instructor.name,
    config.roles.student.name,
    config.roles.bot.name,
    ...config.roles.badges.map((b) => b.name),
    config.roles.graduate.name,
    ...LEGACY_ROLES,
  ]);
  for (const role of guild.roles.cache.values())
    if (role.id !== guild.id && !role.managed && roleNames.has(role.name)) plan.roles.push(role);

  for (const category of config.categories) {
    const found = guild.channels.cache.find(
      (c) =>
        c.type === ChannelType.GuildCategory &&
        normalizeName(c.name) === normalizeName(category.name),
    );
    if (!found) continue;

    const ours = new Set([...category.channels.map((c) => c.name), ...LEGACY_CHANNELS].map(normalizeName));
    const children = [...guild.channels.cache.values()].filter((c) => c.parentId === found.id);
    const mine = children.filter((c) => CONTENT_TYPES.includes(c.type) && ours.has(normalizeName(c.name)));
    plan.channels.push(...mine);

    const left = children.length - mine.length;
    if (left === 0) plan.categories.push(found);
    else plan.kept.push(`category "${found.name}" (still holds ${left} channel(s) that setup didn't create)`);
  }
  return plan;
}

/** Lines describing the plan, using the same `symbol text` convention as the setup script. */
export function describePlan(plan: TeardownPlan): string[] {
  return [
    ...plan.channels.map((c) => `- delete #${c.name} (${ChannelType[c.type]})`),
    ...plan.categories.map((c) => `- delete category "${c.name}"`),
    ...plan.roles.map((r) => `- delete role "${r.name}"`),
    ...plan.kept.map((k) => `· keeping ${k}`),
  ];
}

/** Deletes in a safe order: channels, then their now-empty categories, then roles. */
export async function runTeardown(guild: Guild, plan: TeardownPlan): Promise<void> {
  const reason = "Jessie teardown";
  for (const c of plan.channels) await c.delete(reason);
  for (const c of plan.categories) await c.delete(reason);
  for (const r of plan.roles) await r.delete(reason);
}
