import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/i18n";
import brand from "@/config/brand";
import type { Text } from "@/i18n/text";

const setMeta = (attr: "name" | "property", key: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
};

const setLink = (rel: string, href: string, hreflang?: string) => {
  const sel = `link[rel="${rel}"]${hreflang ? `[hreflang="${hreflang}"]` : ""}`;
  let el = document.head.querySelector<HTMLLinkElement>(sel);
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
};

/** Sets title, description, canonical and hreflang for the current page and language. */
const Seo = ({ title, description, noindex }: { title: Text; description: Text; noindex?: boolean }) => {
  const { lang, L } = useLanguage();
  const { pathname } = useLocation();

  useEffect(() => {
    const full = `${L(title)} | ${brand.name}`;
    const desc = L(description);
    document.title = full;
    setMeta("name", "description", desc);
    setMeta("name", "robots", noindex ? "noindex" : "index,follow");
    setMeta("property", "og:title", full);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:locale", lang === "ar" ? "ar_EG" : "en");
    const rest = pathname.replace(/^\/(en|ar)/, "");
    const origin = window.location.origin;
    setLink("canonical", `${origin}/${lang}${rest}`);
    setLink("alternate", `${origin}/en${rest}`, "en");
    setLink("alternate", `${origin}/ar${rest}`, "ar");
    setLink("alternate", `${origin}/en${rest}`, "x-default");
  }, [lang, L, title, description, noindex, pathname]);

  return null;
};

export default Seo;
