import { useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Linkedin, Twitter, Loader2, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

interface Speaker {
  id: string;
  name: string;
  name_ar?: string;
  role_title?: string;
  company?: string;
  bio?: string;
  bio_ar?: string;
  category: string;
  photo_url?: string;
  linkedin_url?: string;
  twitter_url?: string;
  featured?: boolean;
}

// Map API category values to display filter labels
const API_CATEGORY_MAP: Record<string, string> = {
  keynote:   "Keynote",
  founder:   "Founders",
  investor:  "Investors",
  ecosystem: "Technology",
  speaker:   "Technology",
};

const getInitials = (name: string) =>
  name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

const Speakers = () => {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("All");
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["speakers-public"],
    queryFn: async () => {
      const { data } = await api.get("/speakers?limit=50&status=active");
      return data.data as Speaker[];
    },
    staleTime: 5 * 60 * 1000,
  });

  const speakers = data ?? [];

  const categories = [
    t.speakersPage.filterAll,
    t.speakersPage.filterKeynote,
    t.speakersPage.filterFounders,
    t.speakersPage.filterInvestors,
    t.speakersPage.filterTech,
  ];

  const catMap: Record<string, string> = {
    [t.speakersPage.filterKeynote]:   "Keynote",
    [t.speakersPage.filterFounders]:  "Founders",
    [t.speakersPage.filterInvestors]: "Investors",
    [t.speakersPage.filterTech]:      "Technology",
  };

  const filtered = speakers.filter((s) => {
    if (filter === t.speakersPage.filterAll) return true;
    const display = API_CATEGORY_MAP[s.category] ?? s.category;
    return display === (catMap[filter] ?? filter);
  });

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-16 hero-bg grain-overlay overflow-hidden">
        <div className="absolute top-0 left-0 right-0 brand-gradient-bar" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">
            {t.speakersPage.label}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.speakersPage.title1}<br />
            <span className="bg-gradient-to-r from-orange to-coral bg-clip-text text-transparent">{t.speakersPage.title2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto">
            {t.speakersPage.subtitle}
          </motion.p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      {/* Grid */}
      <section ref={ref} className="py-16 bg-background">
        <div className="container mx-auto px-4 lg:px-8">

          {/* Category filters */}
          <div className="flex flex-wrap gap-2 mb-12 justify-center">
            {categories.map((cat) => (
              <button key={cat} onClick={() => setFilter(cat)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  filter === cat ? "bg-coral text-accent-foreground" : "border border-border text-muted-foreground hover:border-coral/30"
                }`}>
                {cat}
              </button>
            ))}
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-coral" />
              <p className="text-sm">Loading speakers...</p>
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <p className="text-sm">Could not load speakers.</p>
              <Button variant="ghost" size="sm" onClick={() => refetch()}>Try again</Button>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !isError && filtered.length === 0 && (
            <div className="text-center py-24 text-muted-foreground">
              {speakers.length === 0 ? "Speaker announcements coming soon." : "No speakers match this filter."}
            </div>
          )}

          {/* Speaker cards */}
          {!isLoading && !isError && filtered.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filtered.map((speaker, i) => (
                <motion.div key={speaker.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: i * 0.05 }}
                  className="group text-center">
                  <div className="w-full aspect-square rounded-2xl bg-gradient-to-br from-card to-muted border border-border flex items-center justify-center mb-4 group-hover:border-coral/30 transition-all duration-500 relative overflow-hidden">
                    {speaker.photo_url ? (
                      <img src={speaker.photo_url} alt={speaker.name}
                        className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl font-display text-muted-foreground group-hover:text-coral/60 transition-colors">
                        {getInitials(speaker.name)}
                      </span>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-coral/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      {speaker.linkedin_url && (
                        <a href={speaker.linkedin_url} target="_blank" rel="noopener noreferrer"
                          className="w-8 h-8 rounded-full bg-offwhite/10 backdrop-blur-sm flex items-center justify-center text-offwhite/70 hover:text-coral">
                          <Linkedin size={14} />
                        </a>
                      )}
                      {speaker.twitter_url && (
                        <a href={speaker.twitter_url} target="_blank" rel="noopener noreferrer"
                          className="w-8 h-8 rounded-full bg-offwhite/10 backdrop-blur-sm flex items-center justify-center text-offwhite/70 hover:text-coral">
                          <Twitter size={14} />
                        </a>
                      )}
                      {!speaker.linkedin_url && !speaker.twitter_url && (
                        <>
                          <button className="w-8 h-8 rounded-full bg-offwhite/10 backdrop-blur-sm flex items-center justify-center text-offwhite/70 hover:text-coral"><Linkedin size={14} /></button>
                          <button className="w-8 h-8 rounded-full bg-offwhite/10 backdrop-blur-sm flex items-center justify-center text-offwhite/70 hover:text-coral"><Twitter size={14} /></button>
                        </>
                      )}
                    </div>
                  </div>
                  <h4 className="text-sm font-semibold text-foreground group-hover:text-coral transition-colors">{speaker.name}</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {[speaker.role_title, speaker.company].filter(Boolean).join(", ")}
                  </p>
                  {speaker.bio && (
                    <p className="text-xs text-muted-foreground/60 mt-2 hidden md:block line-clamp-2">{speaker.bio}</p>
                  )}
                  <Button variant="ghost" size="sm" className="mt-2 text-xs text-coral hover:text-coral/80">
                    {t.speakersPage.viewSessions}
                  </Button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Speakers;
