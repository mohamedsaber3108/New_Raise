import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import { AreaField, ChipsField, SelectField, TextField } from "@/components/site/FormBits";
import { Progress, Received, failText } from "@/components/site/ApplyBits";
import { useLanguage } from "@/i18n";
import { trackById, type Field } from "@/content/apply";
import { f, tpl } from "@/content/forms";
import { FormError, submitApplication, type ApplicationType } from "@/lib/applications";
import {
  clearDraft, emptyValues, fromQuery, loadDraft, saveDraft, stepOf, toPayload, validateAll, validateAnswers, validatePerson,
  type Answer, type ErrorCode, type Errors, type Values,
} from "@/lib/applyForm";
import NotFound from "./NotFound";

const messages: Record<ErrorCode, typeof f.required> = {
  required: f.required, badEmail: f.badEmail, badUrl: f.badUrl, pickOne: f.pickOne, mustConsent: f.mustConsent,
};

const ApplyTrack = () => {
  const { track: id } = useParams();
  const track = trackById(id);
  if (!track) return <NotFound />;
  return <TrackForm key={track.id} trackId={track.id} />;
};

const TrackForm = ({ trackId }: { trackId: string }) => {
  const track = trackById(trackId)!;
  const { L, lang, localePath } = useLanguage();
  const { search } = useLocation();
  const [values, setValues] = useState<Values>(() => {
    const draft = loadDraft(trackId) ?? emptyValues();
    return { ...draft, answers: { ...draft.answers, ...fromQuery(track, search) } };
  });
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [errors, setErrors] = useState<Errors>({});
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const trap = useRef("");

  useEffect(() => { if (!code) saveDraft(trackId, values); }, [values, trackId, code]);
  useEffect(() => { heading.current?.focus(); }, [step]);

  const err = (key: string): string | undefined =>
    errors[key] ? L(messages[errors[key]]) : serverErrors[key];

  const set = <K extends keyof Values>(k: K, v: Values[K]) => {
    setValues((s) => ({ ...s, [k]: v }));
    setErrors((e) => { const { [k as string]: _gone, ...rest } = e; return rest; });
    setServerErrors((e) => { const { [k as string]: _gone, ...rest } = e; return rest; });
  };
  const setAnswer = (key: string, v: Answer) => {
    setValues((s) => ({ ...s, answers: { ...s.answers, [key]: v } }));
    setErrors((e) => { const { [`answers.${key}`]: _gone, ...rest } = e; return rest; });
    setServerErrors((e) => { const { [`answers.${key}`]: _gone, ...rest } = e; return rest; });
  };

  const focusFirst = (keys: string[]) => {
    const first = keys[0];
    if (!first) return;
    const idOf = first.startsWith("answers.") ? `fld-${first.slice(8)}` : first === "consent" ? "consent" : `fld-${first}`;
    requestAnimationFrame(() => document.getElementById(idOf)?.focus());
  };

  const next = () => {
    const e = step === 0 ? validatePerson(track, values) : validateAnswers(track, values);
    setErrors(e);
    if (Object.keys(e).length) { setBanner(L(f.fixErrors)); focusFirst(Object.keys(e)); return; }
    setBanner("");
    setStep((s) => (s + 1) as 0 | 1 | 2);
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (step < 2) { next(); return; }
    const e = validateAll(track, values);
    setErrors(e);
    if (Object.keys(e).length) {
      const keys = Object.keys(e).sort((a, b) => stepOf(a) - stepOf(b));
      setStep(stepOf(keys[0]));
      setBanner(L(f.fixErrors));
      focusFirst(keys);
      return;
    }
    setBusy(true);
    setBanner("");
    try {
      const ref = await submitApplication({ ...toPayload(track, values, lang), type: track.id as ApplicationType, company_fax: trap.current });
      clearDraft(trackId);
      setCode(ref);
    } catch (x) {
      const fe = x instanceof FormError ? x : new FormError("unexpected");
      if (Object.keys(fe.fields).length) {
        setServerErrors(fe.fields);
        const keys = Object.keys(fe.fields).sort((a, b) => stepOf(a) - stepOf(b));
        setStep(stepOf(keys[0]));
        setBanner(L(f.fixErrors));
        focusFirst(keys);
      } else {
        setBanner(failText(fe.status, L));
      }
    } finally { setBusy(false); }
  };

  const name = L(track.name);
  const stepNames = useMemo(() => [L(f.stepYou), tpl(L(f.stepTrack), { track: name }), L(f.stepReview)], [L, name]);

  const renderField = (fld: Field) => {
    const key = `answers.${fld.key}`;
    const common = { id: `fld-${fld.key}`, label: L(fld.label), required: !!fld.required, error: err(key), hint: fld.hint ? L(fld.hint) : undefined };
    const a = values.answers[fld.key];
    switch (fld.kind) {
      case "area": return <AreaField key={fld.key} {...common} max={fld.max ?? 1500} value={typeof a === "string" ? a : ""} onChange={(v) => setAnswer(fld.key, v)} />;
      case "select": return <SelectField key={fld.key} {...common} options={fld.options ?? []} value={typeof a === "string" ? a : ""} onChange={(v) => setAnswer(fld.key, v)} />;
      case "chips": return <ChipsField key={fld.key} {...common} options={fld.options ?? []} value={Array.isArray(a) ? a : []} onChange={(v) => setAnswer(fld.key, v)} />;
      case "url": return <TextField key={fld.key} {...common} type="url" max={fld.max} value={typeof a === "string" ? a : ""} onChange={(v) => setAnswer(fld.key, v)} />;
      default: return <TextField key={fld.key} {...common} max={fld.max} value={typeof a === "string" ? a : ""} onChange={(v) => setAnswer(fld.key, v)} />;
    }
  };

  const review = (label: string, value: string) => value ? (<div key={label}><dt className="hint">{label}</dt><dd style={{ margin: "0 0 0.8rem" }}>{value}</dd></div>) : null;
  const show = (fld: Field) => {
    const a = values.answers[fld.key];
    if (Array.isArray(a)) return a.map((v) => { const o = fld.options?.find((x) => x.value === v); return o ? L(o.label) : v; }).join("، ");
    if (typeof a === "string" && fld.options) { const o = fld.options.find((x) => x.value === a); return o ? L(o.label) : a; }
    return typeof a === "string" ? a : "";
  };

  return (
    <Layout>
      <Seo title={{ en: `${track.name.en}: apply`, ar: `${track.name.ar}: التقديم` }} description={track.line} />
      <section className="sec">
        <div className="wrap form">
          {code ? (
            <>
              <Progress value={1} sent label={L(f.progress)} />
              <Received code={code} />
            </>
          ) : (
            <form onSubmit={submit} noValidate>
              <Progress value={step / 2} label={L(f.progress)} />
              <p className="hint">{tpl(L(f.step), { n: step + 1, total: 3 })}</p>
              <ol className="steps" aria-label={L(f.progress)}>
                {stepNames.map((s, i) => <li key={i} aria-current={i === step ? "step" : undefined}>{s}</li>)}
              </ol>
              <h1 ref={heading} tabIndex={-1} style={{ fontSize: "clamp(1.9rem, 5vw, 3.2rem)" }}>{L(f.applyTo)} {name}</h1>
              <p className="lead" style={{ margin: "1rem 0 2rem" }}>{L(track.line)}</p>
              {banner && <p className="banner" role="alert">{banner}</p>}

              {/* Spam trap. People never see it. */}
              <div className="hp" aria-hidden="true"><label>Fax<input type="text" tabIndex={-1} autoComplete="off" onChange={(e) => { trap.current = e.target.value; }} /></label></div>

              {step === 0 && (
                <div>
                  <TextField id="fld-full_name" label={L(f.fullName)} required autoComplete="name" max={200} value={values.full_name} error={err("full_name")} onChange={(v) => set("full_name", v)} />
                  <TextField id="fld-email" label={L(f.email)} required type="email" autoComplete="email" max={255} value={values.email} error={err("email")} onChange={(v) => set("email", v)} />
                  <TextField id="fld-phone" label={L(f.phone)} type="tel" autoComplete="tel" max={40} value={values.phone} error={err("phone")} onChange={(v) => set("phone", v)} />
                  <TextField id="fld-country" label={L(f.country)} required autoComplete="country-name" max={100} value={values.country} error={err("country")} onChange={(v) => set("country", v)} />
                  <TextField id="fld-organisation" label={track.orgLabel ? L(track.orgLabel) : L(f.organisation)} required={!track.personal} autoComplete="organization" max={300} value={values.organisation} error={err("organisation")} onChange={(v) => set("organisation", v)} />
                </div>
              )}

              {step === 1 && <div>{track.fields.map(renderField)}</div>}

              {step === 2 && (
                <div>
                  <dl>
                    {review(L(f.fullName), values.full_name)}
                    {review(L(f.email), values.email)}
                    {review(L(f.phone), values.phone)}
                    {review(L(f.country), values.country)}
                    {review(track.orgLabel ? L(track.orgLabel) : L(f.organisation), values.organisation)}
                    {track.fields.map((fld) => review(L(fld.label), show(fld)))}
                  </dl>
                  <div className="field">
                    <label className="check" htmlFor="consent">
                      <input id="consent" type="checkbox" checked={values.consent} aria-invalid={!!err("consent")} aria-describedby={err("consent") ? "consent-err" : undefined} onChange={(e) => set("consent", e.target.checked)} />
                      <span>{L(f.consent)} <Link to={localePath("/privacy")}>{L(f.privacyLink)}</Link></span>
                    </label>
                    {err("consent") && <p className="err" id="consent-err" role="alert">{err("consent")}</p>}
                    {serverErrors.email && <p className="err" role="alert">{serverErrors.email}</p>}
                  </div>
                </div>
              )}

              <div className="actions">
                {step > 0 && <button type="button" className="btn line" onClick={() => { setBanner(""); setStep((s) => (s - 1) as 0 | 1 | 2); }}>{L(f.back)}</button>}
                {step < 2
                  ? <button type="button" className="btn" onClick={next}>{L(f.next)}</button>
                  : <button type="submit" className="btn" disabled={busy}>{busy ? L(f.sending) : L(f.send)}</button>}
                <button type="button" className="btn line" onClick={() => { clearDraft(trackId); setValues(emptyValues()); setStep(0); setErrors({}); setServerErrors({}); }}>{L(f.clearDraft)}</button>
              </div>
              <p className="hint" style={{ marginTop: "1rem" }}>{L(f.draftSaved)}</p>
            </form>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default ApplyTrack;
