import { useRef } from "react";
import { useLanguage } from "@/i18n";
import { home, phases } from "@/content/site";
import { useSectionProgress } from "@/lib/useSectionProgress";

/** A river line draws itself as you scroll. Each phase lights up when the water reaches it. */
const Year = () => {
  const { L } = useLanguage();
  const ref = useRef<HTMLElement>(null);
  const p = useSectionProgress(ref);
  const list = useRef<HTMLDivElement>(null);
  return (
    <section ref={ref} className="sec orange on-paper" aria-labelledby="year-h">
      <div className="wrap">
        <h2 id="year-h" className="rv">{L(home.year)}</h2>
        <p className="lead rv">{L(home.yearLead)}</p>
        <div className="year" ref={list}>
          <svg className="river" viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M10 0 C 2 18, 18 34, 10 52 S 2 84, 10 100" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p * 1.15)} style={{ stroke: "var(--ink)" }} />
          </svg>
          <ol>
            {phases.map((ph, i) => (
              <li key={i} className={p * 1.15 >= (i + 0.35) / phases.length ? "reached" : ""}>
                <h3>{L(ph.name)}</h3>
                <p>{L(ph.text)}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Year;
