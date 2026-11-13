// Everything around the decks that makes them a site: the session times the lock reads, the landing page,
// the shared look for the non-deck pages, and the routing and header files Cloudflare Pages understands.
import { copyFileSync, cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { landingPage } from "../site/pages.js";
import { root, siteSessions } from "./sessions.mjs";

const font = (pkg, file) => join(root, "node_modules", "@fontsource", pkg, "files", file);

export function buildSite(dist = join(root, "dist")) {
  const leadMinutes = Number(process.env.UNLOCK_LEAD_MINUTES ?? 0) || 0;
  const sessions = siteSessions({ leadMinutes });
  mkdirSync(join(dist, "_site", "fonts"), { recursive: true });
  mkdirSync(join(dist, "_site", "img"), { recursive: true });

  // What the lock reads. Public on purpose: titles and times aren't secret, and the decks themselves are what's locked.
  writeFileSync(join(dist, "sessions.json"), JSON.stringify(sessions, null, 2));
  writeFileSync(join(dist, "index.html"), landingPage(sessions));

  copyFileSync(join(root, "theme", "styles", "jessie.css"), join(dist, "_site", "jessie.css"));
  copyFileSync(join(root, "site", "site.css"), join(dist, "_site", "site.css"));
  for (const f of ["pixelify-sans-latin-400-normal.woff2", "pixelify-sans-latin-700-normal.woff2"]) copyFileSync(font("pixelify-sans", f), join(dist, "_site", "fonts", f));
  for (const f of ["nunito-latin-400-normal.woff2", "nunito-latin-800-normal.woff2"]) copyFileSync(font("nunito", f), join(dist, "_site", "fonts", f));
  const art = join(root, "theme", "assets");
  for (const pose of ["js", "thinking", "waving"]) copyFileSync(join(art, "mascot", `jessie-${pose}.png`), join(dist, "_site", "img", `jessie-${pose}.png`));
  copyFileSync(join(art, "favicon.png"), join(dist, "_site", "img", "favicon.png"));

  // Run the Function for every deck request, but not for the static pieces that are always public.
  writeFileSync(join(dist, "_routes.json"), JSON.stringify({ version: 1, include: ["/*"], exclude: ["/_site/*", "/sessions.json"] }, null, 2));
  writeFileSync(join(dist, "_headers"), "/*\n  X-Robots-Tag: noindex\n  Referrer-Policy: same-origin\n");

  return { sessions, leadMinutes };
}

if (import.meta.url === `file:///${process.argv[1].replaceAll("\\", "/")}`) {
  const { sessions } = buildSite();
  console.log(`Site files written to dist/ for ${sessions.length} sessions.`);
}
