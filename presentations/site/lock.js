// The lock, with no I/O so it can be tested without a server. Runs inside a Cloudflare Pages Function
// (Workers runtime) and under Bun/Node (tests): only standard Web APIs are used.

export const COOKIE = "jessie_preview";
const TTL_MS = 12 * 60 * 60 * 1000; // a preview pass lasts 12 hours

const encoder = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function hmac(secret, text) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, encoder.encode(text)));
}

/** Compares without stopping at the first difference. */
function sameText(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** A signed, expiring pass: "<expiry ms>.<HMAC of the expiry>". Forging one needs the secret. */
export async function makePreviewPass(secret, now) {
  const expiry = String(now + TTL_MS);
  return `${expiry}.${await hmac(secret, expiry)}`;
}

export async function isValidPreviewPass(secret, pass, now) {
  if (!secret || !pass) return false;
  const [expiry, signature] = pass.split(".");
  if (!/^\d+$/.test(expiry ?? "") || Number(expiry) < now) return false;
  return sameText(signature, await hmac(secret, expiry));
}

export function readCookie(header, name) {
  for (const part of (header ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return undefined;
}

/** `/3/...` → 3. Anything else (the landing page, /_site/..., /sessions.json) is not a deck. */
export function sessionFromPath(pathname) {
  const m = /^\/(\d{1,2})(?:\/|$)/.exec(pathname);
  return m ? Number(m[1]) : null;
}

/** A session with no date never opens. */
export function isOpen(session, now) {
  if (!session?.opensAt) return false;
  const at = Date.parse(session.opensAt);
  return Number.isFinite(at) && now >= at;
}

/**
 * The whole decision for one request.
 *   { action: "pass" }                         let it through (not a deck, an unknown deck, an open deck, or a valid preview pass)
 *   { action: "locked", session }              refuse: it isn't open yet
 *   { action: "grant", pass, redirectTo }      the preview key was right: set the cookie and come back without the key
 */
export async function decide({ url, sessions, now, cookieHeader, previewKey }) {
  const u = new URL(url);
  const n = sessionFromPath(u.pathname);
  if (n === null) return { action: "pass" };
  const session = sessions.find((s) => s.n === n);
  if (!session) return { action: "pass" }; // no such deck: the static host answers 404

  if (previewKey) {
    if (sameText(u.searchParams.get("key") ?? undefined, previewKey)) {
      u.searchParams.delete("key");
      return { action: "grant", pass: await makePreviewPass(previewKey, now), redirectTo: u.pathname + u.search };
    }
    if (await isValidPreviewPass(previewKey, readCookie(cookieHeader, COOKIE), now)) return { action: "pass" };
  }
  return isOpen(session, now) ? { action: "pass" } : { action: "locked", session };
}
