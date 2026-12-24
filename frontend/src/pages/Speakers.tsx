import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import { useLanguage } from "@/i18n";
import { f } from "@/content/forms";
import api from "@/lib/api";

interface Speaker { id: string; name: string; role_title: string | null; company: string | null; bio: string | null; photo_url: string | null }

const Speakers = () => {
  const { L, localePath } = useLanguage();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["speakers"],
    queryFn: async () => (await api.get("/speakers", { params: { limit: 60 } })).data.data as Speaker[],
    retry: 1,
  });
  return (
    <Layout>
      <Seo title={f.speakersTitle} description={f.speakersLead} />
      <section className="sec">
        <div className="wrap">
          <h1>{L(f.speakersTitle)}</h1>
          <p className="lead">{L(f.speakersLead)}</p>
          {isLoading && <p role="status">{L(f.loading)}</p>}
          {isError && <p role="alert">{L({ en: "This did not load. Check your connection and try again.", ar: "تعذّر التحميل. تأكد من الاتصال وحاول مرة أخرى." })} <button className="btn small" type="button" onClick={() => refetch()}>{L({ en: "Try again", ar: "حاول مرة أخرى" })}</button></p>}
          {data && data.length === 0 && (
            <div className="empty"><p>{L(f.speakersEmpty)}</p><div className="actions"><Link className="btn" to={localePath("/apply/speaker")}>{L(f.speakerApply)}</Link></div></div>
          )}
          {!!data?.length && (
            <ul className="cards">
              {data.map((s) => (
                <li key={s.id}>
                  {s.photo_url && <img src={s.photo_url} alt="" loading="lazy" decoding="async" />}
                  <h2 style={{ fontSize: "1.3rem", textTransform: "none" }}>{s.name}</h2>
                  <p>{[s.role_title, s.company].filter(Boolean).join(", ")}</p>
                  {s.bio && <p className="hint">{s.bio}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Speakers;
