"use client";

import { motion } from "framer-motion";

export function RubElHizb({
  className = "w-14 h-14",
  spin = false,
}: {
  className?: string;
  spin?: boolean;
}) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      fill="none"
      className={`${className} ${spin ? "animate-spin-very-slow" : ""}`}
      aria-hidden="true"
    >
      <motion.rect
        x="21"
        y="21"
        width="58"
        height="58"
        stroke="currentColor"
        strokeWidth="1.4"
        initial={{ pathLength: 0, opacity: 0.4 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: "easeInOut" }}
      />
      <motion.rect
        x="21"
        y="21"
        width="58"
        height="58"
        transform="rotate(45 50 50)"
        stroke="currentColor"
        strokeWidth="1.4"
        initial={{ pathLength: 0, opacity: 0.4 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, delay: 0.2, ease: "easeInOut" }}
      />
      <circle
        cx="50"
        cy="50"
        r="12"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.8"
      />
      <circle cx="50" cy="50" r="3" fill="currentColor" />
    </motion.svg>
  );
}

export function ArabesqueDivider({
  dark = false,
  className = "",
}: {
  dark?: boolean;
  className?: string;
}) {
  const strokeColor = dark ? "text-[var(--gold-bright)]" : "text-[var(--gold)]";
  const lineGradient = dark
    ? "from-transparent via-[var(--gold-bright)]/55 to-transparent"
    : "from-transparent via-[var(--gold)]/60 to-transparent";

  return (
    <div className={`flex items-center justify-center gap-4 ${className}`}>
      <div className={`h-px w-20 sm:w-32 bg-gradient-to-r ${lineGradient}`} />
      <div className={strokeColor}>
        <RubElHizb className="w-8 h-8" />
      </div>
      <div className={`h-px w-20 sm:w-32 bg-gradient-to-r ${lineGradient}`} />
    </div>
  );
}

export function HangingLantern({
  className = "",
  delay = 0,
  height = 140,
}: {
  className?: string;
  delay?: number;
  height?: number;
}) {
  return (
    <motion.div
      className={`pointer-events-none select-none origin-top ${className}`}
      animate={{ rotate: [-2.2, 2.2, -2.2] }}
      transition={{
        duration: 5.5,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    >
      <svg
        width="64"
        height={height}
        viewBox="0 0 64 160"
        fill="none"
        className="drop-shadow-[0_12px_20px_rgba(200,157,40,0.28)]"
        aria-hidden="true"
      >
        {/* Chain */}
        <line
          x1="32"
          y1="0"
          x2="32"
          y2="66"
          stroke="#C89D28"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        {/* Crown */}
        <path
          d="M24 72C24 67 28 63 32 60C36 63 40 67 40 72H24Z"
          fill="#8D6912"
          stroke="#ECD178"
          strokeWidth="1"
        />
        {/* Body */}
        <path
          d="M17 75H47L53 96L43 132H21L11 96L17 75Z"
          fill="url(#lanternGlow)"
          stroke="#C89D28"
          strokeWidth="1.3"
        />
        {/* Inner Lattice */}
        <path
          d="M32 75V132M19 96H45M23 75L32 96L41 75M23 132L32 96L41 132"
          stroke="#8D6912"
          strokeOpacity="0.6"
          strokeWidth="0.9"
        />
        {/* Candle Flame */}
        <ellipse cx="32" cy="104" rx="4" ry="8" fill="#FFF7D6" opacity="0.95" />
        <ellipse cx="32" cy="105" rx="9" ry="13" fill="#ECD178" opacity="0.32" />
        {/* Finial */}
        <path d="M27 132H37L32 146L27 132Z" fill="#C89D28" />
        <circle cx="32" cy="150" r="2.2" fill="#ECD178" />
        <defs>
          <radialGradient id="lanternGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFF6D1" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#E6BC4D" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#8D6912" stopOpacity="0.85" />
          </radialGradient>
        </defs>
      </svg>
    </motion.div>
  );
}
