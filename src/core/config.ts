import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const projectRoot = root;

// ───────────────────────── environment ─────────────────────────

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name} in .env (see .env.example).`);
  return value;
}

const optional = (name: string, fallback: string) =>
  process.env[name]?.trim() || fallback;

export type Effort = "low" | "medium" | "high";

/** Read lazily so tests and the emoji script can import modules without a full .env. */
export const env = {
  discordToken: () => required("DISCORD_BOT_TOKEN"),
  guildId: () => required("DISCORD_GUILD_ID"),
  openAiKey: () => process.env.OPENAI_API_KEY?.trim() || undefined,
  githubToken: () => process.env.GITHUB_TOKEN?.trim() || undefined,
  model: () => optional("OPENAI_MODEL", "gpt-6.1-sol"),
  effort: () => optional("OPENAI_REASONING_EFFORT", "low") as Effort,
  aiDailyLimit: () => Number(optional("AI_DAILY_LIMIT", "15")),
  aiCooldownSeconds: () => Number(optional("AI_COOLDOWN_SECONDS", "8")),
  /** Where OBS saves recordings; `bun run recording` offers the newest files from here. */
  recordingsDir: () => process.env.RECORDINGS_DIR?.trim() || undefined,
  /** rclone destination for recordings: `<remote name>:<folder>`. */
  rcloneRemote: () => optional("RCLONE_REMOTE", "gdrive:Node.js Workshop recordings"),
  /** A Google Drive folder you made by hand: its link or ID. Recordings go straight into it. */
  driveFolder: () => process.env.DRIVE_FOLDER?.trim() || undefined,
  /** Full path to rclone.exe if it isn't on your PATH. */
  rclonePath: () => optional("RCLONE_PATH", "rclone"),
  /**
   * Optional USD per 1M tokens, only so /usage can show a rough cost. Both must be set;
   * check your provider's price page, they change.
   */
  aiPrices: () => {
    const input = Number(process.env.AI_PRICE_INPUT_PER_M);
    const output = Number(process.env.AI_PRICE_OUTPUT_PER_M);
    return input > 0 && output > 0 ? { inputPerM: input, outputPerM: output } : undefined;
  },
  dataDir: () => resolve(optional("DATA_DIR", join(root, "data"))),
};

// ─────────────────────── server config (JSON) ───────────────────────

export const EMOJI_KEYS = [
  "thinking",
  "happy",
  "coding",
  "celebrate",
  "error",
  "wave",
  "sad",
  "sleepy",
  "trophy",
  "rocket",
  "searching",
  "thumbsUp",
  "lightbulb",
  "oops",
  "bug",
] as const;
export type EmojiKey = (typeof EMOJI_KEYS)[number];

const channelSchema = z.object({
  /** Plain name. The code looks channels up by this; the emoji is decoration only. */
  name: z.string().min(1),
  /** Unicode emoji shown in front of the name (custom emojis can't be used in channel names). */
  emoji: z.string().optional(),
  type: z.enum(["text", "voice", "forum"]),
  readOnly: z.boolean().optional(),
  staffOnly: z.boolean().optional(),
  /** Hidden from @everyone; students (everyone who has joined) and staff see it. Used for the Collab Room. */
  membersOnly: z.boolean().optional(),
  topic: z.string().optional(),
});

const categorySchema = z.object({
  name: z.string().min(1),
  emoji: z.string().optional(),
  channels: z.array(channelSchema).min(1),
});

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "use a hex colour like #3498DB");
const roleSchema = z.object({
  name: z.string().min(1),
  color: hexColor,
  /** Show members with this role in their own group in the member list. */
  hoist: z.boolean().optional(),
});

const sessionSchema = z.object({
  number: z.number().int().min(1).max(10),
  /** Optional and unused by the bot now (sessions are twice a week); old configs may still carry it. */
  week: z.number().int().optional(),
  title: z.string(),
  date: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "use YYYY-MM-DD or leave empty"),
  time: z
    .string()
    .regex(/^(\d{2}:\d{2})?$/, "use HH:MM or leave empty")
    .optional(),
});

export const serverConfigSchema = z.object({
  timezone: z.string().min(1),
  reminderHour: z.number().int().min(0).max(23),
  /** The session kit posts this many minutes after the session's start `time`... */
  kitDelayMinutes: z.number().int().min(0).max(600).default(100),
  /** ...or at this local hour when the session has no `time`. */
  kitHour: z.number().int().min(0).max(23).default(20),
  roles: z.object({
    instructor: roleSchema,
    /** Given automatically to everyone who joins; it is what lets them post and speak. */
    student: roleSchema,
    bot: roleSchema,
    badges: z.array(roleSchema.extend({ id: z.string().regex(/^s(?:10|[1-9])$/) })).min(1),
    /** Given automatically to a student who holds every badge above. */
    graduate: roleSchema,
  }),
  channels: z.object({
    announcements: z.string().min(1),
    generalChat: z.string().min(1),
    homework: z.string().min(1),
    instructorNotes: z.string().min(1),
  }),
  categories: z.array(categorySchema).min(1),
  startHere: z.object({
    channel: z.string().min(1),
    title: z.string(),
    message: z.string(),
    /** Shown as a "Collab Room" field on the same embed, one bullet per rule. */
    collabRules: z.array(z.string().min(1)).optional(),
  }),
  emojis: z.object(
    Object.fromEntries(
      EMOJI_KEYS.map((k) => [k, z.array(z.string().min(1)).min(1)]),
    ) as Record<EmojiKey, z.ZodArray<z.ZodString>>,
  ),
  sessions: z.array(sessionSchema).min(1),
});

export type ServerConfig = z.infer<typeof serverConfigSchema>;
export type ChannelConfig = z.infer<typeof channelSchema>;
export type CategoryConfig = z.infer<typeof categorySchema>;
export type SessionInfo = z.infer<typeof sessionSchema>;

/** Throws a readable error listing every problem in the JSON. */
export function parseServerConfig(raw: unknown): ServerConfig {
  const result = serverConfigSchema.safeParse(raw);
  if (!result.success) {
    const lines = result.error.issues.map(
      (i) => `  • ${i.path.join(".") || "(root)"}: ${i.message}`,
    );
    throw new Error(`config/server-config.json is invalid:\n${lines.join("\n")}`);
  }
  return result.data;
}

const readJson = (relative: string): unknown =>
  JSON.parse(readFileSync(join(root, relative), "utf-8"));

export function loadServerConfig(): ServerConfig {
  return parseServerConfig(readJson("config/server-config.json"));
}

const faqSchema = z.record(
  z.string().regex(/^(?:10|[1-9])$/),
  z.array(z.object({ mistake: z.string(), answer: z.string() })),
);
export type Faq = z.infer<typeof faqSchema>;

export function loadFaq(): Faq {
  return faqSchema.parse(readJson("config/faq.json"));
}

export type RoleSpec = z.infer<typeof roleSchema>;

/** "#3498DB" → 0x3498db, the number Discord wants. */
export const colorToInt = (hex: string) => Number.parseInt(hex.slice(1), 16);

/** Badge role name for a session number, e.g. 3 → "S3 · Module Builder". */
export function badgeNameFor(config: ServerConfig, session: number) {
  return config.roles.badges.find((b) => b.id === `s${session}`)?.name;
}
