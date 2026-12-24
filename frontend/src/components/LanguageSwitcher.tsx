import { useLanguage } from "@/i18n";
import { Globe } from "lucide-react";

const LanguageSwitcher = () => {
  const { lang, setLang } = useLanguage();

  return (
    <button
      onClick={() => setLang(lang === "en" ? "ar" : "en")}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-offwhite/70 hover:text-offwhite hover:bg-offwhite/5 transition-colors duration-300"
      aria-label="Switch language"
    >
      <Globe size={14} />
      <span>{lang === "en" ? "العربية" : "English"}</span>
    </button>
  );
};

export default LanguageSwitcher;
