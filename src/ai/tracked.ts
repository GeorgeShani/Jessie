import type { Ctx } from "../core/context.ts";
import { localDate } from "../workshop/sessions.ts";
import { recordUsage } from "../workshop/usage.ts";
import { runAgent, type AgentRequest, type AgentResult } from "./agent.ts";

/**
 * runAgent plus a row in `ai_requests` (who, which feature, how many tokens) for
 * /usage. Every AI call that has a Discord user behind it goes through this.
 * Failed calls throw before anything is recorded.
 */
export async function runTracked(
  ctx: Pick<Ctx, "db" | "config">,
  userId: string,
  req: AgentRequest,
): Promise<AgentResult> {
  const result = await runAgent(req);
  try {
    recordUsage(ctx.db, {
      userId,
      mode: req.mode,
      day: localDate(new Date(), ctx.config.timezone),
      usage: result.usage,
    });
  } catch (error) {
    // Bookkeeping must never cost the student their answer.
    console.error("Could not record AI usage:", (error as Error).message);
  }
  return result;
}
