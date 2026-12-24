const RaiseLogo = ({ className = "", light = true }: { className?: string; light?: boolean }) => {
  const fill = light ? "#F7F9F7" : "#0D2C54";
  return (
    <svg viewBox="0 0 400 90" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* R */}
      <path d="M0 0H20V90H0V0ZM20 0H55C68.8 0 80 11.2 80 25V25C80 38.8 68.8 50 55 50H20V35H55C60.5 35 65 30.5 65 25C65 19.5 60.5 15 55 15H20V0ZM20 50L65 90H40L0 55V50H20Z" fill={fill} />
      {/* A */}
      <path d="M110 90L140 0H160L190 90H172L165 68H135L128 90H110ZM140 53H160L150 18L140 53Z" fill={fill} />
      {/* I */}
      <path d="M210 0H230V90H210V0Z" fill={fill} />
      {/* S */}
      <path d="M255 25C255 11.2 266.2 0 280 0H320V15H280C274.5 15 270 19.5 270 25C270 30.5 274.5 35 280 35H305C318.8 35 330 46.2 330 60V65C330 78.8 318.8 90 305 90H255V75H305C310.5 75 315 70.5 315 65V60C315 54.5 310.5 50 305 50H280C266.2 50 255 38.8 255 25Z" fill={fill} />
      {/* E */}
      <path d="M350 0H400V15H365V37H395V52H365V75H400V90H350V0Z" fill={fill} />
    </svg>
  );
};

export default RaiseLogo;
