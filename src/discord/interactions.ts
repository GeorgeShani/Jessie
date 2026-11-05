import {
  EmbedBuilder,
  MessageFlags,
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  type Interaction,
} from "discord.js";
import { awardBadge } from "../badges.ts";
import { VERIFY_BUTTON_ID } from "../constants.ts";
import { isInstructor, type Ctx } from "../context.ts";
import { formatFaqPages } from "../faq.ts";
import { handleAsk, handlePrecheck } from "./ai-interactions.ts";
import { e } from "./emojis.ts";
import { handleInstructorTool } from "./instructor.ts";
import { explainError } from "./reply.ts";

const ephemeral = { flags: MessageFlags.Ephemeral } as const;

async function handleVerify(ctx: Ctx, interaction: ButtonInteraction<"cached">) {
  const role = interaction.guild.roles.cache.find((r) => r.name === ctx.config.roles.verified);
  if (!role) {
    await interaction.reply({
      content: `${e("error")} The Verified role doesn't exist yet — please tell George to run the setup script.`,
      ...ephemeral,
    });
    return;
  }
  if (interaction.member.roles.cache.has(role.id)) {
    await interaction.reply({ content: `${e("happy")} You're already verified.`, ...ephemeral });
    return;
  }
  await interaction.member.roles.add(role, "Clicked the verify button");
  await interaction.reply({
    content: `${e("happy")} Verified — the rest of the server is now visible. See you in #session-1!`,
    ...ephemeral,
  });
}

async function handleFaq(ctx: Ctx, interaction: ChatInputCommandInteraction<"cached">) {
  const session = interaction.options.getInteger("session", true);
  const entries = ctx.faq[String(session)];
  if (!entries?.length) {
    await interaction.reply({
      content: `No FAQ entries recorded yet for session ${session}.`,
      ...ephemeral,
    });
    return;
  }
  const title = ctx.config.sessions.find((s) => s.number === session)?.title;
  const pages = formatFaqPages(entries);
  const embeds = pages.map((page, i) =>
    new EmbedBuilder()
      .setTitle(
        `Session ${session}${title ? ` — ${title}` : ""}: common mistakes${pages.length > 1 ? ` (${i + 1}/${pages.length})` : ""}`,
      )
      .setColor(0xfee75c)
      .setDescription(page.slice(0, 4000)),
  );
  // One embed per message keeps each well under Discord's 6000-character-per-message limit.
  const [first, ...rest] = embeds;
  await interaction.reply({ embeds: [first!] });
  for (const embed of rest) await interaction.followUp({ embeds: [embed] });
}

async function handleProgress(ctx: Ctx, interaction: ChatInputCommandInteraction<"cached">) {
  const held = ctx.config.roles.badges.filter((b) => {
    const role = interaction.guild.roles.cache.find((r) => r.name === b.name);
    return role && interaction.member.roles.cache.has(role.id);
  });
  const content = held.length
    ? `${e("happy")} You've earned:\n${held.map((b) => `• ${b.name}`).join("\n")}`
    : `${e("thinking")} No badges yet — that's completely normal early in the series. They appear here as soon as George approves a homework submission.`;
  await interaction.reply({ content, ...ephemeral });
}

async function handleBadge(ctx: Ctx, interaction: ChatInputCommandInteraction<"cached">) {
  if (!isInstructor(interaction.member, ctx.config)) {
    await interaction.reply({ content: "Only the Instructor can award badges.", ...ephemeral });
    return;
  }
  const student = interaction.options.getUser("student", true);
  const session = interaction.options.getInteger("session", true);
  const result = await awardBadge({
    guild: interaction.guild,
    config: ctx.config,
    db: ctx.db,
    studentId: student.id,
    session,
    awardedBy: interaction.user.id,
    source: "command",
  });

  const messages: Record<typeof result.status, string> = {
    awarded: `${e("celebrate")} Awarded **${"badge" in result ? result.badge : ""}** to ${student}.`,
    already: `${student} already has that badge.`,
    "no-badge": `No badge is configured for session ${session}.`,
    "no-role": `${e("error")} The role doesn't exist yet — run \`bun run setup --apply\`.`,
    "no-member": `${e("error")} ${student} isn't in the server.`,
    forbidden: `${e("error")} That badge sits above my role. Server Settings → Roles → drag my role above the badge roles.`,
  };
  await interaction.reply({ content: messages[result.status], ...ephemeral, allowedMentions: { parse: [] } });
}

/** Routes every interaction; any failure becomes a friendly message, never a crash. */
export async function handleInteraction(ctx: Ctx, interaction: Interaction) {
  try {
    if (interaction.isButton() && interaction.customId === VERIFY_BUTTON_ID) {
      if (interaction.inCachedGuild()) await handleVerify(ctx, interaction);
      return;
    }
    if (!interaction.isChatInputCommand()) return;
    if (!interaction.inCachedGuild()) {
      await interaction.reply({ content: "Please use me inside the workshop server.", ...ephemeral });
      return;
    }

    switch (interaction.commandName) {
      case "faq":
        return await handleFaq(ctx, interaction);
      case "progress":
        return await handleProgress(ctx, interaction);
      case "badge":
        return await handleBadge(ctx, interaction);
      case "ask":
        return await handleAsk(ctx, interaction);
      case "precheck":
        return await handlePrecheck(ctx, interaction);
      case "recap":
        return await handleInstructorTool(ctx, interaction, "recap");
      case "faq-draft":
        return await handleInstructorTool(ctx, interaction, "faqdraft");
    }
  } catch (error) {
    const content = explainError(error);
    if (!interaction.isRepliable()) return;
    try {
      if (interaction.deferred) await interaction.editReply({ content });
      else if (interaction.replied) await interaction.followUp({ content, ...ephemeral });
      else await interaction.reply({ content, ...ephemeral });
    } catch {
      /* the interaction token may have expired; the error is already logged */
    }
  }
}
