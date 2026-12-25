import { describe, expect, it } from "vitest";
import { COUNT, FORMATIONS } from "./formations";

describe("hero formations", () => {
  it.each(FORMATIONS.map((f, i) => [i, f] as const))("formation %i uses every sail once and stands on the water", (_, f) => {
    expect(f).toHaveLength(COUNT);
    for (const t of f) {
      expect(t.p.every(Number.isFinite)).toBe(true);
      expect(Math.min(t.p[1], t.p[3], t.p[5])).toBeGreaterThanOrEqual(0);
    }
  });
});
