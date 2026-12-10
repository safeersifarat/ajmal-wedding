"use client";

/**
 * Photorealistic sheer ivory-champagne organza ribbon & bow that
 * physically unties: tails pull & lengthen -> loops shrink into the knot ->
 * knot loosens -> ends uncurl and horizontal pinched bands glide away.
 */
export function OrganzaRibbon({ progress }: { progress: number }) {
  const p = Math.max(0, Math.min(1, progress));
  if (p >= 0.999) return null;

  // Phase A (0 -> 0.55): Loops pull inward through knot while tails tug & curve out
  const pullT = Math.min(1, p / 0.55);
  const pullEase = pullT * pullT * (3 - 2 * pullT);

  // Phase B (0.45 -> 0.78): Center knot loosens & releases
  const knotT = Math.max(0, Math.min(1, (p - 0.45) / 0.33));
  const knotEase = knotT * knotT * (3 - 2 * knotT);

  // Phase C (0.58 -> 1.0): Untied ribbons uncurl and glide off left & right edges
  const glideT = Math.max(0, Math.min(1, (p - 0.58) / 0.42));
  const glideEase = glideT * glideT * (3 - 2 * glideT);

  const cx = 215;
  const cy = 430;

  // Loop scale shrinks naturally into center knot as tails pull
  const loopScale = Math.max(0, 1 - pullEase * 0.94);
  const loopOpacity = Math.max(0, 1 - Math.max(0, (pullT - 0.72) / 0.28));

  // Pinched horizontal bands relax waist & glide outward
  const bandSlide = glideEase * 235;
  const waistHalfH = 11 + knotEase * 18;
  const outerHalfH = 34;
  const bandOpacity = Math.max(0, 1 - Math.max(0, (glideT - 0.45) / 0.55));

  // Tail geometry morphs from downward drape -> lifted S-curve -> outward whip
  const tailLiftY = pullEase * 32 + glideEase * 65;
  const tailSpreadX = pullEase * 38 + glideEase * 175;
  const tailOpacity = Math.max(0, 1 - Math.max(0, (glideT - 0.55) / 0.45));

  // Left & Right Horizontal Pinched Organza Bands
  const leftBandPath = `
    M ${(-10 - bandSlide).toFixed(1)} ${(cy - outerHalfH).toFixed(1)}
    C ${(90 - bandSlide).toFixed(1)} ${(cy - outerHalfH + 4).toFixed(1)},
      ${(162 - bandSlide).toFixed(1)} ${(cy - waistHalfH - 6).toFixed(1)},
      ${(cx - 8 - bandSlide).toFixed(1)} ${(cy - waistHalfH).toFixed(1)}
    L ${(cx - 8 - bandSlide).toFixed(1)} ${(cy + waistHalfH).toFixed(1)}
    C ${(162 - bandSlide).toFixed(1)} ${(cy + waistHalfH + 6).toFixed(1)},
      ${(90 - bandSlide).toFixed(1)} ${(cy + outerHalfH - 4).toFixed(1)},
      ${(-10 - bandSlide).toFixed(1)} ${(cy + outerHalfH).toFixed(1)}
    Z
  `;

  const rightBandPath = `
    M ${(440 + bandSlide).toFixed(1)} ${(cy - outerHalfH).toFixed(1)}
    C ${(340 + bandSlide).toFixed(1)} ${(cy - outerHalfH + 4).toFixed(1)},
      ${(268 + bandSlide).toFixed(1)} ${(cy - waistHalfH - 6).toFixed(1)},
      ${(cx + 8 + bandSlide).toFixed(1)} ${(cy - waistHalfH).toFixed(1)}
    L ${(cx + 8 + bandSlide).toFixed(1)} ${(cy + waistHalfH).toFixed(1)}
    C ${(268 + bandSlide).toFixed(1)} ${(cy + waistHalfH + 6).toFixed(1)},
      ${(340 + bandSlide).toFixed(1)} ${(cy + outerHalfH - 4).toFixed(1)},
      ${(440 + bandSlide).toFixed(1)} ${(cy + outerHalfH).toFixed(1)}
    Z
  `;

  // Morphing Left & Right Tails (hanging down -> pulling outward with organic silk ripple)
  const leftTipX = 96 - tailSpreadX;
  const leftTipY = 612 - tailLiftY;
  const leftCtrl1X = 174 - tailSpreadX * 0.45;
  const leftCtrl1Y = 492 - tailLiftY * 0.35;
  const leftCtrl2X = 132 - tailSpreadX * 0.78;
  const leftCtrl2Y = 564 - tailLiftY * 0.75;

  const leftTailPath = `
    M ${(cx - 10 - bandSlide * 0.55).toFixed(1)} ${(cy + 6).toFixed(1)}
    C ${leftCtrl1X.toFixed(1)} ${leftCtrl1Y.toFixed(1)},
      ${leftCtrl2X.toFixed(1)} ${leftCtrl2Y.toFixed(1)},
      ${leftTipX.toFixed(1)} ${leftTipY.toFixed(1)}
    L ${(leftTipX + 34).toFixed(1)} ${(leftTipY + 14 - glideEase * 12).toFixed(1)}
    C ${(leftCtrl2X + 28).toFixed(1)} ${(leftCtrl2Y - 6).toFixed(1)},
      ${(leftCtrl1X + 20).toFixed(1)} ${(leftCtrl1Y + 8).toFixed(1)},
      ${(cx + 4 - bandSlide * 0.55).toFixed(1)} ${(cy + 18).toFixed(1)}
    Z
  `;

  const rightTipX = 334 + tailSpreadX;
  const rightTipY = 612 - tailLiftY;
  const rightCtrl1X = 256 + tailSpreadX * 0.45;
  const rightCtrl1Y = 492 - tailLiftY * 0.35;
  const rightCtrl2X = 298 + tailSpreadX * 0.78;
  const rightCtrl2Y = 564 - tailLiftY * 0.75;

  const rightTailPath = `
    M ${(cx + 10 + bandSlide * 0.55).toFixed(1)} ${(cy + 6).toFixed(1)}
    C ${rightCtrl1X.toFixed(1)} ${rightCtrl1Y.toFixed(1)},
      ${rightCtrl2X.toFixed(1)} ${rightCtrl2Y.toFixed(1)},
      ${rightTipX.toFixed(1)} ${rightTipY.toFixed(1)}
    L ${(rightTipX - 34).toFixed(1)} ${(rightTipY + 14 - glideEase * 12).toFixed(1)}
    C ${(rightCtrl2X - 28).toFixed(1)} ${(rightCtrl2Y - 6).toFixed(1)},
      ${(rightCtrl1X - 20).toFixed(1)} ${(rightCtrl1Y + 8).toFixed(1)},
      ${(cx - 4 + bandSlide * 0.55).toFixed(1)} ${(cy + 18).toFixed(1)}
    Z
  `;

  return (
    <svg
      viewBox="0 0 430 860"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        {/* Sheer silk-petal surface grain matching the sculpted letter box */}
        <pattern
          id="petalSilkTexture"
          patternUnits="userSpaceOnUse"
          width="430"
          height="860"
        >
          <image
            href="/images/envelope-petal-paper.jpg"
            x="0"
            y="0"
            width="430"
            height="860"
            preserveAspectRatio="xMidYMid slice"
            opacity="0.28"
          />
        </pattern>

        <filter id="ribbonShadow" x="-18%" y="-18%" width="136%" height="136%">
          <feDropShadow
            dx="0"
            dy="8"
            stdDeviation="7"
            floodColor="#6b4d11"
            floodOpacity="0.28"
          />
        </filter>

        {/* Sheer Pearl-Champagne Organza Band Gradient */}
        <linearGradient id="bandSheer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="14%" stopColor="#f8edd4" stopOpacity="0.72" />
          <stop offset="50%" stopColor="#e3c88b" stopOpacity="0.54" />
          <stop offset="86%" stopColor="#f8edd4" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.94" />
        </linearGradient>

        {/* Puffed Silk Bow Loop Shading */}
        <linearGradient id="loopLeftGrad" x1="0.1" y1="0.1" x2="0.95" y2="0.85">
          <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.94" />
          <stop offset="38%" stopColor="#f4e4c2" stopOpacity="0.74" />
          <stop offset="76%" stopColor="#d7b368" stopOpacity="0.66" />
          <stop offset="100%" stopColor="#a77d24" stopOpacity="0.52" />
        </linearGradient>

        <linearGradient id="loopRightGrad" x1="0.9" y1="0.1" x2="0.05" y2="0.85">
          <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.94" />
          <stop offset="38%" stopColor="#f4e4c2" stopOpacity="0.74" />
          <stop offset="76%" stopColor="#d7b368" stopOpacity="0.66" />
          <stop offset="100%" stopColor="#a77d24" stopOpacity="0.52" />
        </linearGradient>

        {/* Inner Loop Depth Fold */}
        <radialGradient id="loopCavity" cx="50%" cy="52%" r="55%">
          <stop offset="0%" stopColor="#7a5710" stopOpacity="0.34" />
          <stop offset="70%" stopColor="#c59c42" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {/* Flowing Tail Silk Gradient */}
        <linearGradient id="tailSilk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e6cb8e" stopOpacity="0.78" />
          <stop offset="42%" stopColor="#fffcf4" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#dfc07b" stopOpacity="0.72" />
        </linearGradient>

        {/* Center Knot Cushion Gradient */}
        <radialGradient id="knotGrad" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="48%" stopColor="#f2dfb5" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#b88d31" stopOpacity="0.75" />
        </radialGradient>
      </defs>

      {/* Horizontal Pinched Organza Bands */}
      <g filter="url(#ribbonShadow)" opacity={bandOpacity}>
        <path
          d={leftBandPath}
          fill="url(#bandSheer)"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1.4"
        />
        <path d={leftBandPath} fill="url(#petalSilkTexture)" />
        <path
          d={rightBandPath}
          fill="url(#bandSheer)"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1.4"
        />
        <path d={rightBandPath} fill="url(#petalSilkTexture)" />
        {/* Subtle pinched gathering pleats into the center */}
        <g
          stroke="rgba(166,125,38,0.28)"
          strokeWidth="1.1"
          opacity={1 - knotEase}
        >
          <line x1={120 - bandSlide} y1={cy - 18} x2={cx - 12 - bandSlide} y2={cy - 4} />
          <line x1={115 - bandSlide} y1={cy} x2={cx - 12 - bandSlide} y2={cy} />
          <line x1={120 - bandSlide} y1={cy + 18} x2={cx - 12 - bandSlide} y2={cy + 4} />
          <line x1={310 + bandSlide} y1={cy - 18} x2={cx + 12 + bandSlide} y2={cy - 4} />
          <line x1={315 + bandSlide} y1={cy} x2={cx + 12 + bandSlide} y2={cy} />
          <line x1={310 + bandSlide} y1={cy + 18} x2={cx + 12 + bandSlide} y2={cy + 4} />
        </g>
      </g>

      {/* Draped Flowing Tails (Respond to pull tension & sweep outward) */}
      <g filter="url(#ribbonShadow)" opacity={tailOpacity}>
        <path
          d={leftTailPath}
          fill="url(#tailSilk)"
          stroke="rgba(255,255,255,0.92)"
          strokeWidth="1.4"
        />
        <path d={leftTailPath} fill="url(#petalSilkTexture)" />
        <path
          d={rightTailPath}
          fill="url(#tailSilk)"
          stroke="rgba(255,255,255,0.92)"
          strokeWidth="1.4"
        />
        <path d={rightTailPath} fill="url(#petalSilkTexture)" />
      </g>

      {/* Left & Right Bow Loops (Physically contract into the knot as tails pull!) */}
      <g filter="url(#ribbonShadow)" opacity={loopOpacity}>
        {/* Left Loop */}
        <g
          transform={`translate(${cx - 4}, ${cy}) scale(${loopScale}, ${0.55 + loopScale * 0.45}) rotate(${-pullEase * 14}) translate(${-(cx - 4)}, ${-cy})`}
        >
          <path
            d={`M ${cx - 6} ${cy - 12}
                C ${cx - 56} ${cy - 72}, ${cx - 142} ${cy - 60}, ${cx - 138} ${cy + 2}
                C ${cx - 134} ${cy + 62}, ${cx - 50} ${cy + 50}, ${cx - 6} ${cy + 12} Z`}
            fill="url(#loopLeftGrad)"
            stroke="rgba(255,255,255,0.95)"
            strokeWidth="1.6"
          />
          <path
            d={`M ${cx - 6} ${cy - 12}
                C ${cx - 56} ${cy - 72}, ${cx - 142} ${cy - 60}, ${cx - 138} ${cy + 2}
                C ${cx - 134} ${cy + 62}, ${cx - 50} ${cy + 50}, ${cx - 6} ${cy + 12} Z`}
            fill="url(#petalSilkTexture)"
          />
          {/* Inner 3D cavity shadow inside bow loop */}
          <path
            d={`M ${cx - 14} ${cy - 6}
                C ${cx - 54} ${cy - 40}, ${cx - 112} ${cy - 28}, ${cx - 110} ${cy + 2}
                C ${cx - 108} ${cy + 32}, ${cx - 50} ${cy + 26}, ${cx - 12} ${cy + 8} Z`}
            fill="url(#loopCavity)"
          />
          {/* Pinched silk fold highlights */}
          <path
            d={`M ${cx - 12} ${cy - 4} Q ${cx - 62} ${cy - 18} ${cx - 116} ${cy - 6}`}
            fill="none"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="1.5"
          />
          <path
            d={`M ${cx - 12} ${cy + 5} Q ${cx - 58} ${cy + 16} ${cx - 112} ${cy + 8}`}
            fill="none"
            stroke="rgba(166,125,38,0.28)"
            strokeWidth="1.2"
          />
        </g>

        {/* Right Loop */}
        <g
          transform={`translate(${cx + 4}, ${cy}) scale(${loopScale}, ${0.55 + loopScale * 0.45}) rotate(${pullEase * 14}) translate(${-(cx + 4)}, ${-cy})`}
        >
          <path
            d={`M ${cx + 6} ${cy - 12}
                C ${cx + 56} ${cy - 72}, ${cx + 142} ${cy - 60}, ${cx + 138} ${cy + 2}
                C ${cx + 134} ${cy + 62}, ${cx + 50} ${cy + 50}, ${cx + 6} ${cy + 12} Z`}
            fill="url(#loopRightGrad)"
            stroke="rgba(255,255,255,0.95)"
            strokeWidth="1.6"
          />
          <path
            d={`M ${cx + 6} ${cy - 12}
                C ${cx + 56} ${cy - 72}, ${cx + 142} ${cy - 60}, ${cx + 138} ${cy + 2}
                C ${cx + 134} ${cy + 62}, ${cx + 50} ${cy + 50}, ${cx + 6} ${cy + 12} Z`}
            fill="url(#petalSilkTexture)"
          />
          <path
            d={`M ${cx + 14} ${cy - 6}
                C ${cx + 54} ${cy - 40}, ${cx + 112} ${cy - 28}, ${cx + 110} ${cy + 2}
                C ${cx + 108} ${cy + 32}, ${cx + 50} ${cy + 26}, ${cx + 12} ${cy + 8} Z`}
            fill="url(#loopCavity)"
          />
          <path
            d={`M ${cx + 12} ${cy - 4} Q ${cx + 62} ${cy - 18} ${cx + 116} ${cy - 6}`}
            fill="none"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="1.5"
          />
          <path
            d={`M ${cx + 12} ${cy + 5} Q ${cx + 58} ${cy + 16} ${cx + 112} ${cy + 8}`}
            fill="none"
            stroke="rgba(166,125,38,0.28)"
            strokeWidth="1.2"
          />
        </g>
      </g>

      {/* Center Gathered Silk Knot (Loosens & opens smoothly as loops finish pulling through) */}
      <g
        filter="url(#ribbonShadow)"
        opacity={Math.max(0, 1 - knotEase)}
        transform={`translate(${cx}, ${cy}) scale(${1 + knotEase * 0.28}, ${1 - knotEase * 0.35}) translate(${-cx}, ${-cy})`}
      >
        <rect
          x={cx - 17}
          y={cy - 19}
          width="34"
          height="38"
          rx="14"
          fill="url(#knotGrad)"
          stroke="rgba(255,255,255,0.95)"
          strokeWidth="1.6"
        />
        {/* Diagonal gathered silk knot creases */}
        <path
          d={`M ${cx - 12} ${cy - 10} Q ${cx} ${cy - 2} ${cx + 12} ${cy - 9}
              M ${cx - 13} ${cy + 1} Q ${cx} ${cy + 7} ${cx + 13} ${cy + 1}
              M ${cx - 11} ${cy + 11} Q ${cx} ${cy + 15} ${cx + 11} ${cy + 10}`}
          fill="none"
          stroke="rgba(141,105,18,0.34)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
