import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { useLanguage } from "@/i18n";

const CTASection = () => {
  const { t } = useLanguage();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="py-32 relative overflow-hidden bg-primary">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full bg-coral/15 blur-[180px]" />
      </div>
      <div className="absolute inset-0 grain-overlay" />

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto text-center"
        >
          <Sparkles size={32} className="text-coral mx-auto mb-6" />
          <h2 className="font-display text-4xl md:text-6xl text-offwhite mb-6 leading-tight">
            {t.cta.title1}<br />{t.cta.title2}
          </h2>
          <p className="text-lg text-offwhite/50 mb-10 max-w-xl mx-auto">{t.cta.subtitle}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="coral" size="lg" className="group text-base px-10">
              {t.cta.cta1}
              <ArrowRight size={18} className="ms-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button variant="glass" size="lg" className="text-base px-8">
              {t.cta.cta2}
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
