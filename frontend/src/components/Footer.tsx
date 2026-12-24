import { Link } from "react-router-dom";
import RaiseLogo from "./RaiseLogo";
import { useLanguage } from "@/i18n";

const Footer = () => {
  const { t, localePath } = useLanguage();

  const footerLinks = {
    [t.footer.summit]: [
      { label: t.footer.aboutRaise, href: localePath("/about") },
      { label: t.footer.experienceLink, href: localePath("/experience") },
      { label: t.footer.programLink, href: localePath("/program") },
      { label: t.footer.speakersLink, href: localePath("/speakers") },
      { label: t.footer.venueLink, href: localePath("/venue") },
    ],
    [t.footer.participate]: [
      { label: t.footer.getTicketsLink, href: localePath("/tickets") },
      { label: t.footer.applyStartup, href: localePath("/startups") },
      { label: t.footer.investorPass, href: localePath("/investors") },
      { label: t.footer.becomeSponsor, href: localePath("/partners") },
    ],
    [t.footer.connect]: [
      { label: t.footer.contactUs, href: localePath("/contact") },
      { label: t.footer.newsMedia, href: localePath("/news") },
      { label: t.footer.faq, href: localePath("/faq") },
      { label: t.footer.pressKit, href: localePath("/news") },
    ],
  };

  return (
    <footer className="bg-primary pt-20 pb-8 relative">
      <div className="absolute top-0 left-0 right-0 brand-gradient-bar" />
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          <div className="lg:col-span-2">
            <RaiseLogo className="h-7 w-auto mb-6" light />
            <p className="text-offwhite/40 text-sm leading-relaxed max-w-sm mb-6">
              {t.footer.tagline}
              <br />
              {t.footer.dateLocation}
            </p>
            <p className="text-offwhite/25 text-xs">{t.footer.venue}</p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold text-offwhite/60 uppercase tracking-[0.15em] mb-5">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.href} className="text-sm text-offwhite/35 hover:text-coral transition-colors duration-300">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-offwhite/8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-offwhite/25">{t.footer.rights}</p>
          <div className="flex items-center gap-6">
            <Link to={localePath("/privacy")} className="text-xs text-offwhite/25 hover:text-offwhite/50 transition-colors">{t.footer.privacy}</Link>
            <Link to={localePath("/terms")} className="text-xs text-offwhite/25 hover:text-offwhite/50 transition-colors">{t.footer.terms}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
