import type { Guild } from "discord.js";
import type { ServerConfig } from "../core/config.ts";

/**
 * Renaming a badge role by editing the config would make `setup` create a SECOND role next to the old one,
 * leaving everyone who earned the badge holding the stale copy. This renames the existing role in place instead,
 * so holders keep it. It never deletes a role, never changes who holds it, and never touches colour or position.
 */

export type RoleRename = { from: string; to: string };

/**
 * The badge renames of the course revision (14 November 2026, ten sessions). Kept here, not in the config:
 * they're a one-off, and the config should only say what the server looks like now.
 * The closing badge goes first, so nothing is ever confused with the new "S8 · Gatekeeper" and "S9 · Safety Net".
 * An earlier nine-session version of the revision named it "S9 · Shipped"; a server that got that far has that
 * role instead of "S8 · Shipped", so both are listed (only one of them can exist).
 */
export const RENAMED_BADGES: readonly RoleRename[] = [
  { from: "S9 · Shipped", to: "S10 · Shipped" },
  { from: "S8 · Shipped", to: "S10 · Shipped" },
  { from: "S3 · Module Builder", to: "S3 · File Handler" },
];

/** The old names a badge went by, so setup can tell "renamed, run migrate" from "genuinely new". */
export const legacyNamesOf = (badgeName: string): string[] => RENAMED_BADGES.filter((r) => r.to === badgeName).map((r) => r.from);

/** The renames that apply to this config: only those whose new name is still one of its badges. */
export function renamesFor(config: ServerConfig): RoleRename[] {
  const wanted = new Set(config.roles.badges.map((b) => b.name));
  return RENAMED_BADGES.filter((r) => wanted.has(r.to));
}

export type Outcome =
  | { kind: "renamed"; from: string; to: string }
  | { kind: "already"; from: string; to: string }
  | { kind: "conflict"; from: string; to: string }
  | { kind: "missing"; from: string; to: string }
  | { kind: "blocked"; from: string; to: string };

const REASON = "Course revision 14 Nov 2026";

export async function migrateRoles(guild: Guild, renames: RoleRename[], apply: boolean): Promise<Outcome[]> {
  await guild.roles.fetch();
  const outcomes: Outcome[] = [];
  for (const { from, to } of renames) {
    // Look up fresh each time: an earlier rename in this run may have changed a name.
    const old = guild.roles.cache.find((r) => r.name === from);
    const next = guild.roles.cache.find((r) => r.name === to);
    if (old && next) outcomes.push({ kind: "conflict", from, to }); // both exist: a person decides, we never merge or delete
    else if (!old && next) outcomes.push({ kind: "already", from, to });
    else if (!old) outcomes.push({ kind: "missing", from, to });
    else if (!old.editable) outcomes.push({ kind: "blocked", from, to });
    else {
      if (apply) await old.setName(to, REASON);
      outcomes.push({ kind: "renamed", from, to });
    }
  }
  return outcomes;
}

/** Report lines in the same symbols setup uses: `~` change, `!` needs attention, `·` information. */
export function describeOutcomes(outcomes: Outcome[], apply: boolean, botRole = "Jessie"): string[] {
  const lines = outcomes.map((o) => {
    switch (o.kind) {
      case "renamed":
        return `~ ${apply ? "renamed" : "rename"} role "${o.from}" → "${o.to}" (everyone who holds it keeps it)`;
      case "already":
        return `· already migrated: "${o.to}" exists and "${o.from}" doesn't`;
      case "conflict":
        return `! conflict: both "${o.from}" and "${o.to}" exist. Nothing was changed. Decide by hand which to keep (members may hold either).`;
      case "missing":
        return `· "${o.from}" doesn't exist: nothing to migrate for "${o.to}"`;
      case "blocked":
        return `! can't rename "${o.from}": it sits at or above ${botRole}'s own role. Server Settings → Roles → drag ${botRole}'s role above "${o.from}", then run this again.`;
    }
  });
  return lines;
}
