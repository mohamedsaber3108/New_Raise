import { useEffect, useRef, useState } from "react";
import { BOX, DOWN, HEAD, R_BODY, STEM, T, TOP, type Shape } from "@/config/fallMark";

const Draw = ({ p }: { p: Shape }) =>
  p.s ? <path d={p.s} fill="none" stroke="currentColor" strokeWidth={T} /> : <path d={p.f} fill="currentColor" />;

/**
 * RAISE DOWN. The arrow goes up like everyone else's, thinks again, then drops and brings DOWN with it.
 * It plays once when it comes into view, and again on hover. The still state is the finished logo.
 */
const FallMark = ({ className = "", label }: { className?: string; label: string }) => {
  const ref = useRef<SVGSVGElement>(null);
  const [run, setRun] = useState(0);
  const busy = useRef(false);

  const play = () => {
    if (busy.current) return;
    busy.current = true;
    window.setTimeout(() => { busy.current = false; }, 2300);
    setRun((n) => n + 1);
  };

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.6 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <svg ref={ref} className={`fall ${className}`} viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} role="img" aria-label={label} onPointerEnter={play}>
      <g key={run} className={run ? "go" : undefined}>
        <g className="fall-top">{[...R_BODY, ...TOP].map((p, i) => <Draw key={i} p={p} />)}</g>
        {/* the nested svg hides the letters until they drop below the first line */}
        <svg x={56} y={113} width={376} height={118} viewBox="56 113 376 118">
          {DOWN.map((p, i) => <g key={i} className="fall-l" style={{ animationDelay: `${1080 + i * 70}ms` }}><Draw p={p} /></g>)}
        </svg>
        <rect className="fall-stem" {...{ x: STEM.x, y: STEM.y, width: STEM.w, height: STEM.h }} />
        <path className="fall-head" d={HEAD} />
      </g>
    </svg>
  );
};

export default FallMark;
