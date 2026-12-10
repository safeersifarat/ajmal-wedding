"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { CalendarDays, MapPin, ChevronDown } from "lucide-react";
import { WEDDING_DATA } from "@/data/wedding";
import { GoldDustCanvas } from "./GoldDustCanvas";
import { ArabesqueDivider, HangingLantern } from "./IslamicOrnament";

export function HeroSection({ gateOpened }: { gateOpened: boolean }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 35]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[100dvh] overflow-hidden bg-[var(--ivory)] mashrabiya-pattern-light pt-24 pb-16 sm:pt-32 sm:pb-24"
    >
      {/* Subtle Ambient Gold Radial Glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[540px] w-[860px] rounded-full bg-[radial-gradient(circle,rgba(236,209,120,0.28)_0%,rgba(200,157,40,0.08)_45%,transparent_75%)] blur-2xl"
        aria-hidden="true"
      />

      <GoldDustCanvas count={32} />

      {/* Hanging Moroccan Brass Lanterns */}
      <HangingLantern
        className="hidden lg:block absolute top-14 left-10 xl:left-20 z-10"
        delay={0}
        height={165}
      />
      <HangingLantern
        className="hidden xl:block absolute top-8 left-32 z-10 opacity-75"
        delay={1.1}
        height={125}
      />
      <HangingLantern
        className="hidden lg:block absolute top-14 right-10 xl:right-20 z-10"
        delay={0.6}
        height={165}
      />
      <HangingLantern
        className="hidden xl:block absolute top-8 right-32 z-10 opacity-75"
        delay={1.6}
        height={125}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left / Center Invitation Typography */}
          <motion.div
            style={{ y: textY }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={gateOpened ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.1 }}
            >
              <p className="font-arabic text-3xl sm:text-4xl text-[var(--gold-deep)]">
                {WEDDING_DATA.bismillahArabic}
              </p>
              <p className="mt-1.5 text-[11px] uppercase tracking-[0.32em] text-[var(--ink-muted)]">
                {WEDDING_DATA.bismillahMeaning}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scaleX: 0.7 }}
              animate={gateOpened ? { opacity: 1, scaleX: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="my-6 flex lg:justify-start justify-center"
            >
              <ArabesqueDivider />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={gateOpened ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="mx-auto lg:mx-0 max-w-xl text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]"
            >
              {WEDDING_DATA.hero.invitationLine}
            </motion.p>

            {/* Couple Grand Names */}
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={gateOpened ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7"
            >
              <p className="text-xs uppercase tracking-[0.26em] text-[var(--gold-deep)] font-medium">
                {WEDDING_DATA.couple.groomParents}
              </p>
              <h1 className="mt-1 font-serif text-5xl sm:text-6xl xl:text-7xl font-semibold tracking-tight text-[var(--emerald-deep)]">
                <span className="text-gold-shimmer">
                  {WEDDING_DATA.couple.groomFull}
                </span>
              </h1>

              <div className="my-2 flex items-center justify-center lg:justify-start gap-4">
                <span className="h-px w-10 bg-[var(--gold)]/50" />
                <span className="font-script text-4xl sm:text-5xl text-[var(--gold)]">
                  &amp;
                </span>
                <span className="h-px w-10 bg-[var(--gold)]/50" />
              </div>

              <h1 className="font-serif text-5xl sm:text-6xl xl:text-7xl font-semibold tracking-tight text-[var(--emerald-deep)]">
                <span className="text-gold-shimmer">
                  {WEDDING_DATA.couple.brideFull}
                </span>
              </h1>
              <p className="mt-2 text-xs uppercase tracking-[0.26em] text-[var(--gold-deep)] font-medium">
                {WEDDING_DATA.couple.brideParents}
              </p>
            </motion.div>

            {/* Date & Venue Pills */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={gateOpened ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.65 }}
              className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--gold)]/40 bg-white/75 backdrop-blur-sm px-4 py-2 text-xs sm:text-sm text-[var(--emerald-deep)] shadow-sm">
                <CalendarDays className="w-4 h-4 text-[var(--gold)]" />
                <span className="font-medium">
                  {WEDDING_DATA.hero.dateDisplay}
                </span>
                <span className="text-[var(--gold-deep)]">•</span>
                <span className="text-[var(--ink-muted)]">
                  {WEDDING_DATA.hero.hijriDateDisplay}
                </span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/40 bg-white/75 backdrop-blur-sm px-4 py-2 text-xs sm:text-sm text-[var(--emerald-deep)] shadow-sm">
                <MapPin className="w-4 h-4 text-[var(--gold)]" />
                <span>{WEDDING_DATA.hero.locationDisplay}</span>
              </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={gateOpened ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="mt-8 sm:mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4"
            >
              <a
                href="#rsvp"
                className="text-center rounded-full bg-gradient-to-r from-[var(--emerald-deep)] via-[var(--emerald)] to-[var(--emerald-deep)] border border-[var(--gold)]/60 px-8 py-3.5 text-xs uppercase tracking-[0.24em] font-semibold text-[var(--gold-bright)] shadow-[0_14px_32px_rgba(7,29,24,0.2)] hover:brightness-110 transition-all touch-manipulation"
              >
                Confirm Attendance
              </a>
              <a
                href="#events"
                className="text-center rounded-full border border-[var(--gold)]/55 bg-white/65 px-7 py-3.5 text-xs uppercase tracking-[0.24em] font-semibold text-[var(--emerald-deep)] hover:bg-[var(--gold)]/10 transition-all touch-manipulation"
              >
                View Celebrations
              </a>
            </motion.div>
          </motion.div>

          {/* Right Arch-Framed Royal Palace Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={gateOpened ? { opacity: 1, scale: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative mx-auto max-w-md w-full"
          >
            {/* Outer Gold Halo */}
            <div className="relative p-3 sm:p-4 rounded-t-[999px] rounded-b-3xl border border-[var(--gold)]/55 bg-gradient-to-b from-white/90 via-[var(--ivory-soft)]/70 to-white/85 shadow-[0_30px_80px_rgba(141,105,18,0.18)]">
              <div className="relative overflow-hidden rounded-t-[999px] rounded-b-2xl border border-[var(--gold)]/45 aspect-[3/4]">
                <motion.img
                  style={{ y: imageY }}
                  src={WEDDING_DATA.hero.heroImage}
                  alt="Opulent Arabian white marble and gold wedding archway"
                  className="h-[112%] w-full object-cover -mt-[6%]"
                />
                {/* Soft Bottom Scrim */}
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[var(--emerald-deep)]/85 via-[var(--emerald-deep)]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-5 px-5 text-center">
                  <p className="font-arabic text-xl text-[var(--gold-bright)]">
                    {WEDDING_DATA.couple.monogramArabic}
                  </p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.28em] text-[var(--ivory)]/90">
                    {WEDDING_DATA.couple.hashtag}
                  </p>
                </div>
              </div>
            </div>

            {/* Floating Decorative Seal */}
            <motion.div
              animate={{ y: [-5, 5, -5] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -bottom-5 -left-6 h-24 w-24 flex-col items-center justify-center rounded-full border border-[var(--gold)]/70 bg-[var(--emerald-deep)] text-center shadow-[0_12px_30px_rgba(7,29,24,0.3)]"
            >
              <span className="text-[9px] uppercase tracking-[0.25em] text-[var(--gold-bright)]/80">
                Save Date
              </span>
              <span className="font-serif text-xl font-bold text-[var(--ivory)]">
                27 Mar
              </span>
              <span className="text-[10px] text-[var(--gold-bright)]">
                2027
              </span>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Down Cue */}
        <motion.a
          href="#countdown"
          initial={{ opacity: 0 }}
          animate={gateOpened ? { opacity: 1 } : {}}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="mt-14 mx-auto flex w-fit flex-col items-center gap-1.5 text-[11px] uppercase tracking-[0.28em] text-[var(--gold-deep)] hover:text-[var(--emerald-deep)] transition-colors"
        >
          <span>Scroll to Celebrate</span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.span>
        </motion.a>
      </div>
    </section>
  );
}
