import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n";
import { f } from "@/content/forms";

/** A boat rides a water line as the form moves forward. When the request is sent the sail lifts. */
export const Progress = ({ value, sent, label }: { value: number; sent?: boolean; label: string }) => (
  <div className={`prog${sent ? " sent" : ""}`} style={{ ["--p" as string]: value }} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}>
    <div className="water"><i /></div>
    <div className="boat" aria-hidden="true">
      <svg viewBox="0 0 32 37">
        <polygon className="sail" points="14,0 14,24 2,24" />
        <polygon className="sail" points="17,6 17,24 29,24" style={{ opacity: 0.75 }} />
        <polygon className="hull" points="0,27 32,27 26,35 6,35" />
      </svg>
    </div>
  </div>
);

/** Shows the follow-up code after any request that creates a record. */
export const Received = ({ code, title }: { code: string; title?: string }) => {
  const { L, localePath } = useLanguage();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); } catch { /* clipboard blocked: the code is on screen */ }
  };
  return (
    <div role="status" aria-live="polite">
      <h1 tabIndex={-1} ref={(el) => el?.focus()}>{title ?? L(f.doneTitle)}</h1>
      <p className="lead" style={{ marginTop: "1rem" }}>{L(f.doneLead)}</p>
      <p style={{ marginTop: "2rem" }}>{L(f.code)}</p>
      <p className="code" aria-label={`${L(f.code)}: ${code.split("").join(" ")}`}>{code}</p>
      <div className="actions">
        <button type="button" className="btn line" onClick={copy}>{copied ? L(f.copied) : L(f.copy)}</button>
        <Link className="btn" to={localePath(`/apply/status?code=${code}`)}>{L(f.followUp)}</Link>
        <Link className="btn line" to={localePath("/")}>{L(f.backHome)}</Link>
      </div>
    </div>
  );
};

/** Turns a failed request into one line of text. */
export const failText = (status: number, L: (t: typeof f.sendFailed) => string) =>
  status === 429 ? L(f.tooMany) : L(f.sendFailed);
