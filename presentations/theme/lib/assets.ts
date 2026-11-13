// Jessie's art goes through the bundler (hashed file names, no copying into public/ folders).
const files = import.meta.glob("../assets/mascot/*.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

/** `mascotUrl("thinking")` → her thinking pose; `mascotUrl("tsu-seal")` → the university seal. */
export function mascotUrl(name: string): string {
  const url = files[`../assets/mascot/jessie-${name}.png`] ?? files[`../assets/mascot/${name}.png`];
  if (!url) throw new Error(`No mascot art called "${name}". Have: ${Object.keys(files).join(", ")}`);
  return url;
}
