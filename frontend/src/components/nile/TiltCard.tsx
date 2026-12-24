import { useRef, useState, ReactNode, MouseEvent } from "react";
import { useReducedMotion } from "framer-motion";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  tiltDeg?: number;
}

/** Ultra-subtle 3D tilt card with premium shadow drift on hover */
const TiltCard = ({ children, className = "", tiltDeg = 4 }: TiltCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const prefersReduced = useReducedMotion();

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setStyle({
      transform: `perspective(600px) rotateY(${x * tiltDeg}deg) rotateX(${-y * tiltDeg}deg) scale(1.01)`,
      boxShadow: `${-x * 15}px ${y * 15}px 30px hsla(8,100%,68%,0.08)`,
      transition: "transform 0.15s ease-out, box-shadow 0.15s ease-out",
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: "perspective(600px) rotateY(0deg) rotateX(0deg) scale(1)",
      boxShadow: "0 0 0 transparent",
      transition: "transform 0.4s cubic-bezier(0.22,1,0.36,1), box-shadow 0.4s ease-out",
    });
  };

  return (
    <div
      ref={ref}
      className={className}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {children}
    </div>
  );
};

export default TiltCard;
