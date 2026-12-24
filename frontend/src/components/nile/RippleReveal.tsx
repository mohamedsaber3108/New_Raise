import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, ReactNode } from "react";

interface RippleRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Reusable ripple reveal transition — blur-to-sharp + stagger + parallax glow */
const RippleReveal = ({ children, className = "", delay = 0 }: RippleRevealProps) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const prefersReduced = useReducedMotion();

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Ripple glow on reveal */}
      {!prefersReduced && isInView && (
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 0.15 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1], delay }}
        >
          <div
            className="w-[400px] h-[400px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, hsla(8,100%,68%,0.15) 0%, hsla(180,60%,42%,0.05) 50%, transparent 70%)",
            }}
          />
        </motion.div>
      )}
      {/* Content */}
      <motion.div
        className="dock-reveal relative z-10"
        initial={{
          opacity: 0,
          y: prefersReduced ? 0 : 40,
          filter: prefersReduced ? "none" : "blur(8px)",
        }}
        animate={
          isInView
            ? { opacity: 1, y: 0, filter: "blur(0px)" }
            : {}
        }
        transition={{
          duration: 0.9,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};

export default RippleReveal;
