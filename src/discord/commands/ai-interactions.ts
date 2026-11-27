import { MessageFlags, type ChatInputCommandInteraction } from "discord.js";
import { runTracked } from "../../ai/tracked.ts";
import { buildTutorInput } from "../../ai/prompts.ts";
import { repoTools } from "../../ai/tools.ts";
import type { Ctx } from "../../core/context.ts";
import { parseRepoUrl } from "../../ai/github.ts";
import { aiGate } from "../shared/ai-gate.ts";
import { e } from "../shared/emojis.ts";
import { replyLong } from "../shared/reply.ts";

type Interaction = ChatInputCommandInteraction<"cached">;

/** /ask — public by default so the answer helps the whole cohort. */
export async function handleAsk(ctx: Ctx, interaction: Interaction) {
  const gate = aiGate(ctx, interaction.member);
  if (!gate.ok) {
    await interaction.reply({ content: gate.message, flags: MessageFlags.Ephemeral });
    return;
  }

  const question = interaction.options.getString("question", true);
  const priv = interaction.options.getBoolean("private") ?? false;
  await interaction.deferReply(priv ? { flags: MessageFlags.Ephemeral } : {});

  const { text } = await runTracked(ctx, interaction.user.id, {
    mode: "tutor",
    input: buildTutorInput({
      question,
      author: interaction.member.displayName,
      session: interaction.options.getInteger("session") ?? undefined,
    }),
  });
  // The hint lets people discover that replying carries on the conversation (not for private answers).
  const hint = priv ? "" : "\n\n-# ↩️ Reply to this message to keep talking, or just tag @Jessie.";
  await replyLong(interaction, `> ${question.slice(0, 300)}\n\n${text}${hint}`);
}

/** /precheck — always private; reads a public repo and gives one thing right, one to fix. */
export async function handlePrecheck(ctx: Ctx, interaction: Interaction) {
  const ref = parseRepoUrl(interaction.options.getString("repo", true));
  if (!ref) {
    await interaction.reply({
      content: `${e("error")} That doesn't look like a GitHub repository link, e.g. \`https://github.com/you/your-repo\`.`,
      flags: MessageFlags.Ephemeral,
    });
    return;
  }
  const gate = aiGate(ctx, interaction.member);
  if (!gate.ok) {
    await interaction.reply({ content: gate.message, flags: MessageFlags.Ephemeral });
    return;
  }

  const session = interaction.options.getInteger("session", true);
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const { text } = await runTracked(ctx, interaction.user.id, {
    mode: "precheck",
    tools: repoTools(ref),
    maxSteps: 10,
    input: buildTutorInput({
      question: `Please pre-check my session ${session} homework in https://github.com/${ref.owner}/${ref.repo}.`,
      author: interaction.member.displayName,
      session,
    }),
  });
  await replyLong(
    interaction,
    `${e("searching")} **Pre-check — session ${session}** (\`${ref.owner}/${ref.repo}\`)\n\n${text}`,
  );
}
