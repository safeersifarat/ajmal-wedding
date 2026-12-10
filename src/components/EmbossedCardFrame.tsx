"use client";

import { motion } from "framer-motion";

/**
 * Tactile letterpress / blind-embossed floral & arabesque border SVG
 * adapted to warm pearl-ivory and champagne-gold.
 */
export function EmbossedFloralBorder() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle Paper Silk Sheen */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          background:
            "radial-gradient(circle at 50% 35%, #fffdf8 0%, #f5ecda 55%, #e8d8b9 100%)",
        }}
      />

      {/* Embossed Botanical Rose & Leaf Relief SVG (All 4 Corners + Side Vines) */}
      <svg
        viewBox="0 0 430 860"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <filter id="embossRelief" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow
              dx="-1"
              dy="-1"
              stdDeviation="0.8"
              floodColor="#ffffff"
              floodOpacity="0.95"
            />
            <feDropShadow
              dx="1.4"
              dy="1.8"
              stdDeviation="1.4"
              floodColor="#9e7a28"
              floodOpacity="0.34"
            />
          </filter>
          <linearGradient id="embossFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fffdf7" />
            <stop offset="55%" stopColor="#f3e6cc" />
            <stop offset="100%" stopColor="#dfc797" />
          </linearGradient>
        </defs>

        {/* Outer Scalloped Embossed Frame */}
        <g filter="url(#embossRelief)">
          <path
            d="M 52 94
               Q 76 74 106 86 Q 134 62 168 74 Q 194 42 215 40 Q 236 42 262 74 Q 296 62 324 86 Q 354 74 378 94
               Q 396 122 384 156 Q 396 200 382 246 Q 396 296 382 346 Q 396 400 382 454 Q 396 508 382 562 Q 396 614 382 666 Q 396 716 378 766
               Q 354 786 324 774 Q 296 798 262 786 Q 236 818 215 820 Q 194 818 168 786 Q 134 798 106 774 Q 76 786 52 766
               Q 34 716 48 666 Q 34 614 48 562 Q 34 508 48 454 Q 34 400 48 346 Q 34 296 48 246 Q 34 200 48 156 Q 34 122 52 94 Z"
            fill="rgba(255,252,244,0.42)"
            stroke="#d4b36a"
            strokeWidth="1.5"
            strokeOpacity="0.85"
          />
          <path
            d="M 62 104
               Q 84 86 112 96 Q 138 74 170 84 Q 196 54 215 52 Q 234 54 260 84 Q 292 74 318 96 Q 346 86 368 104
               Q 384 130 374 162 Q 386 204 372 248 Q 386 296 372 346 Q 386 400 372 454 Q 386 508 372 562 Q 386 612 372 662 Q 384 710 368 756
               Q 346 774 318 764 Q 292 786 260 776 Q 234 806 215 808 Q 196 806 170 776 Q 138 786 112 764 Q 84 774 62 756
               Q 46 710 56 662 Q 44 612 58 562 Q 44 508 58 454 Q 44 400 58 346 Q 44 296 58 248 Q 44 204 56 162 Q 46 130 62 104 Z"
            fill="none"
            stroke="#c89d28"
            strokeWidth="0.9"
            strokeDasharray="2 3"
            strokeOpacity="0.7"
          />
        </g>

        {/* Top-Left & Bottom-Right Embossed Rose Bouquets */}
        {[
          { x: 64, y: 66, scale: 1, rot: 0 },
          { x: 366, y: 66, scale: 1, rot: 90 },
          { x: 64, y: 794, scale: 1, rot: -90 },
          { x: 366, y: 794, scale: 1, rot: 180 },
        ].map((corner, i) => (
          <g
            key={i}
            transform={`translate(${corner.x}, ${corner.y}) rotate(${corner.rot}) scale(${corner.scale})`}
            filter="url(#embossRelief)"
          >
            {/* Outer Petals */}
            <circle cx="0" cy="0" r="28" fill="url(#embossFill)" stroke="#d3b268" strokeWidth="0.9" />
            <path
              d="M -18 -4 C -24 -18, -6 -28, 4 -18 C 18 -26, 28 -8, 16 6 C 24 20, 4 28, -8 18 C -22 22, -26 6, -18 -4 Z"
              fill="url(#embossFill)"
              stroke="#c9a148"
              strokeWidth="0.85"
            />
            <path
              d="M -9 -3 C -12 -12, 0 -17, 6 -10 C 14 -12, 16 0, 8 7 C 10 15, -2 17, -8 10 C -14 10, -14 2, -9 -3 Z"
              fill="url(#embossFill)"
              stroke="#c9a148"
              strokeWidth="0.8"
            />
            <circle cx="0" cy="0" r="5" fill="#ebd6a6" stroke="#b68b29" strokeWidth="0.8" />
            {/* Leaves radiating */}
            <path
              d="M 24 -12 Q 48 -24 62 -8 Q 42 4 24 -12 Z"
              fill="url(#embossFill)"
              stroke="#cbb074"
              strokeWidth="0.8"
            />
            <path
              d="M -12 24 Q -24 48 -8 62 Q 4 42 -12 24 Z"
              fill="url(#embossFill)"
              stroke="#cbb074"
              strokeWidth="0.8"
            />
            <path
              d="M 22 14 Q 44 26 42 44 Q 24 34 22 14 Z"
              fill="url(#embossFill)"
              stroke="#cbb074"
              strokeWidth="0.8"
            />
            {/* Small Jasmine Blossom */}
            <circle cx="48" cy="24" r="7" fill="url(#embossFill)" stroke="#cbb074" strokeWidth="0.7" />
            <circle cx="24" cy="48" r="6" fill="url(#embossFill)" stroke="#cbb074" strokeWidth="0.7" />
          </g>
        ))}

        {/* Side Delicate Embossed Vine Sprigs */}
        {[220, 340, 460, 580, 680].map((yPos, idx) => (
          <g key={yPos} filter="url(#embossRelief)">
            {/* Left edge */}
            <g transform={`translate(22, ${yPos}) scale(${idx % 2 === 0 ? 0.85 : 0.7})`}>
              <path
                d="M 0 -22 Q 16 -8 4 18 Q -8 4 0 -22 Z"
                fill="url(#embossFill)"
                stroke="#cbb074"
                strokeWidth="0.7"
              />
              <circle cx="12" cy="4" r="5" fill="url(#embossFill)" stroke="#c89d28" strokeWidth="0.65" />
            </g>
            {/* Right edge */}
            <g transform={`translate(408, ${yPos}) scale(${idx % 2 === 0 ? -0.85 : -0.7}, ${idx % 2 === 0 ? 0.85 : 0.7})`}>
              <path
                d="M 0 -22 Q 16 -8 4 18 Q -8 4 0 -22 Z"
                fill="url(#embossFill)"
                stroke="#cbb074"
                strokeWidth="0.7"
              />
              <circle cx="12" cy="4" r="5" fill="url(#embossFill)" stroke="#c89d28" strokeWidth="0.65" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * Organic poured-wax oval seal with double embossed rim and intertwined A & S monogram
 * inspired directly by the screenshot.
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
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      aria-label="Tap wax seal to open wedding invitation"
      className="group relative flex items-center justify-center focus:outline-none cursor-pointer touch-manipulation"
    >
      {/* Subtle Golden Invitation Pulse Ring */}
      <motion.span
        animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0, 0.45] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute h-32 w-28 rounded-full border border-[var(--gold-bright)]/60"
      />

      <svg
        viewBox="0 0 140 164"
        className="h-32 w-28 sm:h-36 sm:w-32 drop-shadow-[0_14px_26px_rgba(62,42,8,0.42)]"
      >
        <defs>
          <radialGradient id="waxGold" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#f8e5a0" />
            <stop offset="32%" stopColor="#d7ac3e" />
            <stop offset="72%" stopColor="#9f7518" />
            <stop offset="100%" stopColor="#6a4b0b" />
          </radialGradient>
          <linearGradient id="waxRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff4c4" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#c89d28" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#4f3605" stopOpacity="0.9" />
          </linearGradient>
          <filter id="sealInnerShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="1" dy="1.5" stdDeviation="1" floodColor="#4b3204" floodOpacity="0.65" />
            <feDropShadow dx="-0.8" dy="-0.8" stdDeviation="0.6" floodColor="#fff5cc" floodOpacity="0.75" />
          </filter>
        </defs>

        {/* Organic Irregular Poured Wax Edge */}
        <path
          d="M 70 8
             C 94 7, 114 20, 124 44
             C 134 68, 134 98, 121 124
             C 110 146, 91 157, 68 156
             C 45 155, 25 144, 15 119
             C 6 95, 7 63, 18 39
             C 29 16, 48 9, 70 8 Z"
          fill="url(#waxGold)"
          stroke="url(#waxRim)"
          strokeWidth="2.2"
        />

        {/* Subtle Wax Drip Bump */}
        <circle cx="114" cy="116" r="2.6" fill="#f2d680" opacity="0.7" />
        <ellipse
          cx="50"
          cy="34"
          rx="18"
          ry="8"
          transform="rotate(-24 50 34)"
          fill="rgba(255,250,224,0.28)"
        />

        {/* Pressed Inner Oval Groove */}
        <ellipse
          cx="70"
          cy="82"
          rx="42"
          ry="54"
          fill="none"
          stroke="#5c4009"
          strokeOpacity="0.55"
          strokeWidth="2.8"
        />
        <ellipse
          cx="70"
          cy="82"
          rx="40"
          ry="52"
          fill="none"
          stroke="#f8e39a"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        <ellipse
          cx="70"
          cy="82"
          rx="34"
          ry="45"
          fill="none"
          stroke="#6b4b0d"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />

        {/* Stacked Intertwined Calligraphic Monogram: A & S */}
        <g filter="url(#sealInnerShadow)">
          <text
            x="64"
            y="77"
            textAnchor="middle"
            className="font-script"
            fontSize="48"
            fill="#f7e49e"
            stroke="#6a490a"
            strokeWidth="0.9"
          >
            A
          </text>
          <text
            x="78"
            y="92"
            textAnchor="middle"
            className="font-serif italic"
            fontSize="16"
            fill="#f7e49e"
          >
            &amp;
          </text>
          <text
            x="74"
            y="120"
            textAnchor="middle"
            className="font-script"
            fontSize="48"
            fill="#f7e49e"
            stroke="#6a490a"
            strokeWidth="0.9"
          >
            S
          </text>
        </g>
      </svg>
    </motion.button>
  );
}
