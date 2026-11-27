import {
  InteractionContextType,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";

const session = (o: import("discord.js").SlashCommandIntegerOption, text = "Session number (1-10)") =>
  o.setName("session").setDescription(text).setMinValue(1).setMaxValue(10);

/**
 * Slash commands, guild-only. The Instructor-only ones are also hidden from other
 * members via default permissions, but the real check is in code (isInstructor).
 */
export const commands = [
  new SlashCommandBuilder()
    .setName("faq")
    .setDescription("Common mistakes for a session")
    .addIntegerOption((o) => session(o).setRequired(true)),

  new SlashCommandBuilder()
    .setName("progress")
    .setDescription("Privately show the session badges you've earned"),

  new SlashCommandBuilder()
    .setName("ask")
    .setDescription("Ask Jessie a Node.js question (English or Georgian)")
    .addStringOption((o) =>
      o.setName("question").setDescription("Your question").setRequired(true).setMaxLength(1500),
    )
    .addIntegerOption((o) => session(o, "Which session is it about? (optional)"))
    .addBooleanOption((o) =>
      o.setName("private").setDescription("Only you see the answer"),
    ),

  new SlashCommandBuilder()
    .setName("precheck")
    .setDescription("Quick, non-binding feedback on your homework repository (only you see it)")
    .addIntegerOption((o) => session(o, "Which session's homework?").setRequired(true))
    .addStringOption((o) =>
      o
        .setName("repo")
        .setDescription("Link to your PUBLIC GitHub repository")
        .setRequired(true)
        .setMaxLength(300),
    ),

  new SlashCommandBuilder()
    .setName("badge")
    .setDescription("Manually award a session badge (Instructor)")
    .addUserOption((o) => o.setName("student").setDescription("The student").setRequired(true))
    .addIntegerOption((o) => session(o).setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  new SlashCommandBuilder()
    .setName("recap")
    .setDescription("Summarize a session's text channel into #instructor-notes (Instructor)")
    .addIntegerOption((o) => session(o).setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName("faq-draft")
    .setDescription("Draft FAQ entries from a session's channel into #instructor-notes (Instructor)")
    .addIntegerOption((o) => session(o).setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName("homework")
    .setDescription("Show a session's homework and when it counts as done (only you see it)")
    .addIntegerOption((o) => session(o).setRequired(true)),

  new SlashCommandBuilder()
    .setName("kit")
    .setDescription("Post a session's kit (idea, homework, done-when) in its channel now (Instructor)")
    .addIntegerOption((o) => session(o).setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName("pending")
    .setDescription("List homework submissions still waiting for your ✅ (Instructor)")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName("draft-feedback")
    .setDescription("Draft feedback for the homework post you're in, into #instructor-notes (Instructor)")
    .addIntegerOption((o) => session(o, "Session (only if the post doesn't say)"))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName("usage")
    .setDescription("AI requests and tokens: today, recent days, and who (Instructor)")
    .addIntegerOption((o) =>
      o.setName("days").setDescription("How many days to show (1-30, default 7)").setMinValue(1).setMaxValue(30),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
].map((c) => c.setContexts(InteractionContextType.Guild).toJSON());
