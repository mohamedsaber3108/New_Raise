import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLanguage } from "@/i18n";
import brand from "@/config/brand";
import { footerNav, nav, ui } from "@/content/site";
import { f } from "@/content/forms";
import { startTabIcon } from "@/lib/tabIcon";
import Mark from "./Mark";

/** Fades blocks in once, as they scroll into view. Without scripts every block is already visible. */
const useReveal = (key: string) => {
  useEffect(() => {
    const root = document.documentElement;
    if (!("IntersectionObserver" in window)) return;
    root.classList.add("motion");
    const seen = new WeakSet<Element>();
    const timers: number[] = [];
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    // Also picks up blocks that appear later, for example after data arrives.
    const scan = () => {
      const fresh = Array.from(document.querySelectorAll<HTMLElement>(".rv")).filter((el) => !seen.has(el));
      fresh.forEach((el) => { seen.add(el); io.observe(el); });
      // Safety net: never leave a block hidden if the observer does not fire.
      if (fresh.length) timers.push(window.setTimeout(() => fresh.forEach((el) => el.classList.add("in")), 2500));
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById("main") ?? document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); timers.forEach((t) => window.clearTimeout(t)); };
  }, [key]);
};

const Layout = ({ children }: { children: ReactNode }) => {
  const { L, lang, setLang, localePath } = useLanguage();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const wipe = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useReveal(pathname);
  useEffect(() => (brand.falls ? startTabIcon() : undefined), []);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    if (first.current) { first.current = false; return; }
    const el = wipe.current;
    if (!el) return;
    el.classList.remove("go");
    void el.offsetWidth; // restart the animation
    el.classList.add("go");
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="site" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <a className="skip" href="#main">{L(ui.skip)}</a>
      <div className="wipe" ref={wipe} aria-hidden="true" />
      <header className="hdr">
        <div className="wrap">
          <Link className={`logo${brand.falls ? " falls" : ""}`} to={localePath("/")} aria-label={brand.name}><Mark /></Link>
          <nav aria-label={L(ui.menu)}>
            <ul>
              {nav.map((n) => (
                <li key={n.path}><NavLink to={localePath(n.path)}>{L(n.label)}</NavLink></li>
              ))}
            </ul>
          </nav>
          <div className="tools">
            <Link className="btn small" to={localePath("/apply")}>{L(ui.apply)}</Link>
            <button type="button" className="lang" onClick={() => setLang(lang === "ar" ? "en" : "ar")} lang={lang === "ar" ? "en" : "ar"} aria-label={L(f.language)}>
              {L(f.switchTo)}
            </button>
          </div>
          <button type="button" className="burger" aria-expanded={open} aria-controls="mnav" aria-label={open ? L(ui.close) : L(ui.menu)} onClick={() => setOpen((v) => !v)}>
            <span />
          </button>
        </div>
      </header>
      <div id="mnav" className={`mnav${open ? " open" : ""}`} hidden={!open}>
        <nav aria-label={L(ui.menu)}>
          <ul>
            {nav.map((n) => (<li key={n.path}><Link to={localePath(n.path)}>{L(n.label)}</Link></li>))}
            <li><Link to={localePath("/contact")}>{L(footerNav[2].links[0].label)}</Link></li>
          </ul>
        </nav>
        <Link className="btn" to={localePath("/apply")}>{L(ui.apply)}</Link>
      </div>

      <main id="main" tabIndex={-1}>{children}</main>

      <footer className="ftr">
        <div className="wrap">
          <div className="cols">
            <div>
              <Link className={`logo${brand.falls ? " falls" : ""}`} to={localePath("/")} aria-label={brand.name}><Mark /></Link>
              <p>{L(ui.date)}</p>
            </div>
            {footerNav.map((g, i) => (
              <div key={i}>
                <h2>{L(g.title)}</h2>
                <ul>{g.links.map((l) => (<li key={l.path}><Link to={localePath(l.path)}>{L(l.label)}</Link></li>))}</ul>
              </div>
            ))}
          </div>
          <small>© {new Date().getFullYear()} {brand.name}. {L(f.rights)} {L(f.independent)}</small>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
