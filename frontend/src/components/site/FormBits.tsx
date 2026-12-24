import type { ReactNode } from "react";
import { useLanguage } from "@/i18n";
import { f, tpl } from "@/content/forms";
import type { Option } from "@/content/apply";
import type { Text } from "@/i18n/text";

interface Base { id: string; label: string; error?: string; required?: boolean; hint?: string }

const Wrap = ({ id, label, error, required, hint, children }: Base & { children: ReactNode }) => {
  const { L } = useLanguage();
  return (
    <div className="field">
      <label htmlFor={id}>{label}{!required && <span className="hint"> ({L({ en: "optional", ar: "اختياري" })})</span>}</label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {children}
      {error && <p className="err" id={`${id}-err`} role="alert">{error}</p>}
    </div>
  );
};

const describe = (id: string, error?: string, hint?: string) =>
  [hint ? `${id}-hint` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;

export const TextField = (p: Base & {
  value: string; onChange: (v: string) => void; type?: "text" | "email" | "tel" | "url"; max?: number; autoComplete?: string; ltr?: boolean;
}) => (
  <Wrap {...p}>
    <input id={p.id} name={p.id} type={p.type ?? "text"} value={p.value} maxLength={p.max} autoComplete={p.autoComplete}
      dir={p.ltr || p.type === "email" || p.type === "url" || p.type === "tel" ? "ltr" : undefined}
      required={p.required} aria-required={p.required} aria-invalid={!!p.error} aria-describedby={describe(p.id, p.error, p.hint)}
      onChange={(e) => p.onChange(e.target.value)} />
  </Wrap>
);

export const AreaField = (p: Base & { value: string; onChange: (v: string) => void; max: number }) => {
  const { L } = useLanguage();
  return (
    <Wrap {...p}>
      <textarea id={p.id} name={p.id} value={p.value} maxLength={p.max} required={p.required} aria-required={p.required}
        aria-invalid={!!p.error} aria-describedby={describe(p.id, p.error, p.hint)} onChange={(e) => p.onChange(e.target.value)} />
      <p className="hint">{tpl(L(f.chars), { n: p.value.length, max: p.max })}</p>
    </Wrap>
  );
};

export const SelectField = (p: Base & { value: string; onChange: (v: string) => void; options: Option[] }) => {
  const { L } = useLanguage();
  return (
    <Wrap {...p}>
      <select id={p.id} name={p.id} value={p.value} required={p.required} aria-required={p.required} aria-invalid={!!p.error}
        aria-describedby={describe(p.id, p.error, p.hint)} onChange={(e) => p.onChange(e.target.value)}>
        <option value="">{L(f.choose)}</option>
        {p.options.map((o) => <option key={o.value} value={o.value}>{L(o.label)}</option>)}
      </select>
    </Wrap>
  );
};

export const ChipsField = (p: Base & { value: string[]; onChange: (v: string[]) => void; options: Option[] }) => {
  const { L } = useLanguage();
  const toggle = (v: string) => p.onChange(p.value.includes(v) ? p.value.filter((x) => x !== v) : [...p.value, v]);
  return (
    <div className="field">
      <fieldset className="chips" id={p.id} aria-describedby={describe(p.id, p.error, p.hint)} aria-invalid={!!p.error}>
        <legend>{p.label}{!p.required && <span className="hint"> ({L({ en: "optional", ar: "اختياري" } as Text)})</span>}</legend>
        {p.options.map((o) => (
          <button key={o.value} type="button" className="chip" aria-pressed={p.value.includes(o.value)} onClick={() => toggle(o.value)}>{L(o.label)}</button>
        ))}
      </fieldset>
      {p.error && <p className="err" id={`${p.id}-err`} role="alert">{p.error}</p>}
    </div>
  );
};
