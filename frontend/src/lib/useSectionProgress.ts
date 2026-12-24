import { useEffect, useState, type RefObject } from "react";

/**
 * How far a section has travelled through the viewport, 0 when its top reaches 80% of the screen
 * and 1 when its bottom reaches 40%. Stays at 1 for people who asked for less motion, and before scripts run.
 */
export const useSectionProgress = (ref: RefObject<HTMLElement>, enabled = true) => {
  const [p, setP] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.8;
      const end = vh * 0.4;
      const next = Math.min(1, Math.max(0, (start - r.top) / Math.max(1, r.height + start - end)));
      setP((prev) => (Math.abs(prev - next) < 0.004 ? prev : next));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [ref, enabled]);
  return p;
};
