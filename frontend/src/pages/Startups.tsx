import { useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Rocket, Globe, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/i18n";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

interface StartupCompany {
  id: string;
  name: string;
  sector?: string;
  stage?: string;
  country?: string;
  description?: string;
  logo_url?: string;
}

const getInitials = (name: string) =>
  name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

const Startups = () => {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["startups-public"],
    queryFn: async () => {
      const { data } = await api.get("/companies?type=startup&limit=50");
      return data.data as StartupCompany[];
    },
    staleTime: 5 * 60 * 1000,
  });

  const startups = data ?? [];

  const sectors = [
    t.startups.filterAll,
    t.startups.filterFintech,
    t.startups.filterHealthtech,
    t.startups.filterCleantech,
    t.startups.filterEdtech,
    t.startups.filterAI,
  ];

  const sectorMap: Record<string, string> = {
    [t.startups.filterFintech]:    "Fintech",
    [t.startups.filterHealthtech]: "Healthtech",
    [t.startups.filterCleantech]:  "Cleantech",
    [t.startups.filterEdtech]:     "Edtech",
    [t.startups.filterAI]:         "AI & Data",
  };

  const filtered = filter === t.startups.filterAll
    ? startups
    : startups.filter((s) => s.sector === (sectorMap[filter] ?? filter));

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-16 hero-bg grain-overlay overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-coral/10 blur-[150px] animate-glow-pulse" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">{t.startups.label}</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.startups.title1}<br /><span className="text-coral">{t.startups.title2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto mb-8">{t.startups.subtitle}</motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <Button variant="coral" size="lg" className="group" onClick={() => setShowForm(true)}>
              {t.startups.applyTitle}
              <ArrowRight size={18} className="ms-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      {/* Startup grid */}
      <section ref={ref} className="py-16 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-wrap gap-2 mb-12 justify-center">
            {sectors.map((s) => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  filter === s ? "bg-coral text-accent-foreground" : "border border-border text-muted-foreground hover:border-coral/30"
                }`}>
                {s}
              </button>
            ))}
          </div>

          {isLoading && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-coral" />
              <p className="text-sm">Loading startups...</p>
            </div>
          )}

          {isError && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <p className="text-sm">Could not load startups.</p>
              <Button variant="ghost" size="sm" onClick={() => refetch()}>Try again</Button>
            </div>
          )}

          {!isLoading && !isError && filtered.length === 0 && (
            <div className="text-center py-24 text-muted-foreground">
              {startups.length === 0 ? "Startup profiles coming soon." : "No startups match this filter."}
            </div>
          )}

          {!isLoading && !isError && filtered.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map((startup, i) => (
                <motion.div key={startup.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: i * 0.05 }}
                  className="group p-6 rounded-2xl border border-border bg-card hover:border-coral/20 transition-all duration-500">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-coral/10 to-orange/10 flex items-center justify-center mb-4 overflow-hidden">
                    {startup.logo_url
                      ? <img src={startup.logo_url} alt={startup.name} className="w-full h-full object-contain p-1" />
                      : <span className="text-lg font-display text-coral">{getInitials(startup.name)}</span>
                    }
                  </div>
                  <h3 className="text-lg font-bold text-foreground group-hover:text-coral transition-colors mb-1">{startup.name}</h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {startup.sector && <span className="text-xs px-2 py-0.5 rounded-full bg-orange/10 text-orange">{startup.sector}</span>}
                    {startup.stage && <span className="text-xs px-2 py-0.5 rounded-full bg-coral/10 text-coral">{startup.stage}</span>}
                  </div>
                  {startup.description && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{startup.description}</p>
                  )}
                  {startup.country && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground/60">
                      <Globe size={10} /> {startup.country}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Apply modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-2xl text-foreground mb-2">{t.startups.applyTitle}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t.startups.applySubtitle}</p>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.startups.companyName}</label><Input placeholder="Acme Inc." /></div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.startups.sector}</label>
                <Select><SelectTrigger><SelectValue placeholder={t.startups.sector} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fintech">Fintech</SelectItem>
                    <SelectItem value="healthtech">Healthtech</SelectItem>
                    <SelectItem value="cleantech">Cleantech</SelectItem>
                    <SelectItem value="edtech">Edtech</SelectItem>
                    <SelectItem value="ai">AI & Data</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.startups.stage}</label>
                <Select><SelectTrigger><SelectValue placeholder={t.startups.stage} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pre-seed">Pre-Seed</SelectItem>
                    <SelectItem value="seed">Seed</SelectItem>
                    <SelectItem value="series-a">Series A</SelectItem>
                    <SelectItem value="series-b">Series B+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.startups.country}</label><Input placeholder="Egypt" /></div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.startups.website}</label><Input placeholder="https://" /></div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.startups.description}</label><Textarea placeholder="Tell us about your startup..." rows={3} /></div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.startups.traction}</label><Input placeholder="10k users, $500k ARR..." /></div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.startups.pitchDeck}</label><Input placeholder="https://..." /></div>
              <div className="flex gap-3 pt-2">
                <Button variant="coral" className="flex-1">{t.startups.applyBtn}</Button>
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

export default Startups;
