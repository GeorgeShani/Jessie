import { describe, expect, test } from "bun:test";
import { onRequest } from "../functions/_middleware.js";
import { COOKIE, decide, isOpen, isValidPreviewPass, makePreviewPass, readCookie, sessionFromPath } from "../site/lock.js";
import { landingPage, lockedPage } from "../site/pages.js";
import { siteSessions, whenText, zonedToUtc } from "../scripts/sessions.mjs";

const PAST = "2000-01-01T00:00:00.000Z";
const FUTURE = "2999-01-01T00:00:00.000Z";
const sessions = [
  { n: 1, title: "Open one", when: "Tue 17 Nov · 20:00", startsAt: PAST, opensAt: PAST },
  { n: 2, title: "Locked one", when: "Thu 19 Nov · 20:00", startsAt: FUTURE, opensAt: FUTURE },
  { n: 3, title: "No date yet", when: "", startsAt: null, opensAt: null },
];
const NOW = Date.UTC(2026, 10, 13, 12, 0, 0);

describe("paths and times", () => {
  test("only /N/... paths are decks", () => {
    expect(sessionFromPath("/3/")).toBe(3);
    expect(sessionFromPath("/3")).toBe(3);
    expect(sessionFromPath("/3/assets/index-abc.js")).toBe(3);
    expect(sessionFromPath("/12/x")).toBe(12);
    for (const p of ["/", "/index.html", "/sessions.json", "/_site/jessie.css", "/3x/", "/abc/1", "/1.5/"]) expect(sessionFromPath(p)).toBeNull();
  });

  test("a session opens exactly at its opening time, never without one", () => {
    const s = { opensAt: "2026-11-17T16:00:00.000Z" };
    expect(isOpen(s, Date.parse("2026-11-17T15:59:59.999Z"))).toBe(false);
    expect(isOpen(s, Date.parse("2026-11-17T16:00:00.000Z"))).toBe(true);
    expect(isOpen(s, Date.parse("2030-01-01T00:00:00Z"))).toBe(true);
    expect(isOpen({ opensAt: null }, NOW)).toBe(false);
    expect(isOpen({ opensAt: "not a date" }, NOW)).toBe(false);
    expect(isOpen(undefined, NOW)).toBe(false);
  });

  test("wall-clock time in a time zone becomes the right instant", () => {
    expect(new Date(zonedToUtc("2026-11-17", "20:00", "Asia/Tbilisi")).toISOString()).toBe("2026-11-17T16:00:00.000Z");
    expect(new Date(zonedToUtc("2026-07-01", "12:00", "Europe/Berlin")).toISOString()).toBe("2026-07-01T10:00:00.000Z"); // summer time
    expect(new Date(zonedToUtc("2026-01-01", "12:00", "Europe/Berlin")).toISOString()).toBe("2026-01-01T11:00:00.000Z"); // winter time
    expect(new Date(zonedToUtc("2026-11-17", undefined, "Asia/Tbilisi")).toISOString()).toBe("2026-11-16T20:00:00.000Z"); // no time: midnight
  });

  test("the sessions the site publishes come from the bot's config", () => {
    const all = siteSessions();
    expect(all).toHaveLength(10);
    expect(all[0]).toMatchObject({ n: 1, startsAt: "2026-11-17T16:00:00.000Z", opensAt: "2026-11-17T16:00:00.000Z" });
    expect(siteSessions({ leadMinutes: 10 })[0].opensAt).toBe("2026-11-17T15:50:00.000Z");
    expect(whenText({ date: "2026-11-17", time: "20:00" })).toBe("Tue 17 Nov · 20:00");
    expect(whenText({ date: "2026-11-17" })).toBe("Tue 17 Nov");
    expect(whenText({ date: "" })).toBe("");
  });
});

describe("decide", () => {
  const ask = (path, extra = {}) => decide({ url: `https://slides.example${path}`, sessions, now: NOW, previewKey: "s3cret", ...extra });

  test("pages that aren't decks pass through", async () => {
    for (const p of ["/", "/_site/jessie.css", "/sessions.json"]) expect((await ask(p)).action).toBe("pass");
  });
  test("an open deck passes, a deck that doesn't exist passes (the host answers 404)", async () => {
    expect((await ask("/1/")).action).toBe("pass");
    expect((await ask("/1/assets/app.js")).action).toBe("pass");
    expect((await ask("/9/")).action).toBe("pass");
  });
  test("a deck that hasn't started is locked, including every file inside it", async () => {
    for (const p of ["/2/", "/2/3", "/2/assets/index-abc.js", "/2/index.html"]) {
      const v = await ask(p);
      expect(v.action).toBe("locked");
      expect(v.session.n).toBe(2);
    }
  });
  test("a deck with no date stays locked", async () => {
    expect((await ask("/3/")).action).toBe("locked");
  });

  test("the right preview key grants a pass and comes back without the key", async () => {
    const v = await ask("/2/5?key=s3cret&clicks=2");
    expect(v.action).toBe("grant");
    expect(v.redirectTo).toBe("/2/5?clicks=2");
    expect(await isValidPreviewPass("s3cret", v.pass, NOW)).toBe(true);
  });
  test("a wrong or missing key does nothing", async () => {
    expect((await ask("/2/?key=nope")).action).toBe("locked");
    expect((await ask("/2/?key=")).action).toBe("locked");
    expect((await ask("/2/?key=s3cre")).action).toBe("locked");
  });
  test("with no key configured, no key works", async () => {
    expect((await ask("/2/?key=s3cret", { previewKey: undefined })).action).toBe("locked");
    expect((await ask("/2/?key=", { previewKey: "" })).action).toBe("locked");
  });
  test("a valid pass cookie lets you in; expired, tampered or foreign ones don't", async () => {
    const pass = await makePreviewPass("s3cret", NOW);
    const withCookie = (value) => ask("/2/", { cookieHeader: `a=b; ${COOKIE}=${value}; c=d` });
    expect((await withCookie(pass)).action).toBe("pass");
    expect((await withCookie(await makePreviewPass("s3cret", NOW - 13 * 3600e3))).action).toBe("locked"); // 12h pass, issued 13h ago
    expect((await withCookie(pass.slice(0, -1) + (pass.endsWith("0") ? "1" : "0"))).action).toBe("locked");
    expect((await withCookie(await makePreviewPass("another-secret", NOW))).action).toBe("locked");
    expect((await withCookie("garbage")).action).toBe("locked");
  });
  test("a pass only matters for decks that are locked", async () => {
    expect((await ask("/1/", { cookieHeader: "x=y" })).action).toBe("pass");
  });
  test("cookies are read by name", () => {
    expect(readCookie("a=1; jessie_preview=abc.def; b=2", "jessie_preview")).toBe("abc.def");
    expect(readCookie("a=1", "jessie_preview")).toBeUndefined();
    expect(readCookie(null, "x")).toBeUndefined();
  });
});

describe("the Pages Function", () => {
  const fakeEnv = (list = sessions, extra = {}) => ({
    PREVIEW_KEY: "s3cret",
    ...extra,
    ASSETS: {
      fetch: async (u) => {
        const path = new URL(u).pathname;
        if (path === "/sessions.json") return list ? Response.json(list) : new Response("nope", { status: 500 });
        return new Response(`asset ${path}`, { status: 200 });
      },
    },
  });
  const run = (path, { env = fakeEnv(), next, headers = {} } = {}) =>
    onRequest({ request: new Request(`https://slides.example${path}`, { headers }), env, next: next ?? (async () => new Response("static")) });

  test("non-deck requests go straight to the static files", async () => {
    expect(await (await run("/")).text()).toBe("static");
    expect(await (await run("/_site/site.css")).text()).toBe("static");
  });
  test("a locked deck gets a 403 'not yet' page that is never cached", async () => {
    const res = await run("/2/assets/index.js");
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("content-type")).toContain("text/html");
    const html = await res.text();
    expect(html).toContain("Locked one");
    expect(html).not.toBe("static");
  });
  test("an open deck is served", async () => {
    const res = await run("/1/");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("static");
  });
  test("deck routes without a file fall back to the deck's index", async () => {
    const res = await run("/1/4", { next: async () => new Response("missing", { status: 404 }) });
    expect(await res.text()).toBe("asset /1/");
    const file = await run("/1/assets/missing.js", { next: async () => new Response("missing", { status: 404 }) });
    expect(file.status).toBe(404); // a missing FILE stays a 404
  });
  test("the preview key sets an HttpOnly cookie and redirects without the key", async () => {
    const res = await run("/2/?key=s3cret");
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("/2/");
    const cookie = res.headers.get("set-cookie");
    expect(cookie).toContain(`${COOKIE}=`);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Secure/);
    // ...and that cookie then opens the deck
    const value = /jessie_preview=([^;]+)/.exec(cookie)[1];
    const next = await run("/2/", { headers: { cookie: `${COOKIE}=${value}` } });
    expect(next.status).toBe(200);
  });
  test("if the session list can't be read it fails closed", async () => {
    const res = await run("/1/", { env: fakeEnv(null) });
    expect(res.status).toBe(503);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const notList = await run("/1/", { env: { ...fakeEnv(), ASSETS: { fetch: async () => Response.json({ not: "a list" }) } } });
    expect(notList.status).toBe(503);
  });
});

describe("pages", () => {
  test("the locked page names the session, shows the time, and escapes everything", () => {
    const html = lockedPage({ n: 4, title: "<b>HTTP</b> & more", when: "Thu 26 Nov · 20:00", opensAt: FUTURE });
    expect(html).toContain("Session 4");
    expect(html).toContain("&lt;b&gt;HTTP&lt;/b&gt; &amp; more");
    expect(html).not.toContain("<b>HTTP</b>");
    expect(html).toContain("Thu 26 Nov · 20:00");
    expect(html).toContain(`data-opens="${FUTURE}"`);
    expect(html).toContain('href="/"');
  });
  test("an undated session says so instead of counting down", () => {
    const html = lockedPage({ n: 3, title: "TBD", when: "", opensAt: null });
    expect(html).toContain("doesn't have a date yet");
    expect(html).not.toContain('data-opens="');
  });
  test("the landing page lists every session", () => {
    const html = landingPage(siteSessions());
    expect((html.match(/class="card j-panel"/g) ?? []).length).toBe(10);
    expect(html).toContain("What Node.js Actually Is");
    expect(html).toContain("Tue 17 Nov · 20:00");
  });
});
