const ICONS: Record<string, string> = {
  "+": "➕",
  "~": "✏️",
  "-": "🗑️",
  "!": "⚠️",
  "·": "💤",
};

/** `+ role "X"` → `➕ role "X"`. The plain symbols stay in the data; emojis are only for display. */
export function decorateLine(line: string): string {
  const icon = ICONS[line[0] ?? ""];
  return icon ? `${icon} ${line.slice(1).trimStart()}` : line;
}

/** Counts what a run did: real changes (`+`, `~`, `-`), warnings (`!`) and informational lines (`·`). */
export function summarize(lines: string[]) {
  const count = (symbol: string) => lines.filter((l) => l.startsWith(symbol)).length;
  return {
    changes: count("+") + count("~") + count("-"),
    warnings: count("!"),
    info: count("·"),
  };
}
