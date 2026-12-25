// The RAISE DOWN lockup, drawn by hand on a 24-unit stroke (it is not a font).
// The stem of the R is the arrow: it leaves its own line and lands beside DOWN.
export const T = 24;
export const BOX = { x: -26, y: -4, w: 454, h: 234 };

/** Stroked (s) or filled (f) shapes, already in position. */
export type Shape = { s?: string; f?: string };

export const R_BODY: Shape[] = [
  { s: "M22 12H45a22 22 0 0 1 0 44H22" },
  { f: "M33 60H62L88 100H58Z" },
];
export const TOP: Shape[] = [
  { f: "M96 100L130 0H158L192 100H165L144 35L123 100Z" }, // A
  { f: "M212 0H236V100H212Z" }, // I
  { s: "M328 12H287a19 19 0 0 0 0 38H299a19 19 0 0 1 0 38H258" }, // S
  { s: "M424 12H364V88H424M364 50H416" }, // E
];
export const DOWN: Shape[] = [
  { s: "M74 138H90a27 38 0 0 1 0 76H74Z" }, // D
  { s: "M184 138a30 38 0 0 1 0 76a30 38 0 0 1 0 -76Z" }, // O
  { f: "M232 126H257L267 188L280 126H299L312 188L322 126H347L326 226H301L289.500 172L278 226H253Z" }, // W
  { f: "M356 226V126H380L401 178V126H424V226H400L379 174V226Z" }, // N
];
export const STEM = { x: 0, y: 0, w: T, h: 196 };
export const HEAD = "M-22 188H46L12 230Z";
