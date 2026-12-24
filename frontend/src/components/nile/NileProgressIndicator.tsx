import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import NileBoatSVG from "./NileBoatSVG";

interface Dock {
  id: string;
  label: string;
  icon?: string;
}

interface NileProgressIndicatorProps {
  docks: Dock[];
}

const NileProgressIndicator = ({ docks }: NileProgressIndicatorProps) => {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const [activeDock, setActiveDock] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  // Map scroll to boat Y position along the track
  const trackHeight = docks.length > 1 ? (docks.length - 1) * 72 : 0;
  const boatY = useTransform(scrollYProgress, [0, 1], [0, trackHeight]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPerc = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
      setIsVisible(scrollPerc > 0.05);
      const dockIndex = Math.min(
        Math.floor(scrollPerc * docks.length),
        docks.length - 1
      );
      setActiveDock(dockIndex);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [docks.length]);

  if (prefersReduced) return null;

  return (
    <motion.div
      className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-center"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: isVisible ? 1 : 0, x: isVisible ? 0 : 20 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Track line */}
      <div className="relative" style={{ height: trackHeight + 40 }}>
        <div className="absolute left-1/2 -translate-x-1/2 w-px h-full bg-gradient-to-b from-transparent via-teal/30 to-transparent" />

        {/* Boat indicator */}
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
          style={{ y: boatY, top: 20 }}
        >
          <NileBoatSVG className="w-10 h-4 rotate-90" glowIntensity={0.8} />
        </motion.div>

        {/* Dock markers */}
        {docks.map((dock, i) => {
          const isActive = i === activeDock;
          return (
            <div
              key={dock.id}
              className="absolute left-1/2 -translate-x-1/2 flex items-center"
              style={{ top: 20 + i * 72 }}
            >
              {/* Dock dot */}
              <motion.div
                className={`w-3 h-3 rounded-full border-2 transition-colors duration-500 ${
                  isActive
                    ? "border-coral bg-coral/40"
                    : "border-teal/40 bg-navy-deep/80"
                }`}
                animate={isActive ? { scale: [1, 1.3, 1] } : {}}
                transition={{ duration: 1.5, repeat: isActive ? Infinity : 0 }}
              />
              {/* Label */}
              <motion.span
                className="absolute right-6 whitespace-nowrap text-xs font-medium"
                initial={{ opacity: 0, x: 5 }}
                animate={{
                  opacity: isActive ? 1 : 0,
                  x: isActive ? 0 : 5,
                  color: isActive ? "hsl(8,100%,68%)" : "hsl(180,60%,42%)",
                }}
                transition={{ duration: 0.3 }}
              >
                {dock.label}
              </motion.span>
              {/* Ripple on active */}
              {isActive && (
                <motion.div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border border-coral/30"
                  initial={{ scale: 0.5, opacity: 0.6 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default NileProgressIndicator;
