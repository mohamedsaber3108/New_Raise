import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { TRACKS } from "@/content/apply";

// The form fields must match TYPES in backend/src/controllers/applications.controller.js,
// otherwise the API rejects the application. This reads the real controller source.
const source = readFileSync(resolve(__dirname, "../../../backend/src/controllers/applications.controller.js"), "utf8");

const parseTypes = () => {
  const out: Record<string, { person: string; fields: Record<string, boolean> }> = {};
  const re = /^\s{2}(\w+):\s+\[(\w+),\s*\{(.*)\}\],?\s*$/gm;
  for (const m of source.matchAll(re)) {
    const [, type, person, body] = m;
    const fields: Record<string, boolean> = {};
    for (const part of body.split(/,\s(?=\w+:)/)) {
      const [key, ...rest] = part.split(":");
      const expr = rest.join(":").trim();
      fields[key.trim()] = /^need\(/.test(expr) || /\.required\(\)/.test(expr);
    }
    out[type] = { person, fields };
  }
  return out;
};

describe("form fields match the API", () => {
  const types = parseTypes();
  it("finds all ten tracks in the controller", () => {
    for (const t of TRACKS) expect(types[t.id], t.id).toBeDefined();
  });
  for (const t of TRACKS) {
    it(`${t.id}: same keys and same required fields`, () => {
      const api = types[t.id];
      const form = Object.fromEntries(t.fields.map((f) => [f.key, !!f.required]));
      // The API may accept extra optional keys (for example offer for startups), never the other way round.
      for (const k of Object.keys(form)) expect(api.fields, `${t.id}.${k} unknown to API`).toHaveProperty(k);
      for (const [k, req] of Object.entries(api.fields)) if (req) expect(form[k], `${t.id}.${k} is required by the API`).toBe(true);
    });
    it(`${t.id}: organisation rule`, () => {
      expect(types[t.id].person === "company").toBe(!t.personal);
    });
  }
});
