import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import { AreaField, TextField } from "@/components/site/FormBits";
import { failText } from "@/components/site/ApplyBits";
import { useLanguage } from "@/i18n";
import brand from "@/config/brand";
import { f } from "@/content/forms";
import api from "@/lib/api";
import { FormError, submitApplication } from "@/lib/applications";
import { isEmail } from "@/lib/applyForm";

interface Faq { id: string; question: string; question_ar: string | null; answer: string; answer_ar: string | null }

const Contact = () => {
  const { L, lang, localePath } = useLanguage();
  const [v, setV] = useState({ full_name: "", email: "", subject: "", message: "", consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const faq = useQuery({ queryKey: ["faq"], queryFn: async () => (await api.get("/faq")).data.data as Faq[], retry: 1 });

  const set = (k: keyof typeof v, val: string | boolean) => { setV((s) => ({ ...s, [k]: val })); setErrors((e) => { const { [k]: _g, ...r } = e; return r; }); };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!v.full_name.trim()) e.full_name = L(f.required);
    if (!v.email.trim()) e.email = L(f.required); else if (!isEmail(v.email)) e.email = L(f.badEmail);
    if (!v.subject.trim()) e.subject = L(f.required);
    if (!v.message.trim()) e.message = L(f.required);
    if (!v.consent) e.consent = L(f.mustConsent);
    setErrors(e);
    if (Object.keys(e).length) {
      setBanner(L(f.fixErrors));
      const first = Object.keys(e)[0];
      requestAnimationFrame(() => document.getElementById(first === "consent" ? "consent" : `fld-${first}`)?.focus());
      return;
    }
    setBusy(true); setBanner("");
    try {
      await submitApplication({
        type: "contact", email: v.email.trim(), full_name: v.full_name.trim(), language: lang, consent: true,
        answers: { subject: v.subject.trim(), message: v.message.trim() },
      });
      setSent(true);
      setV({ full_name: "", email: "", subject: "", message: "", consent: false });
    } catch (x) {
      const fe = x instanceof FormError ? x : new FormError("unexpected");
      const mapped: Record<string, string> = {};
      for (const [k, m] of Object.entries(fe.fields)) mapped[k.replace(/^answers\./, "")] = m;
      setErrors(mapped);
      setBanner(Object.keys(mapped).length ? L(f.fixErrors) : failText(fe.status, L));
    } finally { setBusy(false); }
  };

  return (
    <Layout>
      <Seo title={f.contactTitle} description={f.contactLead} />
      <section className="sec">
        <div className="wrap split">
          <div className="form">
            <h1 style={{ fontSize: "clamp(1.9rem, 5vw, 3.2rem)" }}>{L(f.contactTitle)}</h1>
            <p className="lead" style={{ margin: "1rem 0 2rem" }}>{L(f.contactLead)}</p>
            {sent && <p className="banner ok-banner" role="status">{L(f.messageSent)}</p>}
            {banner && <p className="banner" role="alert">{banner}</p>}
            <form onSubmit={submit} noValidate>
              <TextField id="fld-full_name" label={L(f.fullName)} required autoComplete="name" max={200} value={v.full_name} error={errors.full_name} onChange={(x) => set("full_name", x)} />
              <TextField id="fld-email" label={L(f.email)} required type="email" autoComplete="email" max={255} value={v.email} error={errors.email} onChange={(x) => set("email", x)} />
              <TextField id="fld-subject" label={L(f.subject)} required max={200} value={v.subject} error={errors.subject} onChange={(x) => set("subject", x)} />
              <AreaField id="fld-message" label={L(f.message)} required max={3000} value={v.message} error={errors.message} onChange={(x) => set("message", x)} />
              <div className="field">
                <label className="check" htmlFor="consent">
                  <input id="consent" type="checkbox" checked={v.consent} aria-invalid={!!errors.consent} onChange={(e) => set("consent", e.target.checked)} />
                  <span>{L(f.consent)} <Link to={localePath("/privacy")}>{L(f.privacyLink)}</Link></span>
                </label>
                {errors.consent && <p className="err" role="alert">{errors.consent}</p>}
              </div>
              <div className="actions"><button className="btn" type="submit" disabled={busy}>{busy ? L(f.sending) : L(f.sendMessage)}</button></div>
            </form>
            <p style={{ marginTop: "2rem" }}>{L(f.writeDirect)} <a href={`mailto:${brand.email}`} dir="ltr">{brand.email}</a></p>
          </div>
          <div className="faq">
            <h2 style={{ fontSize: "1.8rem" }}>{L(f.faq)}</h2>
            {faq.data && faq.data.length === 0 && <p>{L(f.faqEmpty)}</p>}
            {faq.isError && <p>{L(f.faqEmpty)}</p>}
            {faq.data?.map((q) => (
              <details key={q.id}>
                <summary>{lang === "ar" && q.question_ar ? q.question_ar : q.question}</summary>
                <p>{lang === "ar" && q.answer_ar ? q.answer_ar : q.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
