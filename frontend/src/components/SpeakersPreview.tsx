import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { useLanguage } from "@/i18n";

const speakers = [
  { name: "Dr. Amira Hassan", role: "CEO, NileTech Ventures", initials: "AH" },
  { name: "James Chen", role: "Partner, Horizon Capital", initials: "JC" },
  { name: "Fatima Al-Rashid", role: "Founder, SolarNova", initials: "FA" },
  { name: "Marcus Williams", role: "CTO, DataBridge AI", initials: "MW" },
  { name: "Nour El-Din", role: "VP Innovation, CairoTech", initials: "NE" },
  { name: "Sarah Okonkwo", role: "Managing Director, AfriGrowth", initials: "SO" },
];

const SpeakersPreview = () => {
  const { t } = useLanguage();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="py-24 hero-bg grain-overlay relative overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 gap-6"
        >
          <div>
            <span className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">{t.speakers.label}</span>
            <h2 className="font-display text-4xl md:text-5xl text-offwhite">
              {t.speakers.title1}<br /><span className="bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent">{t.speakers.title2}</span>
            </h2>
          </div>
          <Button variant="glass" className="group self-start md:self-auto">
            {t.speakers.viewAll}
            <ArrowRight size={16} className="ms-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {speakers.map((speaker, i) => (
            <motion.div
              key={speaker.name}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group cursor-pointer text-center"
            >
              <div className="w-full aspect-square rounded-2xl bg-gradient-to-br from-primary/80 to-primary/40 border border-offwhite/8 flex items-center justify-center mb-4 group-hover:border-coral/30 transition-all duration-500 overflow-hidden relative">
                <span className="text-2xl font-display text-offwhite/40 group-hover:text-coral/60 transition-colors duration-300">{speaker.initials}</span>
                <div className="absolute inset-0 bg-gradient-to-t from-coral/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
              <h4 className="text-sm font-semibold text-offwhite group-hover:text-coral transition-colors duration-300">{speaker.name}</h4>
              <p className="text-xs text-offwhite/40 mt-1">{speaker.role}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SpeakersPreview;
