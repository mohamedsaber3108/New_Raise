import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import NileBoatSVG from "./NileBoatSVG";

/** "Arrival" animation for the tickets/booking section — emotional conversion peak */
const DealFlowMoment = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const prefersReduced = useReducedMotion();

  return (
    <div ref={ref} className="relative">
      {/* Warm arrival glow */}
      {!prefersReduced && isInView && (
        <motion.div
          className="absolute -top-20 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none z-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5 }}
        >
          <div
            className="w-full h-full rounded-full blur-[100px]"
            style={{
              background: "radial-gradient(ellipse, hsla(8,100%,68%,0.12) 0%, hsla(25,100%,55%,0.06) 50%, transparent 70%)",
            }}
          />
        </motion.div>
      )}

      {/* Docking boat */}
      {!prefersReduced && isInView && (
        <motion.div
          className="absolute -top-8 left-1/2 z-10 pointer-events-none"
          initial={{ x: "-200%", opacity: 0 }}
          animate={{ x: "-50%", opacity: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        >
          <NileBoatSVG className="w-20 h-8" glowIntensity={1} />
          {/* Ripple rings */}
          <motion.div
            className="absolute top-full left-1/2 -translate-x-1/2 w-16 h-4 rounded-full border border-coral/20"
            initial={{ scale: 0.5, opacity: 0.5 }}
            animate={{ scale: 2.5, opacity: 0 }}
            transition={{ duration: 2, repeat: 2, delay: 1.5 }}
          />
        </motion.div>
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );
};

export default DealFlowMoment;
