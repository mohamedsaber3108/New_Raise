import { R_BODY, T } from "@/config/fallMark";

/** One frame of the tab icon. t=0: the arrow points up. t=1: it has fallen. */
const frame = (g: CanvasRenderingContext2D, t: number) => {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, 64, 64);
  g.fillStyle = "#0B0A09";
  g.beginPath();
  g.roundRect(0, 0, 64, 64, 13);
  g.fill();
  g.setTransform(0.36, 0, 0, 0.36, 18.5, 5 + (1 - t) * 13);
  g.fillStyle = g.strokeStyle = "#F2F4F1";
  g.lineWidth = T;
  R_BODY.forEach((p) => (p.s ? g.stroke(new Path2D(p.s)) : g.fill(new Path2D(p.f))));
  g.fillStyle = "#F69443";
  const tip = -23 + t * 150; // centre of the arrow head
  g.fillRect(0, 0, T, Math.max(100, tip));
  g.translate(12, tip);
  g.rotate(Math.PI * (1 - Math.min(1, t * 2)));
  g.fill(new Path2D("M-36 -23H36L0 23Z"));
};

/** Animates the browser-tab icon: once on arrival, then now and then, and slowly while the visitor is in another tab. */
export const startTabIcon = (): (() => void) => {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const g = canvas.getContext?.("2d");
  if (!link || !g || !g.roundRect || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return () => {};
  const still = { href: link.href, type: link.type };
  const steps = [0, 0, 0, 0, 0.06, 0.16, 0.32, 0.54, 0.82, 1.05, 0.95, 1];
  const urls = steps.map((t) => { frame(g, t); return canvas.toDataURL("image/png"); });
  let timer = 0;
  const show = (i: number) => { link.type = "image/png"; link.href = urls[i]; };
  const fall = (i = 0) => {
    show(i);
    timer = window.setTimeout(() => (i + 1 < urls.length ? fall(i + 1) : wait()), 90);
  };
  const wait = () => { timer = window.setTimeout(() => fall(), 9000); };
  // Browsers slow timers in hidden tabs to one a second, so use three poses there.
  const slow = (i = 0) => {
    show([0, 6, 11, 11][i % 4]);
    timer = window.setTimeout(() => slow(i + 1), 1000);
  };
  const go = () => { window.clearTimeout(timer); if (document.hidden) slow(); else fall(); };
  go();
  document.addEventListener("visibilitychange", go);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", go);
    link.type = still.type; link.href = still.href;
  };
};
