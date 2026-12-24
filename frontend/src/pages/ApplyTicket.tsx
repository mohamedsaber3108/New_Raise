import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import { SelectField, TextField } from "@/components/site/FormBits";
import { Progress, Received, failText } from "@/components/site/ApplyBits";
import { useLanguage } from "@/i18n";
import { passes } from "@/content/apply";
import { f } from "@/content/forms";
import { FormError, submitApplication } from "@/lib/applications";
import { isEmail } from "@/lib/applyForm";

/** Reserve a pass without paying. Used while ticket sales are closed. */
const ApplyTicket = () => {
  const { L, lang, localePath } = useLanguage();
  const q = new URLSearchParams(useLocation().search);
  const wanted = q.get("pass") ?? "";
  const from = q.get("from") ?? "";
  const [v, setV] = useState({
    full_name: "", email: "", phone: "", country: "",
    pass: passes.some((p) => p.value === wanted) ? wanted : "",
    residency: from === "egypt" || from === "local" ? "egypt" : from === "international" || from === "abroad" ? "international" : "",
    quantity: "1", consent: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");

  const set = (k: keyof typeof v, val: string | boolean) => {
    setV((s) => ({ ...s, [k]: val }));
    setErrors((e) => { const { [k]: _g, ...rest } = e; return rest; });
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!v.full_name.trim()) e.full_name = L(f.required);
    if (!v.email.trim()) e.email = L(f.required); else if (!isEmail(v.email)) e.email = L(f.badEmail);
    if (!v.country.trim()) e.country = L(f.required);
    if (!v.pass) e.pass = L(f.required);
    if (!v.residency) e.residency = L(f.required);
    const qty = Number(v.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) e.quantity = "1 - 20";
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
      const ref = await submitApplication({
        type: "ticket", email: v.email.trim(), full_name: v.full_name.trim(), phone: v.phone.trim(), country: v.country.trim(),
        language: lang, consent: true, answers: { pass: v.pass, residency: v.residency, quantity: qty },
      });
      setCode(ref);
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
      <Seo title={f.reserveTitle} description={f.reserveLead} />
      <section className="sec">
        <div className="wrap form">
          {code ? (<><Progress value={1} sent label={L(f.progress)} /><Received code={code} /></>) : (
            <form onSubmit={submit} noValidate>
              <Progress value={0.5} label={L(f.progress)} />
              <h1 style={{ fontSize: "clamp(1.9rem, 5vw, 3.2rem)" }}>{L(f.reserveTitle)}</h1>
              <p className="lead" style={{ margin: "1rem 0 2rem" }}>{L(f.reserveLead)}</p>
              {banner && <p className="banner" role="alert">{banner}</p>}
              <SelectField id="fld-pass" label={L(f.pass)} required options={passes} value={v.pass} error={errors.pass} onChange={(x) => set("pass", x)} />
              <SelectField id="fld-residency" label={L(f.residency)} required value={v.residency} error={errors.residency} onChange={(x) => set("residency", x)}
                options={[{ value: "egypt", label: f.resEgypt }, { value: "international", label: f.resAbroad }]} />
              <TextField id="fld-quantity" label={L(f.quantity)} required type="text" max={2} value={v.quantity} error={errors.quantity} onChange={(x) => set("quantity", x.replace(/\D/g, ""))} />
              <TextField id="fld-full_name" label={L(f.fullName)} required autoComplete="name" max={200} value={v.full_name} error={errors.full_name} onChange={(x) => set("full_name", x)} />
              <TextField id="fld-email" label={L(f.email)} required type="email" autoComplete="email" max={255} value={v.email} error={errors.email} onChange={(x) => set("email", x)} />
              <TextField id="fld-phone" label={L(f.phone)} type="tel" autoComplete="tel" max={40} value={v.phone} error={errors.phone} onChange={(x) => set("phone", x)} />
              <TextField id="fld-country" label={L(f.country)} required autoComplete="country-name" max={100} value={v.country} error={errors.country} onChange={(x) => set("country", x)} />
              <div className="field">
                <label className="check" htmlFor="consent">
                  <input id="consent" type="checkbox" checked={v.consent} aria-invalid={!!errors.consent} onChange={(e) => set("consent", e.target.checked)} />
                  <span>{L(f.consent)} <Link to={localePath("/privacy")}>{L(f.privacyLink)}</Link></span>
                </label>
                {errors.consent && <p className="err" role="alert">{errors.consent}</p>}
              </div>
              <div className="actions"><button className="btn" type="submit" disabled={busy}>{busy ? L(f.sending) : L(f.reserve)}</button></div>
            </form>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default ApplyTicket;
