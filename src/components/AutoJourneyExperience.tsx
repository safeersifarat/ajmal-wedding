"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  HeartHandshake,
  Images,
  MapPin,
  Pause,
  Play,
  Send,
  Sparkles,
} from "lucide-react";
import { WEDDING_DATA, type DuaWish } from "@/data/wedding";
import { RomanticBackdropStage } from "./RomanticBackdropStage";
import { CelebrationSheets, type SheetType } from "./CelebrationSheets";

const STORAGE_KEY = "ajmal-sulthana-duas-only-v1";
const DUA_EVENT = "ajmal-sulthana-duas-only-updated";

let cachedRaw: string | null = null;
let cachedParsed: DuaWish[] = WEDDING_DATA.initialDuas;

function getDuasSnapshot(): DuaWish[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = WEDDING_DATA.initialDuas;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as DuaWish[];
    cachedParsed =
      Array.isArray(parsed) && parsed.length > 0
        ? parsed
        : WEDDING_DATA.initialDuas;
    return cachedParsed;
  } catch {
    return WEDDING_DATA.initialDuas;
  }
}

function getServerDuasSnapshot(): DuaWish[] {
  return WEDDING_DATA.initialDuas;
}

function subscribeDuas(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(DUA_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(DUA_EVENT, callback);
  };
}

const CHAPTERS = [
  { id: 0, num: "01", name: "The Beginning", anchor: 0.0 },
  { id: 1, num: "02", name: "Sacred Verse", anchor: 0.25 },
  { id: 2, num: "03", name: "Our Families", anchor: 0.48 },
  { id: 3, num: "04", name: "Celebrations", anchor: 0.7 },
  { id: 4, num: "05", name: "Send a Dua", anchor: 0.92 },
];

const JOURNEY_DURATION_SEC = 34;

function getTimeLeft(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function chapterFromProgress(p: number) {
  if (p < 0.2) return 0;
  if (p < 0.42) return 1;
  if (p < 0.64) return 2;
  if (p < 0.85) return 3;
  return 4;
}

export function AutoJourneyExperience({
  active,
  onReplayGate,
}: {
  active: boolean;
  onReplayGate: () => void;
}) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [activeSheet, setActiveSheet] = useState<SheetType>(null);
  const [quickDua, setQuickDua] = useState("");
  const [quickSent, setQuickSent] = useState(false);
  const [countdown, setCountdown] = useState<ReturnType<
    typeof getTimeLeft
  > | null>(null);

  const duas = useSyncExternalStore(
    subscribeDuas,
    getDuasSnapshot,
    getServerDuasSnapshot
  );

  // Continuous progress refs (60fps without React re-renders)
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const resumeTimerRef = useRef<number | null>(null);
  const lastTouchYRef = useRef<number | null>(null);

  const activeSheetRef = useRef<SheetType>(null);
  const manuallyPausedRef = useRef(false);
  const isAutoPlayingRef = useRef(true);

  useEffect(() => {
    activeSheetRef.current = activeSheet;
  }, [activeSheet]);

  useEffect(() => {
    manuallyPausedRef.current = manuallyPaused;
  }, [manuallyPaused]);

  useEffect(() => {
    isAutoPlayingRef.current = isAutoPlaying;
  }, [isAutoPlaying]);

  // Live countdown ticker
  useEffect(() => {
    const update = () =>
      setCountdown(getTimeLeft(WEDDING_DATA.hero.targetIsoDate));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const clearResumeTimer = useCallback(() => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  // Schedule gentle resume 5 seconds after user stops intervening
  const scheduleAutoResume = useCallback(() => {
    clearResumeTimer();
    resumeTimerRef.current = window.setTimeout(() => {
      if (
        !manuallyPausedRef.current &&
        !activeSheetRef.current &&
        progressRef.current < 0.995
      ) {
        isAutoPlayingRef.current = true;
        setIsAutoPlaying(true);
      }
    }, 5000);
  }, [clearResumeTimer]);

  const handleUserIntervention = useCallback(
    (deltaProgress: number) => {
      if (activeSheetRef.current) return;
      isAutoPlayingRef.current = false;
      setIsAutoPlaying(false);

      const next = Math.min(
        1,
        Math.max(0, targetProgressRef.current + deltaProgress)
      );
      targetProgressRef.current = next;
      scheduleAutoResume();
    },
    [scheduleAutoResume]
  );

  const jumpToChapter = useCallback(
    (chapterIndex: number) => {
      const ch = CHAPTERS[chapterIndex];
      if (!ch) return;
      isAutoPlayingRef.current = false;
      setIsAutoPlaying(false);
      targetProgressRef.current = ch.anchor;
      setActiveChapter(chapterIndex);
      scheduleAutoResume();
    },
    [scheduleAutoResume]
  );

  const toggleManualPlayPause = () => {
    clearResumeTimer();
    if (manuallyPaused || !isAutoPlaying) {
      setManuallyPaused(false);
      manuallyPausedRef.current = false;
      if (progressRef.current >= 0.99) {
        progressRef.current = 0;
        targetProgressRef.current = 0;
      }
      isAutoPlayingRef.current = true;
      setIsAutoPlaying(true);
    } else {
      setManuallyPaused(true);
      manuallyPausedRef.current = true;
      isAutoPlayingRef.current = false;
      setIsAutoPlaying(false);
    }
  };

  // Main 60fps auto-scroll + smooth scrub interpolation loop
  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (
        isAutoPlayingRef.current &&
        !manuallyPausedRef.current &&
        !activeSheetRef.current
      ) {
        if (targetProgressRef.current < 1) {
          targetProgressRef.current = Math.min(
            1,
            targetProgressRef.current + dt / JOURNEY_DURATION_SEC
          );
        } else {
          // Gently stop at final Dua chapter
          isAutoPlayingRef.current = false;
          setIsAutoPlaying(false);
        }
      }

      // Smooth LERP toward targetProgress
      const diff = targetProgressRef.current - progressRef.current;
      progressRef.current += diff * 0.12;
      if (Math.abs(diff) < 0.0005) {
        progressRef.current = targetProgressRef.current;
      }

      const p = progressRef.current;

      // Update thin bottom gold progress bar directly (0 re-renders)
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      const nextChap = chapterFromProgress(p);
      setActiveChapter((prev) => (prev === nextChap ? prev : nextChap));

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      clearResumeTimer();
    };
  }, [active, clearResumeTimer]);

  // Add Dua helper (no name/email/RSVP)
  const addDua = (message: string) => {
    const newWish: DuaWish = {
      id: `dua-${Date.now()}`,
      message,
    };
    const updated = [newWish, ...duas];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(DUA_EVENT));
    } catch {
      // Ignore storage write error
    }
  };

  const handleQuickDuaSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = quickDua.trim();
    if (!cleaned) return;

    addDua(cleaned);
    setQuickDua("");
    setQuickSent(true);

    confetti({
      particleCount: 70,
      spread: 85,
      origin: { y: 0.55 },
      colors: ["#FFF6D1", "#E5C358", "#C89D28", "#0C2E26"],
      disableForReducedMotion: true,
    });

    window.setTimeout(() => setQuickSent(false), 3200);
  };

  const pad = (n: number | undefined) =>
    n === undefined ? "--" : String(n).padStart(2, "0");

  if (!active) return null;

  const currentChapterInfo = CHAPTERS[activeChapter] ?? CHAPTERS[0];

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[var(--emerald-deep)] mashrabiya-pattern-dark overflow-hidden"
      style={{ height: "100dvh" }}
    >
      {/* Mobile-First 9:16 Stage (edge-to-edge on mobile, centered phone theater on desktop) */}
      <div
        onWheel={(e) => {
          handleUserIntervention(e.deltaY * 0.00055);
        }}
        onTouchStart={(e) => {
          lastTouchYRef.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchMove={(e) => {
          if (lastTouchYRef.current === null || activeSheetRef.current) return;
          const y = e.touches[0]?.clientY ?? lastTouchYRef.current;
          const dy = lastTouchYRef.current - y;
          lastTouchYRef.current = y;
          if (Math.abs(dy) > 1) {
            handleUserIntervention(dy * 0.0014);
          }
        }}
        onTouchEnd={() => {
          lastTouchYRef.current = null;
        }}
        className="relative h-full w-full sm:h-[min(94dvh,860px)] sm:w-[min(92vw,440px)] sm:rounded-[2.25rem] sm:border sm:border-[var(--gold-bright)]/45 overflow-hidden shadow-[0_32px_95px_rgba(0,0,0,0.68)] select-none"
      >
        {/* Background Romantic Couple Scenes + Floating Gold Dust */}
        <RomanticBackdropStage progressRef={progressRef} active={active} />

        {/* ================================================================
            TOP MOBILE HUD
           ================================================================ */}
        <header className="relative z-30 flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <span className="font-serif text-xl font-semibold tracking-wider text-[var(--gold-bright)]">
              {WEDDING_DATA.couple.monogram}
            </span>
            <button
              type="button"
              onClick={toggleManualPlayPause}
              title={isAutoPlaying ? "Pause auto-scroll" : "Resume auto-scroll"}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold-bright)]/35 bg-black/35 backdrop-blur-sm px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--ivory)] hover:bg-black/55 cursor-pointer touch-manipulation"
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-2.5 h-2.5 text-[var(--gold-bright)]" />
                  <span>Auto</span>
                </>
              ) : (
                <>
                  <Play className="w-2.5 h-2.5 text-[var(--gold-bright)]" />
                  <span>Paused</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onReplayGate}
              title="Replay Envelope Seal"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--gold-bright)]/35 bg-black/35 backdrop-blur-sm px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[var(--gold-bright)] hover:bg-black/55 cursor-pointer touch-manipulation"
            >
              <Sparkles className="w-3 h-3" />
              <span>Seal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSheet("dua");
                isAutoPlayingRef.current = false;
                setIsAutoPlaying(false);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#b8891c] via-[#e4c15a] to-[#b8891c] px-3 py-1 text-[10px] uppercase tracking-[0.18em] font-semibold text-[var(--emerald-deep)] shadow-md cursor-pointer touch-manipulation"
            >
              <HeartHandshake className="w-3 h-3" />
              <span>Send Dua</span>
            </button>
          </div>
        </header>

        {/* ================================================================
            UPPER SAFE-ZONE FLOATING CHAPTERS (Details ABOVE Romantic Couple)
           ================================================================ */}
        <div className="relative z-20 px-5 pt-2 sm:pt-4 max-h-[56%] flex flex-col items-center text-center">
          <AnimatePresence mode="wait">
            {/* CHAPTER 01: BISMILLAH & COUPLE HERO */}
            {activeChapter === 0 && (
              <motion.article
                key="ch-0"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-sm"
              >
                <p className="font-arabic text-2xl text-[var(--gold-bright)] drop-shadow">
                  {WEDDING_DATA.bismillahArabic}
                </p>
                <p className="mt-1.5 text-[10px] uppercase tracking-[0.26em] text-[var(--ivory-soft)]/80">
                  With the blessings of Allah (SWT) &amp; our families
                </p>

                <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-white drop-shadow">
                  <span className="text-gold-shimmer">
                    {WEDDING_DATA.couple.groomFull}
                  </span>
                  <span className="mx-2 font-script text-3xl text-[var(--gold-bright)]">
                    &amp;
                  </span>
                  <span className="block text-gold-shimmer">
                    {WEDDING_DATA.couple.brideFull}
                  </span>
                </h1>

                <div className="mt-4 inline-flex flex-col items-center gap-1 rounded-2xl border border-[var(--gold-bright)]/35 bg-black/35 backdrop-blur-md px-4 py-2.5 text-xs text-[var(--ivory)]">
                  <span className="font-medium tracking-wide text-[var(--gold-bright)]">
                    {WEDDING_DATA.hero.dateDisplay} ·{" "}
                    {WEDDING_DATA.hero.hijriDateDisplay}
                  </span>
                  <span className="text-[11px] text-[var(--ivory-soft)]/85 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[var(--gold-bright)]" />
                    {WEDDING_DATA.hero.locationDisplay}
                  </span>
                </div>
              </motion.article>
            )}

            {/* CHAPTER 02: SACRED VERSE & LIVE COUNTDOWN */}
            {activeChapter === 1 && (
              <motion.article
                key="ch-1"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-sm rounded-3xl border border-[var(--gold-bright)]/35 bg-black/42 backdrop-blur-md p-5 shadow-xl"
              >
                <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--gold-bright)]">
                  {WEDDING_DATA.quranVerse.reference}
                </p>
                <p
                  dir="rtl"
                  className="mt-2 font-arabic text-lg leading-relaxed text-[var(--gold-bright)]"
                >
                  {WEDDING_DATA.quranVerse.arabic}
                </p>
                <p className="mt-2 font-serif italic text-sm text-[var(--ivory-soft)]/90 leading-snug">
                  &ldquo;{WEDDING_DATA.quranVerse.translation}&rdquo;
                </p>

                <div className="mt-4 grid grid-cols-4 gap-2">
                  {[
                    { val: pad(countdown?.days), label: "Days" },
                    { val: pad(countdown?.hours), label: "Hrs" },
                    { val: pad(countdown?.minutes), label: "Min" },
                    { val: pad(countdown?.seconds), label: "Sec" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[var(--gold-bright)]/30 bg-[var(--emerald-deep)]/75 py-2 px-1"
                    >
                      <p className="font-serif text-xl font-semibold text-[var(--gold-bright)] tabular-nums">
                        {item.val}
                      </p>
                      <p className="text-[9px] uppercase tracking-[0.2em] text-[var(--ivory-soft)]/70">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.article>
            )}

            {/* CHAPTER 03: TWO FAMILIES, ONE DUA */}
            {activeChapter === 2 && (
              <motion.article
                key="ch-2"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-sm rounded-3xl border border-[var(--gold-bright)]/35 bg-black/45 backdrop-blur-md p-5 shadow-xl"
              >
                <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--gold-bright)]">
                  Written in Qadr
                </p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-white">
                  Two Families, One Prayer
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs">
                  <div className="rounded-2xl border border-[var(--gold-bright)]/25 bg-white/10 p-3">
                    <p className="font-serif text-lg text-[var(--gold-bright)] font-semibold">
                      {WEDDING_DATA.couple.groomFull}
                    </p>
                    <p className="text-[var(--ivory-soft)]/80">
                      {WEDDING_DATA.couple.groomParents}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--gold-bright)]/25 bg-white/10 p-3">
                    <p className="font-serif text-lg text-[var(--gold-bright)] font-semibold">
                      {WEDDING_DATA.couple.brideFull}
                    </p>
                    <p className="text-[var(--ivory-soft)]/80">
                      {WEDDING_DATA.couple.brideParents}
                    </p>
                  </div>
                </div>
              </motion.article>
            )}

            {/* CHAPTER 04: THREE NIGHTS OF BARAKAH */}
            {activeChapter === 3 && (
              <motion.article
                key="ch-3"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-sm rounded-3xl border border-[var(--gold-bright)]/35 bg-black/48 backdrop-blur-md p-5 shadow-xl"
              >
                <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--gold-bright)]">
                  Wedding Celebrations
                </p>
                <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-white">
                  Three Nights of Barakah
                </h2>

                <div className="mt-3.5 space-y-2 text-left">
                  {WEDDING_DATA.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--gold-bright)]/25 bg-white/10 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="font-serif text-base font-semibold text-[var(--gold-bright)]">
                          {ev.title}
                        </p>
                        <p className="text-[11px] text-[var(--ivory-soft)]/80">
                          {ev.date} · {ev.time}
                        </p>
                      </div>
                      <span className="font-arabic text-base text-[var(--gold-bright)]/85">
                        {ev.arabicTitle}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet("events");
                      isAutoPlayingRef.current = false;
                      setIsAutoPlaying(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold-bright)] px-4 py-2 text-[10px] uppercase tracking-[0.2em] font-semibold text-[var(--emerald-deep)] cursor-pointer touch-manipulation"
                  >
                    <CalendarDays className="w-3.5 h-3.5" />
                    <span>Itinerary &amp; Maps</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet("gallery");
                      isAutoPlayingRef.current = false;
                      setIsAutoPlaying(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold-bright)]/50 px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] font-semibold text-[var(--gold-bright)] cursor-pointer touch-manipulation"
                  >
                    <Images className="w-3.5 h-3.5" />
                    <span>Gallery</span>
                  </button>
                </div>
              </motion.article>
            )}

            {/* CHAPTER 05: BLESSINGS & DUAS ONLY (Single Text Field!) */}
            {activeChapter === 4 && (
              <motion.article
                key="ch-4"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-sm rounded-3xl border border-[var(--gold-bright)]/40 bg-black/52 backdrop-blur-md p-5 shadow-xl"
              >
                <p className="font-arabic text-xl text-[var(--gold-bright)]">
                  بَارَكَ ٱللَّٰهُ لَكُمَا
                </p>
                <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-white">
                  Bless the Couple
                </h2>
                <p className="mt-1 text-xs text-[var(--ivory-soft)]/80">
                  Leave a sincere Dua for Ajmal &amp; Sulthana.
                </p>

                <form
                  onSubmit={handleQuickDuaSubmit}
                  className="mt-3.5 space-y-2.5"
                >
                  <textarea
                    rows={2}
                    required
                    maxLength={400}
                    value={quickDua}
                    onChange={(e) => {
                      setQuickDua(e.target.value);
                      isAutoPlayingRef.current = false;
                      setIsAutoPlaying(false);
                    }}
                    placeholder="Write your Dua or blessing here..."
                    className="w-full rounded-2xl border border-[var(--gold-bright)]/45 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder:text-[var(--ivory-soft)]/50 focus:border-[var(--gold-bright)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#b8891c] via-[#e4c15a] to-[#b8891c] py-2.5 text-[11px] uppercase tracking-[0.22em] font-semibold text-[var(--emerald-deep)] shadow-md cursor-pointer touch-manipulation"
                  >
                    {quickSent ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Dua Sent — JazakAllahu Khayran!</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Dua</span>
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-3 flex items-center justify-center gap-4 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet("dua");
                      isAutoPlayingRef.current = false;
                      setIsAutoPlaying(false);
                    }}
                    className="text-[var(--gold-bright)] underline underline-offset-4 cursor-pointer"
                  >
                    Read Wall of Duas ({duas.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet("events");
                      isAutoPlayingRef.current = false;
                      setIsAutoPlaying(false);
                    }}
                    className="text-[var(--ivory-soft)]/85 underline underline-offset-4 cursor-pointer"
                  >
                    Events &amp; Venue
                  </button>
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>

        {/* ================================================================
            RIGHT-EDGE CHAPTER NAVIGATION DOTS
           ================================================================ */}
        <nav
          aria-label="Story chapters"
          className="absolute right-3 top-1/2 -translate-y-1/2 z-30 flex flex-col items-end gap-2.5"
        >
          {CHAPTERS.map((ch, idx) => {
            const isCurrent = activeChapter === idx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(idx)}
                aria-label={ch.name}
                className="group flex items-center gap-1.5 py-0.5 cursor-pointer touch-manipulation"
              >
                <span
                  className={`text-[9px] font-medium tracking-wider transition-opacity ${
                    isCurrent
                      ? "opacity-100 text-[var(--gold-bright)]"
                      : "opacity-45 text-[var(--ivory)]"
                  }`}
                >
                  {ch.num}
                </span>
                <span
                  className={`block rounded-full transition-all ${
                    isCurrent
                      ? "h-4 w-1.5 bg-[var(--gold-bright)] shadow-[0_0_8px_rgba(236,209,120,0.8)]"
                      : "h-1.5 w-1.5 bg-white/40 group-hover:bg-[var(--gold-bright)]/70"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* ================================================================
            BOTTOM FOOTER & GOLD PROGRESS LINE
           ================================================================ */}
        <footer className="absolute inset-x-0 bottom-0 z-30 px-4 pb-4 pt-6 bg-gradient-to-t from-black/75 via-black/35 to-transparent">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-serif font-semibold text-[var(--gold-bright)]">
                {currentChapterInfo.num}
              </span>
              <span className="truncate text-[11px] uppercase tracking-[0.2em] text-[var(--ivory)]">
                {currentChapterInfo.name}
              </span>
            </div>

            <span className="hidden xs:inline text-[10px] text-[var(--ivory-soft)]/70">
              {isAutoPlaying
                ? "Auto-unfolding"
                : manuallyPaused
                ? "Paused"
                : "Resuming in 5s..."}
            </span>

            <button
              type="button"
              onClick={() => {
                if (activeChapter < CHAPTERS.length - 1) {
                  jumpToChapter(activeChapter + 1);
                } else {
                  jumpToChapter(0);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold-bright)]/45 bg-black/45 backdrop-blur-sm px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[var(--gold-bright)] cursor-pointer touch-manipulation"
            >
              {activeChapter < CHAPTERS.length - 1 ? (
                <>
                  <span>Next</span>
                  <ArrowDown className="w-3 h-3" />
                </>
              ) : (
                <>
                  <span>Top</span>
                  <ArrowUp className="w-3 h-3" />
                </>
              )}
            </button>
          </div>

          {/* Thin 24k Gold Progress Bar */}
          <div
            className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/15"
            aria-hidden="true"
          >
            <span
              ref={progressBarRef}
              style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
              className="block h-full w-full bg-gradient-to-r from-[var(--gold-deep)] via-[var(--gold-bright)] to-[var(--gold)]"
            />
          </div>
        </footer>

        {/* Bottom-Sheet Modals (Duas, Full Events, Gallery) */}
        <CelebrationSheets
          activeSheet={activeSheet}
          onClose={() => {
            setActiveSheet(null);
            if (!manuallyPausedRef.current) {
              scheduleAutoResume();
            }
          }}
          duas={duas}
          onAddDua={addDua}
        />
      </div>
    </div>
  );
}
