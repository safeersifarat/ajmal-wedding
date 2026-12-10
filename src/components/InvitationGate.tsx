"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, MapPin } from "lucide-react";
import { WEDDING_DATA } from "@/data/wedding";
import { EmbossedFloralCardBase, OvalWaxSeal } from "./EmbossedCardFrame";
import {
  OrganzaRibbon,
  type OrganzaRibbonHandle,
} from "./OrganzaRibbon";
import {
  SealExplosionBurst,
  SealFuseWick,
  SparklerCanvas,
  type FuseWickHandle,
  type SparklerHandle,
} from "./FuseEffects";
import { RubElHizb } from "./IslamicOrnament";
import { playFuseAndExplosionSound } from "@/utils/fuseAudio";

type GateStage = "sealed" | "burning" | "animating" | "revealed";

function buildCurtainPaths(p: number) {
  const ease = p * p * (3 - 2 * p);
  const waistPull = Math.pow(ease, 0.72);
  const edgePull = Math.pow(ease, 1.38);

  const leftTopX = 216 - 208 * edgePull;
  const leftWaistX = 216 - 166 * waistPull;
  const leftBottomX = 216 - 208 * edgePull;

  const rightTopX = 214 + 208 * edgePull;
  const rightWaistX = 214 + 166 * waistPull;
  const rightBottomX = 214 + 208 * edgePull;

  const leftPath = `M 0 0 L ${leftTopX.toFixed(1)} 0 C ${(leftTopX - 6 * waistPull).toFixed(1)} 175, ${(leftWaistX + 6).toFixed(1)} 325, ${leftWaistX.toFixed(1)} 430 C ${(leftWaistX + 6).toFixed(1)} 535, ${(leftBottomX - 6 * waistPull).toFixed(1)} 685, ${leftBottomX.toFixed(1)} 860 L 0 860 Z`;

  const rightPath = `M 430 0 L ${rightTopX.toFixed(1)} 0 C ${(rightTopX + 6 * waistPull).toFixed(1)} 175, ${(rightWaistX - 6).toFixed(1)} 325, ${rightWaistX.toFixed(1)} 430 C ${(rightWaistX - 6).toFixed(1)} 535, ${(rightBottomX + 6 * waistPull).toFixed(1)} 685, ${rightBottomX.toFixed(1)} 860 L 430 860 Z`;

  return {
    leftPath,
    rightPath,
    leftWaistX,
    rightWaistX,
    pleatOpacity: Math.min(0.85, 0.2 + ease * 0.75),
    curtainOpacity: p > 0.86 ? Math.max(0, 1 - (p - 0.86) / 0.14) : 1,
  };
}

async function preloadImage(src: string) {
  const img = new window.Image();
  img.src = src;
  try {
    await img.decode();
  } catch {
    // Fallback if decode rejects
  }
}

export function InvitationGate({
  isOpen,
  onOpen,
  showEnterButton = true,
}: {
  isOpen: boolean;
  onOpen: () => void;
  showEnterButton?: boolean;
}) {
  const [assetsReady, setAssetsReady] = useState(false);
  const [stage, setStage] = useState<GateStage>("sealed");
  const [sealExploded, setSealExploded] = useState(false);

  const touchStartY = useRef<number | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const stopAudioRef = useRef<(() => void) | null>(null);

  // Imperative refs for zero-re-render 60fps GSAP animation
  const sparklerRef = useRef<SparklerHandle | null>(null);
  const fuseRef = useRef<FuseWickHandle | null>(null);
  const wickPathRef = useRef<SVGPathElement | null>(null);
  const ribbonRef = useRef<OrganzaRibbonHandle | null>(null);

  // Curtain SVG refs
  const curtainSvgRef = useRef<SVGSVGElement | null>(null);
  const leftCurtainRef = useRef<SVGPathElement | null>(null);
  const rightCurtainRef = useRef<SVGPathElement | null>(null);
  const leftPleatsGroupRef = useRef<SVGGElement | null>(null);
  const rightPleatsGroupRef = useRef<SVGGElement | null>(null);
  const leftPleatRefs = useRef<(SVGLineElement | null)[]>([]);
  const rightPleatRefs = useRef<(SVGLineElement | null)[]>([]);

  // Envelope & card refs
  const sealRef = useRef<HTMLDivElement | null>(null);
  const topFlapRef = useRef<HTMLDivElement | null>(null);
  const envelopeBodyRef = useRef<HTMLDivElement | null>(null);
  const leftFlapRef = useRef<HTMLDivElement | null>(null);
  const rightFlapRef = useRef<HTMLDivElement | null>(null);
  const bottomFlapRef = useRef<HTMLDivElement | null>(null);
  const cardTextRef = useRef<HTMLDivElement | null>(null);

  // Preload fonts + decode 9:16 images so mobile animations start at 60fps
  useEffect(() => {
    let cancelled = false;
    const timeoutId = window.setTimeout(() => {
      if (!cancelled) setAssetsReady(true);
    }, 2000);

    Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      preloadImage("/images/envelope-petal-paper.jpg"),
      preloadImage("/images/embossed-floral-frame.jpg"),
    ]).then(() => {
      window.clearTimeout(timeoutId);
      if (!cancelled) {
        // Give browser one rAF to paint decoded textures before dismissing preloader
        window.requestAnimationFrame(() => {
          if (!cancelled) setAssetsReady(true);
        });
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    return () => {
      tlRef.current?.kill();
      stopAudioRef.current?.();
    };
  }, []);

  const updateCurtainDom = (p: number) => {
    const c = buildCurtainPaths(p);
    if (curtainSvgRef.current) {
      curtainSvgRef.current.style.opacity = String(c.curtainOpacity);
      curtainSvgRef.current.style.display =
        c.curtainOpacity <= 0.01 ? "none" : "block";
    }
    leftCurtainRef.current?.setAttribute("d", c.leftPath);
    rightCurtainRef.current?.setAttribute("d", c.rightPath);

    if (leftPleatsGroupRef.current) {
      leftPleatsGroupRef.current.style.opacity = String(c.pleatOpacity);
    }
    if (rightPleatsGroupRef.current) {
      rightPleatsGroupRef.current.style.opacity = String(c.pleatOpacity);
    }

    const lEndX = [
      c.leftWaistX - 4,
      c.leftWaistX - 2,
      c.leftWaistX - 2,
      c.leftWaistX - 4,
      Math.max(40, c.leftWaistX - 18),
      Math.max(40, c.leftWaistX - 18),
    ];
    leftPleatRefs.current.forEach((el, idx) => {
      el?.setAttribute("x2", lEndX[idx].toFixed(1));
    });

    const rEndX = [
      c.rightWaistX + 4,
      c.rightWaistX + 2,
      c.rightWaistX + 2,
      c.rightWaistX + 4,
      Math.min(390, c.rightWaistX + 18),
      Math.min(390, c.rightWaistX + 18),
    ];
    rightPleatRefs.current.forEach((el, idx) => {
      el?.setAttribute("x2", rEndX[idx].toFixed(1));
    });
  };

  const handleSealClick = () => {
    if (stage !== "sealed" || !assetsReady) return;
    setStage("burning");

    stopAudioRef.current?.();
    stopAudioRef.current = playFuseAndExplosionSound(3.0);

    tlRef.current?.kill();
    const proxy = { fuse: 0, ribbon: 0, curtain: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        setStage("revealed");
      },
    });
    tlRef.current = tl;

    // -------------------------------------------------------------
    // PHASE 0 (0.0s -> 3.0s): Fuse burns smoothly for 3 seconds (0 re-renders!)
    // -------------------------------------------------------------
    tl.to(
      proxy,
      {
        fuse: 1,
        duration: 3.0,
        ease: "none",
        onUpdate: () => {
          fuseRef.current?.setProgress(proxy.fuse);
          const path = wickPathRef.current;
          if (path && sparklerRef.current) {
            const len = path.getTotalLength();
            const pt = path.getPointAtLength(len * proxy.fuse);
            const svg = path.ownerSVGElement;
            if (svg) {
              const rect = svg.getBoundingClientRect();
              const clientX = rect.left + (pt.x / 180) * rect.width;
              const clientY = rect.top + (pt.y / 180) * rect.height;
              sparklerRef.current.emitSpark(clientX, clientY, 3);
            }
          }
        },
      },
      0
    )
      .to(
        sealRef.current,
        {
          scale: 1.06,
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
      // DETONATION AT t = 3.0s: Seal explodes into gold sparks & shards
      // -------------------------------------------------------------
      .call(
        () => {
          setStage("animating");
          setSealExploded(true);
          if (sealRef.current && sparklerRef.current) {
            const rect = sealRef.current.getBoundingClientRect();
            sparklerRef.current.explodeAt(
              rect.left + rect.width / 2,
              rect.top + rect.height / 2
            );
          }
          confetti({
            particleCount: 40,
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
      // PHASE 1 (3.0s -> 4.95s): GPU-accelerated 3D envelope unfold
      // -------------------------------------------------------------
      .to(
        sealRef.current,
        {
          scale: 1.25,
          opacity: 0,
          duration: 0.3,
          ease: "power2.out",
        },
        3.0
      )
      .to(
        topFlapRef.current,
        {
          rotateX: 175,
          duration: 1.4,
          ease: "power2.inOut",
        },
        3.1
      )
      .to(
        leftFlapRef.current,
        {
          rotateY: -120,
          x: -24,
          opacity: 0,
          duration: 1.25,
          ease: "power2.inOut",
        },
        3.62
      )
      .to(
        rightFlapRef.current,
        {
          rotateY: 120,
          x: 24,
          opacity: 0,
          duration: 1.25,
          ease: "power2.inOut",
        },
        3.62
      )
      .to(
        bottomFlapRef.current,
        {
          rotateX: -125,
          y: 28,
          opacity: 0,
          duration: 1.25,
          ease: "power2.inOut",
        },
        3.68
      )
      .to(
        envelopeBodyRef.current,
        {
          opacity: 0,
          scale: 1.03,
          duration: 0.95,
          ease: "power2.out",
        },
        4.0
      )

      // -------------------------------------------------------------
      // PHASE 2 (5.35s -> 7.80s): Silk bow unties at 60fps via DOM refs
      // -------------------------------------------------------------
      .to(
        proxy,
        {
          ribbon: 1,
          duration: 2.45,
          ease: "power2.inOut",
          onUpdate: () => {
            ribbonRef.current?.setProgress(proxy.ribbon);
          },
        },
        5.35
      )

      // -------------------------------------------------------------
      // PHASE 3 (7.50s -> 10.10s): Twin tie-back curtains part at 60fps
      // -------------------------------------------------------------
      .to(
        proxy,
        {
          curtain: 1,
          duration: 2.6,
          ease: "power2.inOut",
          onUpdate: () => {
            updateCurtainDom(proxy.curtain);
          },
        },
        7.5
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
        8.1
      );
  };

  const handleEnterSite = () => {
    tlRef.current?.kill();
    stopAudioRef.current?.();
    onOpen();
  };

  const initCurtain = buildCurtainPaths(0);

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="royal-mobile-gate"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -36,
            transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          }}
          onTouchStart={(e) => {
            touchStartY.current = e.touches[0]?.clientY ?? null;
          }}
          onTouchEnd={(e) => {
            if (
              !showEnterButton ||
              stage !== "revealed" ||
              touchStartY.current === null
            )
              return;
            const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
            if (touchStartY.current - endY > 45) {
              handleEnterSite();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--emerald-deep)] mashrabiya-pattern-dark overflow-hidden"
          style={{ height: "100dvh" }}
        >
          {/* Mobile-First 9:16 Stage */}
          <div className="relative h-full w-full sm:h-[min(92dvh,850px)] sm:w-[min(92vw,440px)] sm:rounded-[2.25rem] sm:border sm:border-[var(--gold-bright)]/45 overflow-hidden shadow-[0_32px_95px_rgba(0,0,0,0.68)] bg-[#f7efdf]">
            {/* Brief Luxury Preloader while browser decodes textures & fonts */}
            <AnimatePresence>
              {!assetsReady && (
                <motion.div
                  key="gate-preloader"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.45 } }}
                  className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-[var(--emerald-deep)] mashrabiya-pattern-dark text-center px-6"
                >
                  <div className="relative flex h-24 w-24 items-center justify-center text-[var(--gold-bright)]">
                    <RubElHizb className="w-24 h-24" spin />
                    <span className="absolute font-serif text-lg font-semibold tracking-wider text-[var(--ivory)]">
                      {WEDDING_DATA.couple.monogram}
                    </span>
                  </div>
                  <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-[var(--gold-bright)]/85">
                    Preparing Invitation...
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* UNDERNEATH INVITATION CARD + PHOTOREALISTIC EMBOSSED FRAME */}
            <EmbossedFloralCardBase />

            {/* Inner Invitation Copy */}
            <div
              ref={cardTextRef}
              style={{
                opacity: stage === "sealed" ? 0.12 : undefined,
                willChange: "transform, opacity",
              }}
              className="relative z-10 flex h-full flex-col items-center justify-center px-14 text-center"
            >
              <p className="font-arabic text-lg sm:text-2xl text-[var(--gold-deep)]">
                {WEDDING_DATA.bismillahArabic}
              </p>

              <p className="mt-2 text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-[var(--gold-deep)] font-semibold">
                {WEDDING_DATA.hero.eventLabel}
              </p>

              <div className="mt-1.5 mb-2.5">
                <h1 className="font-script text-[2.35rem] sm:text-5xl text-[var(--emerald-deep)] leading-tight">
                  <span className="font-[family-name:var(--font-calligraphic)]">
                    A
                  </span>
                  jmal Fayad
                </h1>
                <p className="my-0.5 font-serif text-sm text-[var(--gold-deep)]">
                  &amp;
                </p>
                <h1 className="font-script text-[2.35rem] sm:text-5xl text-[var(--emerald-deep)] leading-tight">
                  {WEDDING_DATA.couple.brideFull}
                </h1>
              </div>

              <p className="font-sans text-xs sm:text-sm font-semibold tracking-[0.12em] text-[#141414]">
                {WEDDING_DATA.hero.dateDisplay}
              </p>
              <p className="mt-0.5 font-sans text-[11px] font-semibold tracking-[0.12em] text-[#222222]">
                {WEDDING_DATA.hero.timeDisplay}
              </p>

              <div className="mt-2.5">
                <p className="font-serif text-base sm:text-lg font-semibold text-[var(--emerald-deep)]">
                  {WEDDING_DATA.venueDetails.complexName}
                </p>
                <p className="mt-0.5 inline-flex items-center justify-center gap-1 text-[10px] uppercase tracking-[0.24em] text-[#1e1e1e] font-semibold">
                  <MapPin className="w-3 h-3 text-[var(--gold-deep)] shrink-0" />
                  <span>{WEDDING_DATA.venueDetails.address}</span>
                </p>
              </div>

              {/* Compact Scannable Location QR Code */}
              <a
                href={WEDDING_DATA.venueDetails.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Open Thanima Auditorium, Puthucode in Maps"
                className="mt-2 inline-flex flex-col items-center rounded-xl border border-[var(--gold)]/45 bg-white/95 p-1.5 shadow-sm hover:scale-105 transition-transform"
              >
                <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-white">
                  <Image
                    src={WEDDING_DATA.venueDetails.qrImage}
                    alt="QR code for Thanima Auditorium, Puthucode"
                    fill
                    sizes="56px"
                    className="object-contain"
                  />
                </div>
                <span className="mt-0.5 text-[7px] uppercase tracking-[0.18em] text-[var(--ink-muted)] font-semibold">
                  Location QR
                </span>
              </a>

              {stage === "revealed" && showEnterButton && (
                <motion.button
                  type="button"
                  onClick={handleEnterSite}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.6 }}
                  whileTap={{ scale: 0.96 }}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/70 bg-gradient-to-r from-[var(--emerald-deep)] via-[var(--emerald)] to-[var(--emerald-deep)] px-4 py-2 text-[9px] uppercase tracking-[0.2em] font-semibold text-[var(--gold-bright)] shadow-[0_8px_20px_rgba(7,29,24,0.24)] cursor-pointer touch-manipulation"
                >
                  <span>Enter Celebration</span>
                  <ChevronDown className="w-3 h-3 animate-bounce" />
                </motion.button>
              )}
            </div>

            {/* STAGE 3: TIE-BACK SILK CURTAINS (GPU-fast vector paths, 0 filters, 0 re-renders) */}
            <svg
              ref={curtainSvgRef}
              viewBox="0 0 430 860"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full"
              aria-hidden="true"
            >
              <defs>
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
              </defs>

              <g>
                <path
                  ref={leftCurtainRef}
                  d={initCurtain.leftPath}
                  fill="url(#curtainLeftGrad)"
                  stroke="rgba(166,125,38,0.28)"
                  strokeWidth="1.4"
                />
                <g
                  ref={leftPleatsGroupRef}
                  stroke="rgba(166,125,38,0.28)"
                  strokeWidth="1.4"
                  style={{ opacity: initCurtain.pleatOpacity }}
                >
                  {[395, 418, 442, 465, 355, 505].map((y2, i) => (
                    <line
                      key={y2}
                      ref={(el) => {
                        leftPleatRefs.current[i] = el;
                      }}
                      x1="28"
                      y1="430"
                      x2={initCurtain.leftWaistX - 4}
                      y2={y2}
                    />
                  ))}
                </g>
              </g>

              <g>
                <path
                  ref={rightCurtainRef}
                  d={initCurtain.rightPath}
                  fill="url(#curtainRightGrad)"
                  stroke="rgba(166,125,38,0.28)"
                  strokeWidth="1.4"
                />
                <g
                  ref={rightPleatsGroupRef}
                  stroke="rgba(166,125,38,0.28)"
                  strokeWidth="1.4"
                  style={{ opacity: initCurtain.pleatOpacity }}
                >
                  {[395, 418, 442, 465, 355, 505].map((y2, i) => (
                    <line
                      key={y2}
                      ref={(el) => {
                        rightPleatRefs.current[i] = el;
                      }}
                      x1="402"
                      y1="430"
                      x2={initCurtain.rightWaistX + 4}
                      y2={y2}
                    />
                  ))}
                </g>
              </g>
            </svg>

            {/* STAGE 2: SHEER ORGANZA RIBBON & BOW */}
            {stage !== "revealed" && <OrganzaRibbon ref={ribbonRef} />}

            {/* STAGE 1: SCULPTED PETAL ENVELOPE + 3D FLAPS + WAX SEAL + FUSE */}
            {stage !== "revealed" && (
              <div
                ref={envelopeBodyRef}
                className="absolute inset-0 z-40 overflow-hidden"
                style={{
                  perspective: 1400,
                  willChange: "transform, opacity",
                }}
              >
                {/* Left Flap */}
                <div
                  ref={leftFlapRef}
                  style={{
                    transformOrigin: "left center",
                    clipPath: "polygon(0 0, 51% 50%, 0 100%)",
                    willChange: "transform, opacity",
                    backfaceVisibility: "hidden",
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
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#8d6912]/16" />
                </div>

                {/* Right Flap */}
                <div
                  ref={rightFlapRef}
                  style={{
                    transformOrigin: "right center",
                    clipPath: "polygon(100% 0, 49% 50%, 100% 100%)",
                    willChange: "transform, opacity",
                    backfaceVisibility: "hidden",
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

                {/* Bottom Flap */}
                <div
                  ref={bottomFlapRef}
                  style={{
                    transformOrigin: "bottom center",
                    clipPath: "polygon(0 100%, 50% 48%, 100% 100%)",
                    willChange: "transform, opacity",
                    backfaceVisibility: "hidden",
                  }}
                  className="pointer-events-none absolute inset-0"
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

                {/* Fold Bevel Lines */}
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
                    stroke="rgba(166,125,38,0.4)"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="430"
                    y1="860"
                    x2="215"
                    y2="412"
                    stroke="rgba(166,125,38,0.4)"
                    strokeWidth="1.5"
                  />
                </svg>

                {/* Top Triangular Flap */}
                <div
                  ref={topFlapRef}
                  style={{
                    transformOrigin: "top center",
                    transformStyle: "preserve-3d",
                    clipPath: "polygon(0 0, 100% 0, 50% 53%)",
                    willChange: "transform",
                    backfaceVisibility: "hidden",
                  }}
                  className="pointer-events-none absolute inset-0 z-10"
                >
                  <Image
                    src="/images/envelope-petal-paper.jpg"
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 640px) 100vw, 440px"
                    className="object-cover"
                  />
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
                      stroke="rgba(141,105,18,0.38)"
                      strokeWidth="1.6"
                    />
                  </svg>
                </div>

                {/* Clickable Oval Wax Seal + 3s Fuse Wick */}
                <div
                  ref={sealRef}
                  style={{ willChange: "transform, opacity" }}
                  className="absolute inset-0 z-20 flex flex-col items-center justify-center"
                >
                  <div className="relative flex items-center justify-center">
                    <OvalWaxSeal
                      onClick={handleSealClick}
                      disabled={stage !== "sealed" || !assetsReady}
                    />
                    <SealFuseWick
                      ref={fuseRef}
                      exploded={sealExploded}
                      wickPathRef={wickPathRef}
                      isBurning={stage === "burning"}
                      onClick={handleSealClick}
                    />
                  </div>
                  <p
                    className={`mt-5 rounded-full bg-[var(--emerald-deep)]/90 border border-[var(--gold-bright)]/45 px-4 py-1.5 text-[10px] uppercase tracking-[0.26em] text-[var(--gold-bright)] shadow-lg transition-opacity duration-300 ${
                      sealExploded ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    {stage === "burning"
                      ? "Burning Fuse..."
                      : "Tap Seal to Light Fuse"}
                  </p>
                </div>
              </div>
            )}

            <SealExplosionBurst exploded={sealExploded} />
            <SparklerCanvas ref={sparklerRef} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
