import { useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Clock, MapPin, CalendarPlus, Mic, Users, Lightbulb, Handshake, Loader2, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

interface ProgramSession {
  id: string;
  title: string;
  title_ar?: string;
  day: number;
  start_time: string;
  end_time?: string;
  venue?: string;
  session_type: string;
  description?: string;
  speaker_ids?: string[];
  capacity?: number;
  booked_count?: number;
  track?: { name: string; color?: string };
}

const typeIcons: Record<string, typeof Mic> = {
  keynote:    Mic,
  panel:      Users,
  workshop:   Lightbulb,
  roundtable: Users,
  showcase:   Lightbulb,
  meeting:    Handshake,
};

const typeColors: Record<string, string> = {
  keynote:    "bg-coral/10 text-coral",
  panel:      "bg-orange/10 text-orange",
  workshop:   "bg-coral/10 text-coral",
  roundtable: "bg-orange/10 text-orange",
  showcase:   "bg-coral/10 text-coral",
  meeting:    "bg-orange/10 text-orange",
};

const formatTime = (timeStr: string) => {
  if (!timeStr) return "";
  // Handle "HH:MM:SS" → "HH:MM"
  return timeStr.slice(0, 5);
};

const Program = () => {
  const { t } = useLanguage();
  const [activeDay, setActiveDay] = useState(1);
  const [activeTrack, setActiveTrack] = useState("All");
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["sessions-public"],
    queryFn: async () => {
      const { data } = await api.get("/sessions?limit=100");
      return data.data as ProgramSession[];
    },
    staleTime: 5 * 60 * 1000,
  });

  const sessions = data ?? [];

  // Derive available days from data (fallback to 3 days)
  const maxDay = sessions.reduce((m, s) => Math.max(m, s.day ?? 1), 3);
  const days = Array.from({ length: maxDay }, (_, i) => ({
    num: i + 1,
    label: i === 0 ? t.program.day1 : i === 1 ? t.program.day2 : t.program.day3 ?? `Day ${i + 1}`,
  }));

  // Derive unique tracks from data
  const apiTracks = Array.from(new Set(sessions.map((s) => s.track?.name).filter(Boolean)));
  const tracks = ["All", ...apiTracks];

  const filtered = sessions.filter((s) => {
    const dayMatch = s.day === activeDay;
    const trackMatch = activeTrack === "All" || s.track?.name === activeTrack;
    return dayMatch && trackMatch;
  });

  // Sort by start_time
  const sorted = [...filtered].sort((a, b) => (a.start_time ?? "").localeCompare(b.start_time ?? ""));

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-16 hero-bg grain-overlay overflow-hidden">
        <div className="absolute top-0 left-0 right-0 brand-gradient-bar" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm uppercase tracking-[0.2em] text-orange font-medium mb-4 block">
            {t.program.label}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-5xl md:text-7xl text-offwhite leading-tight mb-6">
            {t.program.title1}<br /><span className="text-coral">{t.program.title2}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-lg text-offwhite/60 max-w-2xl mx-auto">
            {t.program.subtitle}
          </motion.p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px nile-wave" />
      </section>

      {/* Schedule */}
      <section ref={ref} className="py-16 bg-background">
        <div className="container mx-auto px-4 lg:px-8">

          {/* Day tabs */}
          <div className="flex flex-wrap gap-3 mb-8 justify-center">
            {days.map((d) => (
              <button key={d.num} onClick={() => setActiveDay(d.num)}
                className={`px-6 py-3 rounded-full text-sm font-semibold transition-all duration-300 ${
                  activeDay === d.num ? "bg-coral text-accent-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}>
                {d.label}
              </button>
            ))}
          </div>

          {/* Track filters */}
          <div className="flex flex-wrap gap-2 mb-12 justify-center">
            {tracks.map((track) => (
              <button key={track} onClick={() => setActiveTrack(track)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
                  activeTrack === track ? "bg-orange text-secondary-foreground" : "border border-border text-muted-foreground hover:border-orange/30"
                }`}>
                {track === "All" ? t.program.trackAll : track}
              </button>
            ))}
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-coral" />
              <p className="text-sm">Loading schedule...</p>
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <p className="text-sm">Could not load schedule.</p>
              <Button variant="ghost" size="sm" onClick={() => refetch()}>Try again</Button>
            </div>
          )}

          {/* Session list */}
          <div className="max-w-3xl mx-auto space-y-4">
            {!isLoading && !isError && sorted.map((session, i) => {
              const Icon = typeIcons[session.session_type] ?? Mic;
              const colorClass = typeColors[session.session_type] ?? "bg-coral/10 text-coral";
              const speakerCount = Array.isArray(session.speaker_ids) ? session.speaker_ids.length : 0;
              return (
                <motion.div key={session.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: i * 0.05 }}
                  className="group p-6 rounded-2xl border border-border bg-card hover:border-coral/20 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl ${colorClass} flex items-center justify-center shrink-0`}>
                      <Icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <span className="text-sm font-semibold text-coral flex items-center gap-1">
                          <Clock size={12} /> {formatTime(session.start_time)}
                          {session.end_time && <> – {formatTime(session.end_time)}</>}
                        </span>
                        {session.venue && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin size={10} /> {session.venue}
                          </span>
                        )}
                        {session.track && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            {session.track.name}
                          </span>
                        )}
                      </div>
                      <h3 className="text-foreground font-semibold group-hover:text-coral transition-colors">{session.title}</h3>
                      {session.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{session.description}</p>
                      )}
                      {speakerCount > 0 && (
                        <p className="text-xs text-muted-foreground/60 mt-1">{speakerCount} speaker{speakerCount > 1 ? "s" : ""}</p>
                      )}
                    </div>
                    <Button variant="ghost" size="sm" className="shrink-0 text-xs text-muted-foreground hover:text-coral">
                      <CalendarPlus size={14} className="mr-1" /> {t.program.addToCalendar}
                    </Button>
                  </div>
                </motion.div>
              );
            })}

            {!isLoading && !isError && sorted.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                {sessions.length === 0 ? "Programme coming soon — check back shortly." : "No sessions match your filters."}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Program;
