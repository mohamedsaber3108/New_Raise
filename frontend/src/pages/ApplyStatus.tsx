import { useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import { TextField } from "@/components/site/FormBits";
import { useLanguage } from "@/i18n";
import { f, tpl } from "@/content/forms";
import { TRACKS } from "@/content/apply";
import { checkStatus, FormError, type ApplicationStatus, type ApplicationType } from "@/lib/applications";
import { isEmail } from "@/lib/applyForm";

const ApplyStatus = () => {
  const { L, lang } = useLanguage();
  const initial = new URLSearchParams(useLocation().search).get("code") ?? "";
  const [code, setCode] = useState(initial.toUpperCase());
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ type: ApplicationType; status: ApplicationStatus; submitted_at: string } | null>(null);

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!code.trim()) e.code = L(f.required);
    if (!email.trim()) e.email = L(f.required); else if (!isEmail(email)) e.email = L(f.badEmail);
    setErrors(e); setResult(null);
    if (Object.keys(e).length) { setBanner(""); return; }
    setBusy(true); setBanner("");
    try {
      setResult(await checkStatus(code.trim().toUpperCase(), email.trim().toLowerCase()));
    } catch (x) {
      const fe = x instanceof FormError ? x : new FormError("unexpected");
      setBanner(fe.status === 404 ? L(f.notFound) : fe.status === 429 ? L(f.tooMany) : L(f.sendFailed));
    } finally { setBusy(false); }
  };

  const typeName = (t: ApplicationType) => { const tr = TRACKS.find((x) => x.id === t); return tr ? L(tr.name) : t; };
  const when = result ? new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en", { dateStyle: "long" }).format(new Date(result.submitted_at)) : "";

  return (
    <Layout>
      <Seo title={f.statusTitle} description={f.statusLead} />
      <section className="sec">
        <div className="wrap form">
          <h1 style={{ fontSize: "clamp(1.9rem, 5vw, 3.2rem)" }}>{L(f.statusTitle)}</h1>
          <p className="lead" style={{ margin: "1rem 0 2rem" }}>{L(f.statusLead)}</p>
          {banner && <p className="banner" role="alert">{banner}</p>}
          <form onSubmit={submit} noValidate>
            <TextField id="fld-code" label={L(f.refCode)} required max={16} ltr autoComplete="off" value={code} error={errors.code} onChange={(v) => setCode(v.toUpperCase())} />
            <TextField id="fld-email" label={L(f.email)} required type="email" autoComplete="email" max={255} value={email} error={errors.email} onChange={setEmail} />
            <div className="actions"><button className="btn" type="submit" disabled={busy}>{busy ? L(f.checking) : L(f.check)}</button></div>
          </form>
          <div aria-live="polite" style={{ marginTop: "2rem" }}>
            {result && (
              <div className="banner ok-banner">
                <p className="display" style={{ fontSize: "1.6rem" }}>{L(f.statusNames[result.status])}</p>
                <p>{tpl(L(f.statusOf), { type: typeName(result.type) })}</p>
                <p className="hint">{tpl(L(f.submittedOn), { date: when })}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ApplyStatus;
