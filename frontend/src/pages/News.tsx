import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import { useLanguage } from "@/i18n";
import { f } from "@/content/forms";
import api from "@/lib/api";
import NotFound from "./NotFound";

interface Post { id: string; slug: string; title: string; title_ar: string | null; excerpt: string | null; content: string | null; content_ar: string | null; cover_image_url: string | null; published_at: string | null }

const fmtDate = (d: string | null, lang: "en" | "ar") => d ? new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en", { dateStyle: "long" }).format(new Date(d)) : "";

export const NewsList = () => {
  const { L, lang, localePath } = useLanguage();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["news"],
    queryFn: async () => (await api.get("/news", { params: { limit: 20 } })).data.data as Post[],
    retry: 1,
  });
  return (
    <Layout>
      <Seo title={f.newsTitle} description={f.newsLead} />
      <section className="sec">
        <div className="wrap">
          <h1>{L(f.newsTitle)}</h1>
          <p className="lead">{L(f.newsLead)}</p>
          {isLoading && <p role="status">{L(f.loading)}</p>}
          {isError && <p role="alert">{L({ en: "This did not load. Check your connection and try again.", ar: "تعذّر التحميل. تأكد من الاتصال وحاول مرة أخرى." })}</p>}
          {data && data.length === 0 && <div className="empty"><p>{L(f.newsEmpty)}</p><div className="actions"><Link className="btn" to={localePath("/")}>{L(f.backHome)}</Link></div></div>}
          {!!data?.length && (
            <ul className="cards">
              {data.map((p) => (
                <li key={p.id}>
                  {p.cover_image_url && <img src={p.cover_image_url} alt="" loading="lazy" decoding="async" />}
                  <p className="hint">{fmtDate(p.published_at, lang)}</p>
                  <h2 style={{ fontSize: "1.3rem", textTransform: "none" }}><Link to={localePath(`/news/${p.slug}`)}>{lang === "ar" && p.title_ar ? p.title_ar : p.title}</Link></h2>
                  {p.excerpt && <p>{p.excerpt}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </Layout>
  );
};

export const NewsPost = () => {
  const { slug } = useParams();
  const { L, lang, localePath } = useLanguage();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["news", slug],
    queryFn: async () => (await api.get(`/news/${encodeURIComponent(slug ?? "")}`)).data.data as Post,
    retry: false,
  });
  if (isError) return <NotFound />;
  const title = data ? (lang === "ar" && data.title_ar ? data.title_ar : data.title) : "";
  const body = data ? (lang === "ar" && data.content_ar ? data.content_ar : data.content) ?? "" : "";
  return (
    <Layout>
      {data && <Seo title={{ en: title, ar: title }} description={{ en: data.excerpt ?? title, ar: data.excerpt ?? title }} />}
      <section className="sec">
        <div className="wrap form">
          {isLoading && <p role="status">{L(f.loading)}</p>}
          {data && (
            <article>
              <p className="hint">{fmtDate(data.published_at, lang)}</p>
              <h1 style={{ fontSize: "clamp(1.9rem, 5vw, 3.2rem)", textTransform: "none" }}>{title}</h1>
              {/* Plain text only: paragraphs are split on blank lines, nothing is rendered as HTML. */}
              {body.split(/\n{2,}/).map((para, i) => <p key={i} style={{ marginTop: "1.2rem" }}>{para}</p>)}
              <div className="actions"><Link className="btn line" to={localePath("/news")}>{L(f.newsTitle)}</Link></div>
            </article>
          )}
        </div>
      </section>
    </Layout>
  );
};
