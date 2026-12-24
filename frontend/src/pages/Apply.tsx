import { Link } from "react-router-dom";
import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import { useLanguage } from "@/i18n";
import { TRACKS } from "@/content/apply";
import { f } from "@/content/forms";
import { footerNav } from "@/content/site";

const Apply = () => {
  const { L, localePath } = useLanguage();
  const follow = footerNav[2].links[1];
  return (
    <Layout>
      <Seo title={f.applyTitle} description={f.applyLead} />
      <section className="sec">
        <div className="wrap">
          <h1>{L(f.applyTitle)}</h1>
          <p className="lead">{L(f.applyLead)}</p>
          <ul className="chooser">
            {TRACKS.map((t) => (
              <li key={t.id}>
                <Link to={localePath(`/apply/${t.id}`)}>
                  <strong>{L(t.name)}</strong>
                  <span>{L(t.line)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="actions">
            <Link className="btn line" to={localePath("/apply/ticket")}>{L(f.reserveTitle)}</Link>
            <Link className="btn line" to={localePath(follow.path)}>{L(follow.label)}</Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Apply;
