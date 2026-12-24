import { useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Check, Star, ArrowRight, Users, Newspaper, Briefcase, Megaphone } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/i18n";

const tiers = [
  { name: "platinum", price: "$50,000", color: "coral", features: ["Main stage naming rights", "Keynote speaking slot (15 min)", "10 VIP passes", "Premium booth (6×6m)", "Logo on all marketing materials", "Deal Lounge priority access", "Dedicated account manager", "Post-event lead report", "Full-page program ad", "Social media spotlight (10 posts)"] },
  { name: "gold", price: "$25,000", color: "orange", features: ["Panel speaking opportunity", "5 Professional passes", "Standard booth (3×3m)", "Logo on website & signage", "Deal Lounge access", "Post-event attendee list", "Half-page program ad", "Social media mentions (5 posts)"] },
  { name: "silver", price: "$10,000", color: "coral", features: ["Workshop hosting opportunity", "3 Professional passes", "Shared exhibition space", "Logo on website", "Networking lounge access", "Quarter-page program ad", "Social media mention (2 posts)"] },
  { name: "community", price: "$3,000", color: "orange", features: ["2 Explorer passes", "Logo on partners page", "Community lounge branding", "Social media mention (1 post)", "Newsletter feature"] },
];

const currentSponsors = [
  { name: "NileTech Ventures", tier: "Platinum" },
  { name: "Horizon Capital", tier: "Platinum" },
  { name: "AfriGrowth Fund", tier: "Gold" },
  { name: "Cairo Angels", tier: "Gold" },
  { name: "SolarNova Energy", tier: "Silver" },
  { name: "DataBridge AI", tier: "Silver" },
  { name: "BuildTech", tier: "Community" },
  { name: "FinFlow", tier: "Community" },
];

const Partners = () => {
  const { t } = useLanguage();
  const [showForm, setShowForm] = useState(false);
  const tiersRef = useRef(null);
  const sponsorsRef = useRef(null);
  const tiersInView = useInView(tiersRef, { once: true, margin: "-50px" });
  const sponsorsInView = useInView(sponsorsRef, { once: true, margin: "-50px" });

  const whyItems = [
    { icon: Users, text: t.partners.why1 },
    { icon: Newspaper, text: t.partners.why2 },
    { icon: Briefcase, text: t.partners.why3 },
    { icon: Megaphone, text: t.partners.why4 },
  ];

  const tierNames: Record<string, string> = {
    platinum: t.partners.platinum,
    gold: t.partners.gold,
    silver: t.partners.silver,
    community: t.partners.community,
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="relative pt-32 pb-16 hero-bg grain-overlay overflow-hidden">
        <div className="absolute top-0 left-0 right-0 brand-gradient-bar" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-coral/10 blur-[150px] animate-glow-pulse" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">{t.partners.label}</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.partners.title1}<br /><span className="text-coral">{t.partners.title2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto mb-8">{t.partners.subtitle}</motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <Button variant="coral" size="lg" className="group" onClick={() => setShowForm(true)}>
              {t.partners.inquiryTitle}
              <ArrowRight size={18} className="ms-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl text-foreground mb-3">{t.partners.whyTitle}</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">{t.partners.whySubtitle}</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {whyItems.map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="p-6 rounded-2xl border border-border bg-card text-center">
                <div className="w-12 h-12 rounded-xl bg-coral/10 text-coral flex items-center justify-center mx-auto mb-4"><item.icon size={22} /></div>
                <p className="text-sm text-foreground font-medium">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section ref={tiersRef} className="py-20 hero-bg grain-overlay relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <span className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">{t.partners.tiersTitle}</span>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tiers.map((tier, i) => (
              <motion.div key={tier.name} initial={{ opacity: 0, y: 30 }} animate={tiersInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: i * 0.1 }} className={`p-8 rounded-2xl border flex flex-col ${tier.name === "platinum" ? "border-coral/30 bg-offwhite/8" : "border-offwhite/8 bg-offwhite/5"}`}>
                {tier.name === "platinum" && (
                  <div className="flex items-center gap-1 text-coral text-xs font-semibold mb-3"><Star size={12} /> FLAGSHIP</div>
                )}
                <h3 className="text-xl font-bold text-offwhite mb-1">{tierNames[tier.name]}</h3>
                <p className="text-3xl font-display text-offwhite mb-6">{tier.price}</p>
                <ul className="space-y-2.5 flex-1 mb-6">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-offwhite/50">
                      <Check size={14} className={`shrink-0 mt-0.5 ${tier.color === "coral" ? "text-coral" : "text-orange"}`} /> {f}
                    </li>
                  ))}
                </ul>
                <Button variant={tier.name === "platinum" ? "coral" : "glass"} className="w-full" onClick={() => setShowForm(true)}>
                  {t.partners.inquiryTitle}
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section ref={sponsorsRef} className="py-20 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl text-foreground">{t.partners.currentSponsors}</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {currentSponsors.map((s, i) => (
              <motion.div key={s.name} initial={{ opacity: 0 }} animate={sponsorsInView ? { opacity: 1 } : {}} transition={{ delay: i * 0.05 }} className="p-6 rounded-2xl border border-border bg-card text-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-coral/10 to-orange/10 flex items-center justify-center mx-auto mb-3">
                  <span className="font-display text-sm text-foreground">{s.name.split(" ").map(w => w[0]).join("")}</span>
                </div>
                <p className="text-sm font-medium text-foreground">{s.name}</p>
                <span className={`text-xs mt-1 inline-block px-2 py-0.5 rounded-full ${s.tier === "Platinum" ? "bg-coral/10 text-coral" : s.tier === "Gold" ? "bg-orange/10 text-orange" : s.tier === "Silver" ? "bg-muted text-muted-foreground" : "bg-orange/10 text-orange"}`}>{s.tier}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-card border border-border rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-2xl text-foreground mb-2">{t.partners.inquiryTitle}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t.partners.inquirySubtitle}</p>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.partners.companyName}</label><Input placeholder="Acme Corp" /></div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.partners.contactName}</label><Input placeholder="John Doe" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-foreground block mb-1">{t.partners.email}</label><Input placeholder="john@acme.com" type="email" /></div>
                <div><label className="text-sm font-medium text-foreground block mb-1">{t.partners.phone}</label><Input placeholder="+1 234 567 890" /></div>
              </div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.partners.interest}</label>
                <Select><SelectTrigger><SelectValue placeholder={t.partners.interest} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="platinum">{t.partners.platinum}</SelectItem>
                    <SelectItem value="gold">{t.partners.gold}</SelectItem>
                    <SelectItem value="silver">{t.partners.silver}</SelectItem>
                    <SelectItem value="community">{t.partners.community}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.partners.message}</label><Textarea placeholder="Tell us about your goals..." rows={3} /></div>
              <div className="flex gap-3 pt-2">
                <Button variant="coral" className="flex-1">{t.partners.submitInquiry}</Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Partners;
