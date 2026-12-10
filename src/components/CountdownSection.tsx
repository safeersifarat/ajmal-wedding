"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { WEDDING_DATA } from "@/data/wedding";
import { GoldDustCanvas } from "./GoldDustCanvas";
import { ArabesqueDivider } from "./IslamicOrnament";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(targetIso: string): TimeLeft {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function AnimatedDigit({ value, label }: { value: string; label: string }) {
  return (
    <div className="relative flex flex-col items-center rounded-2xl border border-[var(--gold-bright)]/30 bg-[var(--emerald)]/70 backdrop-blur-md px-4 py-6 sm:px-7 sm:py-8 shadow-[0_18px_45px_rgba(0,0,0,0.35)]">
      <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-[var(--gold-bright)]/15" />
      <div className="relative h-12 sm:h-16 overflow-hidden flex items-center justify-center min-w-[62px] sm:min-w-[84px]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-4xl sm:text-6xl font-semibold text-[var(--gold-bright)] tabular-nums"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-2 text-[10px] sm:text-xs uppercase tracking-[0.28em] text-[var(--ivory-soft)]/75">
        {label}
      </span>
    </div>
  );
}

export function CountdownSection() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(getTimeLeft(WEDDING_DATA.hero.targetIsoDate));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const pad = (n: number | undefined) =>
    n === undefined ? "--" : String(n).padStart(2, "0");

  return (
    <section
      id="countdown"
      className="relative overflow-hidden bg-[var(--emerald-deep)] mashrabiya-pattern-dark py-24 sm:py-32 text-[var(--ivory)]"
    >
      <GoldDustCanvas count={38} />

      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[720px] rounded-full bg-[radial-gradient(circle,rgba(200,157,40,0.16)_0%,transparent_70%)] blur-2xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8 text-center">
        {/* Quranic Verse */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85 }}
          className="mx-auto max-w-3xl"
        >
          <p className="text-xs uppercase tracking-[0.34em] text-[var(--gold-bright)]/85">
            Sacred Verse
          </p>
          <p
            dir="rtl"
            className="mt-5 font-arabic text-2xl sm:text-4xl leading-loose text-[var(--gold-bright)]"
          >
            {WEDDING_DATA.quranVerse.arabic}
          </p>
          <p className="mt-5 font-serif italic text-lg sm:text-2xl leading-relaxed text-[var(--ivory-soft)]/90">
            &ldquo;{WEDDING_DATA.quranVerse.translation}&rdquo;
          </p>
          <p className="mt-3 text-xs uppercase tracking-[0.26em] text-[var(--gold-bright)]/75">
            — {WEDDING_DATA.quranVerse.reference} —
          </p>
        </motion.div>

        <ArabesqueDivider dark className="my-12" />

        {/* Countdown */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85, delay: 0.1 }}
        >
          <p className="text-xs uppercase tracking-[0.32em] text-[var(--gold-bright)]">
            Counting Down to The Nikah
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[var(--ivory)]">
            Until Forever Begins
          </h2>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 max-w-3xl mx-auto">
            <AnimatedDigit value={pad(timeLeft?.days)} label="Days" />
            <AnimatedDigit value={pad(timeLeft?.hours)} label="Hours" />
            <AnimatedDigit value={pad(timeLeft?.minutes)} label="Minutes" />
            <AnimatedDigit value={pad(timeLeft?.seconds)} label="Seconds" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
