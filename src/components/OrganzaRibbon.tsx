"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";

export interface OrganzaRibbonHandle {
  setProgress: (p: number) => void;
}

const CX = 215;
const CY = 430;

function computeRibbonGeometry(rawP: number) {
  const p = Math.max(0, Math.min(1, rawP));

  const pullT = Math.min(1, p / 0.55);
  const pullEase = pullT * pullT * (3 - 2 * pullT);

  const knotT = Math.max(0, Math.min(1, (p - 0.45) / 0.33));
  const knotEase = knotT * knotT * (3 - 2 * knotT);

  const glideT = Math.max(0, Math.min(1, (p - 0.58) / 0.42));
  const glideEase = glideT * glideT * (3 - 2 * glideT);

  const loopScale = Math.max(0, 1 - pullEase * 0.94);
  const loopOpacity = Math.max(0, 1 - Math.max(0, (pullT - 0.72) / 0.28));

  const bandSlide = glideEase * 235;
  const waistHalfH = 11 + knotEase * 18;
  const outerHalfH = 34;
  const bandOpacity = Math.max(0, 1 - Math.max(0, (glideT - 0.45) / 0.55));

  const tailLiftY = pullEase * 32 + glideEase * 65;
  const tailSpreadX = pullEase * 38 + glideEase * 175;
  const tailOpacity = Math.max(0, 1 - Math.max(0, (glideT - 0.55) / 0.45));

  const leftBandD = `M ${(-10 - bandSlide).toFixed(1)} ${(CY - outerHalfH).toFixed(1)} C ${(90 - bandSlide).toFixed(1)} ${(CY - outerHalfH + 4).toFixed(1)}, ${(162 - bandSlide).toFixed(1)} ${(CY - waistHalfH - 6).toFixed(1)}, ${(CX - 8 - bandSlide).toFixed(1)} ${(CY - waistHalfH).toFixed(1)} L ${(CX - 8 - bandSlide).toFixed(1)} ${(CY + waistHalfH).toFixed(1)} C ${(162 - bandSlide).toFixed(1)} ${(CY + waistHalfH + 6).toFixed(1)}, ${(90 - bandSlide).toFixed(1)} ${(CY + outerHalfH - 4).toFixed(1)}, ${(-10 - bandSlide).toFixed(1)} ${(CY + outerHalfH).toFixed(1)} Z`;

  const rightBandD = `M ${(440 + bandSlide).toFixed(1)} ${(CY - outerHalfH).toFixed(1)} C ${(340 + bandSlide).toFixed(1)} ${(CY - outerHalfH + 4).toFixed(1)}, ${(268 + bandSlide).toFixed(1)} ${(CY - waistHalfH - 6).toFixed(1)}, ${(CX + 8 + bandSlide).toFixed(1)} ${(CY - waistHalfH).toFixed(1)} L ${(CX + 8 + bandSlide).toFixed(1)} ${(CY + waistHalfH).toFixed(1)} C ${(268 + bandSlide).toFixed(1)} ${(CY + waistHalfH + 6).toFixed(1)}, ${(340 + bandSlide).toFixed(1)} ${(CY + outerHalfH - 4).toFixed(1)}, ${(440 + bandSlide).toFixed(1)} ${(CY + outerHalfH).toFixed(1)} Z`;

  const leftTipX = 96 - tailSpreadX;
  const leftTipY = 612 - tailLiftY;
  const leftCtrl1X = 174 - tailSpreadX * 0.45;
  const leftCtrl1Y = 492 - tailLiftY * 0.35;
  const leftCtrl2X = 132 - tailSpreadX * 0.78;
  const leftCtrl2Y = 564 - tailLiftY * 0.75;

  const leftTailD = `M ${(CX - 10 - bandSlide * 0.55).toFixed(1)} ${(CY + 6).toFixed(1)} C ${leftCtrl1X.toFixed(1)} ${leftCtrl1Y.toFixed(1)}, ${leftCtrl2X.toFixed(1)} ${leftCtrl2Y.toFixed(1)}, ${leftTipX.toFixed(1)} ${leftTipY.toFixed(1)} L ${(leftTipX + 34).toFixed(1)} ${(leftTipY + 14 - glideEase * 12).toFixed(1)} C ${(leftCtrl2X + 28).toFixed(1)} ${(leftCtrl2Y - 6).toFixed(1)}, ${(leftCtrl1X + 20).toFixed(1)} ${(leftCtrl1Y + 8).toFixed(1)}, ${(CX + 4 - bandSlide * 0.55).toFixed(1)} ${(CY + 18).toFixed(1)} Z`;

  const rightTipX = 334 + tailSpreadX;
  const rightTipY = 612 - tailLiftY;
  const rightCtrl1X = 256 + tailSpreadX * 0.45;
  const rightCtrl1Y = 492 - tailLiftY * 0.35;
  const rightCtrl2X = 298 + tailSpreadX * 0.78;
  const rightCtrl2Y = 564 - tailLiftY * 0.75;

  const rightTailD = `M ${(CX + 10 + bandSlide * 0.55).toFixed(1)} ${(CY + 6).toFixed(1)} C ${rightCtrl1X.toFixed(1)} ${rightCtrl1Y.toFixed(1)}, ${rightCtrl2X.toFixed(1)} ${rightCtrl2Y.toFixed(1)}, ${rightTipX.toFixed(1)} ${rightTipY.toFixed(1)} L ${(rightTipX - 34).toFixed(1)} ${(rightTipY + 14 - glideEase * 12).toFixed(1)} C ${(rightCtrl2X - 28).toFixed(1)} ${(rightCtrl2Y - 6).toFixed(1)}, ${(rightCtrl1X - 20).toFixed(1)} ${(rightCtrl1Y + 8).toFixed(1)}, ${(CX - 4 + bandSlide * 0.55).toFixed(1)} ${(CY + 18).toFixed(1)} Z`;

  const leftLoopTransform = `translate(${CX - 4}, ${CY}) scale(${loopScale.toFixed(3)}, ${(0.55 + loopScale * 0.45).toFixed(3)}) rotate(${(-pullEase * 14).toFixed(2)}) translate(${-(CX - 4)}, ${-CY})`;
  const rightLoopTransform = `translate(${CX + 4}, ${CY}) scale(${loopScale.toFixed(3)}, ${(0.55 + loopScale * 0.45).toFixed(3)}) rotate(${(pullEase * 14).toFixed(2)}) translate(${-(CX + 4)}, ${-CY})`;
  const knotTransform = `translate(${CX}, ${CY}) scale(${(1 + knotEase * 0.28).toFixed(3)}, ${(1 - knotEase * 0.35).toFixed(3)}) translate(${-CX}, ${-CY})`;

  return {
    visible: p < 0.999,
    bandOpacity,
    bandSlide,
    pleatOpacity: 1 - knotEase,
    leftBandD,
    rightBandD,
    tailOpacity,
    leftTailD,
    rightTailD,
    loopOpacity,
    leftLoopTransform,
    rightLoopTransform,
    knotOpacity: Math.max(0, 1 - knotEase),
    knotTransform,
  };
}

/**
 * Hardware-friendly sheer ivory-champagne organza ribbon & bow.
 * Updated directly via DOM refs in GSAP onUpdate (0 React re-renders, 0 heavy SVG filters).
 */
export const OrganzaRibbon = forwardRef<OrganzaRibbonHandle>(
  function OrganzaRibbon(_props, ref) {
    const svgRef = useRef<SVGSVGElement | null>(null);
    const bandGroupRef = useRef<SVGGElement | null>(null);
    const leftBandRef = useRef<SVGPathElement | null>(null);
    const rightBandRef = useRef<SVGPathElement | null>(null);
    const pleatsRef = useRef<SVGGElement | null>(null);

    const tailGroupRef = useRef<SVGGElement | null>(null);
    const leftTailRef = useRef<SVGPathElement | null>(null);
    const rightTailRef = useRef<SVGPathElement | null>(null);

    const loopGroupRef = useRef<SVGGElement | null>(null);
    const leftLoopRef = useRef<SVGGElement | null>(null);
    const rightLoopRef = useRef<SVGGElement | null>(null);

    const knotGroupRef = useRef<SVGGElement | null>(null);

    useImperativeHandle(ref, () => ({
      setProgress(p: number) {
        const g = computeRibbonGeometry(p);
        if (svgRef.current) {
          svgRef.current.style.display = g.visible ? "block" : "none";
        }
        if (!g.visible) return;

        if (bandGroupRef.current) {
          bandGroupRef.current.style.opacity = String(g.bandOpacity);
        }
        leftBandRef.current?.setAttribute("d", g.leftBandD);
        rightBandRef.current?.setAttribute("d", g.rightBandD);
        if (pleatsRef.current) {
          pleatsRef.current.style.opacity = String(g.pleatOpacity);
          pleatsRef.current.setAttribute(
            "transform",
            `translate(${-g.bandSlide}, 0)`
          );
        }

        if (tailGroupRef.current) {
          tailGroupRef.current.style.opacity = String(g.tailOpacity);
        }
        leftTailRef.current?.setAttribute("d", g.leftTailD);
        rightTailRef.current?.setAttribute("d", g.rightTailD);

        if (loopGroupRef.current) {
          loopGroupRef.current.style.opacity = String(g.loopOpacity);
        }
        leftLoopRef.current?.setAttribute("transform", g.leftLoopTransform);
        rightLoopRef.current?.setAttribute("transform", g.rightLoopTransform);

        if (knotGroupRef.current) {
          knotGroupRef.current.style.opacity = String(g.knotOpacity);
          knotGroupRef.current.setAttribute("transform", g.knotTransform);
        }
      },
    }));

    const init = computeRibbonGeometry(0);

    return (
      <svg
        ref={svgRef}
        viewBox="0 0 430 860"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bandSheer" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="16%" stopColor="#f8edd4" stopOpacity="0.72" />
            <stop offset="50%" stopColor="#e3c88b" stopOpacity="0.54" />
            <stop offset="84%" stopColor="#f8edd4" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.94" />
          </linearGradient>

          <linearGradient id="loopLeftGrad" x1="0.1" y1="0.1" x2="0.95" y2="0.85">
            <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.94" />
            <stop offset="38%" stopColor="#f4e4c2" stopOpacity="0.78" />
            <stop offset="76%" stopColor="#d7b368" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#a77d24" stopOpacity="0.54" />
          </linearGradient>

          <linearGradient id="loopRightGrad" x1="0.9" y1="0.1" x2="0.05" y2="0.85">
            <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.94" />
            <stop offset="38%" stopColor="#f4e4c2" stopOpacity="0.78" />
            <stop offset="76%" stopColor="#d7b368" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#a77d24" stopOpacity="0.54" />
          </linearGradient>

          <radialGradient id="loopCavity" cx="50%" cy="52%" r="55%">
            <stop offset="0%" stopColor="#7a5710" stopOpacity="0.34" />
            <stop offset="70%" stopColor="#c59c42" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="tailSilk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e6cb8e" stopOpacity="0.82" />
            <stop offset="42%" stopColor="#fffcf4" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#dfc07b" stopOpacity="0.74" />
          </linearGradient>

          <radialGradient id="knotGrad" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="48%" stopColor="#f2dfb5" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#b88d31" stopOpacity="0.75" />
          </radialGradient>
        </defs>

        {/* Horizontal Pinched Organza Bands */}
        <g ref={bandGroupRef}>
          <path
            ref={leftBandRef}
            d={init.leftBandD}
            fill="url(#bandSheer)"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.4"
          />
          <path
            ref={rightBandRef}
            d={init.rightBandD}
            fill="url(#bandSheer)"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.4"
          />
          <g
            ref={pleatsRef}
            stroke="rgba(166,125,38,0.28)"
            strokeWidth="1.1"
          >
            <line x1={120} y1={CY - 18} x2={CX - 12} y2={CY - 4} />
            <line x1={115} y1={CY} x2={CX - 12} y2={CY} />
            <line x1={120} y1={CY + 18} x2={CX - 12} y2={CY + 4} />
          </g>
        </g>

        {/* Draped Flowing Tails */}
        <g ref={tailGroupRef}>
          <path
            ref={leftTailRef}
            d={init.leftTailD}
            fill="url(#tailSilk)"
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="1.4"
          />
          <path
            ref={rightTailRef}
            d={init.rightTailD}
            fill="url(#tailSilk)"
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="1.4"
          />
        </g>

        {/* Left & Right Bow Loops */}
        <g ref={loopGroupRef}>
          <g ref={leftLoopRef} transform={init.leftLoopTransform}>
            <path
              d={`M ${CX - 6} ${CY - 12} C ${CX - 56} ${CY - 72}, ${CX - 142} ${CY - 60}, ${CX - 138} ${CY + 2} C ${CX - 134} ${CY + 62}, ${CX - 50} ${CY + 50}, ${CX - 6} ${CY + 12} Z`}
              fill="url(#loopLeftGrad)"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="1.6"
            />
            <path
              d={`M ${CX - 14} ${CY - 6} C ${CX - 54} ${CY - 40}, ${CX - 112} ${CY - 28}, ${CX - 110} ${CY + 2} C ${CX - 108} ${CY + 32}, ${CX - 50} ${CY + 26}, ${CX - 12} ${CY + 8} Z`}
              fill="url(#loopCavity)"
            />
            <path
              d={`M ${CX - 12} ${CY - 4} Q ${CX - 62} ${CY - 18} ${CX - 116} ${CY - 6}`}
              fill="none"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="1.5"
            />
            <path
              d={`M ${CX - 12} ${CY + 5} Q ${CX - 58} ${CY + 16} ${CX - 112} ${CY + 8}`}
              fill="none"
              stroke="rgba(166,125,38,0.28)"
              strokeWidth="1.2"
            />
          </g>

          <g ref={rightLoopRef} transform={init.rightLoopTransform}>
            <path
              d={`M ${CX + 6} ${CY - 12} C ${CX + 56} ${CY - 72}, ${CX + 142} ${CY - 60}, ${CX + 138} ${CY + 2} C ${CX + 134} ${CY + 62}, ${CX + 50} ${CY + 50}, ${CX + 6} ${CY + 12} Z`}
              fill="url(#loopRightGrad)"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="1.6"
            />
            <path
              d={`M ${CX + 14} ${CY - 6} C ${CX + 54} ${CY - 40}, ${CX + 112} ${CY - 28}, ${CX + 110} ${CY + 2} C ${CX + 108} ${CY + 32}, ${CX + 50} ${CY + 26}, ${CX + 12} ${CY + 8} Z`}
              fill="url(#loopCavity)"
            />
            <path
              d={`M ${CX + 12} ${CY - 4} Q ${CX + 62} ${CY - 18} ${CX + 116} ${CY - 6}`}
              fill="none"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="1.5"
            />
            <path
              d={`M ${CX + 12} ${CY + 5} Q ${CX + 58} ${CY + 16} ${CX + 112} ${CY + 8}`}
              fill="none"
              stroke="rgba(166,125,38,0.28)"
              strokeWidth="1.2"
            />
          </g>
        </g>

        {/* Center Gathered Silk Knot */}
        <g ref={knotGroupRef} transform={init.knotTransform}>
          <rect
            x={CX - 17}
            y={CY - 19}
            width="34"
            height="38"
            rx="14"
            fill="url(#knotGrad)"
            stroke="rgba(255,255,255,0.95)"
            strokeWidth="1.6"
          />
          <path
            d={`M ${CX - 12} ${CY - 10} Q ${CX} ${CY - 2} ${CX + 12} ${CY - 9} M ${CX - 13} ${CY + 1} Q ${CX} ${CY + 7} ${CX + 13} ${CY + 1} M ${CX - 11} ${CY + 11} Q ${CX} ${CY + 15} ${CX + 11} ${CY + 10}`}
            fill="none"
            stroke="rgba(141,105,18,0.34)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }
);
