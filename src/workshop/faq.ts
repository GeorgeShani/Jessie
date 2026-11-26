import type { Faq } from "../core/config.ts";

export type FaqEntry = Faq[string][number];

/** One entry as shown in Discord: bold mistake, then the answer. */
export const formatFaqEntry = (e: FaqEntry) => `**${e.mistake}**\n${e.answer}`;

/**
 * Groups entries into pages that each fit one embed description (Discord's limit is
 * 4096). Entries are never split, so growing faq.json can't cut an answer in half.
 */
export function formatFaqPages(entries: FaqEntry[], max = 3000): string[] {
  const pages: string[] = [];
  let current = "";
  for (const entry of entries) {
    const block = formatFaqEntry(entry);
    const joined = current ? `${current}\n\n${block}` : block;
    if (current && joined.length > max) {
      pages.push(current);
      current = block;
    } else current = joined;
  }
  if (current) pages.push(current);
  return pages;
}
