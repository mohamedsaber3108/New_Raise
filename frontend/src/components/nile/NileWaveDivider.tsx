import { motion, useReducedMotion } from "framer-motion";

interface NileWaveDividerProps {
  variant?: "coral" | "teal" | "mixed";
  className?: string;
}

/** Animated wave section divider — replaces flat <hr> between sections */
const NileWaveDivider = ({ variant = "mixed", className = "" }: NileWaveDividerProps) => {
  const prefersReduced = useReducedMotion();

  const colors = {
    coral: { start: "hsl(8,100%,68%)", mid: "hsl(25,100%,55%)", end: "hsl(8,100%,68%)" },
    teal: { start: "hsl(180,60%,42%)", mid: "hsl(180,50%,50%)", end: "hsl(180,60%,42%)" },
    mixed: { start: "hsl(180,60%,42%)", mid: "hsl(8,100%,68%)", end: "hsl(180,60%,42%)" },
  }[variant];

  return (
    <div className={`relative w-full h-16 overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`waveDivGrad-${variant}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={colors.start} stopOpacity="0" />
            <stop offset="20%" stopColor={colors.start} stopOpacity="0.4" />
            <stop offset="50%" stopColor={colors.mid} stopOpacity="0.6" />
            <stop offset="80%" stopColor={colors.end} stopOpacity="0.4" />
            <stop offset="100%" stopColor={colors.end} stopOpacity="0" />
          </linearGradient>
        </defs>
        {prefersReduced ? (
          <line x1="0" y1="30" x2="1440" y2="30" stroke={`url(#waveDivGrad-${variant})`} strokeWidth="2" />
        ) : (
          <>
            <motion.path
              d="M0,30 Q360,10 720,30 T1440,30"
              fill="none"
              stroke={`url(#waveDivGrad-${variant})`}
              strokeWidth="2"
              animate={{
                d: [
                  "M0,30 Q360,10 720,30 T1440,30",
                  "M0,30 Q360,50 720,30 T1440,30",
                  "M0,30 Q360,10 720,30 T1440,30",
                ],
              }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.path
              d="M0,30 Q480,45 960,30 T1440,30"
              fill="none"
              stroke={`url(#waveDivGrad-${variant})`}
              strokeWidth="1"
              opacity={0.3}
              animate={{
                d: [
                  "M0,30 Q480,45 960,30 T1440,30",
                  "M0,30 Q480,15 960,30 T1440,30",
                  "M0,30 Q480,45 960,30 T1440,30",
                ],
              }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            />
          </>
        )}
      </svg>
    </div>
  );
};

export default NileWaveDivider;
