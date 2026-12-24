import { motion, useReducedMotion } from "framer-motion";

/** Animated SVG wave lines — brand orange/coral palette only */
const NileWaterEffect = ({ className = "" }: { className?: string }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className={`w-full h-full bg-gradient-to-b from-transparent via-coral/5 to-transparent ${className}`} />
    );
  }

  return (
    <div className={`w-full overflow-hidden pointer-events-none ${className}`}>
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="waveGrad1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="hsl(30,100%,55%)" stopOpacity="0" />
            <stop offset="30%" stopColor="hsl(30,100%,55%)" stopOpacity="0.15" />
            <stop offset="50%" stopColor="hsl(8,100%,68%)" stopOpacity="0.12" />
            <stop offset="70%" stopColor="hsl(30,100%,55%)" stopOpacity="0.15" />
            <stop offset="100%" stopColor="hsl(30,100%,55%)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="waveGrad2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="hsl(8,100%,68%)" stopOpacity="0" />
            <stop offset="40%" stopColor="hsl(8,100%,68%)" stopOpacity="0.1" />
            <stop offset="60%" stopColor="hsl(15,100%,60%)" stopOpacity="0.08" />
            <stop offset="100%" stopColor="hsl(8,100%,68%)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d="M0,40 Q180,20 360,40 T720,40 T1080,40 T1440,40"
          fill="none"
          stroke="url(#waveGrad1)"
          strokeWidth="1.5"
          animate={{ d: [
            "M0,40 Q180,20 360,40 T720,40 T1080,40 T1440,40",
            "M0,40 Q180,55 360,40 T720,40 T1080,40 T1440,40",
            "M0,40 Q180,20 360,40 T720,40 T1080,40 T1440,40",
          ]}}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M0,50 Q240,35 480,50 T960,50 T1440,50"
          fill="none"
          stroke="url(#waveGrad2)"
          strokeWidth="1"
          animate={{ d: [
            "M0,50 Q240,35 480,50 T960,50 T1440,50",
            "M0,50 Q240,60 480,50 T960,50 T1440,50",
            "M0,50 Q240,35 480,50 T960,50 T1440,50",
          ]}}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
        <motion.path
          d="M0,30 Q300,20 600,30 T1200,30 T1440,30"
          fill="none"
          stroke="url(#waveGrad1)"
          strokeWidth="0.5"
          opacity={0.5}
          animate={{ d: [
            "M0,30 Q300,20 600,30 T1200,30 T1440,30",
            "M0,30 Q300,40 600,30 T1200,30 T1440,30",
            "M0,30 Q300,20 600,30 T1200,30 T1440,30",
          ]}}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
      </svg>
    </div>
  );
};

export default NileWaterEffect;
