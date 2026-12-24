import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useLanguage } from "@/i18n";

const StatsStrip = () => {
  const { t } = useLanguage();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const stats = [
    { value: "5,000+", label: t.stats.attendees },
    { value: "40+", label: t.stats.countries },
    { value: "300+", label: t.stats.investors },
    { value: "500+", label: t.stats.startups },
    { value: "150+", label: t.stats.speakers },
  ];

  return (
    <section ref={ref} className="stats-gradient py-16 relative overflow-hidden">
      <div className="absolute inset-0 grain-overlay" />
      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-display bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent mb-1">{stat.value}</div>
              <div className="text-sm text-offwhite/50 uppercase tracking-[0.15em]">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsStrip;
