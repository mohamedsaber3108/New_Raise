import { Link } from "react-router-dom";
import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import { useLanguage } from "@/i18n";
import { pages, privacy, type Block } from "@/content/site";
import { trackById } from "@/content/apply";
import { img, triClass } from "@/content/images";
import { f } from "@/content/forms";
import NotFound from "./NotFound";
import { t2, type Text } from "@/i18n/text";

const vs = { usual: t2("A typical large show", "المعرض الكبير المعتاد"), here: t2("Here", "هنا") };

const BlockView = ({ b }: { b: Block }) => {
  const { L } = useLanguage();
  const cls = b.tone === "paper" ? "paper" : b.tone === "orange" || b.tone === "faience" ? b.tone : "";
  return (
    <section className={`sec ${cls}`}>
      <div className="wrap">
        <div className={b.image ? "split" : undefined}>
          <div>
            <h2 className="rv">{L(b.title)}</h2>
            {b.lead && <p className="lead rv">{L(b.lead)}</p>}
            {b.versus && (
              <table className="versus rv">
                <thead><tr><td /><th scope="col">{L(vs.usual)}</th><th scope="col">{L(vs.here)}</th></tr></thead>
                <tbody>
                  {b.versus.map((v, i) => (
                    <tr key={i}><th scope="row">{L(v.topic)}</th><td data-h={L(vs.usual)}>{L(v.usual)}</td><td className="here" data-h={L(vs.here)}>{L(v.here)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
            {b.rows && (
              <div className={`rows rv${b.numbered ? " num" : ""}`}>
                {b.rows.map((r, i) => (<div key={i}><h3>{L(r.h)}</h3><p>{L(r.p)}</p></div>))}
              </div>
            )}
            {b.link && <p className="more rv"><a className="btn dark" href={b.link.href} target="_blank" rel="noreferrer">{L(b.link.label)}</a></p>}
          </div>
          {b.image && <div className={`${triClass(b.image)} rv`}><img src={img(b.image)} alt="" width={704} height={634} loading="lazy" decoding="async" /></div>}
        </div>
      </div>
    </section>
  );
};

/** One layout for About, How it works, The year, Startups, Investors, Partners and Places. Text comes from content/site.ts. */
export const InfoPage = ({ slug }: { slug: string }) => {
  const { L, localePath } = useLanguage();
  const page = pages[slug];
  if (!page) return <NotFound />;
  const track = trackById(page.cta.track);
  return (
    <Layout>
      <Seo title={page.title} description={page.lead} />
      <section className="page-hero">
        <div className="wrap grid">
          <div style={{ paddingBottom: "clamp(2rem, 6vw, 5rem)" }}>
            <h1>{L(page.title)}</h1>
            <p className="lead" style={{ marginTop: "1.25rem" }}>{L(page.lead)}</p>
            <div className="acts" style={{ marginTop: "2rem", display: "flex", gap: "0.9rem", flexWrap: "wrap" }}>
              <Link className="btn" to={localePath(track ? `/apply/${track.id}` : "/apply")}>{L(page.cta.label)}</Link>
            </div>
          </div>
          <div className={triClass(page.image)}><img src={img(page.image)} alt="" width={704} height={634} fetchPriority="high" decoding="async" /></div>
        </div>
      </section>
      {page.blocks.map((b, i) => <BlockView key={i} b={b} />)}
    </Layout>
  );
};

export const Privacy = () => {
  const { L } = useLanguage();
  const t: Text = privacy.title;
  return (
    <Layout>
      <Seo title={privacy.title} description={privacy.lead} />
      <section className="sec">
        <div className="wrap">
          <h1>{L(t)}</h1>
          <p className="lead">{L(privacy.lead)}</p>
          <div className="rows">
            {privacy.rows.map((r, i) => (<div key={i}><h3>{L(r.h)}</h3><p>{L(r.p)}</p></div>))}
          </div>
          <p className="hint">{L(f.independent)}</p>
        </div>
      </section>
    </Layout>
  );
};
