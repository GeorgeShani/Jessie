// Runs in front of every request to the site (see _routes.json). Decks under /1/ ... /10/ are refused
// until their session starts; everything else (the landing page, /_site/..., /sessions.json) passes straight through.
import { COOKIE, decide, sessionFromPath } from "../site/lock.js";
import { lockedPage } from "../site/pages.js";

const noStore = { "cache-control": "no-store", "x-robots-tag": "noindex" };

async function loadSessions(env, url) {
  const res = await env.ASSETS.fetch(new URL("/sessions.json", url));
  if (!res.ok) throw new Error(`sessions.json: ${res.status}`);
  const sessions = await res.json();
  if (!Array.isArray(sessions)) throw new Error("sessions.json is not a list");
  return sessions;
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const n = sessionFromPath(url.pathname);
  if (n === null) return context.next();

  let sessions;
  try {
    sessions = await loadSessions(env, url);
  } catch (error) {
    // If we can't tell whether a deck is open, it is not: fail closed.
    return new Response("The slides are temporarily unavailable.", { status: 503, headers: { ...noStore, "content-type": "text/plain; charset=utf-8" } });
  }

  const now = Date.now();
  const verdict = await decide({ url: request.url, sessions, now, cookieHeader: request.headers.get("cookie"), previewKey: env.PREVIEW_KEY });

  if (verdict.action === "grant") {
    return new Response(null, {
      status: 302,
      headers: {
        ...noStore,
        location: verdict.redirectTo,
        "set-cookie": `${COOKIE}=${verdict.pass}; Path=/; Max-Age=43200; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  }
  if (verdict.action === "locked") {
    return new Response(lockedPage(verdict.session, now), { status: 403, headers: { ...noStore, "content-type": "text/html; charset=utf-8" } });
  }

  const res = await context.next();
  // A deck is a single-page app: /3/2 has no file of its own, so serve the deck's index for it.
  if (res.status === 404 && !/\.[a-z0-9]+$/i.test(url.pathname)) return env.ASSETS.fetch(new URL(`/${n}/`, url));
  return res;
}
