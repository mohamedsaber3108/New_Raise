import { useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Check, ArrowRight, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n";
import TiltCard from "@/components/nile/TiltCard";
import DealFlowMoment from "@/components/nile/DealFlowMoment";
import NileWaveDivider from "@/components/nile/NileWaveDivider";
import StripeCheckout from "@/components/StripeCheckout";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";

// Fallback tiers if API is not yet configured
const fallbackTiers = [
  { id: "explorer", name: "Explorer", tier: "explorer", price_cents: 29900, early_bird_price_cents: 0, currency: "USD",
    features: ["General admission to all keynotes","Access to Exhibition Hall","Networking lounge access","Digital event materials","Certificate of attendance"],
    highlight: false, badge: "earlyBird" },
  { id: "professional", name: "Professional", tier: "professional", price_cents: 79900, early_bird_price_cents: 0, currency: "USD",
    features: ["Everything in Explorer","Priority seating at all sessions","Workshop & lab access","1-on-1 meeting scheduling (5 slots)","VIP networking reception","Speaker meet & greet","Recorded session access"],
    highlight: true, badge: "popular" },
  { id: "investor", name: "Investor", tier: "investor", price_cents: 149900, early_bird_price_cents: 0, currency: "USD",
    features: ["Everything in Professional","Deal Lounge access (unlimited meetings)","Startup portfolio preview","Private investor roundtables","Airport transfer & hotel concierge","Exclusive dinner with founders"],
    highlight: false, badge: "earlyBird" },
  { id: "startup", name: "Startup", tier: "startup", price_cents: 0, early_bird_price_cents: 0, currency: "USD",
    features: ["General admission","Pitch competition eligibility","Investor matching (3 slots)","Startup exhibition booth (shared)","Mentor office hours"],
    highlight: false, badge: null, note: "Application required" },
];

const Tickets = () => {
  const { t } = useLanguage();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const { toast } = useToast();
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const { data: apiProducts } = useQuery({
    queryKey: ["ticket-products"],
    queryFn: async () => {
      const { data } = await api.get("/tickets/products");
      return data.data;
    },
  });

  // Merge API data with fallback display data
  const tiers = (apiProducts?.length ? apiProducts : fallbackTiers).map((p: any, i: number) => ({
    ...fallbackTiers[i] || {},
    ...p,
    features: p.features || fallbackTiers[i]?.features || [],
    highlight: p.tier === "professional",
    badge: p.tier === "professional" ? "popular" : (p.price_cents > 0 ? "earlyBird" : null),
  }));

  const handleSelect = (tier: any) => {
    setSelectedProduct(tier);
    setCheckoutOpen(true);
  };

  const handleSuccess = (orderId: string) => {
    toast({ title: "🎟 Ticket confirmed!", description: "Check your email for your QR code and receipt." });
  };

  const formatPrice = (p: any) => {
    if (p.price_cents === 0) return "Free";
    const price = p.early_bird_price_cents || p.price_cents;
    return `$${(price / 100).toLocaleString()}`;
  };

  const originalPrice = (p: any) => {
    if (p.price_cents === 0 || !p.early_bird_price_cents) return null;
    return `$${(p.price_cents / 100).toLocaleString()}`;
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="relative pt-32 pb-16 hero-bg grain-overlay overflow-hidden">
        <div className="absolute top-0 left-0 right-0 brand-gradient-bar" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-coral/10 blur-[150px] animate-glow-pulse" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">{t.ticketsPage.label}</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.ticketsPage.title1}<br /><span className="text-coral">{t.ticketsPage.title2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto">{t.ticketsPage.subtitle}</motion.p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      <NileWaveDivider variant="coral" />

      <DealFlowMoment>
      <section ref={ref} className="py-20 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tiers.map((tier: any, i: number) => (
              <motion.div
                key={tier.id || tier.name}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.1 }}
                className={`relative rounded-2xl border p-8 flex flex-col ${tier.highlight ? "border-coral bg-card shadow-lg shadow-coral/5 scale-[1.02]" : "border-border bg-card"}`}
              >
                {tier.badge && (
                  <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-semibold ${tier.badge === "popular" ? "bg-coral text-accent-foreground" : "bg-orange text-secondary-foreground"}`}>
                    {tier.badge === "popular" ? <><Star size={10} className="inline mr-1" />{t.ticketsPage.popular}</> : t.ticketsPage.earlyBird}
                  </div>
                )}

                <h3 className="text-xl font-bold text-foreground mb-2">{tier.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-display text-foreground">{formatPrice(tier)}</span>
                  {originalPrice(tier) && (
                    <span className="text-sm text-muted-foreground line-through ms-2">{originalPrice(tier)}</span>
                  )}
                  {tier.price_cents > 0 && <span className="text-sm text-muted-foreground block">{t.ticketsPage.perPerson}</span>}
                  {tier.note && <span className="text-xs text-coral block mt-1">{tier.note}</span>}
                </div>

                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">{t.ticketsPage.includes}</p>
                <ul className="space-y-3 flex-1 mb-8">
                  {(tier.features || []).map((f: string) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check size={14} className="text-orange shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Button
                  variant={tier.highlight ? "coral" : "outline"}
                  className="w-full group"
                  onClick={() => handleSelect(tier)}
                >
                  {tier.price_cents === 0 ? "Apply Now" : t.ticketsPage.getPass}
                  <ArrowRight size={16} className="ms-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      </DealFlowMoment>

      <StripeCheckout
        product={selectedProduct}
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onSuccess={handleSuccess}
      />

      <Footer />
    </div>
  );
};

export default Tickets;
