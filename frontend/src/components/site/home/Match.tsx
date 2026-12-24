import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n";
import { home } from "@/content/site";
import { EXCHANGE } from "@/content/apply";
import { tpl } from "@/content/forms";

/** Pick what you offer and what you need. Two triangles slide in from the sides and lock together. */
const Match = () => {
  const { L, localePath } = useLanguage();
  const [offer, setOffer] = useState<string | null>(null);
  const [need, setNeed] = useState<string | null>(null);
  const ready = !!offer && !!need;
  const label = (v: string) => { const o = EXCHANGE.find((e) => e.value === v); return o ? L(o.label) : v; };
  const qs = ready ? `?offer=${encodeURIComponent(offer!)}&need=${encodeURIComponent(need!)}` : "";

  const group = (title: typeof home.iOffer, value: string | null, set: (v: string | null) => void) => (
    <fieldset className="chips">
      <legend>{L(title)}</legend>
      {EXCHANGE.map((o) => (
        <button key={o.value} type="button" className="chip" aria-pressed={value === o.value} onClick={() => set(value === o.value ? null : o.value)}>{L(o.label)}</button>
      ))}
    </fieldset>
  );

  return (
    <section className="sec" aria-labelledby="match-h">
      <div className="wrap">
        <h2 id="match-h" className="rv">{L(home.match)}</h2>
        <p className="lead rv">{L(home.matchLead)}</p>
        <div className="fit rv">
          {group(home.iOffer, offer, setOffer)}
          {group(home.iNeed, need, setNeed)}
        </div>
        <div className={`interlock rv from-side${ready ? " ready" : ""}`}  aria-hidden="true">
          <svg key={ready ? "r" : "w"} viewBox="0 0 120 100">
            <polygon className="a" points="0,100 60,0 120,100" style={{ fill: "var(--red-c)" }} />
            <polygon className="b" points="0,0 120,0 60,100" style={{ fill: "var(--orange-c)", mixBlendMode: "multiply" }} />
          </svg>
        </div>
        <p className="fit-out" role="status" aria-live="polite">
          {ready ? tpl(L(home.matchDone), { offer: label(offer!), need: label(need!) }) : L(home.matchEmpty)}
        </p>
        {ready && <Link className="btn" to={localePath(`/apply/company${qs}`)}>{L(home.matchCta)}</Link>}
      </div>
    </section>
  );
};

export default Match;
