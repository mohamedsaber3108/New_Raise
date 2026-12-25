import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n";
import { home } from "@/content/site";
import { TRACKS } from "@/content/apply";
import { img, triClass } from "@/content/images";

/** Ten ways in. The picture is a triangle that grows from its tip to its base each time you change the choice. */
const Tracks = () => {
  const { L, localePath } = useLanguage();
  const [i, setI] = useState(0);
  const track = TRACKS[i];
  return (
    <section className="sec paper" aria-labelledby="tracks-h">
      <div className="wrap">
        <h2 id="tracks-h" className="rv">{L(home.roles)}</h2>
        <p className="lead rv">{L(home.rolesLead)}</p>
        <div className="tracks rv">
          <ol>
            {TRACKS.map((t, n) => (
              <li key={t.id}>
                <button type="button" aria-pressed={n === i} onClick={() => setI(n)} onFocus={() => setI(n)} onMouseEnter={() => setI(n)}>
                  <span>{L(t.name)}</span>
                  <span className="n" aria-hidden="true">{String(n + 1).padStart(2, "0")}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="pick" aria-live="polite">
            <div className={triClass(track.image)}><img key={track.id} className="swap" src={img(track.image)} alt="" width={960} height={864} loading="lazy" decoding="async" /></div>
            <div className="detail">
              <p>{L(track.line)}</p>
              <ul>{track.gets.map((g, k) => <li key={k}>{L(g)}</li>)}</ul>
              <Link className="btn dark" to={localePath(`/apply/${track.id}`)}>{L(home.applyAs)} {L(track.name)}</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Tracks;
