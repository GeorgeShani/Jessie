import { MessageFlags, type ChatInputCommandInteraction } from "discord.js";
import { env } from "../../core/config.ts";
import { isInstructor, type Ctx } from "../../core/context.ts";
import { localDate } from "../../workshop/sessions.ts";
import { formatUsage, usageReport } from "../../workshop/usage.ts";
import { splitMessage } from "../shared/reply.ts";

/**
 * /usage — Instructor, private. AI requests and tokens per day, per feature and, for
 * today, per person (names students and counts their requests, so it is never shown
 * to anyone else). Cost is only estimated if prices are set in .env.
 */
export async function handleUsage(ctx: Ctx, interaction: ChatInputCommandInteraction<"cached">) {
  if (!isInstructor(interaction.member, ctx.config)) {
    await interaction.reply({ content: "Only the Instructor can do that.", flags: MessageFlags.Ephemeral });
    return;
  }
  const days = interaction.options.getInteger("days") ?? 7;
  const today = localDate(new Date(), ctx.config.timezone);
  const text = formatUsage(usageReport(ctx.db, today, days), {
    today,
    days,
    dailyLimit: env.aiDailyLimit(),
    prices: env.aiPrices(),
  });

  const [first, ...rest] = splitMessage(text);
  await interaction.reply({ content: first!, allowedMentions: { parse: [] }, flags: MessageFlags.Ephemeral });
  for (const part of rest)
    await interaction.followUp({ content: part, allowedMentions: { parse: [] }, flags: MessageFlags.Ephemeral });
}
