import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, ReactNode } from "react";

interface NileDockSectionProps {
  children: ReactNode;
  dockId: string;
  className?: string;
}

/** Wrapper that adds a ripple-reveal effect when a section ("dock") enters the viewport */
const NileDockSection = ({ children, dockId, className = "" }: NileDockSectionProps) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const prefersReduced = useReducedMotion();

  return (
    <section ref={ref} id={dockId} className={`relative ${className}`}>
      {/* Ripple reveal overlay */}
      {!prefersReduced && (
        <motion.div
          className="absolute inset-0 pointer-events-none z-0"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
        >
          {/* Dock arrival glow */}
          <motion.div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] rounded-full"
            style={{
              background: "radial-gradient(ellipse, hsla(8,100%,68%,0.06) 0%, transparent 70%)",
            }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={isInView ? { scale: 1, opacity: 1 } : {}}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          />
        </motion.div>
      )}
      {/* Content with stagger */}
      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, y: prefersReduced ? 0 : 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </section>
  );
};

export default NileDockSection;
