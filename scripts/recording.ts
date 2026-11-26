/**
 * Uploads a session recording to Google Drive and posts the link in Discord.
 * Run it on YOUR PC after a session (the recording is on your computer, not on the server).
 *
 *   bun run recording                          offers the newest files in RECORDINGS_DIR (your OBS folder)
 *   bun run recording "D:\rec\session2.mp4"    a specific file
 *   bun run recording --session 2              say which session (default: the latest one whose date has passed)
 *
 * Options:  --yes (don't ask)   --dry (show the plan, change nothing)   --no-discord (upload only)
 *
 * It needs rclone with a Google Drive remote (see setup.md, "Session recordings"). Files go into
 * one Drive folder that you share once as "Anyone with the link → Viewer"; everything uploaded
 * there inherits that. The link then goes onto the session's kit message in #session-N and into
 * #announcements.
 */
import { REST } from "discord.js";
import { existsSync, statSync } from "node:fs";
import { extname } from "node:path";
import { createInterface } from "node:readline/promises";
import { colorToInt, env, loadServerConfig } from "../src/core/config.ts";
import {
  driveFileName,
  driveFolderUrl,
  driveViewUrl,
  formatBytes,
  joinRemote,
  listRecordings,
  parseDriveFolderId,
  pickSession,
  publishRecording,
  type Recording,
} from "../src/workshop/recording.ts";
import { localDate } from "../src/workshop/sessions.ts";

// ── arguments ────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith("--")).map((a) => a.replace(/^--/, "")));
const sessionArg = (() => {
  const i = argv.indexOf("--session");
  return i >= 0 ? Number(argv[i + 1]) : undefined;
})();
const pathArg = argv.find((a, i) => !a.startsWith("--") && argv[i - 1] !== "--session");
const yes = flags.has("yes");

function fail(message: string): never {
  console.error(`❌ ${message}`);
  process.exit(1);
}

const rl = createInterface({ input: process.stdin, output: process.stdout });
async function ask(question: string): Promise<string> {
  if (!process.stdin.isTTY) fail("This needs an interactive terminal (or pass --yes and a file path).");
  return (await rl.question(question)).trim();
}

// ── rclone ───────────────────────────────────────────────────────────
// A folder you made by hand in Drive (DRIVE_FOLDER): rclone treats it as the root of the remote.
const folderSetting = env.driveFolder();
const driveFolderId = parseDriveFolderId(folderSetting);
if (folderSetting && !driveFolderId)
  fail(`DRIVE_FOLDER in .env isn't a Google Drive folder link or ID: ${folderSetting}`);
const folderArgs = driveFolderId ? ["--drive-root-folder-id", driveFolderId] : [];

async function rclone(args: string[], inherit = false) {
  let proc;
  try {
    proc = Bun.spawn([env.rclonePath(), ...args, ...folderArgs], {
      stdout: inherit ? "inherit" : "pipe",
      stderr: inherit ? "inherit" : "pipe",
      stdin: "inherit",
    });
  } catch {
    fail(
      `Can't run rclone ("${env.rclonePath()}"). Install it (winget install Rclone.Rclone), reopen your terminal, or set RCLONE_PATH in .env to the full path of rclone.exe.`,
    );
  }
  const [out, err] = inherit
    ? ["", ""]
    : [await new Response(proc.stdout).text(), await new Response(proc.stderr).text()];
  return { code: await proc.exited, out, err };
}

async function driveId(path: string): Promise<string | undefined> {
  const r = await rclone(["lsjson", "--stat", path]);
  if (r.code !== 0) return undefined;
  return (JSON.parse(r.out) as { ID?: string }).ID;
}

async function main() {
  const config = loadServerConfig();
  const remote = env.rcloneRemote();
  const remoteName = remote.split(":")[0]!;

  // 1. Which session?
  let number = pickSession(config.sessions, config.timezone, new Date(), sessionArg);
  if (number === undefined && sessionArg !== undefined) fail("--session must be a number from 1 to 10.");
  if (number === undefined) {
    number = Number(await ask("Which session is this recording for? (1-10) "));
    if (!(number >= 1 && number <= 10)) fail("That isn't a session number from 1 to 10.");
  }
  const session = config.sessions.find((s) => s.number === number)!;

  // 2. Which file?
  let recording: Recording;
  if (pathArg) {
    const path = pathArg.replace(/^"|"$/g, "");
    if (!existsSync(path) || !statSync(path).isFile()) fail(`I can't find that file: ${path}`);
    const s = statSync(path);
    recording = { path, name: path.split(/[\\/]/).pop()!, size: s.size, modified: s.mtime };
  } else {
    const dir = env.recordingsDir();
    if (!dir) fail("Give a file path, or set RECORDINGS_DIR in .env to your OBS recordings folder.");
    const recent = listRecordings(dir);
    if (recent.length === 0) fail(`No video files in ${dir}.`);
    console.log(`🎬 Newest recordings in ${dir}:`);
    recent.forEach((r, i) =>
      console.log(`  ${i + 1}. ${r.name}  (${formatBytes(r.size)}, ${r.modified.toLocaleString()})`),
    );
    const answer = yes ? "" : await ask(`Which one? [1-${recent.length}, Enter = 1] `);
    const index = answer === "" ? 0 : Number(answer) - 1;
    const chosen = recent[index];
    if (!chosen) fail("That isn't one of the listed files.");
    recording = chosen;
  }
  const ext = extname(recording.name) || ".mp4";
  if (ext.toLowerCase() === ".mkv")
    console.log("⚠️  .mkv files often don't preview in Drive. Record as MP4 in OBS (Settings → Output), or File → Remux Recordings.");

  // 3. The plan
  // The session's date if it's set, otherwise the day the file was recorded.
  const date = session.date || localDate(recording.modified, config.timezone);
  const name = driveFileName(session, date, ext);
  const dest = joinRemote(remote, name);
  console.log(`\n📼 ${recording.name} (${formatBytes(recording.size)})`);
  console.log(`🎓 Session ${session.number} — ${session.title}`);
  console.log(`☁️  ${dest}`);
  if (driveFolderId) console.log(`📁 Drive folder: ${driveFolderUrl(driveFolderId)}`);
  console.log(flags.has("no-discord") ? "💬 Discord: not posting (--no-discord)" : `💬 Discord: #session-${session.number} and #${config.channels.announcements}`);
  if (flags.has("dry")) return console.log("\n🔍 Dry run: nothing was uploaded or posted.");
  if (!yes && (await ask("\nUpload and post? [y/N] ")).toLowerCase() !== "y") return console.log("Cancelled.");

  // 4. rclone and the Drive folder
  const remotes = await rclone(["listremotes"]);
  if (!remotes.out.split(/\r?\n/).includes(`${remoteName}:`))
    fail(`rclone has no remote called "${remoteName}". Run \`rclone config\` and create it (see setup.md, "Session recordings"), or change RCLONE_REMOTE in .env.`);

  // Your own folder already exists (and you've shared it); otherwise create the default one.
  const folderExisted = driveFolderId ? true : (await rclone(["lsjson", "--stat", remote])).code === 0;
  if (!folderExisted && (await rclone(["mkdir", remote])).code !== 0) fail("Couldn't create the Drive folder.");

  // 5. Upload (resumable; shows progress)
  console.log("\n⬆️  Uploading...");
  if ((await rclone(["copyto", recording.path, dest, "--progress", "--drive-chunk-size", "64M"], true)).code !== 0)
    fail("The upload failed. Run the same command again: it picks up where it stopped.");

  const id = await driveId(dest);
  if (!id) fail("Uploaded, but I couldn't read the file's Drive ID.");
  const url = driveViewUrl(id);
  console.log(`\n✅ Uploaded: ${url}`);

  if (!folderExisted) {
    const folderId = await driveId(remote);
    console.log(
      `\n🔗 I just created the Drive folder${folderId ? `: ${driveFolderUrl(folderId)}` : ""}\n   Open it → Share → General access → "Anyone with the link" → Viewer. Do this ONCE; every recording uploaded there inherits it.`,
    );
  }

  // 6. Discord
  if (flags.has("no-discord")) return;
  const rest = new REST({ version: "10" }).setToken(env.discordToken());
  const result = await publishRecording(rest, {
    guildId: env.guildId(),
    session,
    url,
    color: colorToInt(config.roles.student.color),
    channels: { announcements: config.channels.announcements },
  });
  console.log(
    `💬 #session-${session.number}: ${result.sessionMessage === "kit-updated" ? "added to the session kit" : "posted"}` +
      ` · #${config.channels.announcements}: ${result.announcement}`,
  );
}

main()
  .catch((error) => fail(error instanceof Error ? error.message : String(error)))
  .finally(() => rl.close());
