"use client";

import { useEffect, useRef } from "react";

/**
 * Live 60fps articulated romantic Muslim Bride & Groom characters
 * dressed in white/ivory & 24k gold attire, positioned in the lower half
 * of the mobile stage beneath the floating invitation details.
 *
 * Animates continuously via DOM refs (0 React re-renders per frame):
 * - Groom & Bride gradually step closer and clasp hands
 * - Gentle breathing, head tilt, and romantic sway
 * - Flowing sheer ivory-gold bridal veil billowing smoothly
 * - Floating warm golden petals & candlelit rim glow
 */
export function CoupleCharacterAnimation({
  progressRef,
  active,
}: {
  progressRef: React.MutableRefObject<number>;
  active: boolean;
}) {
  const stageGroupRef = useRef<SVGGElement | null>(null);
  const groomGroupRef = useRef<SVGGElement | null>(null);
  const brideGroupRef = useRef<SVGGElement | null>(null);
  const groomHeadRef = useRef<SVGGElement | null>(null);
  const brideHeadRef = useRef<SVGGElement | null>(null);
  const groomArmRef = useRef<SVGPathElement | null>(null);
  const brideArmRef = useRef<SVGPathElement | null>(null);
  const veilRef = useRef<SVGPathElement | null>(null);
  const veilTrimRef = useRef<SVGPathElement | null>(null);
  const haloRef = useRef<SVGEllipseElement | null>(null);

  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    const t0 = performance.now();

    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const p = Math.min(1, Math.max(0, progressRef.current));

      // Couple moves gently closer together across the journey (0 -> 1)
      const closeness = Math.min(1, p * 1.35);
      const sway = Math.sin(t * 0.95) * 2.2;
      const breath = Math.sin(t * 1.45) * 1.6;

      // Subtle cinematic zoom-in during Nikah & Walima scenes
      const zoom = 1 + Math.sin(p * Math.PI * 0.85) * 0.08;
      if (stageGroupRef.current) {
        stageGroupRef.current.setAttribute(
          "transform",
          `translate(215, 790) scale(${zoom.toFixed(4)}) translate(-215, -790)`
        );
      }

      // Groom gently steps right toward bride & sways
      const groomX = closeness * 16 + sway * 0.6;
      const groomRot = Math.sin(t * 0.8) * 0.9 + closeness * 1.2;
      if (groomGroupRef.current) {
        groomGroupRef.current.setAttribute(
          "transform",
          `translate(${groomX.toFixed(2)}, ${breath.toFixed(2)}) rotate(${groomRot.toFixed(2)} 162 670)`
        );
      }

      // Bride gently steps left toward groom & sways in harmony
      const brideX = -closeness * 16 - sway * 0.5;
      const brideRot = -Math.sin(t * 0.8 + 0.4) * 0.9 - closeness * 1.4;
      if (brideGroupRef.current) {
        brideGroupRef.current.setAttribute(
          "transform",
          `translate(${brideX.toFixed(2)}, ${(breath * 0.85).toFixed(2)}) rotate(${brideRot.toFixed(2)} 268 675)`
        );
      }

      // Tender head tilt looking toward each other
      if (groomHeadRef.current) {
        const tilt = 3 + closeness * 4.5 + Math.sin(t * 1.1) * 1.3;
        groomHeadRef.current.setAttribute(
          "transform",
          `rotate(${tilt.toFixed(2)} 164 568)`
        );
      }
      if (brideHeadRef.current) {
        const tilt = -3 - closeness * 5.5 - Math.sin(t * 1.1 + 0.5) * 1.4;
        brideHeadRef.current.setAttribute(
          "transform",
          `rotate(${tilt.toFixed(2)} 264 584)`
        );
      }

      // Reaching arms clasp hands smoothly as closeness rises
      const handReach = closeness * 14;
      if (groomArmRef.current) {
        groomArmRef.current.setAttribute(
          "d",
          `M 183 604 Q ${(196 + handReach * 0.45).toFixed(1)} 638 ${(198 + handReach).toFixed(1)} ${(662 - closeness * 4).toFixed(1)}`
        );
      }
      if (brideArmRef.current) {
        brideArmRef.current.setAttribute(
          "d",
          `M 244 614 Q ${(230 - handReach * 0.45).toFixed(1)} 644 ${(226 - handReach).toFixed(1)} ${(664 - closeness * 4).toFixed(1)}`
        );
      }

      // Flowing sheer ivory & gold bridal veil billowing gently in breeze
      const wave1 = Math.sin(t * 1.7) * 14;
      const wave2 = Math.cos(t * 1.35) * 18;
      const veilD = `M 262 560 C ${(294 + wave1 * 0.4).toFixed(1)} 570, ${(330 + wave1).toFixed(1)} 622, ${(334 + wave2).toFixed(1)} 705 C ${(338 + wave1).toFixed(1)} 772, ${(316 + wave2 * 0.6).toFixed(1)} 825, ${(298 + wave1 * 0.5).toFixed(1)} 854 L 244 854 C 254 780, 260 660, 256 588 Z`;
      if (veilRef.current) {
        veilRef.current.setAttribute("d", veilD);
      }
      if (veilTrimRef.current) {
        veilTrimRef.current.setAttribute(
          "d",
          `M 262 560 C ${(294 + wave1 * 0.4).toFixed(1)} 570, ${(330 + wave1).toFixed(1)} 622, ${(334 + wave2).toFixed(1)} 705 C ${(338 + wave1).toFixed(1)} 772, ${(316 + wave2 * 0.6).toFixed(1)} 825, ${(298 + wave1 * 0.5).toFixed(1)} 854`
        );
      }

      // Warm golden romantic aura behind the couple
      if (haloRef.current) {
        const pulse = 0.34 + 0.1 * Math.sin(t * 1.4) + closeness * 0.14;
        haloRef.current.setAttribute("opacity", pulse.toFixed(3));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, progressRef]);

  return (
    <svg
      viewBox="0 0 430 860"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        {/* Warm Romantic Golden Aura */}
        <radialGradient id="coupleAura" cx="50%" cy="52%" r="55%">
          <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#e5be57" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#c89d28" stopOpacity="0" />
        </radialGradient>

        {/* Ivory White Silk Robe / Sherwani Shading */}
        <linearGradient id="ivorySilk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f5ecda" />
          <stop offset="100%" stopColor="#dfd0b2" />
        </linearGradient>

        <linearGradient id="ivoryGown" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#fffdf9" />
          <stop offset="50%" stopColor="#f7efe0" />
          <stop offset="100%" stopColor="#e5d5b5" />
        </linearGradient>

        {/* Gold Embroidery / Bisht Trim */}
        <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8e59d" />
          <stop offset="50%" stopColor="#cfa231" />
          <stop offset="100%" stopColor="#8d6612" />
        </linearGradient>

        {/* Sheer Bridal Veil */}
        <linearGradient id="veilSheer" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.78" />
          <stop offset="65%" stopColor="#f6e7c5" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#dfbf74" stopOpacity="0.35" />
        </linearGradient>

        {/* Warm Painterly Skin Tone */}
        <linearGradient id="skinTone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e6bfa0" />
          <stop offset="100%" stopColor="#c99974" />
        </linearGradient>
      </defs>

      <g ref={stageGroupRef}>
        {/* Golden Backlight Rim Halo */}
        <ellipse
          ref={haloRef}
          cx="215"
          cy="685"
          rx="165"
          ry="175"
          fill="url(#coupleAura)"
          opacity="0.38"
        />

        {/* ============================================================
            GROOM (AJMAL) — Ivory & Gold Sherwani + Embroidered Stole
           ============================================================ */}
        <g ref={groomGroupRef}>
          {/* Lower Ivory Sherwani Coat / Trousers */}
          <path
            d="M 134 652 L 194 652 L 202 860 L 126 860 Z"
            fill="url(#ivorySilk)"
            stroke="#c89d28"
            strokeOpacity="0.45"
            strokeWidth="1.1"
          />
          {/* Center Sherwani Pleat & Gold Buttons */}
          <line
            x1="166"
            y1="596"
            x2="166"
            y2="758"
            stroke="#c89d28"
            strokeWidth="1.4"
            strokeOpacity="0.65"
          />
          {[608, 622, 636, 650].map((by) => (
            <circle key={by} cx="166" cy={by} r="1.8" fill="url(#goldTrim)" />
          ))}

          {/* Groom Torso & Tailored Shoulders */}
          <path
            d="M 132 598 C 134 585, 192 585, 194 598 L 196 668 L 130 668 Z"
            fill="url(#ivorySilk)"
            stroke="#d4af50"
            strokeWidth="1.2"
          />

          {/* Gold Embroidered Bisht / Shawl Collar */}
          <path
            d="M 146 588 L 166 618 L 186 588"
            fill="none"
            stroke="url(#goldTrim)"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 141 590 C 138 632, 138 690, 144 748"
            fill="none"
            stroke="url(#goldTrim)"
            strokeWidth="3.2"
            strokeOpacity="0.82"
          />

          {/* Outer Left Arm */}
          <path
            d="M 134 600 Q 120 644 128 692"
            fill="none"
            stroke="#efe4cd"
            strokeWidth="13"
            strokeLinecap="round"
          />

          {/* Inner Right Arm Reaching for Bride's Hand */}
          <path
            ref={groomArmRef}
            d="M 183 604 Q 196 638 198 662"
            fill="none"
            stroke="#f7efe0"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Groom Head, Hair & Gentle Beard */}
          <g ref={groomHeadRef}>
            {/* Neck */}
            <rect x="157" y="574" width="14" height="16" rx="5" fill="url(#skinTone)" />
            {/* Face */}
            <ellipse cx="165" cy="560" rx="15" ry="18" fill="url(#skinTone)" />
            {/* Dark Hair & Styled Beard */}
            <path
              d="M 150 556 C 149 538, 178 536, 180 554 C 176 546, 158 546, 150 556 Z"
              fill="#261b14"
            />
            <path
              d="M 152 564 C 154 576, 174 576, 178 564 C 174 572, 158 572, 152 564 Z"
              fill="#2d2018"
              opacity="0.88"
            />
            {/* Royal Ivory & Gold Kufi / Turban Accent */}
            <path
              d="M 149 547 C 151 533, 179 533, 181 547 Z"
              fill="url(#ivorySilk)"
              stroke="url(#goldTrim)"
              strokeWidth="1.6"
            />
          </g>
        </g>

        {/* ============================================================
            BRIDE (SULTHANA) — White/Ivory & Gold Modest Gown + Veil
           ============================================================ */}
        <g ref={brideGroupRef}>
          {/* Flowing Sheer Ivory & Gold Bridal Veil (Billows gently in breeze) */}
          <path
            ref={veilRef}
            d="M 262 560 C 294 570, 330 622, 334 705 C 338 772, 316 825, 298 854 L 244 854 C 254 780, 260 660, 256 588 Z"
            fill="url(#veilSheer)"
          />
          <path
            ref={veilTrimRef}
            d="M 262 560 C 294 570, 330 622, 334 705 C 338 772, 316 825, 298 854"
            fill="none"
            stroke="url(#goldTrim)"
            strokeWidth="1.8"
            strokeOpacity="0.82"
          />

          {/* Flowing White/Ivory A-Line Bridal Gown Skirt */}
          <path
            d="M 244 654 L 284 654 C 298 725, 318 800, 334 860 L 210 860 C 222 795, 236 720, 244 654 Z"
            fill="url(#ivoryGown)"
            stroke="#c89d28"
            strokeOpacity="0.48"
            strokeWidth="1.1"
          />
          {/* Delicate Gold Embroidery Scallops along Gown */}
          <path
            d="M 232 758 Q 268 774 308 758 M 222 812 Q 268 830 322 812"
            fill="none"
            stroke="url(#goldTrim)"
            strokeWidth="1.6"
            strokeOpacity="0.6"
            strokeDasharray="4 4"
          />

          {/* Bride Bodice & Modest Sleeves */}
          <path
            d="M 244 604 C 248 594, 280 594, 284 604 L 286 656 L 242 656 Z"
            fill="url(#ivoryGown)"
            stroke="url(#goldTrim)"
            strokeWidth="1.2"
          />
          {/* Gold Waist Belt / Kamarband */}
          <path
            d="M 244 652 Q 264 658 284 652"
            fill="none"
            stroke="url(#goldTrim)"
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Inner Left Arm Reaching for Groom's Hand */}
          <path
            ref={brideArmRef}
            d="M 244 614 Q 230 644 226 664"
            fill="none"
            stroke="#fffdf9"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Bride Head & Modest Silk Hijab + Gold Maang Tikka / Tiara */}
          <g ref={brideHeadRef}>
            {/* Hijab Draping over Neck & Shoulders */}
            <path
              d="M 246 574 C 246 554, 282 554, 282 574 C 284 594, 288 614, 280 622 L 248 622 C 244 608, 244 590, 246 574 Z"
              fill="url(#ivorySilk)"
              stroke="url(#goldTrim)"
              strokeWidth="1.2"
            />
            {/* Face Profile turned gently toward Groom */}
            <ellipse cx="260" cy="576" rx="13" ry="15.5" fill="url(#skinTone)" />
            {/* Gold Headpiece / Tiara Rim */}
            <path
              d="M 248 567 Q 262 556 278 567"
              fill="none"
              stroke="url(#goldTrim)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="256" cy="562" r="2.2" fill="#fff4c4" />
          </g>
        </g>

        {/* Soft Floor Mist Scrim blending couple gracefully into bottom edge */}
        <rect
          x="0"
          y="792"
          width="430"
          height="68"
          fill="url(#floorMist)"
          opacity="0.75"
        />
        <defs>
          <linearGradient id="floorMist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#071d18" stopOpacity="0" />
            <stop offset="100%" stopColor="#071d18" stopOpacity="0.92" />
          </linearGradient>
        </defs>
      </g>
    </svg>
  );
}
