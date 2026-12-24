import { useState, type FormEvent } from "react";
import { useLanguage } from "@/i18n";
import { home } from "@/content/site";
import { f } from "@/content/forms";
import { FormError, submitApplication } from "@/lib/applications";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Three closed triangles. They shake when pressed and answer. The email form joins a waiting list. */
const Sealed = () => {
  const { L, lang } = useLanguage();
  const [shake, setShake] = useState<number | null>(null);
  const [reply, setReply] = useState<Record<number, number>>({});
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const press = (i: number) => {
    setShake(null);
    requestAnimationFrame(() => setShake(i));
    setReply((r) => ({ ...r, [i]: ((r[i] ?? -1) + 1) % home.sealedReplies.length }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) { setError(L(f.badEmail)); return; }
    setError("");
    setBusy(true);
    try {
      await submitApplication({ type: "notify", email: email.trim(), language: lang, consent: true, answers: { topic: "sealed" } });
      setDone(true);
    } catch (err) {
      setError(err instanceof FormError && err.status === 429 ? L(f.tooMany) : L(f.sendFailed));
    } finally { setBusy(false); }
  };

  return (
    <section className="sec red" aria-labelledby="sealed-h">
      <div className="wrap">
        <h2 id="sealed-h" className="rv">{L(home.sealed)}</h2>
        <p className="lead rv">{L(home.sealedLead)}</p>
        <div className="sealed rv">
          {[0, 1, 2].map((i) => (
            <button key={i} type="button" className={`seal${shake === i ? " shake" : ""}`} onClick={() => press(i)} onAnimationEnd={() => setShake(null)} aria-label={`${L(home.sealedName)}. ${L(f.openSealed)}`}>
              <svg viewBox="0 0 100 90" aria-hidden="true">
                <polygon points="50,4 96,86 4,86" />
                <path d="M38 58v-9a12 12 0 0 1 24 0v9M34 58h32v16H34z" />
              </svg>
              <span role="status">{reply[i] !== undefined ? L(home.sealedReplies[reply[i]]) : "\u00a0"}</span>
            </button>
          ))}
        </div>
        {done ? (
          <p className="banner ok-banner" role="status">{L(home.notifyOk)}</p>
        ) : (
          <form className="notify rv" onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="notify-email" className="sr-only">{L(f.email_)}</label>
              <input id="notify-email" type="email" autoComplete="email" placeholder={L(f.email_)} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} aria-describedby={error ? "notify-err" : undefined} dir="ltr" />
              {error && <p id="notify-err" className="err" role="alert">{error}</p>}
              <p className="hint">{L(home.notifyConsent)}</p>
            </div>
            <button className="btn dark" type="submit" disabled={busy}>{L(home.notify)}</button>
          </form>
        )}
      </div>
    </section>
  );
};

export default Sealed;
