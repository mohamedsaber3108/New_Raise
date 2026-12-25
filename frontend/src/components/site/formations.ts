// The four things the 81 sails build after they leave the Nile. Each formation is exactly 81 triangles,
// standing on the water (y = 0) around x = 0 and about 16 units tall.
export type Tri = { p: [number, number, number, number, number, number]; tone: number };
export const ROWS = 9;
export const COUNT = ROWS * ROWS;
export const TONE = { orange: 0, red: 1, paper: 2, faience: 3, lapis: 4, gold: 5 } as const;
const { orange, red, paper, faience, lapis, gold } = TONE;
type V = [number, number];

export const seeded = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const tri = (a: V, b: V, c: V, tone: number): Tri => ({ p: [...a, ...b, ...c], tone });
const quad = (a: V, b: V, c: V, d: V, t1: number, t2 = t1): Tri[] => [tri(a, b, c, t1), tri(a, c, d, t2)];
const mixed = (i: number) => { const s = seeded(i + 800); return s < 0.62 ? orange : s < 0.82 ? red : paper; };

/** Giza */
const pyramid = (): Tri[] => {
  const side = 2.05, tall = (side * Math.sqrt(3)) / 2, out: Tri[] = [];
  for (let row = 0; row < ROWS; row++) {
    const cells = 2 * (ROWS - row) - 1;
    for (let c = 0; c < cells; c++) {
      const x = (c - (cells - 1) / 2) * side * 0.5, y = 0.05 + row * tall, h = side / 2;
      const tone = mixed(out.length);
      out.push(c % 2 === 0 ? tri([x - h, y], [x, y + tall], [x + h, y], tone) : tri([x - h, y + tall], [x, y], [x + h, y + tall], tone));
    }
  }
  return out;
};

/** Cairo: the eight-fold rosette of its doors, screens and minbars */
const rosette = (): Tri[] => {
  const cy = 8.5, S = 2.62, out: Tri[] = [];
  const at = (r: number, deg: number): V => [Math.sin((deg * Math.PI) / 180) * r * S, cy + Math.cos((deg * Math.PI) / 180) * r * S];
  for (let k = 0; k < 8; k++) {
    const a = k * 45, b = a + 22.5;
    // the star in the middle
    out.push(...quad([0, cy], at(0.52, a - 22.5), at(1.02, a), at(0.52, a + 22.5), orange, gold));
    // the long petal between two points
    const p0 = at(0.66, b), l1 = at(1.3, b - 14), r1 = at(1.3, b + 14), l2 = at(2.0, b - 10.5), r2 = at(2.0, b + 10.5), p1 = at(2.5, b);
    out.push(tri(p0, l1, r1, faience), ...quad(l1, l2, r2, r1, faience, lapis), tri(l2, p1, r2, lapis));
    // kite, then the outer point
    out.push(...quad(at(1.14, a), at(1.72, a - 9.5), at(2.12, a), at(1.72, a + 9.5), paper));
    out.push(...quad(at(2.24, a), at(2.52, a - 10), at(3.08, a), at(2.52, a + 10), red, orange));
  }
  out.push(tri([0, cy], [0, cy], [0, cy], gold));
  return out;
};

/** Alexandria: the lighthouse, in its three storeys, with the fire lit */
const lighthouse = (): Tri[] => {
  const out: Tri[] = [];
  const wall = (cols: number, rows: number, y0: number, y1: number, w0: number, w1: number) => {
    const x = (u: number, v: number) => (u / cols - 0.5) * (w0 + (w1 - w0) * (v / rows));
    const y = (v: number) => y0 + (y1 - y0) * (v / rows);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const s = seeded(out.length + 50);
      out.push(...quad([x(c, r), y(r)], [x(c, r + 1), y(r + 1)], [x(c + 1, r + 1), y(r + 1)], [x(c + 1, r), y(r)], s < 0.14 ? orange : paper, s > 0.86 ? gold : paper));
    }
  };
  wall(3, 1, 0.05, 1.1, 9.4, 8.8);
  wall(4, 5, 1.2, 7.4, 5.4, 4.5);
  wall(2, 1, 7.5, 8.0, 5.4, 5.4);
  wall(2, 4, 8.1, 11.6, 3.2, 2.7);
  wall(1, 3, 11.7, 13.7, 1.7, 1.5);
  out.push(tri([-0.95, 13.8], [0, 16.1], [0.95, 13.8], orange));
  for (const side of [-1, 1]) for (const [a, w] of [[21, 2.6], [8, 3], [-5, 3], [-18, 2.6]] as const) {
    const ray = (deg: number, r: number): V => [side * Math.cos((deg * Math.PI) / 180) * r, 14.5 + Math.sin((deg * Math.PI) / 180) * r];
    out.push(tri(ray(a, 1.7), ray(a - w, 8.6), ray(a + w, 8.6), gold));
  }
  return out;
};

/** The logo: the arrow that comes down on Cairo */
const arrow = (): Tri[] => {
  const out: Tri[] = [], n = 6, top = 7.4, tip = 0.25, half = 6.1, rowH = (top - tip) / n, cell = (half * 2) / n;
  const tone = (i: number) => (seeded(i + 31) > 0.86 ? gold : orange);
  for (let r = 0; r < n; r++) {
    const y1 = top - r * rowH, y0 = y1 - rowH, k = n - r, left = -(k * cell) / 2;
    for (let c = 0; c < k; c++) {
      const x = left + c * cell;
      out.push(tri([x, y1], [x + cell / 2, y0], [x + cell, y1], tone(out.length)));
      if (c < k - 1) out.push(tri([x + cell / 2, y0], [x + cell, y1], [x + cell * 1.5, y0], tone(out.length)));
    }
  }
  const w = 2.05, h = (16.2 - top) / 11;
  for (let r = 0; r < 11; r++) for (const x of [-w, 0]) {
    const y = top + r * h;
    out.push(...quad([x, y], [x, y + h], [x + w, y + h], [x + w, y], tone(out.length), tone(out.length + 7)));
  }
  out.push(tri([0, top], [0, top], [0, top], orange));
  return out;
};

export const FORMATIONS = [pyramid(), rosette(), lighthouse(), arrow()];
