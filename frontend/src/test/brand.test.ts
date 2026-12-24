import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { TRACKS } from "@/content/apply";
import { cities, home, nav, pages, phases, privacy } from "@/content/site";
import type { Text } from "@/i18n/text";

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const SRC = resolve(__dirname, "..");
// Built from pieces so this file does not contain the name it searches for.
const OTHER_EVENT = new RegExp(["rai", "se\\s?sum", "mit|rai", "se\\.com"].join(""), "i");

describe("brand cleanup", () => {
  it("has no trace of the other event's name in the source", () => {
    const hits = walk(SRC)
      .filter((f) => /\.(ts|tsx|css|html)$/.test(f) && !f.endsWith("brand.test.ts"))
      .filter((f) => OTHER_EVENT.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });
  it("has no claims or people from the old site", () => {
    const banned = /\b5,000\b|٥٠٠٠|150 speakers|200 million|\b40 countries\b|Ahmed Al-Rashid|Sarah Chen|Omar Hassan|1234 5678|Mamsha/i;
    const hits = walk(SRC)
      .filter((f) => /\.(ts|tsx)$/.test(f) && !/test/.test(f))
      .filter((f) => banned.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });
});

describe("content is bilingual", () => {
  const texts: Text[] = [];
  const collect = (v: unknown) => {
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      if (typeof o.en === "string" && typeof o.ar === "string") texts.push(o as unknown as Text);
      else Object.values(o).forEach(collect);
    }
  };
  [home, nav, pages, phases, cities, privacy, TRACKS].forEach(collect);
  it("has an Arabic and an English version for every sentence", () => {
    expect(texts.length).toBeGreaterThan(100);
    for (const t of texts) { expect(t.en.trim()).not.toBe(""); expect(t.ar.trim()).not.toBe(""); if (/[A-Za-z]{3,}/.test(t.en)) expect(t.ar).not.toBe(t.en); }
  });
});
