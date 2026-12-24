import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Lightbulb, Users, Handshake, Presentation } from "lucide-react";
import { useLanguage } from "@/i18n";
import TiltCard from "./nile/TiltCard";

const ExperienceSection = () => {
  const { t } = useLanguage();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const formats = [
    { icon: Lightbulb, title: t.experience.labs, description: t.experience.labsDesc, color: "coral" },
    { icon: Users, title: t.experience.roundtables, description: t.experience.roundtablesDesc, color: "orange" },
    { icon: Handshake, title: t.experience.dealLounge, description: t.experience.dealLoungeDesc, color: "coral" },
    { icon: Presentation, title: t.experience.showcases, description: t.experience.showcasesDesc, color: "orange" },
  ];

  return (
    <section ref={ref} className="py-24 bg-background relative">
      <div className="container mx-auto px-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">{t.experience.label}</span>
          <h2 className="font-display text-4xl md:text-5xl text-foreground mb-4">
            {t.experience.title1}<br /><span className="text-coral">{t.experience.title2}</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">{t.experience.subtitle}</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {formats.map((format, i) => (
            <TiltCard key={format.title} className="rounded-2xl">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="group relative p-8 rounded-2xl border border-border bg-card hover:border-coral/20 transition-all duration-500 cursor-pointer overflow-hidden"
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl bg-gradient-to-br from-coral/5 to-transparent" />
                <div className="relative z-10">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${format.color === 'coral' ? 'bg-coral/10 text-coral' : 'bg-orange/10 text-orange'}`}>
                    <format.icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-coral transition-colors duration-300">{format.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{format.description}</p>
                </div>
              </motion.div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
