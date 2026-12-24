import { createContext, useContext, ReactNode } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { en } from "./translations/en";
import { ar } from "./translations/ar";
import type { Translations } from "./translations/en";

type Lang = "en" | "ar";

interface LanguageContextValue {
  lang: Lang;
  t: Translations;
  setLang: (lang: Lang) => void;
  localePath: (path: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  t: en,
  setLang: () => {},
  localePath: (p) => p,
});

const translations: Record<Lang, Translations> = { en, ar };

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const { lang: paramLang } = useParams<{ lang?: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const lang: Lang = paramLang === "ar" ? "ar" : "en";
  const t = translations[lang];

  const setLang = (newLang: Lang) => {
    const currentPath = location.pathname;
    // Strip current lang prefix
    const stripped = currentPath.replace(/^\/(en|ar)/, "") || "/";
    navigate(`/${newLang}${stripped === "/" ? "" : stripped}`);
  };

  const localePath = (path: string) => `/${lang}${path === "/" ? "" : path}`;

  return (
    <LanguageContext.Provider value={{ lang, t, setLang, localePath }}>
      <div dir={t.dir} lang={lang}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
