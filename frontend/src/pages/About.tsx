import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Target, Zap, Users, MapPin } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/i18n";

const impactStats = [
  { value: "$200M+", label: "Investments Facilitated" },
  { value: "120+", label: "Deals Closed" },
  { value: "85%", label: "Return Rate" },
  { value: "50+", label: "Countries Represented" },
];

const About = () => {
  const { t } = useLanguage();
  const missionRef = useRef(null);
  const whyRef = useRef(null);
  const missionInView = useInView(missionRef, { once: true, margin: "-100px" });
  const whyInView = useInView(whyRef, { once: true, margin: "-100px" });

  const reasons = [
    { icon: Users, title: t.about.why1Title, desc: t.about.why1Desc },
    { icon: Zap, title: t.about.why2Title, desc: t.about.why2Desc },
    { icon: Target, title: t.about.why3Title, desc: t.about.why3Desc },
    { icon: MapPin, title: t.about.why4Title, desc: t.about.why4Desc },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 hero-bg grain-overlay overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-orange/10 blur-[150px] animate-glow-pulse" />
        </div>
        <div className="absolute top-0 left-0 right-0 brand-gradient-bar" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">
            {t.about.label}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.about.heroTitle1}<br /><span className="bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent">{t.about.heroTitle2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto">
            {t.about.heroSubtitle}
          </motion.p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      {/* Mission */}
      <section ref={missionRef} className="py-24 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={missionInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="max-w-3xl mx-auto text-center mb-16">
            <span className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">{t.about.missionLabel}</span>
            <h2 className="font-display text-4xl md:text-5xl text-foreground mb-6">{t.about.missionTitle}</h2>
            <p className="text-muted-foreground leading-relaxed text-lg">{t.about.missionText}</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {impactStats.map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={missionInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.2 + i * 0.1 }} className="text-center p-6 rounded-2xl border border-border bg-card">
                <div className="text-3xl font-display bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Attend */}
      <section ref={whyRef} className="py-24 hero-bg grain-overlay relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={whyInView ? { opacity: 1, y: 0 } : {}} className="text-center mb-16">
            <span className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">{t.about.whyLabel}</span>
            <h2 className="font-display text-4xl md:text-5xl text-offwhite mb-4">{t.about.whyTitle}</h2>
            <p className="text-offwhite/50 max-w-xl mx-auto">{t.about.whySubtitle}</p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {reasons.map((r, i) => (
              <motion.div key={r.title} initial={{ opacity: 0, y: 30 }} animate={whyInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.1 + i * 0.1 }} className="group p-8 rounded-2xl border border-offwhite/8 bg-offwhite/5 hover:border-orange/20 transition-all duration-500">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange/20 to-coral/10 text-orange flex items-center justify-center mb-5">
                  <r.icon size={24} />
                </div>
                <h3 className="text-xl font-bold text-offwhite mb-3 group-hover:text-orange transition-colors">{r.title}</h3>
                <p className="text-offwhite/50 leading-relaxed">{r.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
