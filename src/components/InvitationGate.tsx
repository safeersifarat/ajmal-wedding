"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { WEDDING_DATA } from "@/data/wedding";
import { EmbossedFloralCardBase, OvalWaxSeal } from "./EmbossedCardFrame";
import { GoldDustCanvas } from "./GoldDustCanvas";

type GateStage =
  | "sealed"
  | "animating"
  | "revealed";

/**
 * Generates smooth SVG path strings for the left & right silk curtains
 * pinned at anchor tie-back points on both outer edges.
 * p = 0: curtains touch cleanly down center (x = 215).
 * p = 0..1: center parts like pulling/tearing silk from middle toward left (54, 430) & right (376, 430).
 */
function buildCurtainPaths(p: number) {
  const ease = p * p * (3 - 2 * p);
  // Center waist pulls outward rapidly first (creating diamond/almond opening in center!)
  const waistPull = Math.pow(ease, 0.72);
  // Top & bottom edges follow more gradually, keeping curtains anchored to the sides
  const edgePull = Math.pow(ease, 1.38);

  const leftTopX = 216 - 208 * edgePull;
  const leftWaistX = 216 - 166 * waistPull;
  const leftBottomX = 216 - 208 * edgePull;

  const rightTopX = 214 + 208 * edgePull;
  const rightWaistX = 214 + 166 * waistPull;
  const rightBottomX = 214 + 208 * edgePull;

  const leftPath = `
    M 0 0
    L ${leftTopX.toFixed(1)} 0
    C ${(leftTopX - 6 * waistPull).toFixed(1)} 175,
      ${(leftWaistX + 6).toFixed(1)} 325,
      ${leftWaistX.toFixed(1)} 430
    C ${(leftWaistX + 6).toFixed(1)} 535,
      ${(leftBottomX - 6 * waistPull).toFixed(1)} 685,
      ${leftBottomX.toFixed(1)} 860
    L 0 860 Z
  `;

  const rightPath = `
    M 430 0
    L ${rightTopX.toFixed(1)} 0
    C ${(rightTopX + 6 * waistPull).toFixed(1)} 175,
      ${(rightWaistX - 6).toFixed(1)} 325,
      ${rightWaistX.toFixed(1)} 430
    C ${(rightWaistX - 6).toFixed(1)} 535,
      ${(rightBottomX + 6 * waistPull).toFixed(1)} 685,
      ${rightBottomX.toFixed(1)} 860
    L 430 860 Z
  `;

  return {
    leftPath,
    rightPath,
    leftWaistX,
    rightWaistX,
    pleatOpacity: Math.min(0.85, 0.2 + ease * 0.75),
    curtainOpacity: p > 0.86 ? Math.max(0, 1 - (p - 0.86) / 0.14) : 1,
  };
}

export function InvitationGate({
  isOpen,
  onOpen,
}: {
  isOpen: boolean;
  onOpen: () => void;
}) {
  const [stage, setStage] = useState<GateStage>("sealed");
  const [curtainProgress, setCurtainProgress] = useState(0);

  const touchStartY = useRef<number | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // Refs animated smoothly by GSAP timeline
  const sealRef = useRef<HTMLDivElement | null>(null);
  const topFlapRef = useRef<HTMLDivElement | null>(null);
  const envelopeBodyRef = useRef<HTMLDivElement | null>(null);
  const leftFlapRef = useRef<HTMLDivElement | null>(null);
  const rightFlapRef = useRef<HTMLDivElement | null>(null);
  const bottomFlapRef = useRef<HTMLDivElement | null>(null);

  const ribbonLayerRef = useRef<HTMLDivElement | null>(null);
  const bandLeftRef = useRef<HTMLDivElement | null>(null);
  const bandRightRef = useRef<HTMLDivElement | null>(null);
  const bowLoopLeftRef = useRef<SVGGElement | null>(null);
  const bowLoopRightRef = useRef<SVGGElement | null>(null);
  const bowTailLeftRef = useRef<SVGGElement | null>(null);
  const bowTailRightRef = useRef<SVGGElement | null>(null);
  const bowKnotRef = useRef<SVGGElement | null>(null);

  const cardTextRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      tlRef.current?.kill();
    };
  }, []);

  const handleSealClick = () => {
    if (stage !== "sealed") return;
    setStage("animating");

    tlRef.current?.kill();
    const proxy = { curtain: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        setStage("revealed");
      },
    });
    tlRef.current = tl;

    // -------------------------------------------------------------
    // PHASE 1 (0.0s -> 1.85s): Wax seal lifts & 3D petal envelope unfolds
    // -------------------------------------------------------------
    tl.to(
      sealRef.current,
      {
        scale: 0.82,
        y: -18,
        opacity: 0,
        duration: 0.65,
        ease: "power2.inOut",
      },
      0
    )
      .to(
        topFlapRef.current,
        {
          rotateX: 175,
          duration: 1.45,
          ease: "power2.inOut",
        },
        0.22
      )
      .to(
        leftFlapRef.current,
        {
          rotateY: -120,
          x: -24,
          opacity: 0,
          duration: 1.3,
          ease: "power2.inOut",
        },
        0.75
      )
      .to(
        rightFlapRef.current,
        {
          rotateY: 120,
          x: 24,
          opacity: 0,
          duration: 1.3,
          ease: "power2.inOut",
        },
        0.75
      )
      .to(
        bottomFlapRef.current,
        {
          rotateX: -125,
          y: 28,
          opacity: 0,
          duration: 1.3,
          ease: "power2.inOut",
        },
        0.82
      )
      .to(
        envelopeBodyRef.current,
        {
          opacity: 0,
          scale: 1.03,
          duration: 1.0,
          ease: "power2.out",
        },
        1.15
      )

      // -------------------------------------------------------------
      // PHASE 2 (2.15s -> 4.85s): Pause to admire sheer organza bow,
      // then smoothly untie loops, tails & pull bands aside
      // -------------------------------------------------------------
      .to(
        bowKnotRef.current,
        {
          scale: 0.85,
          opacity: 0.65,
          duration: 0.65,
          transformOrigin: "center center",
          ease: "power2.out",
        },
        2.95
      )
      .to(
        bowTailLeftRef.current,
        {
          x: -46,
          y: 28,
          rotation: -18,
          opacity: 0,
          duration: 1.45,
          transformOrigin: "top right",
          ease: "power2.inOut",
        },
        3.05
      )
      .to(
        bowTailRightRef.current,
        {
          x: 46,
          y: 28,
          rotation: 18,
          opacity: 0,
          duration: 1.45,
          transformOrigin: "top left",
          ease: "power2.inOut",
        },
        3.05
      )
      .to(
        bowLoopLeftRef.current,
        {
          x: -56,
          scaleX: 0.45,
          opacity: 0,
          duration: 1.35,
          transformOrigin: "right center",
          ease: "power2.inOut",
        },
        3.15
      )
      .to(
        bowLoopRightRef.current,
        {
          x: 56,
          scaleX: 0.45,
          opacity: 0,
          duration: 1.35,
          transformOrigin: "left center",
          ease: "power2.inOut",
        },
        3.15
      )
      .to(
        bandLeftRef.current,
        {
          xPercent: -105,
          opacity: 0,
          duration: 1.5,
          ease: "power2.inOut",
        },
        3.3
      )
      .to(
        bandRightRef.current,
        {
          xPercent: 105,
          opacity: 0,
          duration: 1.5,
          ease: "power2.inOut",
        },
        3.3
      )
      .to(
        ribbonLayerRef.current,
        {
          opacity: 0,
          duration: 0.6,
          ease: "power1.out",
        },
        4.35
      )

      // -------------------------------------------------------------
      // PHASE 3 (4.45s -> 7.05s): Twin curtains pinned at outer points
      // pull smoothly outward from center like parting cloth!
      // -------------------------------------------------------------
      .to(
        proxy,
        {
          curtain: 1,
          duration: 2.6,
          ease: "power2.inOut",
          onUpdate: () => {
            setCurtainProgress(proxy.curtain);
          },
        },
        4.45
      )
      .fromTo(
        cardTextRef.current,
        { opacity: 0.12, scale: 0.96 },
        {
          opacity: 1,
          scale: 1,
          duration: 1.8,
          ease: "power2.out",
        },
        5.05
      );
  };

  const handleEnterSite = () => {
    tlRef.current?.kill();
    onOpen();
  };

  const curtain = buildCurtainPaths(curtainProgress);

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="royal-mobile-gate"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -36,
            transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
          }}
          onTouchStart={(e) => {
            touchStartY.current = e.touches[0]?.clientY ?? null;
          }}
          onTouchEnd={(e) => {
            if (stage !== "revealed" || touchStartY.current === null) return;
            const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
            if (touchStartY.current - endY > 45) {
              handleEnterSite();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--emerald-deep)] mashrabiya-pattern-dark overflow-hidden"
          style={{ height: "100dvh" }}
        >
          <GoldDustCanvas count={34} />

          {/* Mobile-First 9:16 Stage (full-screen on mobile, phone card frame on desktop) */}
          <div className="relative h-full w-full sm:h-[min(92dvh,850px)] sm:w-[min(92vw,440px)] sm:rounded-[2.25rem] sm:border sm:border-[var(--gold-bright)]/45 overflow-hidden shadow-[0_32px_95px_rgba(0,0,0,0.68)] bg-[#f7efdf]">
            {/* ============================================================
                UNDERNEATH INVITATION CARD + PHOTOREALISTIC EMBOSSED FRAME
               ============================================================ */}
            <EmbossedFloralCardBase />

            {/* Inner Invitation Copy (Revealed smoothly behind parting curtains) */}
            <div
              ref={cardTextRef}
              style={{ opacity: stage === "sealed" ? 0.12 : undefined }}
              className="relative z-10 flex h-full flex-col items-center justify-center px-14 text-center"
            >
              <p className="font-arabic text-xl sm:text-2xl text-[var(--gold-deep)]">
                {WEDDING_DATA.bismillahArabic}
              </p>

              <p className="mt-4 text-[10px] sm:text-xs uppercase tracking-[0.26em] text-[var(--ink-muted)] leading-relaxed">
                Together with
                <br />
                their families
              </p>

              <div className="my-5">
                <h1 className="font-script text-4xl sm:text-5xl text-[var(--emerald-deep)] leading-tight">
                  {WEDDING_DATA.couple.groomFull}
                </h1>
                <p className="my-1.5 font-serif text-base text-[var(--gold-deep)]">
                  &amp;
                </p>
                <h1 className="font-script text-4xl sm:text-5xl text-[var(--emerald-deep)] leading-tight">
                  {WEDDING_DATA.couple.brideFull}
                </h1>
              </div>

              <p className="font-serif text-sm sm:text-base tracking-[0.22em] text-[var(--ink-muted)]">
                27 · 03 · 2027
              </p>

              <div className="mt-4">
                <p className="font-serif text-lg sm:text-xl font-medium text-[var(--emerald-deep)]">
                  Al-Qasr Royal Pavilion
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.28em] text-[var(--ink-muted)]">
                  Dubai · United Arab Emirates
                </p>
              </div>

              {stage === "revealed" && (
                <motion.button
                  type="button"
                  onClick={handleEnterSite}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.7 }}
                  whileTap={{ scale: 0.96 }}
                  className="mt-7 inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/70 bg-gradient-to-r from-[var(--emerald-deep)] via-[var(--emerald)] to-[var(--emerald-deep)] px-6 py-3 text-[11px] uppercase tracking-[0.24em] font-semibold text-[var(--gold-bright)] shadow-[0_12px_30px_rgba(7,29,24,0.28)] cursor-pointer touch-manipulation"
                >
                  <span>Enter Celebration</span>
                  <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
                </motion.button>
              )}
            </div>

            {/* ============================================================
                STAGE 3: TIE-BACK PINCHED SILK CURTAINS (Part from Center)
               ============================================================ */}
            {curtain.curtainOpacity > 0.01 && (
              <svg
                viewBox="0 0 430 860"
                preserveAspectRatio="none"
                style={{ opacity: curtain.curtainOpacity }}
                className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  {/* Translucent sheer pearl-champagne organza shading so embossed floral frame shows through */}
                  <linearGradient id="curtainLeftGrad" x1="0" y1="0.2" x2="1" y2="0.8">
                    <stop offset="0%" stopColor="#efe2ca" stopOpacity="0.58" />
                    <stop offset="45%" stopColor="#fffdf7" stopOpacity="0.72" />
                    <stop offset="82%" stopColor="#e8d4ad" stopOpacity="0.62" />
                    <stop offset="100%" stopColor="#fffcf3" stopOpacity="0.82" />
                  </linearGradient>
                  <linearGradient id="curtainRightGrad" x1="1" y1="0.2" x2="0" y2="0.8">
                    <stop offset="0%" stopColor="#efe2ca" stopOpacity="0.58" />
                    <stop offset="45%" stopColor="#fffdf7" stopOpacity="0.72" />
                    <stop offset="82%" stopColor="#e8d4ad" stopOpacity="0.62" />
                    <stop offset="100%" stopColor="#fffcf3" stopOpacity="0.82" />
                  </linearGradient>
                  <filter id="curtainShadow" x="-15%" y="-10%" width="130%" height="120%">
                    <feDropShadow
                      dx="0"
                      dy="4"
                      stdDeviation="7"
                      floodColor="#6f5012"
                      floodOpacity="0.24"
                    />
                  </filter>
                </defs>

                {/* Left Curtain Panel */}
                <g filter="url(#curtainShadow)">
                  <path
                    d={curtain.leftPath}
                    fill="url(#curtainLeftGrad)"
                    stroke="rgba(255,255,255,0.8)"
                    strokeWidth="1.4"
                  />
                  {/* Dynamic fan pleats radiating from left tie-back pinch point (54, 430) */}
                  <g
                    stroke="rgba(166,125,38,0.28)"
                    strokeWidth="1.4"
                    opacity={curtain.pleatOpacity}
                  >
                    <line x1="28" y1="430" x2={curtain.leftWaistX - 4} y2="395" />
                    <line x1="28" y1="430" x2={curtain.leftWaistX - 2} y2="418" />
                    <line x1="28" y1="430" x2={curtain.leftWaistX - 2} y2="442" />
                    <line x1="28" y1="430" x2={curtain.leftWaistX - 4} y2="465" />
                    <line x1="28" y1="430" x2={Math.max(40, curtain.leftWaistX - 18)} y2="355" />
                    <line x1="28" y1="430" x2={Math.max(40, curtain.leftWaistX - 18)} y2="505" />
                  </g>
                </g>

                {/* Right Curtain Panel */}
                <g filter="url(#curtainShadow)">
                  <path
                    d={curtain.rightPath}
                    fill="url(#curtainRightGrad)"
                    stroke="rgba(255,255,255,0.8)"
                    strokeWidth="1.4"
                  />
                  {/* Dynamic fan pleats radiating from right tie-back pinch point (402, 430) */}
                  <g
                    stroke="rgba(166,125,38,0.28)"
                    strokeWidth="1.4"
                    opacity={curtain.pleatOpacity}
                  >
                    <line x1="402" y1="430" x2={curtain.rightWaistX + 4} y2="395" />
                    <line x1="402" y1="430" x2={curtain.rightWaistX + 2} y2="418" />
                    <line x1="402" y1="430" x2={curtain.rightWaistX + 2} y2="442" />
                    <line x1="402" y1="430" x2={curtain.rightWaistX + 4} y2="465" />
                    <line x1="402" y1="430" x2={Math.min(390, curtain.rightWaistX + 18)} y2="355" />
                    <line x1="402" y1="430" x2={Math.min(390, curtain.rightWaistX + 18)} y2="505" />
                  </g>
                </g>
              </svg>
            )}

            {/* ============================================================
                STAGE 2: REALISTIC SHEER ORGANZA RIBBON & BOW
               ============================================================ */}
            {stage !== "revealed" && (
              <div
                ref={ribbonLayerRef}
                className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
                aria-hidden="true"
              >
                {/* Left Sheer Organza Band */}
                <div
                  ref={bandLeftRef}
                  className="absolute left-0 right-1/2 top-1/2 -translate-y-1/2 h-14 sm:h-16"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(250,238,208,0.58) 28%, rgba(214,179,102,0.42) 52%, rgba(250,238,208,0.62) 82%, rgba(255,255,255,0.82) 100%)",
                    borderTop: "1.5px solid rgba(255,255,255,0.85)",
                    borderBottom: "1.5px solid rgba(214,179,102,0.45)",
                    boxShadow: "0 10px 26px rgba(107,79,22,0.18)",
                  }}
                />

                {/* Right Sheer Organza Band */}
                <div
                  ref={bandRightRef}
                  className="absolute left-1/2 right-0 top-1/2 -translate-y-1/2 h-14 sm:h-16"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(250,238,208,0.58) 28%, rgba(214,179,102,0.42) 52%, rgba(250,238,208,0.62) 82%, rgba(255,255,255,0.82) 100%)",
                    borderTop: "1.5px solid rgba(255,255,255,0.85)",
                    borderBottom: "1.5px solid rgba(214,179,102,0.45)",
                    boxShadow: "0 10px 26px rgba(107,79,22,0.18)",
                  }}
                />

                {/* Multi-layered Sheer Organza Bow SVG */}
                <svg
                  viewBox="0 0 360 300"
                  className="relative w-80 sm:w-[22rem] drop-shadow-[0_14px_26px_rgba(92,66,14,0.28)]"
                >
                  <defs>
                    <linearGradient id="organzaSilk" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                      <stop offset="32%" stopColor="#f9edd0" stopOpacity="0.72" />
                      <stop offset="68%" stopColor="#dfbf74" stopOpacity="0.58" />
                      <stop offset="100%" stopColor="#fffaf0" stopOpacity="0.9" />
                    </linearGradient>
                    <linearGradient id="organzaShadow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8d6912" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#fffcf2" stopOpacity="0.1" />
                    </linearGradient>
                  </defs>

                  {/* Left Draped Ribbon Tail */}
                  <g ref={bowTailLeftRef}>
                    <path
                      d="M 168 124 C 138 168, 94 236, 54 276 L 96 286 C 132 234, 158 176, 174 134 Z"
                      fill="url(#organzaSilk)"
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M 166 130 C 138 176, 100 238, 72 278"
                      fill="none"
                      stroke="rgba(166,125,38,0.28)"
                      strokeWidth="2"
                    />
                  </g>

                  {/* Right Draped Ribbon Tail */}
                  <g ref={bowTailRightRef}>
                    <path
                      d="M 192 124 C 222 168, 266 236, 306 276 L 264 286 C 228 234, 202 176, 186 134 Z"
                      fill="url(#organzaSilk)"
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M 194 130 C 222 176, 260 238, 288 278"
                      fill="none"
                      stroke="rgba(166,125,38,0.28)"
                      strokeWidth="2"
                    />
                  </g>

                  {/* Left Puffed Organza Bow Loop (Back & Front Folds) */}
                  <g ref={bowLoopLeftRef}>
                    <path
                      d="M 170 110 C 118 34, 24 44, 28 112 C 32 174, 122 162, 170 124 Z"
                      fill="url(#organzaSilk)"
                      stroke="rgba(255,255,255,0.92)"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M 164 114 C 122 66, 56 78, 56 112 C 56 144, 124 142, 166 120 Z"
                      fill="url(#organzaShadow)"
                    />
                    <path
                      d="M 160 116 Q 108 106 60 112"
                      fill="none"
                      stroke="rgba(255,255,255,0.72)"
                      strokeWidth="1.6"
                    />
                  </g>

                  {/* Right Puffed Organza Bow Loop */}
                  <g ref={bowLoopRightRef}>
                    <path
                      d="M 190 110 C 242 34, 336 44, 332 112 C 328 174, 238 162, 190 124 Z"
                      fill="url(#organzaSilk)"
                      stroke="rgba(255,255,255,0.92)"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M 196 114 C 238 66, 304 78, 304 112 C 304 144, 236 142, 194 120 Z"
                      fill="url(#organzaShadow)"
                    />
                    <path
                      d="M 200 116 Q 252 106 300 112"
                      fill="none"
                      stroke="rgba(255,255,255,0.72)"
                      strokeWidth="1.6"
                    />
                  </g>

                  {/* Center Gathered Satin Knot */}
                  <g ref={bowKnotRef}>
                    <rect
                      x="162"
                      y="98"
                      width="36"
                      height="38"
                      rx="14"
                      fill="url(#organzaSilk)"
                      stroke="rgba(255,255,255,0.95)"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M 168 108 Q 180 114 192 108 M 168 122 Q 180 128 192 122"
                      fill="none"
                      stroke="rgba(166,125,38,0.32)"
                      strokeWidth="1.2"
                    />
                  </g>
                </svg>
              </div>
            )}

            {/* ============================================================
                STAGE 1: SCULPTED PETAL ENVELOPE + 3D UNFOLDING FLAPS + SEAL
               ============================================================ */}
            {stage !== "revealed" && (
              <div
                ref={envelopeBodyRef}
                className="absolute inset-0 z-40 overflow-hidden"
                style={{ perspective: 1500 }}
              >
                {/* Left Sculpted Petal Triangle Flap */}
                <div
                  ref={leftFlapRef}
                  style={{
                    transformOrigin: "left center",
                    clipPath: "polygon(0 0, 51% 50%, 0 100%)",
                  }}
                  className="pointer-events-none absolute inset-0"
                >
                  <Image
                    src="/images/envelope-petal-paper.jpg"
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 640px) 100vw, 440px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#8d6912]/15" />
                </div>

                {/* Right Sculpted Petal Triangle Flap */}
                <div
                  ref={rightFlapRef}
                  style={{
                    transformOrigin: "right center",
                    clipPath: "polygon(100% 0, 49% 50%, 100% 100%)",
                  }}
                  className="pointer-events-none absolute inset-0"
                >
                  <Image
                    src="/images/envelope-petal-paper.jpg"
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 640px) 100vw, 440px"
                    className="object-cover scale-x-[-1]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-[#8d6912]/18" />
                </div>

                {/* Bottom Sculpted Petal Triangle Flap */}
                <div
                  ref={bottomFlapRef}
                  style={{
                    transformOrigin: "bottom center",
                    clipPath: "polygon(0 100%, 50% 48%, 100% 100%)",
                  }}
                  className="pointer-events-none absolute inset-0 drop-shadow-[0_-10px_22px_rgba(92,66,14,0.22)]"
                >
                  <Image
                    src="/images/envelope-petal-paper.jpg"
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 640px) 100vw, 440px"
                    className="object-cover rotate-180"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/10 to-[#fffdf7]/35" />
                </div>

                {/* Envelope Fold Crease Hairlines (Crisp 3D bevels) */}
                <svg
                  viewBox="0 0 430 860"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="860"
                    x2="215"
                    y2="412"
                    stroke="rgba(166,125,38,0.38)"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="430"
                    y1="860"
                    x2="215"
                    y2="412"
                    stroke="rgba(166,125,38,0.38)"
                    strokeWidth="1.5"
                  />
                </svg>

                {/* Top Triangular Flap (3D Hinges Upward Smoothly on Click!) */}
                <div
                  ref={topFlapRef}
                  style={{
                    transformOrigin: "top center",
                    transformStyle: "preserve-3d",
                    clipPath: "polygon(0 0, 100% 0, 50% 53%)",
                  }}
                  className="pointer-events-none absolute inset-0 z-10 drop-shadow-[0_18px_28px_rgba(82,58,10,0.3)]"
                >
                  <Image
                    src="/images/envelope-petal-paper.jpg"
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 640px) 100vw, 440px"
                    className="object-cover"
                  />
                  {/* Diagonal Flap Seam Shadow & Highlight */}
                  <svg
                    viewBox="0 0 430 860"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full"
                  >
                    <polyline
                      points="0,0 215,454 430,0"
                      fill="none"
                      stroke="rgba(255,252,244,0.85)"
                      strokeWidth="2.4"
                    />
                    <polyline
                      points="0,2 215,456 430,2"
                      fill="none"
                      stroke="rgba(141,105,18,0.35)"
                      strokeWidth="1.4"
                    />
                  </svg>
                </div>

                {/* Clickable Oval Wax Seal ("A & S") */}
                <div
                  ref={sealRef}
                  className="absolute inset-0 z-20 flex flex-col items-center justify-center"
                >
                  <OvalWaxSeal
                    onClick={handleSealClick}
                    disabled={stage !== "sealed"}
                  />
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                    className="mt-5 rounded-full bg-[var(--emerald-deep)]/82 backdrop-blur-sm border border-[var(--gold-bright)]/45 px-4 py-1.5 text-[10px] uppercase tracking-[0.28em] text-[var(--gold-bright)] shadow-lg"
                  >
                    Tap Seal to Open
                  </motion.p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
