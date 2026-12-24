import type { Track } from "@/content/apply";

export type Answer = string | string[];
export interface Values {
  full_name: string;
  email: string;
  phone: string;
  organisation: string;
  country: string;
  consent: boolean;
  answers: Record<string, Answer>;
}
export type ErrorCode = "required" | "badEmail" | "badUrl" | "pickOne" | "mustConsent";
/** Keys are "full_name", "email", "answers.<field>" and so on. */
export type Errors = Record<string, ErrorCode>;

export const emptyValues = (): Values => ({ full_name: "", email: "", phone: "", organisation: "", country: "", consent: false, answers: {} });

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (s: string) => EMAIL.test(s.trim());
export const isHttpUrl = (s: string) => {
  try { const u = new URL(s.trim()); return u.protocol === "http:" || u.protocol === "https:"; } catch { return false; }
};

/** Step 0: who is applying. Personal tracks do not need an organisation. */
export const validatePerson = (track: Track, v: Values): Errors => {
  const e: Errors = {};
  if (!v.full_name.trim()) e.full_name = "required";
  if (!v.email.trim()) e.email = "required";
  else if (!isEmail(v.email)) e.email = "badEmail";
  if (!v.country.trim()) e.country = "required";
  if (!track.personal && !v.organisation.trim()) e.organisation = "required";
  return e;
};

/** Step 1: the questions of the track. */
export const validateAnswers = (track: Track, v: Values): Errors => {
  const e: Errors = {};
  for (const fld of track.fields) {
    const a = v.answers[fld.key];
    const key = `answers.${fld.key}`;
    if (fld.kind === "chips") {
      if (fld.required && !(Array.isArray(a) && a.length)) e[key] = "pickOne";
      continue;
    }
    const s = typeof a === "string" ? a.trim() : "";
    if (fld.required && !s) { e[key] = "required"; continue; }
    if (fld.kind === "url" && s && !isHttpUrl(s)) e[key] = "badUrl";
  }
  return e;
};

export const validateConsent = (v: Values): Errors => (v.consent ? {} : { consent: "mustConsent" });

export const validateAll = (track: Track, v: Values): Errors => ({ ...validatePerson(track, v), ...validateAnswers(track, v), ...validateConsent(v) });

/** Which step shows a given error key. */
export const stepOf = (key: string): 0 | 1 | 2 => (key === "consent" ? 2 : key.startsWith("answers.") ? 1 : 0);

/** Body for POST /applications. Empty optional answers are left out; multi-choice answers are always arrays. */
export const toPayload = (track: Track, v: Values, language: "en" | "ar") => {
  const answers: Record<string, Answer> = {};
  for (const fld of track.fields) {
    const a = v.answers[fld.key];
    if (fld.kind === "chips") answers[fld.key] = Array.isArray(a) ? a : [];
    else if (typeof a === "string" && a.trim()) answers[fld.key] = a.trim();
  }
  return {
    type: track.id,
    email: v.email.trim(),
    full_name: v.full_name.trim(),
    phone: v.phone.trim(),
    organisation: v.organisation.trim(),
    country: v.country.trim(),
    language,
    consent: v.consent,
    answers,
  } as const;
};

/** Values taken from the match widget on the home page: ?offer=Technology&need=Distribution */
export const fromQuery = (track: Track, search: string): Record<string, Answer> => {
  const q = new URLSearchParams(search);
  const out: Record<string, Answer> = {};
  for (const key of ["offer", "need"]) {
    const raw = q.get(key);
    const fld = track.fields.find((x) => x.key === key && x.kind === "chips");
    if (raw && fld) {
      const allowed = new Set(fld.options?.map((o) => o.value));
      const picks = raw.split(",").map((s) => s.trim()).filter((s) => allowed.has(s));
      if (picks.length) out[key] = picks;
    }
  }
  return out;
};

const draftKey = (id: string) => `raisee.draft.${id}`;
export const loadDraft = (id: string): Values | null => {
  try {
    const raw = localStorage.getItem(draftKey(id));
    return raw ? { ...emptyValues(), ...JSON.parse(raw), consent: false } : null;
  } catch { return null; }
};
export const saveDraft = (id: string, v: Values) => {
  try { localStorage.setItem(draftKey(id), JSON.stringify({ ...v, consent: false })); } catch { /* storage unavailable */ }
};
export const clearDraft = (id: string) => {
  try { localStorage.removeItem(draftKey(id)); } catch { /* storage unavailable */ }
};
