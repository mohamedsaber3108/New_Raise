import { motion, useReducedMotion } from "framer-motion";
import { useJourney } from "./NileJourneyEngine";
import NileBoatSVG from "./NileBoatSVG";

/** Upgraded Nile Progress Navigator with GSAP-driven dock tracking */
const NileProgressNav = () => {
  const prefersReduced = useReducedMotion();
  const { scrollProgress, activeDock, docks } = useJourney();

  if (prefersReduced || docks.length === 0) return null;

  const trackHeight = (docks.length - 1) * 72;
  const boatY = scrollProgress * trackHeight;

  return (
    <motion.div
      className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-center"
      initial={{ opacity: 0, x: 30 }}
      animate={{
        opacity: scrollProgress > 0.03 ? 1 : 0,
        x: scrollProgress > 0.03 ? 0 : 30,
      }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative" style={{ height: trackHeight + 40 }}>
        {/* Track line */}
        <div className="absolute left-1/2 -translate-x-1/2 w-px h-full">
          <div className="w-full h-full bg-gradient-to-b from-transparent via-teal/20 to-transparent" />
          {/* Progress fill */}
          <motion.div
            className="absolute top-0 left-0 w-full bg-gradient-to-b from-coral/50 to-teal/30"
            style={{ height: `${scrollProgress * 100}%` }}
          />
        </div>

        {/* Boat */}
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
          animate={{ y: boatY + 20 }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        >
          <NileBoatSVG className="w-10 h-4 rotate-90" glowIntensity={0.9} />
        </motion.div>

        {/* Dock markers */}
        {docks.map((dock, i) => {
          const isActive = i === activeDock;
          const isPast = docks[i].progress < scrollProgress;
          return (
            <a
              key={dock.id}
              href={`#${dock.id}`}
              className="absolute left-1/2 -translate-x-1/2 flex items-center group cursor-pointer"
              style={{ top: 20 + i * 72 }}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(dock.id)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {/* Dock dot */}
              <motion.div
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-500 ${
                  isActive
                    ? "border-coral bg-coral/50 shadow-[0_0_12px_hsla(8,100%,68%,0.4)]"
                    : isPast
                    ? "border-teal/60 bg-teal/20"
                    : "border-offwhite/10 bg-navy/60"
                }`}
                animate={isActive ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                transition={{ duration: 2, repeat: isActive ? Infinity : 0, ease: "easeInOut" }}
              />

              {/* Label + tooltip */}
              <motion.div
                className="absolute right-7 flex items-center gap-2 pointer-events-none"
                initial={{ opacity: 0, x: 8 }}
                animate={{
                  opacity: isActive ? 1 : 0,
                  x: isActive ? 0 : 8,
                }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="whitespace-nowrap text-xs font-semibold text-coral bg-navy/80 backdrop-blur-sm px-2 py-1 rounded-md border border-coral/20">
                  {dock.label}
                </span>
              </motion.div>

              {/* Hover label for non-active */}
              {!isActive && (
                <motion.span
                  className="absolute right-7 whitespace-nowrap text-[10px] font-medium text-offwhite/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                >
                  {dock.label}
                </motion.span>
              )}

              {/* Ripple pulse */}
              {isActive && (
                <>
                  <motion.div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border border-coral/30"
                    initial={{ scale: 0.5, opacity: 0.5 }}
                    animate={{ scale: 2.5, opacity: 0 }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <motion.div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border border-coral/20"
                    initial={{ scale: 0.5, opacity: 0.4 }}
                    animate={{ scale: 3, opacity: 0 }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                  />
                </>
              )}
            </a>
          );
        })}
      </div>
    </motion.div>
  );
};

export default NileProgressNav;
