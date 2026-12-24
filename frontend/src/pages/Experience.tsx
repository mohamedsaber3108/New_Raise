import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Lightbulb, Users, Handshake, Presentation, ArrowRight, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n";
import TiltCard from "@/components/nile/TiltCard";

const Experience = () => {
  const { t } = useLanguage();
  const formatsRef = useRef(null);
  const journeyRef = useRef(null);
  const formatsInView = useInView(formatsRef, { once: true, margin: "-100px" });
  const journeyInView = useInView(journeyRef, { once: true, margin: "-100px" });

  const formats = [
    { icon: Lightbulb, title: t.experience.labs, description: t.experience.labsDesc, color: "coral" as const },
    { icon: Users, title: t.experience.roundtables, description: t.experience.roundtablesDesc, color: "orange" as const },
    { icon: Handshake, title: t.experience.dealLounge, description: t.experience.dealLoungeDesc, color: "coral" as const },
    { icon: Presentation, title: t.experience.showcases, description: t.experience.showcasesDesc, color: "orange" as const },
  ];

  const journeySteps = [
    { step: "01", title: "Arrive & Connect", desc: "Check in, meet your AI-matched connections, and settle into the energy of the Nile." },
    { step: "02", title: "Discover & Learn", desc: "Dive into keynotes, workshops, and innovation labs led by world-class experts." },
    { step: "03", title: "Deal & Build", desc: "Enter the Deal Lounge for curated 1-on-1 meetings with investors and partners." },
    { step: "04", title: "Celebrate & Launch", desc: "Pitch finals, awards ceremony, and the legendary RAISE closing night on the Corniche." },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 hero-bg grain-overlay overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/3 w-[600px] h-[600px] rounded-full bg-orange/10 blur-[180px] animate-glow-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-coral/8 blur-[120px] animate-glow-pulse" style={{ animationDelay: "2s" }} />
        </div>
        <div className="absolute top-0 left-0 right-0 brand-gradient-bar" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">
            {t.experience.label}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.experience.title1}<br /><span className="bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent">{t.experience.title2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto">
            {t.experience.subtitle}
          </motion.p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      {/* Formats Grid */}
      <section ref={formatsRef} className="py-24 bg-background relative">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={formatsInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="text-center mb-16">
            <span className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">Four Pillars</span>
            <h2 className="font-display text-4xl md:text-5xl text-foreground mb-4">
              Designed for <span className="text-coral">Action</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {formats.map((format, i) => (
              <TiltCard key={format.title} className="rounded-2xl">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={formatsInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.1 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="group relative p-8 rounded-2xl border border-border bg-card hover:border-coral/20 transition-all duration-500 cursor-pointer overflow-hidden"
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl bg-gradient-to-br from-orange/5 to-transparent" />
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

      {/* Journey Timeline */}
      <section ref={journeyRef} className="py-24 hero-bg grain-overlay relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={journeyInView ? { opacity: 1, y: 0 } : {}} className="text-center mb-16">
            <span className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">Your Journey</span>
            <h2 className="font-display text-4xl md:text-5xl text-offwhite mb-4">
              Three Days on <span className="bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent">the Nile</span>
            </h2>
            <p className="text-offwhite/50 max-w-xl mx-auto">Every moment is crafted to move you from inspiration to action.</p>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-6">
            {journeySteps.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                animate={journeyInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.1 + i * 0.15, duration: 0.6 }}
                className="group flex gap-6 p-6 rounded-2xl border border-offwhite/8 bg-offwhite/5 hover:border-orange/20 transition-all duration-500"
              >
                <div className="shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-orange to-coral flex items-center justify-center">
                  <span className="text-lg font-display text-offwhite">{step.step}</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-offwhite mb-2 group-hover:text-orange transition-colors">{step.title}</h3>
                  <p className="text-offwhite/50 leading-relaxed text-sm">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-background relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full bg-orange/10 blur-[150px]" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <Sparkles size={28} className="text-orange mx-auto mb-6" />
          <h2 className="font-display text-4xl md:text-5xl text-foreground mb-6">
            Ready to <span className="bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent">Experience</span> It?
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-10">
            RAISE Summit is more than panels and pitches. It's three days that can change the trajectory of your business.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="coral" size="lg" className="group text-base px-10">
              Book Your Ticket
              <ArrowRight size={18} className="ms-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button variant="glass" size="lg" className="text-base px-8">
              View the Program
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Experience;
