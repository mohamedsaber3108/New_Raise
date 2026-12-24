import { Link } from "react-router-dom";
import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import { useLanguage } from "@/i18n";
import { f } from "@/content/forms";
import { ui } from "@/content/site";
import { img } from "@/content/images";

const NotFound = () => {
  const { L, localePath } = useLanguage();
  return (
    <Layout>
      <Seo title={f.notFoundTitle} description={f.notFoundLead} noindex />
      <section className="sec notfound">
        <div className="wrap split">
          <div>
            <h1>404</h1>
            <h2 style={{ marginTop: "1rem" }}>{L(f.notFoundTitle)}</h2>
            <p className="lead" style={{ marginTop: "1rem" }}>{L(f.notFoundLead)}</p>
            <div style={{ marginTop: "2rem", display: "flex", gap: "0.9rem", flexWrap: "wrap" }}>
              <Link className="btn" to={localePath("/")}>{L(f.backHome)}</Link>
              <Link className="btn line" to={localePath("/apply")}>{L(ui.apply)}</Link>
            </div>
          </div>
          <div className="tri"><img src={img("felucca-sepia")} alt="" width={704} height={634} loading="lazy" decoding="async" /></div>
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
