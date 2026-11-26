import { env } from "../core/config.ts";

/**
 * Read-only access to PUBLIC GitHub repositories, for the homework pre-check.
 * Only api.github.com and raw.githubusercontent.com are ever contacted, owner and
 * repo names are validated first, and nothing fetched is ever executed.
 */

export type RepoRef = { owner: string; repo: string };

const NAME = /^[A-Za-z0-9_.-]{1,100}$/;

/** Extracts owner/repo from a github.com URL ("https://github.com/o/r", ".../r.git", ".../r/tree/main"). */
export function parseRepoUrl(text: string): RepoRef | undefined {
  const m = /https?:\/\/(?:www\.)?github\.com\/([^/\s]+)\/([^/\s#?)>\]]+)/i.exec(text);
  if (!m) return undefined;
  const owner = m[1]!;
  const repo = m[2]!.replace(/\.git$/i, "");
  if (!NAME.test(owner) || !NAME.test(repo)) return undefined;
  return { owner, repo };
}

const SKIP_DIRS = /(^|\/)(node_modules|\.git|dist|build|coverage|\.next|\.cache)(\/|$)/;
const SKIP_FILES =
  /(^|\/)(\.env(?!\.(example|sample)$)(\..*)?|package-lock\.json|bun\.lockb?|yarn\.lock|pnpm-lock\.yaml|.*\.(png|jpe?g|gif|webp|ico|pdf|zip|gz|mp4|woff2?|ttf|sqlite|db))$/i;

/** Whether a repo path is worth showing the model (and safe to: never `.env`). */
export function isReadablePath(path: string): boolean {
  return !SKIP_DIRS.test(path) && !SKIP_FILES.test(path);
}

const MAX_FILE_BYTES = 40_000;
const MAX_TREE_ENTRIES = 200;

function headers(): Record<string, string> {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "jessie-workshop-bot",
  };
  const token = env.githubToken();
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: headers(), signal: AbortSignal.timeout(10_000) });
  if (res.status === 404)
    throw new Error("Repository not found — is it public?");
  if (res.status === 403 || res.status === 429)
    throw new Error("GitHub is rate-limiting me right now. Try again later.");
  if (!res.ok) throw new Error(`GitHub returned ${res.status}.`);
  return (await res.json()) as T;
}

export async function listRepoFiles(ref: RepoRef): Promise<{
  branch: string;
  files: { path: string; size: number }[];
  truncated: boolean;
}> {
  const base = `https://api.github.com/repos/${ref.owner}/${ref.repo}`;
  const info = await getJson<{ default_branch: string }>(base);
  const tree = await getJson<{
    tree: { path: string; type: string; size?: number }[];
  }>(`${base}/git/trees/${encodeURIComponent(info.default_branch)}?recursive=1`);
  const files = tree.tree
    .filter((t) => t.type === "blob" && isReadablePath(t.path))
    .map((t) => ({ path: t.path, size: t.size ?? 0 }));
  return {
    branch: info.default_branch,
    files: files.slice(0, MAX_TREE_ENTRIES),
    truncated: files.length > MAX_TREE_ENTRIES,
  };
}

export async function readRepoFile(
  ref: RepoRef,
  branch: string,
  path: string,
): Promise<string> {
  if (!isReadablePath(path)) throw new Error("That file isn't readable.");
  const url = `https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/${encodeURIComponent(branch)}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
  const res = await fetch(url, { headers: headers(), signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`Could not read ${path} (${res.status}).`);
  const text = await res.text();
  return text.length > MAX_FILE_BYTES
    ? `${text.slice(0, MAX_FILE_BYTES)}\n...[truncated at ${MAX_FILE_BYTES} characters]`
    : text;
}
