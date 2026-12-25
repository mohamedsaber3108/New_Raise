import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n";
import { home, journey, ui } from "@/content/site";
import { f } from "@/content/forms";
import { img } from "@/content/images";

type Scene = {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  frame(now: number, settle?: boolean): void;
  resize(): void;
  start(): void;
  stop(): void;
  dispose(): void;
};

const END = 0.93; // the last formation is finished a little before the hero scrolls away
/** Scroll (0..1) to stop (0..4): every formation holds still for a moment before the next flight. */
const toStop = (p: number) => {
  const x = Math.min(1, p / END) * (journey.length - 1), i = Math.floor(x);
  return i + Math.min(1, Math.max(0, (x - i - 0.16) / 0.68));
};

/**
 * Fleet of sails that rebuilds Egypt as the page scrolls: river, pyramid, rosette, lighthouse, arrow. The text is real HTML and is readable
 * before, and without, the 3D scene. The scene (three.js) is loaded after first paint.
 */
const SailHero = () => {
  const { L, lang, localePath } = useLanguage();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // Start in the final layout when the 3D scene is likely to run, so the text does not jump when it loads.
  const [mode, setMode] = useState<"fallback" | "live" | "still">(() =>
    typeof window !== "undefined" && "WebGLRenderingContext" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "live" : "fallback");
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let scene: Scene | null = null;
    let cancelled = false;
    const cleanups: (() => void)[] = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const boot = async () => {
      try {
        const { SailScene } = await import("./sailScene");
        if (cancelled) return;
        scene = new SailScene(cv, lang === "ar") as Scene;
      } catch {
        setMode("fallback"); // no WebGL: keep the picture
        return;
      }
      const s = scene;
      if (reduce) {
        setMode("still");
        requestAnimationFrame(() => { s.resize(); s.frame(0, true); });
        return;
      }
      setMode("live");
      const progress = () => {
        const r = el.getBoundingClientRect();
        const span = Math.max(1, r.height - window.innerHeight);
        const p = Math.min(1, Math.max(0, -r.top / span));
        const stop = toStop(p);
        s.setProgress(stop);
        setStage(Math.round(stop));
      };
      const onMove = (e: PointerEvent) => s.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
      const ro = new ResizeObserver(() => { s.resize(); progress(); });
      const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) s.start(); else s.stop(); });
      ro.observe(el); io.observe(el);
      window.addEventListener("scroll", progress, { passive: true });
      window.addEventListener("pointermove", onMove, { passive: true });
      progress();
      cleanups.push(() => { ro.disconnect(); io.disconnect(); window.removeEventListener("scroll", progress); window.removeEventListener("pointermove", onMove); });
    };

    // Let the text paint first, then load the 3D chunk.
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const handle = idle ? idle(() => void boot()) : window.setTimeout(() => void boot(), 300);
    return () => {
      cancelled = true;
      if (!idle) window.clearTimeout(handle);
      cleanups.forEach((c) => c());
      scene?.dispose();
    };
  }, [lang]);

  const live = mode === "live";
  const goTo = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * END * (i / (journey.length - 1)), behavior: "smooth" });
  };
  return (
    <section ref={root} className={`hero ${mode}`} style={{ backgroundImage: `url(${img("evening")})` }} aria-labelledby="hero-title">
      <div className="stick">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="shade" />
        <div className="copy">
          <div className={`stage${live && stage !== 0 ? " off" : ""}`}>
            <h1 id="hero-title">{L(home.h1)}</h1>
            <p className="lead">{L(home.lead)}</p>
            <div className="acts">
              <Link className="btn" to={localePath("/apply")}>{L(ui.apply)}</Link>
              <Link className="btn line" to={localePath("/tickets")}>{L(ui.passes)}</Link>
            </div>
            <p className="sr-only">{L(f.sailsFallback)}</p>
          </div>
          {journey.slice(1).map((j, k) => (
            <div key={k} className={`stage side${live && stage !== k + 1 ? " off" : ""}`}>
              <p className="display big">{L(j.line)}</p>
              <p className="lead">{L(j.note)}</p>
              {k === journey.length - 2 && live && (
                <div className="acts">
                  <Link className="btn" tabIndex={stage === k + 1 ? 0 : -1} to={localePath("/apply")}>{L(ui.apply)}</Link>
                  <Link className="btn line" tabIndex={stage === k + 1 ? 0 : -1} to={localePath("/egypt")}>{L(ui.egypt)}</Link>
                </div>
              )}
            </div>
          ))}
        </div>
        {live && (
          <ol className="rail">
            {journey.map((j, i) => (
              <li key={i}><button type="button" aria-current={stage === i ? "step" : undefined} className={i <= stage ? "on" : undefined} onClick={() => goTo(i)}><span>{L(j.place)}</span></button></li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
};

export default SailHero;
