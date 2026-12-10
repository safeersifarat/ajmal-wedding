"use client";

import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { WEDDING_DATA } from "@/data/wedding";
import { EmbossedFloralBorder, OvalWaxSeal } from "./EmbossedCardFrame";
import { GoldDustCanvas } from "./GoldDustCanvas";

type GateStage =
  | "sealed"
  | "flap-opening"
  | "ribbon"
  | "curtain"
  | "revealed";

export function InvitationGate({
  isOpen,
  onOpen,
}: {
  isOpen: boolean;
  onOpen: () => void;
}) {
  const [stage, setStage] = useState<GateStage>("sealed");
  const touchStartY = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleSealClick = () => {
    if (stage !== "sealed") return;
    setStage("flap-opening");

    // 1. Triangle flap opens upward, then transitions smoothly into ribbon view
    timersRef.current.push(
      window.setTimeout(() => setStage("ribbon"), 950)
    );
    // 2. Ribbon & bow automatically unfold/untie, then curtains part
    timersRef.current.push(
      window.setTimeout(() => setStage("curtain"), 2350)
    );
    // 3. Curtains part to the sides, revealing inner invitation card
    timersRef.current.push(
      window.setTimeout(() => setStage("revealed"), 3450)
    );
  };

  const handleEnterSite = () => {
    clearTimers();
    onOpen();
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="royal-mobile-gate"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -40,
            transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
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
          <GoldDustCanvas count={36} />

          {/* Mobile-First Fullscreen Stage (9:16 card frame on desktop, edge-to-edge on mobile) */}
          <div className="relative h-full w-full sm:h-[min(92dvh,840px)] sm:w-[min(92vw,440px)] sm:rounded-[2.25rem] sm:border sm:border-[var(--gold-bright)]/45 overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.65)] bg-[#f7efdf]">
            {/* ==============================================================
                UNDERNEATH INVITATION CARD + EMBOSSED BORDER (Stages 2, 3, 4)
               ============================================================== */}
            <EmbossedFloralBorder />

            {/* Revealed Center Invitation Copy (Visible behind ribbon & curtains!) */}
            <motion.div
              animate={{
                opacity:
                  stage === "revealed"
                    ? 1
                    : stage === "curtain"
                    ? 0.88
                    : 0.2,
                scale: stage === "revealed" ? 1 : 0.97,
              }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full flex-col items-center justify-center px-12 text-center"
            >
              <p className="font-arabic text-xl sm:text-2xl text-[var(--gold-deep)]">
                {WEDDING_DATA.bismillahArabic}
              </p>

              <p className="mt-4 text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[var(--ink-muted)] leading-relaxed">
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

              <p className="font-serif text-sm sm:text-base tracking-[0.2em] text-[var(--ink-muted)]">
                27 · 03 · 2027
              </p>

              <div className="mt-4">
                <p className="font-serif text-lg sm:text-xl font-medium text-[var(--emerald-deep)]">
                  Al-Qasr Royal Pavilion
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.3em] text-[var(--ink-muted)]">
                  Dubai · United Arab Emirates
                </p>
              </div>

              {stage === "revealed" && (
                <motion.button
                  type="button"
                  onClick={handleEnterSite}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.6 }}
                  whileTap={{ scale: 0.97 }}
                  className="mt-8 inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/70 bg-gradient-to-r from-[var(--emerald-deep)] via-[var(--emerald)] to-[var(--emerald-deep)] px-6 py-3 text-[11px] uppercase tracking-[0.24em] font-semibold text-[var(--gold-bright)] shadow-[0_12px_30px_rgba(7,29,24,0.28)] cursor-pointer touch-manipulation"
                >
                  <span>Enter Celebration</span>
                  <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
                </motion.button>
              )}
            </motion.div>

            {/* ==============================================================
                STAGE 3: TRANSLUCENT SILK CURTAINS (Part from Center Outward)
               ============================================================== */}
            {(stage === "ribbon" ||
              stage === "curtain" ||
              stage === "revealed") && (
              <div
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
                aria-hidden="true"
              >
                {/* Left Silk Curtain Panel */}
                <motion.div
                  initial={{ x: "0%", scaleX: 1 }}
                  animate={
                    stage === "curtain" || stage === "revealed"
                      ? { x: "-92%", scaleX: 0.65, opacity: 0.15 }
                      : { x: "0%", scaleX: 1, opacity: 1 }
                  }
                  transition={{
                    duration: 1.15,
                    ease: [0.65, 0, 0.35, 1],
                  }}
                  style={{ originX: 0 }}
                  className="absolute inset-y-0 left-0 w-[52%] backdrop-blur-[3px] border-r border-white/60 shadow-[12px_0_35px_rgba(141,105,18,0.18)]"
                >
                  <div
                    className="h-full w-full"
                    style={{
                      background:
                        "linear-gradient(105deg, rgba(246,236,214,0.92) 0%, rgba(255,252,246,0.88) 38%, rgba(232,212,168,0.85) 68%, rgba(255,250,238,0.94) 100%)",
                    }}
                  />
                  {/* Soft vertical pleated folds */}
                  <div
                    className="absolute inset-0 opacity-45"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(95deg, transparent 0px, transparent 22px, rgba(200,157,40,0.14) 26px, rgba(255,255,255,0.6) 34px, transparent 42px)",
                    }}
                  />
                </motion.div>

                {/* Right Silk Curtain Panel */}
                <motion.div
                  initial={{ x: "0%", scaleX: 1 }}
                  animate={
                    stage === "curtain" || stage === "revealed"
                      ? { x: "92%", scaleX: 0.65, opacity: 0.15 }
                      : { x: "0%", scaleX: 1, opacity: 1 }
                  }
                  transition={{
                    duration: 1.15,
                    ease: [0.65, 0, 0.35, 1],
                  }}
                  style={{ originX: 1 }}
                  className="absolute inset-y-0 right-0 w-[52%] backdrop-blur-[3px] border-l border-white/60 shadow-[-12px_0_35px_rgba(141,105,18,0.18)]"
                >
                  <div
                    className="h-full w-full"
                    style={{
                      background:
                        "linear-gradient(255deg, rgba(246,236,214,0.92) 0%, rgba(255,252,246,0.88) 38%, rgba(232,212,168,0.85) 68%, rgba(255,250,238,0.94) 100%)",
                    }}
                  />
                  <div
                    className="absolute inset-0 opacity-45"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(85deg, transparent 0px, transparent 22px, rgba(200,157,40,0.14) 26px, rgba(255,255,255,0.6) 34px, transparent 42px)",
                    }}
                  />
                </motion.div>
              </div>
            )}

            {/* ==============================================================
                STAGE 2: ORGANZA SILK RIBBON & BOW (Auto Unfolds)
               ============================================================== */}
            {(stage === "ribbon" || stage === "curtain") && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={
                  stage === "ribbon"
                    ? { opacity: 1 }
                    : { opacity: 0, scale: 1.08 }
                }
                transition={{ duration: 0.75, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
                aria-hidden="true"
              >
                {/* Left & Right Horizontal Organza Bands Pulling Apart */}
                <motion.div
                  initial={{ x: 0, scaleX: 1 }}
                  animate={
                    stage === "curtain"
                      ? { x: "-100%", opacity: 0 }
                      : { x: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
                  className="absolute left-0 right-1/2 top-1/2 -translate-y-1/2 h-14 sm:h-16 border-y border-white/70 shadow-[0_8px_24px_rgba(141,105,18,0.18)]"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255,252,245,0.85) 0%, rgba(236,209,120,0.52) 50%, rgba(255,252,245,0.85) 100%)",
                  }}
                />
                <motion.div
                  initial={{ x: 0, scaleX: 1 }}
                  animate={
                    stage === "curtain"
                      ? { x: "100%", opacity: 0 }
                      : { x: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
                  className="absolute left-1/2 right-0 top-1/2 -translate-y-1/2 h-14 sm:h-16 border-y border-white/70 shadow-[0_8px_24px_rgba(141,105,18,0.18)]"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255,252,245,0.85) 0%, rgba(236,209,120,0.52) 50%, rgba(255,252,245,0.85) 100%)",
                  }}
                />

                {/* Center Translucent Satin Bow SVG (Unties Automatically) */}
                <motion.svg
                  viewBox="0 0 320 260"
                  className="relative w-72 sm:w-80 drop-shadow-[0_14px_24px_rgba(141,105,18,0.28)]"
                  initial={{ scale: 0.94, opacity: 0.8 }}
                  animate={
                    stage === "curtain"
                      ? { scale: 1.18, opacity: 0 }
                      : { scale: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                >
                  <defs>
                    <linearGradient id="bowSilk" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                      <stop offset="45%" stopColor="#f6e3a8" stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#cfa43b" stopOpacity="0.72" />
                    </linearGradient>
                  </defs>

                  {/* Left Tail */}
                  <motion.path
                    d="M 152 110 C 120 148, 86 205, 58 242 L 88 248 C 118 202, 140 154, 158 118 Z"
                    fill="url(#bowSilk)"
                    stroke="#fff9ea"
                    strokeWidth="1.2"
                    animate={
                      stage === "curtain"
                        ? { x: -42, y: 24, rotate: -14, opacity: 0 }
                        : { x: 0, y: 0, rotate: 0, opacity: 1 }
                    }
                    transition={{ duration: 0.85 }}
                  />

                  {/* Right Tail */}
                  <motion.path
                    d="M 168 110 C 200 148, 234 205, 262 242 L 232 248 C 202 202, 180 154, 162 118 Z"
                    fill="url(#bowSilk)"
                    stroke="#fff9ea"
                    strokeWidth="1.2"
                    animate={
                      stage === "curtain"
                        ? { x: 42, y: 24, rotate: 14, opacity: 0 }
                        : { x: 0, y: 0, rotate: 0, opacity: 1 }
                    }
                    transition={{ duration: 0.85 }}
                  />

                  {/* Left Bow Loop */}
                  <motion.path
                    d="M 154 98 C 110 42, 32 50, 36 102 C 40 148, 114 142, 154 110 Z"
                    fill="url(#bowSilk)"
                    stroke="#fff9ea"
                    strokeWidth="1.4"
                    animate={
                      stage === "curtain"
                        ? { scaleX: 0.55, x: -35, opacity: 0 }
                        : { scaleX: 1, x: 0, opacity: 1 }
                    }
                    transition={{ duration: 0.7 }}
                  />

                  {/* Right Bow Loop */}
                  <motion.path
                    d="M 166 98 C 210 42, 288 50, 284 102 C 280 148, 206 142, 166 110 Z"
                    fill="url(#bowSilk)"
                    stroke="#fff9ea"
                    strokeWidth="1.4"
                    animate={
                      stage === "curtain"
                        ? { scaleX: 0.55, x: 35, opacity: 0 }
                        : { scaleX: 1, x: 0, opacity: 1 }
                    }
                    transition={{ duration: 0.7 }}
                  />

                  {/* Center Satin Knot */}
                  <rect
                    x="146"
                    y="88"
                    width="28"
                    height="32"
                    rx="11"
                    fill="url(#bowSilk)"
                    stroke="#fffdf7"
                    strokeWidth="1.5"
                  />
                </motion.svg>
              </motion.div>
            )}

            {/* ==============================================================
                STAGE 1: TEXTURED ENVELOPE WITH TRIANGLE FLAP + OVAL WAX SEAL
               ============================================================== */}
            {(stage === "sealed" || stage === "flap-opening") && (
              <motion.div
                initial={{ opacity: 1 }}
                animate={
                  stage === "flap-opening"
                    ? { opacity: 0, transition: { delay: 0.65, duration: 0.35 } }
                    : { opacity: 1 }
                }
                className="absolute inset-0 z-40 overflow-hidden"
                style={{ perspective: 1400 }}
              >
                {/* Textured Silk-Petal Envelope Base */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 42%, #fffcf4 0%, #f4ead6 58%, #e4d1ae 100%)",
                  }}
                />

                {/* Subtle Sculpted Petal / Silk Texture Lines matching Screenshot 1 */}
                <svg
                  viewBox="0 0 430 860"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="petalShade" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                      <stop offset="60%" stopColor="#ecd8b2" stopOpacity="0.6" />
                      <stop offset="100%" stopColor="#c9a55b" stopOpacity="0.35" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 0 120 Q 150 260 40 520 Q -20 680 90 860 L 0 860 Z"
                    fill="url(#petalShade)"
                  />
                  <path
                    d="M 430 90 Q 260 280 390 540 Q 450 700 320 860 L 430 860 Z"
                    fill="url(#petalShade)"
                  />
                  <path
                    d="M 80 860 Q 210 560 350 860 Z"
                    fill="url(#petalShade)"
                  />
                </svg>

                {/* Left, Right & Bottom Envelope Folds (Diagonal X creases) */}
                <svg
                  viewBox="0 0 430 860"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {/* Left Triangle Fold */}
                  <polygon
                    points="0,20 215,430 0,840"
                    fill="rgba(255,251,242,0.52)"
                    stroke="#c89d28"
                    strokeOpacity="0.35"
                    strokeWidth="1.2"
                  />
                  {/* Right Triangle Fold */}
                  <polygon
                    points="430,20 215,430 430,840"
                    fill="rgba(244,232,208,0.58)"
                    stroke="#c89d28"
                    strokeOpacity="0.35"
                    strokeWidth="1.2"
                  />
                  {/* Bottom Triangle Fold */}
                  <polygon
                    points="0,860 215,418 430,860"
                    fill="rgba(250,242,226,0.78)"
                    stroke="#b98e23"
                    strokeOpacity="0.45"
                    strokeWidth="1.4"
                  />
                </svg>

                {/* Top Triangular Flap (Smoothly flips open upside on click!) */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={
                    stage === "flap-opening"
                      ? { rotateX: 170, y: -18 }
                      : { rotateX: 0, y: 0 }
                  }
                  transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
                  style={{
                    transformOrigin: "top center",
                    transformStyle: "preserve-3d",
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[53%] z-10"
                >
                  <svg
                    viewBox="0 0 430 456"
                    preserveAspectRatio="none"
                    className="h-full w-full drop-shadow-[0_14px_24px_rgba(92,68,14,0.28)]"
                  >
                    <defs>
                      <linearGradient id="topFlapGrad" x1="0" y1="0" x2="0.6" y2="1">
                        <stop offset="0%" stopColor="#fffdf8" />
                        <stop offset="65%" stopColor="#f2e4c7" />
                        <stop offset="100%" stopColor="#dfc696" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 0 0 L 430 0 L 240 416 Q 215 452 190 416 Z"
                      fill="url(#topFlapGrad)"
                      stroke="#c89d28"
                      strokeOpacity="0.55"
                      strokeWidth="1.4"
                    />
                  </svg>
                </motion.div>

                {/* Center Clickable Oval Wax Seal ("A & S") */}
                <motion.div
                  animate={
                    stage === "flap-opening"
                      ? { scale: 0.85, opacity: 0, y: -30 }
                      : { scale: 1, opacity: 1, y: 0 }
                  }
                  transition={{ duration: 0.45 }}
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
                    className="mt-5 rounded-full bg-[var(--emerald-deep)]/80 backdrop-blur-sm border border-[var(--gold-bright)]/40 px-4 py-1.5 text-[10px] uppercase tracking-[0.3em] text-[var(--gold-bright)] shadow-md"
                  >
                    Tap Seal to Open
                  </motion.p>
                </motion.div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
