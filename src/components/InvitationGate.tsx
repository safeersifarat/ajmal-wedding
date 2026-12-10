"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { WEDDING_DATA } from "@/data/wedding";
import { EmbossedFloralCardBase, OvalWaxSeal } from "./EmbossedCardFrame";
import { GoldDustCanvas } from "./GoldDustCanvas";
import { OrganzaRibbon } from "./OrganzaRibbon";
import {
  SealExplosionBurst,
  SealFuseWick,
  SparklerCanvas,
  type SparklerHandle,
} from "./FuseEffects";

type GateStage = "sealed" | "burning" | "animating" | "revealed";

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
  const [fuseProgress, setFuseProgress] = useState(0);
  const [sealExploded, setSealExploded] = useState(false);
  const [ribbonProgress, setRibbonProgress] = useState(0);
  const [curtainProgress, setCurtainProgress] = useState(0);

  const touchStartY = useRef<number | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // Refs for sparkler fuse & wax explosion
  const sparklerRef = useRef<SparklerHandle | null>(null);
  const wickPathRef = useRef<SVGPathElement | null>(null);

  // Refs animated smoothly by GSAP timeline
  const sealRef = useRef<HTMLDivElement | null>(null);
  const topFlapRef = useRef<HTMLDivElement | null>(null);
  const envelopeBodyRef = useRef<HTMLDivElement | null>(null);
  const leftFlapRef = useRef<HTMLDivElement | null>(null);
  const rightFlapRef = useRef<HTMLDivElement | null>(null);
  const bottomFlapRef = useRef<HTMLDivElement | null>(null);

  const cardTextRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      tlRef.current?.kill();
    };
  }, []);

  const handleSealClick = () => {
    if (stage !== "sealed") return;
    setStage("burning");

    tlRef.current?.kill();
    const proxy = { fuse: 0, ribbon: 0, curtain: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        setStage("revealed");
      },
    });
    tlRef.current = tl;

    // -------------------------------------------------------------
    // PHASE 0 (0.0s -> 3.0s): Fuse burns smoothly for 3 seconds!
    // Emits live golden sparkler showers along the curved wick tip.
    // -------------------------------------------------------------
    tl.to(
      proxy,
      {
        fuse: 1,
        duration: 3.0,
        ease: "none",
        onUpdate: () => {
          setFuseProgress(proxy.fuse);
          const path = wickPathRef.current;
          if (path && sparklerRef.current) {
            const len = path.getTotalLength();
            const pt = path.getPointAtLength(len * proxy.fuse);
            const svg = path.ownerSVGElement;
            if (svg) {
              const rect = svg.getBoundingClientRect();
              const clientX = rect.left + (pt.x / 180) * rect.width;
              const clientY = rect.top + (pt.y / 180) * rect.height;
              sparklerRef.current.emitSpark(clientX, clientY, 4);
            }
          }
        },
      },
      0
    )
      // Subtle anticipation glow & tremble on wax seal in final 0.55s
      .to(
        sealRef.current,
        {
          scale: 1.07,
          duration: 0.55,
          ease: "power2.in",
        },
        2.45
      )
      .to(
        sealRef.current,
        {
          x: 2,
          repeat: 7,
          yoyo: true,
          duration: 0.055,
          ease: "sine.inOut",
        },
        2.55
      )

      // -------------------------------------------------------------
      // DETONATION AT t = 3.0s: Seal explodes into gold sparks & shards!
      // -------------------------------------------------------------
      .call(
        () => {
          setStage("animating");
          setSealExploded(true);
          if (sealRef.current && sparklerRef.current) {
            const rect = sealRef.current.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            sparklerRef.current.explodeAt(cx, cy);
          }
          confetti({
            particleCount: 45,
            spread: 110,
            startVelocity: 26,
            origin: { y: 0.5 },
            colors: ["#FFF6D1", "#E5C358", "#C89D28", "#DF9A36"],
            disableForReducedMotion: true,
          });
        },
        [],
        3.0
      )

      // -------------------------------------------------------------
      // PHASE 1 (3.0s -> 4.95s): Exploded wax seal vanishes & 3D petal envelope unfolds
      // -------------------------------------------------------------
      .to(
        sealRef.current,
        {
          scale: 1.25,
          opacity: 0,
          duration: 0.35,
          ease: "power2.out",
        },
        3.0
      )
      .to(
        topFlapRef.current,
        {
          rotateX: 175,
          duration: 1.45,
          ease: "power2.inOut",
        },
        3.12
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
        3.65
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
        3.65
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
        3.72
      )
      .to(
        envelopeBodyRef.current,
        {
          opacity: 0,
          scale: 1.03,
          duration: 1.0,
          ease: "power2.out",
        },
        4.05
      )

      // -------------------------------------------------------------
      // PHASE 2 (5.45s -> 7.90s): Pause to admire sheer organza bow,
      // then realistically untie: tails pull -> loops tighten into knot ->
      // knot loosens -> ribbons uncurl & bands glide off!
      // -------------------------------------------------------------
      .to(
        proxy,
        {
          ribbon: 1,
          duration: 2.45,
          ease: "power2.inOut",
          onUpdate: () => {
            setRibbonProgress(proxy.ribbon);
          },
        },
        5.45
      )

      // -------------------------------------------------------------
      // PHASE 3 (7.60s -> 10.20s): Twin curtains pinned at outer points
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
        7.6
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
        8.2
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
            {stage !== "revealed" && <OrganzaRibbon progress={ribbonProgress} />}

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

                {/* Clickable Oval Wax Seal ("A & S") + 3s Fuse Wick & Detonation Burst */}
                <div
                  ref={sealRef}
                  className="absolute inset-0 z-20 flex flex-col items-center justify-center"
                >
                  <div className="relative flex items-center justify-center">
                    <OvalWaxSeal
                      onClick={handleSealClick}
                      disabled={stage !== "sealed"}
                    />
                    <SealFuseWick
                      fuseProgress={fuseProgress}
                      exploded={sealExploded}
                      wickPathRef={wickPathRef}
                      isBurning={stage === "burning"}
                      onClick={handleSealClick}
                    />
                  </div>
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{
                      opacity: sealExploded ? 0 : 1,
                      y: 0,
                    }}
                    transition={{ delay: 0.2, duration: 0.4 }}
                    className="mt-5 rounded-full bg-[var(--emerald-deep)]/85 backdrop-blur-sm border border-[var(--gold-bright)]/45 px-4 py-1.5 text-[10px] uppercase tracking-[0.26em] text-[var(--gold-bright)] shadow-lg"
                  >
                    {stage === "burning"
                      ? "Burning Fuse..."
                      : "Tap Seal to Light Fuse"}
                  </motion.p>
                </div>
              </div>
            )}

            {/* Golden Detonation Shockwave & Flying Wax Shards (Outside sealRef so they finish full burst!) */}
            <SealExplosionBurst exploded={sealExploded} />

            {/* Live High-FPS Sparkler & Golden Detonation Particle Layer */}
            <SparklerCanvas ref={sparklerRef} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
