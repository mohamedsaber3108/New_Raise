import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { MapPin, Plane, Hotel, Train, Accessibility, Shield, Heart, Utensils, Ear } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/i18n";

const Venue = () => {
  const { t } = useLanguage();
  const travelRef = useRef(null);
  const accessRef = useRef(null);
  const travelInView = useInView(travelRef, { once: true, margin: "-100px" });
  const accessInView = useInView(accessRef, { once: true, margin: "-100px" });

  const travelItems = [
    { icon: Plane, title: t.venue.airport, desc: t.venue.airportDesc },
    { icon: Hotel, title: t.venue.hotels, desc: t.venue.hotelsDesc },
    { icon: Train, title: t.venue.transport, desc: t.venue.transportDesc },
  ];

  const accessItems = [
    { icon: Accessibility, text: t.venue.access1 },
    { icon: Ear, text: t.venue.access2 },
    { icon: Heart, text: t.venue.access3 },
    { icon: Utensils, text: t.venue.access4 },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="relative pt-32 pb-24 hero-bg grain-overlay overflow-hidden">
        <div className="absolute top-0 left-0 right-0 brand-gradient-bar" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-orange/8 blur-[180px] animate-glow-pulse" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-coral/8 blur-[120px] animate-glow-pulse" style={{ animationDelay: "2s" }} />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">{t.venue.label}</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.venue.title1}<br /><span className="bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent">{t.venue.title2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto">{t.venue.subtitle}</motion.p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
              <span className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">{t.venue.locationLabel}</span>
              <h2 className="font-display text-4xl md:text-5xl text-foreground mb-6">{t.venue.locationTitle}</h2>
              <p className="text-muted-foreground leading-relaxed text-lg mb-8">{t.venue.locationDesc}</p>
              <div className="flex items-center gap-3 text-muted-foreground">
                <MapPin size={18} className="text-coral" />
                <span>Mamsha Ahl Masr, Cairo Corniche, Cairo, Egypt</span>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="relative">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-border bg-gradient-to-br from-primary/5 to-orange/5 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full bg-orange/10 border-2 border-orange/30 flex items-center justify-center mx-auto mb-4">
                      <MapPin size={32} className="text-orange" />
                    </div>
                    <p className="text-foreground font-semibold text-lg">Mamsha Ahl Masr</p>
                    <p className="text-muted-foreground text-sm mt-1">30.0444° N, 31.2357° E</p>
                  </div>
                </div>
                <svg className="absolute bottom-0 left-0 right-0 opacity-20" viewBox="0 0 400 100" fill="none">
                  <path d="M0 80 Q100 20 200 60 Q300 100 400 40" stroke="hsl(30, 100%, 55%)" strokeWidth="2" fill="none" />
                  <path d="M0 90 Q100 30 200 70 Q300 110 400 50" stroke="hsl(8, 100%, 68%)" strokeWidth="1" fill="none" opacity="0.5" />
                </svg>
                <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "linear-gradient(hsl(0,0%,20%) 1px, transparent 1px), linear-gradient(90deg, hsl(0,0%,20%) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section ref={travelRef} className="py-24 hero-bg grain-overlay relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={travelInView ? { opacity: 1, y: 0 } : {}} className="text-center mb-16">
            <span className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">{t.venue.travelLabel}</span>
            <h2 className="font-display text-4xl md:text-5xl text-offwhite">{t.venue.travelTitle}</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {travelItems.map((item, i) => (
              <motion.div key={item.title} initial={{ opacity: 0, y: 30 }} animate={travelInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: i * 0.1 }} className="p-8 rounded-2xl border border-offwhite/8 bg-offwhite/5 text-center">
                <div className="w-14 h-14 rounded-xl bg-coral/10 text-coral flex items-center justify-center mx-auto mb-5">
                  <item.icon size={24} />
                </div>
                <h3 className="text-lg font-bold text-offwhite mb-3">{item.title}</h3>
                <p className="text-offwhite/50 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section ref={accessRef} className="py-24 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={accessInView ? { opacity: 1, y: 0 } : {}}>
              <span className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">{t.venue.accessLabel}</span>
              <h2 className="font-display text-3xl md:text-4xl text-foreground mb-4">{t.venue.accessTitle}</h2>
              <p className="text-muted-foreground mb-8">{t.venue.accessDesc}</p>
              <div className="space-y-4">
                {accessItems.map((item) => (
                  <div key={item.text} className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card">
                    <div className="w-10 h-10 rounded-lg bg-orange/10 text-orange flex items-center justify-center shrink-0"><item.icon size={18} /></div>
                    <span className="text-foreground text-sm font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={accessInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.2 }}>
              <span className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">{t.venue.safetyLabel}</span>
              <h2 className="font-display text-3xl md:text-4xl text-foreground mb-4">{t.venue.safetyTitle}</h2>
              <p className="text-muted-foreground mb-8">{t.venue.safetyDesc}</p>
              <div className="p-8 rounded-2xl border border-border bg-card">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-xl bg-coral/10 text-coral flex items-center justify-center"><Shield size={28} /></div>
                  <div>
                    <h4 className="font-bold text-foreground">24/7 Security</h4>
                    <p className="text-sm text-muted-foreground">Professional event security team</p>
                  </div>
                </div>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>• Medical staff and first aid stations throughout the venue</p>
                  <p>• Dedicated emergency hotline for all attendees</p>
                  <p>• Bag check and security screening at all entry points</p>
                  <p>• Well-lit pathways and CCTV coverage across the promenade</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Venue;
