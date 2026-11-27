import { generateText, isStepCount, type ToolSet } from "ai";
import { env } from "../core/config.ts";
import { renderShortcodes, stripUnknownCustomEmoji } from "../discord/shared/emojis.ts";
import type { Usage } from "../workshop/usage.ts";
import { openai } from "./client.ts";
import { systemPrompt, type Mode } from "./prompts.ts";

export type AgentRequest = {
  mode: Mode;
  input: string;
  tools?: ToolSet;
  maxSteps?: number;
};

export type AgentResult = { text: string; truncated: boolean; usage: Usage };

const MAX_INPUT_CHARS = 60_000;

/** One model call (plus any read-only tool steps) and a cleaned-up answer. */
export async function runAgent(req: AgentRequest): Promise<AgentResult> {
  const result = await generateText({
    model: openai().responses(env.model()),
    instructions: systemPrompt(req.mode),
    messages: [{ role: "user", content: req.input.slice(0, MAX_INPUT_CHARS) }],
    tools: req.tools,
    stopWhen: isStepCount(req.maxSteps ?? 6),
    // Georgian text and reasoning tokens both count against this budget.
    maxOutputTokens: 6000,
    providerOptions: {
      openai: { reasoningEffort: env.effort(), strictJsonSchema: false },
    },
  });

  // Tokens across every step (tool calls included), for /usage.
  const total = result.totalUsage;
  const usage: Usage = {
    inputTokens: total.inputTokens ?? 0,
    outputTokens: total.outputTokens ?? 0,
    cachedTokens: total.inputTokenDetails?.cacheReadTokens ?? 0,
  };

  if (result.finishReason === "tool-calls") {
    return {
      text: "I ran out of steps while working on this. Try a smaller question.",
      truncated: true,
      usage,
    };
  }

  // Raw `<:name:id>` codes from the model are never trusted; her own face comes from shortcodes.
  const text = renderShortcodes(stripUnknownCustomEmoji(result.text.trim())).trim() || "...";
  return { text, truncated: result.finishReason === "length", usage };
}
