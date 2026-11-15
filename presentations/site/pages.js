// HTML for the pages that are not decks: the "not yet" page (made by the Function) and, at build time, the landing page.
// Plain strings and standard APIs only, so this runs in the Workers runtime as well as under Node/Bun.

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const head = (title) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<link rel="icon" type="image/png" href="/_site/img/favicon.png">
<link rel="stylesheet" href="/_site/jessie.css">
<link rel="stylesheet" href="/_site/site.css">
</head>`;

/** Counts down to `data-opens` and reloads the moment it passes. The server is still the one that decides. */
const countdownScript = `<script>
(() => {
  const el = document.querySelector("[data-opens]");
  if (!el || !el.dataset.opens) return;
  const at = Date.parse(el.dataset.opens);
  const out = document.querySelector("[data-countdown]");
  const tick = () => {
    const left = at - Date.now();
    if (left <= 0) { location.reload(); return; }
    const s = Math.floor(left / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    out.textContent = (d ? d + "d " : "") + (d || h ? h + "h " : "") + m + "m " + String(sec).padStart(2, "0") + "s";
  };
  tick();
  setInterval(tick, 1000);
})();
</script>`;

/** What a student sees before a session starts. */
export function lockedPage(session, now = Date.now()) {
  const title = `Session ${session.n} · ${session.title}`;
  const dated = Boolean(session.opensAt);
  return `${head(`${title} — not open yet`)}
<body class="j-root page">
<main class="locked">
  <div class="art"><div class="bubble">Not yet!</div><img class="j-mascot j-bob" src="/_site/img/jessie-thinking.png" alt=""></div>
  <section>
    <p class="j-kicker">Session ${esc(session.n)}</p>
    <h1 class="j-title">${esc(session.title)}</h1>
    ${
      dated
        ? `<p class="lead">These slides open when the session starts${session.when ? `: <b>${esc(session.when)}</b>` : ""}.</p>
    <p class="count" data-opens="${esc(session.opensAt)}">Opens in <span data-countdown>...</span></p>`
        : `<p class="lead">This session doesn't have a date yet. Watch <b>#announcements</b> on Discord.</p>`
    }
    <p><a class="j-btn back" href="/">← All sessions</a></p>
  </section>
</main>
${countdownScript}
</body>
</html>`;
}

/** The front page: ten cards, each locked or open. Built once; the clock only decorates it (the Function enforces the lock). */
export function landingPage(sessions) {
  const cards = sessions
    .map(
      (s) => `<li class="card j-panel" data-n="${esc(s.n)}" data-opens="${esc(s.opensAt ?? "")}">
  <span class="num">${esc(s.n)}</span>
  <div class="info"><h2>${esc(s.title)}</h2><p class="when">${esc(s.when || "Date to be announced")}</p></div>
  <span class="state j-chip">...</span>
</li>`,
    )
    .join("\n");
  return `${head("Node.js workshop slides")}
<body class="j-root page">
<main class="landing">
  <header>
    <img class="j-mascot j-bob" src="/_site/img/jessie-js.png" alt="">
    <div>
      <p class="j-kicker">Node.js · JavaScript on the server</p>
      <h1 class="j-title">Workshop slides</h1>
      <p class="lead">Each session's slides open when the session starts.</p>
    </div>
  </header>
  <ol class="cards">
${cards}
  </ol>
</main>
<script>
(() => {
  const fmt = (ms) => { const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return (d ? d + "d " : "") + (d || h ? h + "h " : "") + m + "m"; };
  const paint = () => {
    for (const card of document.querySelectorAll(".card")) {
      const opens = card.dataset.opens ? Date.parse(card.dataset.opens) : NaN;
      const state = card.querySelector(".state");
      const open = Number.isFinite(opens) && Date.now() >= opens;
      card.classList.toggle("open", open);
      if (open) {
        state.textContent = "Open ▶";
        if (!card.querySelector("a")) {
          const a = document.createElement("a");
          a.href = "/" + card.dataset.n + "/";
          a.className = "cover";
          a.setAttribute("aria-label", "Open session " + card.dataset.n);
          card.appendChild(a);
        }
      } else state.textContent = Number.isFinite(opens) ? "Opens in " + fmt(opens - Date.now()) : "Soon";
    }
  };
  paint();
  setInterval(paint, 30000);
})();
</script>
</body>
</html>`;
}
