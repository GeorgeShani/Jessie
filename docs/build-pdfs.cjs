/**
 * Builds the PDFs of the student-facing documents in this folder.
 *
 * Usage (from the repository root):   node docs/build-pdfs.cjs [name ...]
 *   no arguments: every document in FILES below
 *   with names:   only those, for example `node docs/build-pdfs.cjs nodejs-syllabus-KA`
 *
 * How it works: markdown-it (taken from presentations/node_modules) renders the
 * markdown to an HTML page with print CSS (A4, Georgian-capable fonts), and
 * Microsoft Edge in headless mode prints that page to PDF. Edge needs a fresh
 * --user-data-dir, otherwise it exits without writing anything. The temporary
 * HTML and the profile folder live in the OS temp folder and are removed.
 */
const { createRequire } = require("node:module");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const FILES = ["nodejs-syllabus-EN", "nodejs-syllabus-KA"];
const EDGE_PATHS = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
];

const requireFromPresentations = createRequire(path.join(__dirname, "..", "presentations", "package.json"));
const MarkdownIt = requireFromPresentations("markdown-it");
const md = new MarkdownIt({ html: true, linkify: true });

const edge = EDGE_PATHS.find((p) => fs.existsSync(p));
if (!edge) throw new Error("Microsoft Edge was not found");

const CSS = `
@page { size: A4; margin: 17mm 16mm; }
body { font-family: "Segoe UI", Sylfaen, "Noto Sans Georgian", Arial, sans-serif; font-size: 10.5pt; line-height: 1.5; color: #1a1a1a; }
h1, h2, h3, h4 { break-after: avoid; line-height: 1.25; }
h1 { font-size: 20pt; } h2 { font-size: 15pt; margin-top: 1.4em; border-bottom: 1px solid #ccc; padding-bottom: 2px; }
h3 { font-size: 12.5pt; }
code, pre { font-family: Consolas, "Courier New", monospace; font-size: 9.5pt; }
code { background: #f1f1f1; padding: 0 3px; border-radius: 3px; }
pre { background: #f6f6f6; border: 1px solid #ddd; border-radius: 4px; padding: 8px 10px; white-space: pre-wrap; break-inside: avoid; }
pre code { background: none; padding: 0; }
table { border-collapse: collapse; width: 100%; margin: 0.8em 0; }
th, td { border: 1px solid #bbb; padding: 4px 7px; vertical-align: top; text-align: left; }
th { background: #eef1f5; }
tr { break-inside: avoid; }
blockquote { border-left: 3px solid #bbb; margin-left: 0; padding-left: 12px; color: #444; }
a { color: #0b5ea8; text-decoration: none; }
`;

const names = process.argv.slice(2).length ? process.argv.slice(2) : FILES;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "build-pdfs-"));
try {
  for (const name of names) {
    const src = path.join(__dirname, `${name}.md`);
    const out = path.join(__dirname, `${name}.pdf`);
    const html = path.join(tmp, `${name}.html`);
    const body = md.render(fs.readFileSync(src, "utf8"));
    fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><title>${name}</title><style>${CSS}</style></head><body>${body}</body></html>`);
    execFileSync(edge, [
      "--headless=new", "--no-first-run", `--user-data-dir=${path.join(tmp, "profile-" + name)}`,
      "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${out}`,
      "file:///" + html.replace(/\\/g, "/"),
    ], { stdio: "ignore", timeout: 120000 });
    const pdf = fs.readFileSync(out);
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    console.log(`${name}.pdf: ${Math.round(pdf.length / 1024)} KB, ${pages} pages`);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
