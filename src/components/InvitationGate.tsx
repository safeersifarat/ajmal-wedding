"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { WEDDING_DATA } from "@/data/wedding";
import { GoldDustCanvas } from "./GoldDustCanvas";
import { RubElHizb } from "./IslamicOrnament";

export function InvitationGate({
  isOpen,
  onOpen,
}: {
  isOpen: boolean;
  onOpen: () => void;
}) {
  const [opening, setOpening] = useState(false);

  const handleEnter = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpen();
      setOpening(false);
    }, 900);
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="invitation-gate"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: "easeOut" } }}
          className="fixed inset-0 z-50 overflow-hidden bg-[var(--emerald-deep)] flex items-center justify-center"
        >
          <GoldDustCanvas count={55} />

          {/* Left Mashrabiya Gate Panel */}
          <motion.div
            animate={
              opening
                ? { x: "-100%", opacity: 0.4 }
                : { x: "0%", opacity: 1 }
            }
            transition={{ duration: 0.95, ease: [0.77, 0, 0.175, 1] }}
            className="absolute inset-y-0 left-0 w-1/2 bg-[var(--emerald-deep)] mashrabiya-pattern-dark border-r border-[var(--gold-bright)]/35 shadow-[inset_-30px_0_70px_rgba(0,0,0,0.5)]"
          />

          {/* Right Mashrabiya Gate Panel */}
          <motion.div
            animate={
              opening
                ? { x: "100%", opacity: 0.4 }
                : { x: "0%", opacity: 1 }
            }
            transition={{ duration: 0.95, ease: [0.77, 0, 0.175, 1] }}
            className="absolute inset-y-0 right-0 w-1/2 bg-[var(--emerald-deep)] mashrabiya-pattern-dark border-l border-[var(--gold-bright)]/35 shadow-[inset_30px_0_70px_rgba(0,0,0,0.5)]"
          />

          {/* Center Wax Seal & Royal Invitation Card */}
          <motion.div
            animate={
              opening
                ? { scale: 1.12, opacity: 0 }
                : { scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-4 max-w-lg w-full text-center px-8 py-12 rounded-t-[999px] rounded-b-3xl border border-[var(--gold-bright)]/40 bg-[var(--emerald)]/85 backdrop-blur-md shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
          >
            {/* Inner Gold Hairline Arch */}
            <div className="pointer-events-none absolute inset-3 rounded-t-[999px] rounded-b-2xl border border-[var(--gold-bright)]/25" />

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.7 }}
              className="font-arabic text-2xl sm:text-3xl text-[var(--gold-bright)] tracking-wide"
            >
              {WEDDING_DATA.bismillahArabic}
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="mt-2 text-[11px] uppercase tracking-[0.3em] text-[var(--ivory-soft)]/70"
            >
              {WEDDING_DATA.bismillahTranslit}
            </motion.p>

            {/* Spinning Geometric Star Seal */}
            <div className="relative mx-auto my-7 flex h-28 w-28 items-center justify-center">
              <div className="absolute inset-0 text-[var(--gold-bright)]/80">
                <RubElHizb className="w-28 h-28" spin />
              </div>
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[var(--gold-bright)]/70 bg-gradient-to-br from-[#e9cc72] via-[#c89d28] to-[#8d6912] shadow-[0_0_30px_rgba(236,209,120,0.45)]">
                <span className="font-serif text-xl font-bold tracking-wider text-[var(--emerald-deep)]">
                  {WEDDING_DATA.couple.monogram}
                </span>
              </div>
            </div>

            <p className="text-xs uppercase tracking-[0.35em] text-[var(--gold-bright)]/85">
              Royal Wedding Invitation
            </p>

            <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[var(--ivory)] tracking-wide">
              {WEDDING_DATA.couple.groomFull}
              <span className="block font-script text-3xl text-[var(--gold-bright)] my-1">
                &amp;
              </span>
              {WEDDING_DATA.couple.brideFull}
            </h1>

            <p className="mt-4 text-xs sm:text-sm text-[var(--ivory-soft)]/75">
              {WEDDING_DATA.hero.dateDisplay} · {WEDDING_DATA.hero.hijriDateDisplay}
            </p>

            <motion.button
              type="button"
              onClick={handleEnter}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="mt-8 inline-flex items-center gap-3 rounded-full border border-[var(--gold-bright)]/70 bg-gradient-to-r from-[#b8891c] via-[#e4c15a] to-[#b8891c] px-8 py-3.5 text-xs uppercase tracking-[0.28em] font-semibold text-[var(--emerald-deep)] shadow-[0_12px_35px_rgba(236,209,120,0.3)] hover:shadow-[0_14px_45px_rgba(236,209,120,0.5)] transition-all cursor-pointer"
            >
              <span>Open Invitation</span>
              <span aria-hidden="true">✦</span>
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
