import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import NileBoatSVG from "./NileBoatSVG";
import NileWaterEffect from "./NileWaterEffect";

/** Cinematic Nile-at-night hero overlay — black + orange/coral brand palette */
const NileHeroScene = () => {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const boatX = useTransform(scrollYProgress, [0, 0.5], ["-20%", "60%"]);
  const boatOpacity = useTransform(scrollYProgress, [0, 0.1, 0.4, 0.6], [0, 1, 1, 0]);
  const glowY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

  if (prefersReduced) {
    return (
      <div ref={ref} className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background/20 to-transparent" />
      </div>
    );
  }

  return (
    <div ref={ref} className="absolute inset-0 pointer-events-none overflow-hidden">
      <motion.div className="absolute inset-0" style={{ y: glowY }}>
        {/* Warm city reflections — coral/orange */}
        <motion.div
          className="absolute bottom-[15%] left-[10%] w-[300px] h-[2px] rounded-full"
          style={{ background: "linear-gradient(90deg, transparent, hsl(8,100%,68%), transparent)" }}
          animate={{ x: [0, 100, 0], opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-[18%] left-[30%] w-[200px] h-[1px] rounded-full"
          style={{ background: "linear-gradient(90deg, transparent, hsl(30,100%,55%), transparent)" }}
          animate={{ x: [0, -60, 0], opacity: [0.15, 0.4, 0.15] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
        <motion.div
          className="absolute bottom-[12%] right-[20%] w-[150px] h-[1px] rounded-full"
          style={{ background: "linear-gradient(90deg, transparent, hsl(15,100%,60%), transparent)" }}
          animate={{ x: [0, 50, 0], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
        />
        {/* Bokeh — warm only */}
        <motion.div
          className="absolute bottom-[20%] left-[25%] w-3 h-3 rounded-full bg-coral/20 blur-sm"
          animate={{ opacity: [0.2, 0.6, 0.2], scale: [1, 1.3, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-[22%] right-[35%] w-2 h-2 rounded-full bg-orange/15 blur-sm"
          animate={{ opacity: [0.15, 0.4, 0.15], scale: [1, 1.2, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        />
        <motion.div
          className="absolute bottom-[16%] left-[60%] w-2 h-2 rounded-full bg-coral/15 blur-sm"
          animate={{ opacity: [0.1, 0.35, 0.1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 3 }}
        />
      </motion.div>

      {/* Promenade railing silhouette */}
      <div className="absolute bottom-[10%] left-0 right-0 h-px bg-offwhite/5" />
      <div className="absolute bottom-[10%] left-0 right-0 flex justify-between px-[10%]">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="w-px h-4 bg-offwhite/5" style={{ marginBottom: 1 }} />
        ))}
      </div>

      {/* Boat */}
      <motion.div
        className="absolute bottom-[13%] w-32 h-12"
        style={{ x: boatX, opacity: boatOpacity }}
      >
        <NileBoatSVG className="w-full h-full" glowIntensity={0.8} />
      </motion.div>

      {/* Water shimmer */}
      <div className="absolute bottom-0 left-0 right-0 h-20">
        <NileWaterEffect className="h-full" />
      </div>
    </div>
  );
};

export default NileHeroScene;
