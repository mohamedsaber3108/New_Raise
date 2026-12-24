import { useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/i18n";
import { home } from "@/content/site";
import { img } from "@/content/images";
import { useSectionProgress } from "@/lib/useSectionProgress";

/** Two layers split by a slanted edge. It follows the scroll until the visitor moves the slider. */
const DayNight = () => {
  const { L } = useLanguage();
  const ref = useRef<HTMLElement>(null);
  const p = useSectionProgress(ref);
  const [manual, setManual] = useState<number | null>(null);
  const split = manual ?? Math.round(28 + p * 52);
  const style = {
    "--split": `${split}%`,
    "--split-m": `${Math.round(30 + split * 0.4)}%`,
    "--img-day": `url(${img("cairo-mosques")})`,
    "--img-night": `url(${img("night")})`,
  } as CSSProperties;

  return (
    <section ref={ref} aria-labelledby="dn-h">
      <div className="dn" style={style}>
        <div className="layer night">
          <div className="inner">
            <h2 id="dn-h">{L(home.night)}</h2>
            <ul>{home.nightItems.map((t, i) => <li key={i}>{L(t)}</li>)}</ul>
          </div>
        </div>
        <div className="layer day">
          <div className="inner">
            <h2>{L(home.day)}</h2>
            <ul>{home.dayItems.map((t, i) => <li key={i}>{L(t)}</li>)}</ul>
          </div>
        </div>
      </div>
      <div className="wrap" style={{ paddingBlock: "1.5rem" }}>
        <label className="sr-only" htmlFor="dn-range">{L(home.dayNightLabel)}</label>
        <input id="dn-range" className="dn-range" type="range" min={20} max={90} value={split} onChange={(e) => setManual(Number(e.target.value))} />
      </div>
    </section>
  );
};

export default DayNight;
