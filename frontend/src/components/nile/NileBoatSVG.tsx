import { motion } from "framer-motion";

interface NileBoatSVGProps {
  className?: string;
  glowIntensity?: number;
}

/** Minimal, premium modern boat silhouette */
const NileBoatSVG = ({ className = "", glowIntensity = 0.6 }: NileBoatSVGProps) => (
  <svg
    viewBox="0 0 120 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <linearGradient id="boatGlow" x1="0" y1="0" x2="120" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="hsl(8,100%,68%)" stopOpacity={glowIntensity * 0.3} />
        <stop offset="50%" stopColor="hsl(8,100%,68%)" stopOpacity={glowIntensity} />
        <stop offset="100%" stopColor="hsl(25,100%,55%)" stopOpacity={glowIntensity * 0.3} />
      </linearGradient>
      <filter id="boatBlur">
        <feGaussianBlur stdDeviation="1.5" />
      </filter>
    </defs>
    {/* Water reflection */}
    <ellipse cx="60" cy="36" rx="50" ry="4" fill="url(#boatGlow)" filter="url(#boatBlur)" opacity="0.4" />
    {/* Hull */}
    <path
      d="M10 28 Q15 20, 30 20 L90 20 Q105 20, 110 28 L100 32 L20 32 Z"
      fill="hsl(213,73%,19%)"
      stroke="hsl(8,100%,68%)"
      strokeWidth="0.5"
      opacity="0.9"
    />
    {/* Cabin */}
    <rect x="35" y="12" width="40" height="8" rx="2" fill="hsl(213,80%,15%)" stroke="hsl(180,60%,42%)" strokeWidth="0.3" opacity="0.8" />
    {/* Windows - warm light */}
    <rect x="40" y="14" width="4" height="3" rx="0.5" fill="hsl(8,100%,68%)" opacity="0.7" />
    <rect x="48" y="14" width="4" height="3" rx="0.5" fill="hsl(25,100%,55%)" opacity="0.6" />
    <rect x="56" y="14" width="4" height="3" rx="0.5" fill="hsl(8,100%,68%)" opacity="0.7" />
    <rect x="64" y="14" width="4" height="3" rx="0.5" fill="hsl(25,100%,55%)" opacity="0.5" />
    {/* Mast */}
    <line x1="55" y1="4" x2="55" y2="12" stroke="hsl(140,8%,97%)" strokeWidth="0.5" opacity="0.5" />
    {/* Navigation light */}
    <motion.circle
      cx="55"
      cy="4"
      r="1.5"
      fill="hsl(8,100%,68%)"
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
    />
  </svg>
);

export default NileBoatSVG;
