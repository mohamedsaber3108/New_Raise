import { useEffect, useRef, useState, createContext, useContext, ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Dock {
  id: string;
  label: string;
  progress: number; // 0-1 position in scroll
}

interface JourneyContextValue {
  scrollProgress: number;
  activeDock: number;
  docks: Dock[];
}

const JourneyContext = createContext<JourneyContextValue>({
  scrollProgress: 0,
  activeDock: 0,
  docks: [],
});

export const useJourney = () => useContext(JourneyContext);

interface NileJourneyEngineProps {
  children: ReactNode;
  docks: Dock[];
}

/** GSAP ScrollTrigger-driven journey engine that tracks scroll progress and active docks */
const NileJourneyEngine = ({ children, docks }: NileJourneyEngineProps) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeDock, setActiveDock] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    // Master scroll progress
    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        setScrollProgress(self.progress);
        // Find active dock
        const dockIndex = docks.reduce((closest, dock, i) => {
          return Math.abs(dock.progress - self.progress) <
            Math.abs(docks[closest].progress - self.progress)
            ? i
            : closest;
        }, 0);
        setActiveDock(dockIndex);
      },
    });

    // Per-dock section animations
    docks.forEach((dock) => {
      const el = document.getElementById(dock.id);
      if (!el) return;

      // Ripple reveal on dock entry
      gsap.fromTo(
        el.querySelectorAll(".dock-reveal"),
        { opacity: 0, y: 40, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            toggleActions: "play none none none",
          },
        }
      );
    });

    return () => {
      trigger.kill();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [docks]);

  return (
    <JourneyContext.Provider value={{ scrollProgress, activeDock, docks }}>
      <div ref={containerRef}>{children}</div>
    </JourneyContext.Provider>
  );
};

export default NileJourneyEngine;
