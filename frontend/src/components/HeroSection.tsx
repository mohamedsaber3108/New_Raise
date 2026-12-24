import { motion } from "framer-motion";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { Button } from "./ui/button";
import { useLanguage } from "@/i18n";
import NileCinematicHero from "./nile/NileCinematicHero";
import { useJourney } from "./nile/NileJourneyEngine";

const HeroSection = () => {
  const { t } = useLanguage();
  const { scrollProgress } = useJourney();

  return (
    <section className="relative min-h-screen flex items-end justify-center overflow-hidden pb-16 md:pb-24">
      <NileCinematicHero scrollProgress={scrollProgress} />
      <div className="absolute inset-0 hero-bg -z-10" />
      <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Date pill — top center */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex justify-center mb-12"
          >
            <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full border border-offwhite/10 bg-offwhite/5 backdrop-blur-md">
              <Calendar size={14} className="text-coral" />
              <span className="text-sm text-offwhite/80 font-medium tracking-wide">{t.hero.date}</span>
              <span className="w-px h-4 bg-offwhite/20" />
              <MapPin size={14} className="text-orange" />
              <span className="text-sm text-offwhite/80 font-medium tracking-wide">{t.hero.location}</span>
            </div>
          </motion.div>

          {/* Headline — staggered lines with dramatic sizing */}
          <div className="text-center space-y-1 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 1, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.5rem] text-offwhite leading-[1] tracking-tight">
                {t.hero.line1}
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 1.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.5rem] text-offwhite leading-[1] tracking-tight">
                {t.hero.line2}
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1, delay: 1.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.5rem] leading-[1.1] tracking-tight bg-gradient-to-r from-orange via-coral to-orange bg-clip-text text-transparent">
                {t.hero.line3}
              </h1>
            </motion.div>
          </div>

          {/* Decorative gradient line */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.2, delay: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-32 h-[2px] rounded-full mb-8 origin-center"
            style={{ background: "linear-gradient(90deg, transparent, hsl(8,100%,68%), hsl(30,100%,55%), transparent)" }}
          />

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-base md:text-lg lg:text-xl text-offwhite/50 max-w-2xl mx-auto mb-12 leading-relaxed text-center font-light"
          >
            {t.hero.subtitle}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button variant="coral" size="lg" className="group text-base px-10 py-6 rounded-lg shadow-lg shadow-coral/20">
              {t.hero.cta1}
              <ArrowRight size={18} className="ms-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button variant="glass" size="lg" className="text-base px-10 py-6 rounded-lg border-offwhite/15">
              {t.hero.cta2}
            </Button>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.5, duration: 0.8 }}
            className="mt-16 flex flex-col items-center gap-2"
          >
            <span className="text-[10px] uppercase tracking-[0.3em] text-offwhite/25 font-medium">{t.hero.scroll}</span>
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-px h-10 bg-gradient-to-b from-coral/40 via-orange/20 to-transparent"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
