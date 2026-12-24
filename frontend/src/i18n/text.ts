export interface Text { en: string; ar: string }
/** Every public sentence is written once in each language, side by side. */
export const t2 = (en: string, ar: string): Text => ({ en, ar });
