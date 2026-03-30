import { motion } from "framer-motion";

interface SparkleBurstProps {
  burstKey: number;
}

const SPARKLES = [
  { id: "s1", x: -34, y: -30, color: "var(--color-sage)" },
  { id: "s2", x: -10, y: -38, color: "var(--color-lavender)" },
  { id: "s3", x: 16, y: -34, color: "var(--color-terracotta)" },
  { id: "s4", x: 36, y: -14, color: "var(--color-sage)" },
  { id: "s5", x: 28, y: 20, color: "var(--color-lavender)" },
  { id: "s6", x: 0, y: 36, color: "var(--color-terracotta)" },
  { id: "s7", x: -32, y: 16, color: "var(--color-sage)" },
];

export const SparkleBurst = ({ burstKey }: SparkleBurstProps) => {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      {SPARKLES.map((sparkle, index) => (
        <motion.svg
          key={`${burstKey}-${sparkle.id}`}
          width="18"
          height="18"
          viewBox="0 0 24 24"
          initial={{ x: 0, y: 0, opacity: 0.95, scale: 0.7, rotate: 0 }}
          animate={{ x: sparkle.x, y: sparkle.y, opacity: 0, scale: 1.15, rotate: 45 }}
          transition={{ duration: 0.42, ease: "easeOut", delay: index * 0.018 }}
          style={{ color: `hsl(${sparkle.color})` }}
        >
          <path
            fill="currentColor"
            d="M12 1.8l2.4 6.1 6.1 2.4-6.1 2.4-2.4 6.1-2.4-6.1-6.1-2.4 6.1-2.4 2.4-6.1z"
          />
        </motion.svg>
      ))}
    </div>
  );
};
