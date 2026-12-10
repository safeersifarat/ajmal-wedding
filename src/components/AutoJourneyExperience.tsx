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
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { WEDDING_DATA, type DuaWish } from "@/data/wedding";
import { RomanticBackdropStage } from "./RomanticBackdropStage";
import { CelebrationSheets, type SheetType } from "./CelebrationSheets";
import { ArabesqueDivider } from "./IslamicOrnament";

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

// 4 Chapters: 3 synced over the 19s 3D couple video + Chapter 04 on the white cloud -> ivory canvas!
const CHAPTERS = [
  { id: 0, num: "01", name: "The Beginning", anchor: 0.0 },
  { id: 1, num: "02", name: "Sacred Verse", anchor: 0.29 },
  { id: 2, num: "03", name: "Our Families", anchor: 0.58 },
  { id: 3, num: "04", name: "Bless the Couple", anchor: 0.99 },
];

const FALLBACK_DURATION_SEC = 19.2;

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
  if (p < 0.28) return 0;
  if (p < 0.56) return 1;
  if (p < 0.92) return 2;
  // Wait for video clouds to fill & transition to static ivory before showing Bless the Couple
  if (p < 0.985) return -1;
  return 3;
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
  const [isMuted, setIsMuted] = useState(false);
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

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressRef = useRef(0);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const resumeTimerRef = useRef<number | null>(null);
  const lastTouchYRef = useRef<number | null>(null);

  const activeSheetRef = useRef<SheetType>(null);
  const manuallyPausedRef = useRef(false);
  const isAutoPlayingRef = useRef(true);
  const isMutedRef = useRef(false);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    activeSheetRef.current = activeSheet;
  }, [activeSheet]);

  useEffect(() => {
    manuallyPausedRef.current = manuallyPaused;
  }, [manuallyPaused]);

  useEffect(() => {
    isAutoPlayingRef.current = isAutoPlaying;
  }, [isAutoPlaying]);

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

  const playVideoSafely = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = isMutedRef.current;
    video.defaultMuted = isMutedRef.current;
    if (video.paused && !video.ended) {
      video.play().catch(() => {
        // Fallback to muted playback if browser blocks unmuted autoplay
        video.muted = true;
        isMutedRef.current = true;
        setIsMuted(true);
        video.play().catch(() => {});
      });
    }
  }, []);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const pauseVideoSafely = useCallback(() => {
    const video = videoRef.current;
    if (video && !video.paused) {
      video.pause();
    }
  }, []);

  // Start playing muted video immediately when user clicks "Enter Celebration"
  useEffect(() => {
    if (!active) return;
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      progressRef.current = 0;
      playVideoSafely();
    }
  }, [active, playVideoSafely]);

  // Schedule gentle resume 5 seconds after user stops intervening
  const scheduleAutoResume = useCallback(() => {
    clearResumeTimer();
    resumeTimerRef.current = window.setTimeout(() => {
      if (
        !manuallyPausedRef.current &&
        !activeSheetRef.current &&
        progressRef.current < 0.985
      ) {
        isAutoPlayingRef.current = true;
        setIsAutoPlaying(true);
        playVideoSafely();
      }
    }, 5000);
  }, [clearResumeTimer, playVideoSafely]);

  const seekProgress = useCallback((nextP: number) => {
    const clamped = Math.min(1, Math.max(0, nextP));
    progressRef.current = clamped;
    const video = videoRef.current;
    if (video) {
      const dur =
        video.duration && Number.isFinite(video.duration)
          ? video.duration
          : FALLBACK_DURATION_SEC;
      video.currentTime = Math.min(dur - 0.04, clamped * dur);
    }
    setActiveChapter(chapterFromProgress(clamped));
  }, []);

  const handleUserIntervention = useCallback(
    (deltaProgress: number) => {
      if (activeSheetRef.current) return;
      isAutoPlayingRef.current = false;
      setIsAutoPlaying(false);
      pauseVideoSafely();

      seekProgress(progressRef.current + deltaProgress);
      scheduleAutoResume();
    },
    [pauseVideoSafely, scheduleAutoResume, seekProgress]
  );

  const jumpToChapter = useCallback(
    (chapterIndex: number) => {
      const ch = CHAPTERS[chapterIndex];
      if (!ch) return;
      isAutoPlayingRef.current = false;
      setIsAutoPlaying(false);
      pauseVideoSafely();
      seekProgress(ch.anchor);
      scheduleAutoResume();
    },
    [pauseVideoSafely, scheduleAutoResume, seekProgress]
  );

  const toggleManualPlayPause = () => {
    clearResumeTimer();
    if (manuallyPaused || !isAutoPlaying) {
      setManuallyPaused(false);
      manuallyPausedRef.current = false;
      if (progressRef.current >= 0.985) {
        seekProgress(0);
      }
      isAutoPlayingRef.current = true;
      setIsAutoPlaying(true);
      playVideoSafely();
    } else {
      setManuallyPaused(true);
      manuallyPausedRef.current = true;
      isAutoPlayingRef.current = false;
      setIsAutoPlaying(false);
      pauseVideoSafely();
    }
  };

  const handleVideoEnded = useCallback(() => {
    progressRef.current = 1;
    isAutoPlayingRef.current = false;
    setIsAutoPlaying(false);
    setActiveChapter(3);
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = "scaleX(1)";
    }
  }, []);

  // Main 60fps sync loop reading video.currentTime -> progressRef & HUD
  useEffect(() => {
    if (!active) return;

    let rafId = 0;

    const tick = () => {
      const video = videoRef.current;
      if (video && isAutoPlayingRef.current && !activeSheetRef.current) {
        const dur =
          video.duration && Number.isFinite(video.duration)
            ? video.duration
            : FALLBACK_DURATION_SEC;
        const p = Math.min(1, Math.max(0, video.currentTime / dur));
        progressRef.current = p;
      }

      const p = progressRef.current;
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
  }, [active, clearResumeTimer, pauseVideoSafely]);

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

  const currentChapterInfo =
    activeChapter === -1
      ? CHAPTERS[2]
      : CHAPTERS[activeChapter] ?? CHAPTERS[0];
  const isIvoryStage = activeChapter === 3;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[var(--emerald-deep)] mashrabiya-pattern-dark overflow-hidden"
      style={{ height: "100dvh" }}
    >
      {/* Mobile-First 9:16 Stage */}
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
        className="relative h-full w-full sm:h-[min(94dvh,860px)] sm:w-[min(92vw,440px)] sm:rounded-[2.25rem] sm:border sm:border-[var(--gold-bright)]/45 overflow-hidden shadow-[0_32px_95px_rgba(0,0,0,0.68)] select-none flex flex-col"
      >
        {/* Muted 3D Couple Video + White Cloud-to-Ivory Finale Background */}
        <RomanticBackdropStage
          videoRef={videoRef}
          progressRef={progressRef}
          active={active}
          onVideoEnded={handleVideoEnded}
        />

        {/* ================================================================
            TOP MOBILE HUD (Blends seamlessly over both 3D video & Ivory stage)
           ================================================================ */}
        <header className="relative z-30 flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
          <div className="flex items-center gap-2">
            <span
              className={`font-serif text-xl font-semibold tracking-wider transition-colors duration-500 ${
                isIvoryStage
                  ? "text-[var(--emerald-deep)]"
                  : "text-[var(--emerald-deep)] drop-shadow-[0_1px_4px_rgba(255,255,255,0.8)]"
              }`}
            >
              {WEDDING_DATA.couple.monogram}
            </span>
            <button
              type="button"
              onClick={toggleManualPlayPause}
              title={isAutoPlaying ? "Pause playback" : "Play / Replay video"}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/45 bg-[var(--ivory)]/82 backdrop-blur-md px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[var(--emerald-deep)] shadow-sm hover:bg-white cursor-pointer touch-manipulation"
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-2.5 h-2.5 text-[var(--gold-deep)]" />
                  <span>Auto</span>
                </>
              ) : (
                <>
                  <Play className="w-2.5 h-2.5 text-[var(--gold-deep)]" />
                  <span>{isIvoryStage ? "Replay" : "Paused"}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute sound" : "Mute sound"}
              title={isMuted ? "Unmute sound" : "Mute sound"}
              className="inline-flex items-center justify-center rounded-full border border-[var(--gold)]/45 bg-[var(--ivory)]/82 backdrop-blur-md p-1.5 text-[var(--emerald-deep)] shadow-sm hover:bg-white cursor-pointer touch-manipulation"
            >
              {isMuted ? (
                <VolumeX className="w-3 h-3 text-[var(--ink-muted)]" />
              ) : (
                <Volume2 className="w-3 h-3 text-[var(--gold-deep)]" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onReplayGate}
              title="Replay Envelope Seal"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--gold)]/45 bg-[var(--ivory)]/82 backdrop-blur-md px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[var(--gold-deep)] shadow-sm hover:bg-white cursor-pointer touch-manipulation"
            >
              <Sparkles className="w-3 h-3" />
              <span>Seal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSheet("events");
                isAutoPlayingRef.current = false;
                setIsAutoPlaying(false);
                pauseVideoSafely();
              }}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[var(--emerald-deep)] via-[var(--emerald)] to-[var(--emerald-deep)] border border-[var(--gold)]/50 px-3 py-1 text-[10px] uppercase tracking-[0.16em] font-semibold text-[var(--gold-bright)] shadow-sm cursor-pointer touch-manipulation"
            >
              <CalendarDays className="w-3 h-3" />
              <span>Details</span>
            </button>
          </div>
        </header>

        {/* ================================================================
            CHAPTER CONTENT
            - Chapters 01–03 blend softly in top arch zone above 3D couple
            - Chapter 04 fills centered Warm Ivory (#fbf8f1) cloud finale!
           ================================================================ */}
        <div
          className={`relative z-20 flex-1 px-5 flex flex-col items-center text-center transition-all duration-700 ${
            isIvoryStage ? "justify-center pb-14" : "justify-start pt-1"
          }`}
        >
          <AnimatePresence mode="wait">
            {/* CHAPTER 01: BISMILLAH & COUPLE HERO (Top Arch Zone) */}
            {activeChapter === 0 && (
              <motion.article
                key="ch-0"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[340px] rounded-3xl border border-[var(--gold)]/45 bg-[var(--ivory)]/78 backdrop-blur-md px-4 py-3.5 shadow-[0_12px_36px_rgba(61,44,12,0.14)]"
              >
                <p className="font-arabic text-xl text-[var(--gold-deep)]">
                  {WEDDING_DATA.bismillahArabic}
                </p>
                <p className="mt-0.5 text-[9px] uppercase tracking-[0.24em] text-[var(--ink-muted)]">
                  With the blessings of Allah (SWT) &amp; our families
                </p>

                <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[var(--emerald-deep)] leading-tight">
                  <span className="text-gold-shimmer">
                    {WEDDING_DATA.couple.groomFull}
                  </span>
                  <span className="mx-1.5 font-script text-2xl text-[var(--gold)]">
                    &amp;
                  </span>
                  <span className="block text-gold-shimmer">
                    {WEDDING_DATA.couple.brideFull}
                  </span>
                </h1>

                <div className="mt-2 flex flex-col items-center gap-0.5 text-[11px] text-[var(--ink-muted)]">
                  <span className="font-semibold text-[var(--emerald-deep)]">
                    {WEDDING_DATA.hero.dateDisplay} ·{" "}
                    {WEDDING_DATA.hero.hijriDateDisplay}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px]">
                    <MapPin className="w-3 h-3 text-[var(--gold-deep)]" />
                    {WEDDING_DATA.hero.locationDisplay}
                  </span>
                </div>
              </motion.article>
            )}

            {/* CHAPTER 02: SACRED VERSE & COUNTDOWN (Top Arch Zone) */}
            {activeChapter === 1 && (
              <motion.article
                key="ch-1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[340px] rounded-3xl border border-[var(--gold)]/45 bg-[var(--ivory)]/80 backdrop-blur-md px-4 py-3.5 shadow-[0_12px_36px_rgba(61,44,12,0.16)]"
              >
                <p className="text-[9px] uppercase tracking-[0.28em] text-[var(--gold-deep)] font-semibold">
                  {WEDDING_DATA.quranVerse.reference}
                </p>
                <p
                  dir="rtl"
                  className="mt-1 font-arabic text-base leading-relaxed text-[var(--emerald-deep)]"
                >
                  {WEDDING_DATA.quranVerse.arabic}
                </p>
                <p className="mt-1 font-serif italic text-xs text-[var(--ink-muted)] leading-snug">
                  &ldquo;{WEDDING_DATA.quranVerse.translation}&rdquo;
                </p>

                <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                  {[
                    { val: pad(countdown?.days), label: "Days" },
                    { val: pad(countdown?.hours), label: "Hrs" },
                    { val: pad(countdown?.minutes), label: "Min" },
                    { val: pad(countdown?.seconds), label: "Sec" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[var(--gold)]/35 bg-white/85 py-1.5 px-1"
                    >
                      <p className="font-serif text-lg font-semibold text-[var(--emerald-deep)] tabular-nums">
                        {item.val}
                      </p>
                      <p className="text-[8px] uppercase tracking-[0.18em] text-[var(--gold-deep)]">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.article>
            )}

            {/* CHAPTER 03: TWO FAMILIES, ONE PRAYER (Top Arch Zone) */}
            {activeChapter === 2 && (
              <motion.article
                key="ch-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[340px] rounded-3xl border border-[var(--gold)]/45 bg-[var(--ivory)]/82 backdrop-blur-md px-4 py-3.5 shadow-[0_12px_36px_rgba(61,44,12,0.16)]"
              >
                <p className="text-[9px] uppercase tracking-[0.28em] text-[var(--gold-deep)] font-semibold">
                  Written in Qadr
                </p>
                <h2 className="mt-0.5 font-serif text-2xl font-semibold text-[var(--emerald-deep)]">
                  Two Families, One Prayer
                </h2>

                <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs">
                  <div className="rounded-2xl border border-[var(--gold)]/30 bg-white/80 px-3 py-2">
                    <p className="font-serif text-base text-[var(--emerald-deep)] font-semibold">
                      {WEDDING_DATA.couple.groomFull}
                    </p>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      {WEDDING_DATA.couple.groomParents}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--gold)]/30 bg-white/80 px-3 py-2">
                    <p className="font-serif text-base text-[var(--emerald-deep)] font-semibold">
                      {WEDDING_DATA.couple.brideFull}
                    </p>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      {WEDDING_DATA.couple.brideParents}
                    </p>
                  </div>
                </div>
              </motion.article>
            )}

            {/* CHAPTER 04: WHITE CLOUD -> STATIC IVORY FINALE — BLESS THE COUPLE (DUAS ONLY) */}
            {activeChapter === 3 && (
              <motion.article
                key="ch-3"
                initial={{ opacity: 0, scale: 0.96, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ delay: 0.25, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-sm rounded-3xl border border-[var(--gold)]/45 bg-white/88 backdrop-blur-md p-6 shadow-[0_24px_60px_rgba(141,105,18,0.15)]"
              >
                <p className="font-arabic text-2xl text-[var(--gold-deep)]">
                  بَارَكَ ٱللَّٰهُ لَكُمَا
                </p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-[var(--emerald-deep)]">
                  Bless the Couple
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Leave a heartfelt Dua for {WEDDING_DATA.couple.groomFirst}{" "}
                  &amp; {WEDDING_DATA.couple.brideFirst}.
                </p>

                <ArabesqueDivider className="my-4" />

                <form onSubmit={handleQuickDuaSubmit} className="space-y-3">
                  <textarea
                    rows={3}
                    required
                    maxLength={400}
                    value={quickDua}
                    onChange={(e) => setQuickDua(e.target.value)}
                    placeholder="Barakallahu lakuma... Write your Dua or blessing here"
                    className="w-full rounded-2xl border border-[var(--gold)]/45 bg-[var(--ivory)]/80 px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/55 focus:border-[var(--gold)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/20"
                  />
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--emerald-deep)] via-[var(--emerald)] to-[var(--emerald-deep)] border border-[var(--gold)]/60 py-3.5 text-xs uppercase tracking-[0.22em] font-semibold text-[var(--gold-bright)] shadow-md hover:brightness-110 transition-all cursor-pointer touch-manipulation"
                  >
                    {quickSent ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Dua Sent — JazakAllahu Khayran!</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Dua</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Latest Dua Preview + Quick Links */}
                {duas[0] && (
                  <div className="mt-4 rounded-2xl border border-[var(--gold)]/25 bg-[var(--ivory-soft)]/70 px-4 py-3 text-left">
                    <p className="font-serif italic text-sm text-[var(--emerald-deep)] line-clamp-2">
                      &ldquo;{duas[0].message}&rdquo;
                    </p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setActiveSheet("dua")}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--gold-deep)] underline underline-offset-4 cursor-pointer"
                  >
                    <HeartHandshake className="w-3.5 h-3.5" />
                    <span>Wall of Duas ({duas.length})</span>
                  </button>
                  <span className="text-[var(--gold)]">·</span>
                  <button
                    type="button"
                    onClick={() => setActiveSheet("gallery")}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--emerald-deep)] underline underline-offset-4 cursor-pointer"
                  >
                    <Images className="w-3.5 h-3.5" />
                    <span>Venue &amp; Decor</span>
                  </button>
                  <span className="text-[var(--gold)]">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setManuallyPaused(false);
                      manuallyPausedRef.current = false;
                      seekProgress(0);
                      isAutoPlayingRef.current = true;
                      setIsAutoPlaying(true);
                      playVideoSafely();
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--ink-muted)] hover:text-[var(--emerald-deep)] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Replay Story</span>
                  </button>
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>

        {/* ================================================================
            RIGHT-EDGE CHAPTER DOTS (01–04)
           ================================================================ */}
        <nav
          aria-label="Story chapters"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-30 flex flex-col items-end gap-2.5"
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
                  className={`text-[9px] font-semibold tracking-wider transition-colors ${
                    isCurrent
                      ? isIvoryStage
                        ? "text-[var(--gold-deep)]"
                        : "text-[var(--gold-bright)] drop-shadow"
                      : isIvoryStage
                      ? "text-[var(--ink-muted)]/55"
                      : "text-white/70 drop-shadow"
                  }`}
                >
                  {ch.num}
                </span>
                <span
                  className={`block rounded-full transition-all ${
                    isCurrent
                      ? isIvoryStage
                        ? "h-4 w-1.5 bg-[var(--gold-deep)]"
                        : "h-4 w-1.5 bg-[var(--gold-bright)] shadow-[0_0_8px_rgba(236,209,120,0.8)]"
                      : isIvoryStage
                      ? "h-1.5 w-1.5 bg-[var(--gold)]/35"
                      : "h-1.5 w-1.5 bg-white/55"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* ================================================================
            BOTTOM FOOTER & GOLD PROGRESS LINE
           ================================================================ */}
        <footer
          className={`relative z-30 shrink-0 px-4 pb-4 pt-4 transition-colors duration-500 ${
            isIvoryStage
              ? "bg-gradient-to-t from-[var(--ivory)] via-[var(--ivory)]/90 to-transparent"
              : "bg-gradient-to-t from-black/65 via-black/25 to-transparent"
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`font-serif font-semibold ${
                  isIvoryStage
                    ? "text-[var(--gold-deep)]"
                    : "text-[var(--gold-bright)]"
                }`}
              >
                {currentChapterInfo.num}
              </span>
              <span
                className={`truncate text-[11px] uppercase tracking-[0.2em] ${
                  isIvoryStage
                    ? "text-[var(--emerald-deep)]"
                    : "text-[var(--ivory)]"
                }`}
              >
                {currentChapterInfo.name}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (activeChapter < CHAPTERS.length - 1) {
                  jumpToChapter(activeChapter + 1);
                } else {
                  setManuallyPaused(false);
                  manuallyPausedRef.current = false;
                  seekProgress(0);
                  isAutoPlayingRef.current = true;
                  setIsAutoPlaying(true);
                  playVideoSafely();
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] cursor-pointer touch-manipulation ${
                isIvoryStage
                  ? "border-[var(--gold)]/55 bg-white text-[var(--emerald-deep)] shadow-sm"
                  : "border-[var(--gold-bright)]/45 bg-black/45 backdrop-blur-sm text-[var(--gold-bright)]"
              }`}
            >
              {activeChapter < CHAPTERS.length - 1 ? (
                <>
                  <span>Next</span>
                  <ArrowDown className="w-3 h-3" />
                </>
              ) : (
                <>
                  <span>Replay</span>
                  <ArrowUp className="w-3 h-3" />
                </>
              )}
            </button>
          </div>

          <div
            className={`mt-3 h-[2px] w-full overflow-hidden rounded-full ${
              isIvoryStage ? "bg-[var(--gold)]/20" : "bg-white/20"
            }`}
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
            if (!manuallyPausedRef.current && progressRef.current < 0.985) {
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
