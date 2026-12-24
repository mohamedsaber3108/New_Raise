import { useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { TrendingUp, Globe, DollarSign, ArrowRight, Handshake, Loader2, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/i18n";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

interface InvestorCompany {
  id: string;
  name: string;
  type?: string;
  investment_thesis?: string;
  description?: string;
  ticket_size?: string;   // stored as string e.g. "$500K–$5M"
  geography?: string;
  portfolio_count?: number;
  country?: string;
  logo_url?: string;
}

const getInitials = (name: string) =>
  name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

const Investors = () => {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["investors-public"],
    queryFn: async () => {
      const { data } = await api.get("/companies?type=investor&limit=50");
      return data.data as InvestorCompany[];
    },
    staleTime: 5 * 60 * 1000,
  });

  const investors = data ?? [];

  const types = [t.investors.filterAll, t.investors.filterVC, t.investors.filterAngel, t.investors.filterPE, t.investors.filterCorporate];
  const typeMap: Record<string, string> = {
    [t.investors.filterVC]:        "venture_capital",
    [t.investors.filterAngel]:     "angel",
    [t.investors.filterPE]:        "private_equity",
    [t.investors.filterCorporate]: "corporate_vc",
  };

  const filtered = filter === t.investors.filterAll
    ? investors
    : investors.filter((inv) => inv.type === (typeMap[filter] ?? filter));

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-16 hero-bg grain-overlay overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-orange/10 blur-[150px] animate-glow-pulse" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">{t.investors.label}</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.investors.title1}<br /><span className="bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent">{t.investors.title2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto mb-8">{t.investors.subtitle}</motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <Button variant="coral" size="lg" className="group" onClick={() => setShowForm(true)}>
              {t.investors.applyTitle}
              <ArrowRight size={18} className="ms-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      {/* Investor grid */}
      <section ref={ref} className="py-16 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-wrap gap-2 mb-12 justify-center">
            {types.map((tp) => (
              <button key={tp} onClick={() => setFilter(tp)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  filter === tp ? "bg-orange text-secondary-foreground" : "border border-border text-muted-foreground hover:border-orange/30"
                }`}>
                {tp}
              </button>
            ))}
          </div>

          {isLoading && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-orange" />
              <p className="text-sm">Loading investors...</p>
            </div>
          )}

          {isError && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <p className="text-sm">Could not load investors.</p>
              <Button variant="ghost" size="sm" onClick={() => refetch()}>Try again</Button>
            </div>
          )}

          {!isLoading && !isError && filtered.length === 0 && (
            <div className="text-center py-24 text-muted-foreground">
              {investors.length === 0 ? "Investor profiles coming soon." : "No investors match this filter."}
            </div>
          )}

          {!isLoading && !isError && filtered.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map((inv, i) => {
                const ticket = inv.ticket_size ?? null;
                return (
                  <motion.div key={inv.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: i * 0.05 }}
                    className="group p-6 rounded-2xl border border-border bg-card hover:border-orange/20 transition-all duration-500">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange/10 to-coral/10 flex items-center justify-center mb-4 overflow-hidden">
                      {inv.logo_url
                        ? <img src={inv.logo_url} alt={inv.name} className="w-full h-full object-contain p-1" />
                        : <span className="text-lg font-display text-orange">{getInitials(inv.name)}</span>
                      }
                    </div>
                    <h3 className="text-lg font-bold text-foreground group-hover:text-orange transition-colors mb-1">{inv.name}</h3>
                    {inv.type && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange/10 text-orange mb-3 inline-block capitalize">
                        {inv.type.replace("_", " ")}
                      </span>
                    )}
                    {(inv.investment_thesis || inv.description) && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{inv.investment_thesis ?? inv.description}</p>
                    )}
                    <div className="space-y-1 text-xs text-muted-foreground/60 mb-4">
                      {ticket && <div className="flex items-center gap-1"><DollarSign size={10} /> {ticket}</div>}
                      {inv.geography && <div className="flex items-center gap-1"><Globe size={10} /> {inv.geography}</div>}
                      {inv.portfolio_count != null && (
                        <div className="flex items-center gap-1"><TrendingUp size={10} /> {inv.portfolio_count} companies</div>
                      )}
                    </div>
                    <Button variant="outline" size="sm" className="w-full group/btn text-sm">
                      <Handshake size={14} className="me-1" /> {t.investors.requestMeeting}
                    </Button>
                  </motion.div>
                );
              })}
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
            <h3 className="font-display text-2xl text-foreground mb-2">{t.investors.applyTitle}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t.investors.applySubtitle}</p>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.investors.firmName}</label><Input placeholder="Acme Capital" /></div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.investors.thesis}</label><Textarea placeholder="Early-stage MENA..." rows={3} /></div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.investors.ticketSize}</label>
                <Select><SelectTrigger><SelectValue placeholder={t.investors.ticketSize} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="25k-200k">$25K–$200K</SelectItem>
                    <SelectItem value="200k-1m">$200K–$1M</SelectItem>
                    <SelectItem value="1m-5m">$1M–$5M</SelectItem>
                    <SelectItem value="5m-25m">$5M–$25M</SelectItem>
                    <SelectItem value="25m+">$25M+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.investors.geography}</label><Input placeholder="MENA, Sub-Saharan Africa..." /></div>
              <div><label className="text-sm font-medium text-foreground block mb-1">{t.investors.portfolio}</label><Input placeholder="e.g. 30" type="number" /></div>
              <div className="flex gap-3 pt-2">
                <Button variant="coral" className="flex-1">{t.investors.applyBtn}</Button>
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

export default Investors;
