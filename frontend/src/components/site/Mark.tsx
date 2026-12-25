import brand from "@/config/brand";
import { TAIL_EG } from "@/config/brands";
import FallMark from "./FallMark";

/** The drawn wordmark. Each letter A is replaced by an orange sail. */
const Mark = ({ className, label }: { className?: string; label?: string }) => {
  if (brand.falls) return <FallMark className={className} label={label ?? brand.name} />;
  const m = brand.mark;
  const hasTail = !!brand.tail;
  const width = hasTail ? m.w + 330 + TAIL_EG.w : m.w;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${m.h}`}
      role="img"
      aria-label={label ?? brand.name}
      fill="currentColor"
    >
      <path d={m.d} />
      {m.sails.map(([x0, x1]) => (
        <polygon
          key={x0}
          fill="var(--orange-c)"
          points={`${x0},${m.h} ${x1},${m.h} ${x0 + (x1 - x0) * 0.4},0`}
        />
      ))}
      {hasTail && (
        <>
          <circle cx={m.w + 95} cy={m.h - 100} r={100} />
          <path d={TAIL_EG.d} transform={`translate(${m.w + 160} 0)`} />
        </>
      )}
    </svg>
  );
};

export default Mark;
