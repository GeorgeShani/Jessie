import type { GuildMember } from "discord.js";
import { aiEnabled } from "../../ai/client.ts";
import { type Ctx, isInstructor } from "../../core/context.ts";
import { localDate } from "../../workshop/sessions.ts";
import { e } from "./emojis.ts";

/**
 * Every AI entry point (slash commands, mentions) passes through here: is AI
 * configured, and is this person within their cooldown and daily cap? The
 * Instructor is exempt. Returns a message to show if the request is refused.
 */
export function aiGate(
  ctx: Ctx,
  member: GuildMember,
): { ok: true } | { ok: false; message: string } {
  if (!aiEnabled())
    return { ok: false, message: `${e("error")} My AI isn't switched on yet — ask George.` };

  const result = ctx.guard.check(member.id, {
    exempt: isInstructor(member, ctx.config),
    day: localDate(new Date(), ctx.config.timezone),
  });
  if (result.ok) return { ok: true };
  if (result.reason === "cooldown")
    return {
      ok: false,
      message: `${e("sleepy")} One moment — you can ask again in ${result.retryInSeconds}s.`,
    };
  return {
    ok: false,
    message: `${e("sad")} You've used today's ${result.limit} questions — I'll be back tomorrow. · დღევანდელი ლიმიტი ამოიწურა, ხვალ გავაგრძელოთ.`,
  };
}
