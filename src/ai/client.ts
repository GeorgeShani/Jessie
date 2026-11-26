import { createOpenAI } from "@ai-sdk/openai";
import { env } from "../core/config.ts";

let provider: ReturnType<typeof createOpenAI> | undefined;

export const aiEnabled = () => Boolean(env.openAiKey());

/** Created lazily, so the bot starts (without AI) even if OPENAI_API_KEY isn't set. */
export function openai() {
  const apiKey = env.openAiKey();
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set.");
  return (provider ??= createOpenAI({ apiKey }));
}
