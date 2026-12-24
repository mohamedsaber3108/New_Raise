import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { Text } from "./text";

type Lang = "en" | "ar";
interface Value {
  lang: Lang;
  /** Pick the current language out of a { en, ar } pair. */
  L: (text: Text) => string;
  setLang: (lang: Lang) => void;
  localePath: (path: string) => string;
}

const LanguageContext = createContext<Value>({ lang: "en", L: (t) => t.en, setLang: () => {}, localePath: (p) => `/en${p}` });

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const { lang: param } = useParams();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const lang: Lang = param === "ar" ? "ar" : "en";

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem("lang", lang); } catch { /* private mode */ }
    return () => { root.lang = "en"; root.dir = "ltr"; };
  }, [lang]);

  const value: Value = {
    lang,
    L: (t) => t[lang],
    setLang: (next) => navigate(`/${next}${pathname.replace(/^\/[^/]+/, "")}${search}`),
    localePath: (path) => `/${lang}${path === "/" ? "" : path}`,
  };
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);
