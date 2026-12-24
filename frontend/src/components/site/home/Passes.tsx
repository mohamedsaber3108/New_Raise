import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n";
import { home, ui } from "@/content/site";
import { f } from "@/content/forms";
import { img } from "@/content/images";
import { money, priceOf, useTicketProducts } from "@/lib/tickets";

/** Short ticket list from the API, then the closing call to apply. */
const Passes = () => {
  const { L, lang, localePath } = useLanguage();
  const { data } = useTicketProducts();
  return (
    <>
      {!!data?.length && (
        <section className="sec paper" aria-labelledby="passes-h">
          <div className="wrap">
            <h2 id="passes-h" className="rv">{L(f.ticketsTitle)}</h2>
            <p className="rv">{L(f.ticketsPending)}</p>
            <ul className="cards rv">
              {data.map((p) => {
                const local = priceOf(p, "local");
                return (
                  <li key={p.id}>
                    <h3>{lang === "ar" && p.name_ar ? p.name_ar : p.name}</h3>
                    <p className="display" style={{ fontSize: "1.6rem" }}>{local ? (local.cents === 0 ? L(f.free) : money(local.cents, local.currency, lang)) : ""}</p>
                    <p>{L(f.local)}</p>
                  </li>
                );
              })}
            </ul>
            <Link className="btn dark" to={localePath("/tickets")}>{L(ui.passes)}</Link>
          </div>
        </section>
      )}
      <section className="hero closing" style={{ backgroundImage: `url(${img("evening")})`, minHeight: "70svh" }} aria-labelledby="closing-h">
        <div className="stick" style={{ minHeight: "70svh" }}>
          <div className="shade" style={{ background: "color-mix(in srgb, var(--ink) 55%, transparent)" }} />
          <div className="copy">
            <h2 id="closing-h" className="rv">{L(home.closing)}</h2>
            <div className="acts rv">
              <Link className="btn" to={localePath("/apply")}>{L(ui.apply)}</Link>
              <Link className="btn line" to={localePath("/contact")}>{L(f.contactTitle)}</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Passes;
