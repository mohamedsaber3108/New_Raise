import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n";
import { doors, home, ui } from "@/content/site";
import { img, triClass } from "@/content/images";

/** Five places in Egypt, cut to interlock like a frieze. The chosen one lights up and says its line. */
const Doors = () => {
  const { L, localePath } = useLanguage();
  const [open, setOpen] = useState(2);
  const d = doors[open];
  return (
    <section className="sec faience" aria-labelledby="doors-h">
      <div className="wrap">
        <h2 id="doors-h" className="rv">{L(home.doors)}</h2>
        <p className="lead rv">{L(home.doorsLead)}</p>
        <div className="doors rv">
          <div className={`${triClass(d.image)} show`}><img key={d.image} src={img(d.image)} alt="" loading="lazy" decoding="async" /></div>
          <div className="band">
            {doors.map((x, i) => (
              <button key={x.image} type="button" tabIndex={-1} aria-hidden="true" className={`door${i % 2 ? " up" : ""}`} style={{ "--i": i } as CSSProperties} aria-pressed={open === i}
                onClick={() => setOpen(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(i); }}>
                <img src={img(x.image)} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
          <div className="names">
            {doors.map((x, i) => <button key={x.image} type="button" aria-pressed={open === i} onClick={() => setOpen(i)}>{L(x.name)}</button>)}
          </div>
          <p className="say" aria-live="polite">{L(d.text)}</p>
        </div>
        <p className="rv"><Link className="btn" to={localePath("/egypt")}>{L(ui.egypt)}</Link></p>
      </div>
    </section>
  );
};

export default Doors;
