"use client";

import Image from "next/image";
import { motion } from "framer-motion";

/**
 * Photorealistic 9:16 blind-embossed ivory & champagne-gold floral cardstock
 * matching screenshots 2, 3 & 4.
 */
export function EmbossedFloralCardBase() {
  return (
    <div
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
      aria-hidden="true"
    >
      <Image
        src="/images/embossed-floral-frame.jpg"
        alt=""
        fill
        priority
        sizes="(max-width: 640px) 100vw, 440px"
        className="object-cover"
      />
      {/* Subtle warm pearl tint so text contrast inside the scalloped arch is crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 52% 62% at 50% 50%, rgba(255,252,245,0.55) 0%, rgba(255,250,240,0.12) 70%, transparent 100%)",
        }}
      />
    </div>
  );
}

/**
 * Realistic 3D poured-wax oval seal with double pressed rim and
 * intertwined calligraphic A & S monogram matching screenshot 1.
 */
export function OvalWaxSeal({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.93 }}
      aria-label="Tap wax seal to open wedding invitation"
      className="group relative flex items-center justify-center focus:outline-none cursor-pointer touch-manipulation"
    >
      {/* Gentle Invitation Aura */}
      <motion.span
        animate={{ scale: [0.96, 1.18, 0.96], opacity: [0.45, 0, 0.45] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute h-36 w-32 rounded-full border border-[#d6ad49]/65"
      />

      <svg
        viewBox="0 0 150 176"
        className="h-32 w-28 sm:h-36 sm:w-32 drop-shadow-[0_16px_26px_rgba(44,29,4,0.48)]"
      >
        <defs>
          {/* Multi-layer realistic poured metallic wax gradient */}
          <radialGradient id="waxOuter" cx="34%" cy="28%" r="74%">
            <stop offset="0%" stopColor="#fff1bf" />
            <stop offset="22%" stopColor="#e3bd5c" />
            <stop offset="56%" stopColor="#b88826" />
            <stop offset="86%" stopColor="#835b10" />
            <stop offset="100%" stopColor="#5b3d06" />
          </radialGradient>

          <radialGradient id="waxCenter" cx="42%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#e8c76c" />
            <stop offset="55%" stopColor="#b68624" />
            <stop offset="100%" stopColor="#77510b" />
          </radialGradient>

          <linearGradient id="waxBevel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff7d4" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#c59732" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#462d03" stopOpacity="0.92" />
          </linearGradient>

          <filter id="sealEmboss" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="1.2"
              dy="1.6"
              stdDeviation="1.1"
              floodColor="#3b2502"
              floodOpacity="0.72"
            />
            <feDropShadow
              dx="-0.9"
              dy="-0.9"
              stdDeviation="0.7"
              floodColor="#fff6cf"
              floodOpacity="0.8"
            />
          </filter>
        </defs>

        {/* Irregular organic poured-wax rim */}
        <path
          d="M 76 10
             C 99 9, 121 21, 132 45
             C 143 69, 143 102, 130 130
             C 118 154, 98 166, 73 165
             C 48 164, 27 151, 16 125
             C 6 99, 7 64, 19 39
             C 31 16, 51 11, 76 10 Z"
          fill="url(#waxOuter)"
          stroke="url(#waxBevel)"
          strokeWidth="2.4"
        />

        {/* Subtle wax surface imperfections & specular highlight */}
        <path
          d="M 28 45 C 40 24, 65 18, 86 21"
          fill="none"
          stroke="rgba(255,248,215,0.45)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="122" cy="126" r="3" fill="#f7df92" opacity="0.65" />
        <circle cx="127" cy="118" r="1.5" fill="#fff3c7" opacity="0.7" />

        {/* Pressed flat inner oval basin */}
        <ellipse
          cx="75"
          cy="88"
          rx="45"
          ry="57"
          fill="url(#waxCenter)"
          stroke="#563906"
          strokeOpacity="0.65"
          strokeWidth="2.8"
        />
        <ellipse
          cx="75"
          cy="88"
          rx="42.5"
          ry="54.5"
          fill="none"
          stroke="#fae5a0"
          strokeOpacity="0.58"
          strokeWidth="1.1"
        />
        <ellipse
          cx="75"
          cy="88"
          rx="36"
          ry="47"
          fill="none"
          stroke="#624208"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />

        {/* Intertwined stacked calligraphic A & S monogram */}
        <g filter="url(#sealEmboss)">
          <text
            x="67"
            y="82"
            textAnchor="middle"
            className="font-script"
            fontSize="52"
            fill="#f7e39c"
            stroke="#5e4008"
            strokeWidth="0.9"
          >
            A
          </text>
          <text
            x="83"
            y="99"
            textAnchor="middle"
            className="font-serif italic"
            fontSize="17"
            fill="#f7e39c"
          >
            &amp;
          </text>
          <text
            x="80"
            y="129"
            textAnchor="middle"
            className="font-script"
            fontSize="52"
            fill="#f7e39c"
            stroke="#5e4008"
            strokeWidth="0.9"
          >
            S
          </text>
        </g>
      </svg>
    </motion.button>
  );
}
