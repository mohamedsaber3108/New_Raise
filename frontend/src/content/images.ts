// Every picture of the brand set, keyed by file name without extension (e.g. "pyramids").
const files = import.meta.glob("../assets/brand/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

const byName: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
  byName[path.replace(/^.*\//, "").replace(/\.webp$/, "")] = url;
}

/** URL of a brand picture. Returns an empty string for an unknown name so a typo never breaks a page. */
export const img = (name: string): string => byName[name] ?? "";
