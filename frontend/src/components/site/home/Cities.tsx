import { useState } from "react";
import { useLanguage } from "@/i18n";
import { cities, home } from "@/content/site";
import { f } from "@/content/forms";
import { img, triClass } from "@/content/images";
import { EGYPT, NILE } from "@/assets/brand/egypt";

/** Egypt with three triangles. The chosen city grows and its picture is cut into a triangle of its own. */
const Cities = () => {
  const { L } = useLanguage();
  const [id, setId] = useState(cities[0].id);
  const city = cities.find((c) => c.id === id) ?? cities[0];
  const choose = (next: string) => setId(next);
  return (
    <section className="sec paper" aria-labelledby="cities-h">
      <div className="wrap">
        <h2 id="cities-h" className="rv">{L(home.cities)}</h2>
        <p className="rv">{L(home.citiesNote)}</p>
        <div className="cities rv">
          <svg className="map" viewBox="0 0 921 823" role="group" aria-label={L(f.mapLabel)}>
            <path className="land" d={EGYPT} />
            {NILE.map((d, k) => <path key={k} className="nile" d={d} />)}
            {cities.map((c) => (
              <g key={c.id} className="city" role="button" tabIndex={0} aria-pressed={c.id === id} aria-label={L(c.name)}
                onClick={() => choose(c.id)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(c.id); } }}>
                <polygon points={`${c.x - 24},${c.y + 22} ${c.x},${c.y - 26} ${c.x + 24},${c.y + 22}`} />
              </g>
            ))}
          </svg>
          <div className="city-card" aria-live="polite">
            <div className="city-tabs">
              {cities.map((c) => (
                <button key={c.id} type="button" className="chip" aria-pressed={c.id === id} onClick={() => choose(c.id)}>{L(c.name)}</button>
              ))}
            </div>
            <div className={triClass(city.image)}><img key={city.id} src={img(city.image)} alt="" width={704} height={634} loading="lazy" decoding="async" /></div>
            <h3>{L(city.name)}</h3>
            <p>{L(city.text)}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Cities;
