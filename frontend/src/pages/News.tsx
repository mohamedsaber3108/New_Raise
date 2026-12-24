import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Download, ArrowRight, Play, Image, Calendar, Loader2, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { format } from "date-fns";

interface NewsPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  published_at?: string;
  cover_image_url?: string;
}

const galleryItems = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  aspect: i % 3 === 0 ? "aspect-[4/3]" : i % 3 === 1 ? "aspect-square" : "aspect-[3/4]",
}));

const News = () => {
  const { t } = useLanguage();
  const newsRef = useRef(null);
  const galleryRef = useRef(null);
  const newsInView = useInView(newsRef, { once: true, margin: "-50px" });
  const galleryInView = useInView(galleryRef, { once: true, margin: "-50px" });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["news-public"],
    queryFn: async () => {
      const { data } = await api.get("/news?limit=12");
      return data.data as NewsPost[];
    },
    staleTime: 5 * 60 * 1000,
  });

  const newsItems = data ?? [];

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    try { return format(new Date(dateStr), "MMM d, yyyy"); } catch { return ""; }
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-16 hero-bg grain-overlay overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/3 w-[500px] h-[500px] rounded-full bg-coral/10 blur-[150px] animate-glow-pulse" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">
            {t.news.label}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.news.title1}<br /><span className="text-coral">{t.news.title2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto">
            {t.news.subtitle}
          </motion.p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      {/* Press kit */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-3xl mx-auto p-8 md:p-12 rounded-2xl border border-border bg-card text-center">
            <div className="w-16 h-16 rounded-2xl bg-coral/10 text-coral flex items-center justify-center mx-auto mb-6">
              <Download size={28} />
            </div>
            <h2 className="font-display text-2xl md:text-3xl text-foreground mb-3">{t.news.pressKit}</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">{t.news.pressKitDesc}</p>
            <Button variant="coral" size="lg" className="group">
              {t.news.downloadKit}
              <Download size={16} className="ms-2 group-hover:translate-y-0.5 transition-transform" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* News articles */}
      <section ref={newsRef} className="py-20 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">{t.news.announcements}</span>
              <h2 className="font-display text-3xl md:text-4xl text-foreground">Latest Updates</h2>
            </div>
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-coral" />
              <p className="text-sm">Loading news...</p>
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="flex flex-col items-center justify-center py-16 gap-4 text-muted-foreground">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <p className="text-sm">Could not load news.</p>
              <Button variant="ghost" size="sm" onClick={() => refetch()}>Try again</Button>
            </div>
          )}

          {/* Empty */}
          {!isLoading && !isError && newsItems.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">News and announcements coming soon.</div>
          )}

          {/* Articles grid */}
          {!isLoading && !isError && newsItems.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {newsItems.map((item, i) => (
                <motion.article key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={newsInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: i * 0.08 }}
                  className="group p-6 rounded-2xl border border-border bg-card hover:border-coral/20 transition-all duration-500 cursor-pointer">
                  {item.cover_image_url && (
                    <img src={item.cover_image_url} alt={item.title}
                      className="w-full h-40 object-cover rounded-xl mb-4" />
                  )}
                  <div className="flex items-center gap-2 mb-4">
                    {item.published_at && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar size={10} />{formatDate(item.published_at)}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-foreground group-hover:text-coral transition-colors mb-2">{item.title}</h3>
                  {item.excerpt && (
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-3">{item.excerpt}</p>
                  )}
                  <span className="text-sm text-coral font-medium group-hover:underline flex items-center gap-1">
                    {t.news.readMore} <ArrowRight size={14} />
                  </span>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Photo gallery — placeholder imagery (no API needed) */}
      <section ref={galleryRef} className="py-20 hero-bg grain-overlay relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <span className="text-sm uppercase tracking-[0.2em] text-coral font-medium mb-4 block">{t.news.gallery}</span>
            <h2 className="font-display text-3xl md:text-4xl text-offwhite">RAISE 2025 Highlights</h2>
          </div>
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {galleryItems.map((item, i) => (
              <motion.div key={item.id}
                initial={{ opacity: 0 }}
                animate={galleryInView ? { opacity: 1 } : {}}
                transition={{ delay: i * 0.05 }}
                className={`${item.aspect} rounded-xl bg-gradient-to-br from-primary/60 to-primary/30 border border-offwhite/8 overflow-hidden group cursor-pointer relative break-inside-avoid`}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Image size={24} className="text-offwhite/20 group-hover:text-offwhite/40 transition-colors" />
                </div>
                <div className="absolute inset-0 bg-coral/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Videos */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">{t.news.video}</span>
            <h2 className="font-display text-3xl md:text-4xl text-foreground">Relive the Experience</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {["RAISE 2025 Official Aftermovie", "Keynote Highlights Reel"].map((title, i) => (
              <motion.div key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group aspect-video rounded-2xl border border-border bg-card overflow-hidden relative cursor-pointer">
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/5 to-orange/5">
                  <div className="w-16 h-16 rounded-full bg-coral/20 group-hover:bg-coral/30 flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                    <Play size={24} className="text-coral ms-1" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                  <p className="text-offwhite font-semibold text-sm">{title}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default News;
