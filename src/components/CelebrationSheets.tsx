"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarPlus,
  Check,
  Clock,
  HeartHandshake,
  MapPin,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { WEDDING_DATA, type DuaWish, type WeddingEvent } from "@/data/wedding";

export type SheetType = "dua" | "events" | "gallery" | null;

function downloadIcs(event: WeddingEvent) {
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AjmalAndSulthana//WeddingInvitation//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@ajmalandsulthana`,
    `DTSTART:${event.icsStart}`,
    `DTEND:${event.icsEnd}`,
    `SUMMARY:${event.title} — ${WEDDING_DATA.couple.groomFirst} & ${WEDDING_DATA.couple.brideFirst}`,
    `LOCATION:${event.venue}, ${event.address}`,
    `DESCRIPTION:${event.description} Dress Code: ${event.dressCode}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${event.id}-ajmal-sulthana.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function CelebrationSheets({
  activeSheet,
  onClose,
  duas,
  onAddDua,
}: {
  activeSheet: SheetType;
  onClose: () => void;
  duas: DuaWish[];
  onAddDua: (message: string) => void;
}) {
  const [duaInput, setDuaInput] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmitDua = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = duaInput.trim();
    if (!cleaned) return;

    onAddDua(cleaned);
    setDuaInput("");
    setSent(true);

    confetti({
      particleCount: 65,
      spread: 80,
      origin: { y: 0.7 },
      colors: ["#FFF6D1", "#E5C358", "#C89D28", "#0C2E26"],
      disableForReducedMotion: true,
    });

    window.setTimeout(() => setSent(false), 3200);
  };

  return (
    <AnimatePresence>
      {activeSheet && (
        <motion.div
          key="sheet-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
        >
          <motion.div
            key={activeSheet}
            initial={{ y: "100%", opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.6 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:max-w-lg max-h-[86dvh] overflow-y-auto rounded-t-[2rem] sm:rounded-3xl border border-[var(--gold)]/45 bg-[var(--ivory)] text-[var(--ink)] shadow-[0_-18px_60px_rgba(0,0,0,0.45)] p-6 pb-8"
          >
            {/* Mobile Drag Indicator */}
            <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-[var(--gold)]/35 sm:hidden" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--gold)]/35 bg-white text-[var(--emerald-deep)] hover:bg-[var(--gold)]/15 cursor-pointer touch-manipulation"
            >
              <X className="w-4 h-4" />
            </button>

            {/* ============================================================
                1. DUAS ONLY SHEET (Single text field — no name/RSVP fields!)
               ============================================================ */}
            {activeSheet === "dua" && (
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--gold-deep)] font-semibold">
                  Blessings for Ajmal &amp; Sulthana
                </p>
                <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[var(--emerald-deep)]">
                  Send a Dua
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-[var(--ink-muted)]">
                  Share a heartfelt prayer or blessing for the bride and groom.
                </p>

                <form onSubmit={handleSubmitDua} className="mt-5 space-y-3">
                  <textarea
                    rows={3}
                    required
                    maxLength={400}
                    value={duaInput}
                    onChange={(e) => setDuaInput(e.target.value)}
                    placeholder="Barakallahu lakuma... Write your Dua for Ajmal & Sulthana"
                    className="w-full rounded-2xl border border-[var(--gold)]/45 bg-white px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/55 focus:border-[var(--gold)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/20"
                  />
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--emerald-deep)] via-[var(--emerald)] to-[var(--emerald-deep)] border border-[var(--gold)]/60 py-3.5 text-xs uppercase tracking-[0.24em] font-semibold text-[var(--gold-bright)] shadow-md hover:brightness-110 transition-all cursor-pointer touch-manipulation"
                  >
                    {sent ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Dua Shared — JazakAllahu Khayran!</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Blessing</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Wall of Duas */}
                <div className="mt-7">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-[var(--gold-deep)] font-semibold">
                      <HeartHandshake className="w-3.5 h-3.5" />
                      <span>Wall of Duas</span>
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {duas.length} prayers
                    </span>
                  </div>
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                    {duas.map((wish) => (
                      <div
                        key={wish.id}
                        className="rounded-2xl border border-[var(--gold)]/30 bg-white/90 p-4 shadow-sm"
                      >
                        <p className="font-serif italic text-base text-[var(--emerald-deep)] leading-relaxed">
                          &ldquo;{wish.message}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================
                2. RECEPTION DETAILS & LOCATION QR SHEET
               ============================================================ */}
            {activeSheet === "events" && (
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--gold-deep)] font-semibold">
                  {WEDDING_DATA.hero.eventLabel}{" "}
                  {WEDDING_DATA.couple.groomFirst} &amp;{" "}
                  {WEDDING_DATA.couple.brideFirst}
                </p>
                <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[var(--emerald-deep)]">
                  Reception &amp; Location
                </h2>

                {/* Location QR Code Showcase */}
                <div className="mt-4 rounded-2xl border border-[var(--gold)]/45 bg-white p-5 text-center shadow-sm">
                  <div className="relative mx-auto h-44 w-44 overflow-hidden rounded-2xl border border-[var(--gold)]/30 bg-white p-2 shadow-inner">
                    <Image
                      src={WEDDING_DATA.venueDetails.qrImage}
                      alt="Scan QR code for Thanima Auditorium, Puthucode"
                      fill
                      sizes="176px"
                      className="object-contain p-2"
                    />
                  </div>
                  <p className="mt-3 font-serif text-xl font-semibold text-[var(--emerald-deep)]">
                    {WEDDING_DATA.venueDetails.complexName}
                  </p>
                  <p className="text-xs uppercase tracking-[0.24em] text-[var(--gold-deep)] font-semibold">
                    {WEDDING_DATA.venueDetails.address}
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">
                    Scan the QR code for directions to the auditorium
                  </p>
                </div>

                <div className="mt-4 space-y-4">
                  {WEDDING_DATA.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-2xl border border-[var(--gold)]/35 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif text-2xl font-semibold text-[var(--emerald-deep)]">
                          {ev.title}
                        </h3>
                        <span className="font-arabic text-lg text-[var(--gold-deep)]">
                          {ev.arabicTitle}
                        </span>
                      </div>
                      <p className="text-xs uppercase tracking-[0.18em] text-[var(--gold-deep)]">
                        {ev.subtitle}
                      </p>

                      <div className="mt-3 space-y-1.5 text-xs text-[var(--ink-muted)]">
                        <p className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                          <span>
                            {ev.date} · {ev.time}
                          </span>
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                          <span>
                            {ev.venue}, {ev.address}
                          </span>
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => downloadIcs(ev)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/55 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] font-semibold text-[var(--emerald-deep)] hover:bg-[var(--gold)]/15 cursor-pointer"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Save Date</span>
                        </button>
                        <a
                          href={ev.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/55 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] font-semibold text-[var(--emerald-deep)] hover:bg-[var(--gold)]/15"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Open Maps</span>
                        </a>
                      </div>
                    </div>
                  ))}

                  {/* Separate Warm Welcome Box */}
                  <div className="rounded-2xl border border-[var(--gold)]/40 bg-[var(--ivory-soft)]/85 p-4 text-center shadow-sm">
                    <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-[var(--gold-deep)] font-semibold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Warm Welcome</span>
                    </p>
                    <p className="mt-1.5 font-sans text-xs sm:text-sm font-medium text-[#141414] leading-relaxed">
                      We warmly welcome you to join us and celebrate this
                      blessed evening together with your presence and Duas.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================
                3. GALLERY SHEET
               ============================================================ */}
            {activeSheet === "gallery" && (
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--gold-deep)] font-semibold">
                  Venue &amp; Decor
                </p>
                <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[var(--emerald-deep)]">
                  Palette of Gold &amp; Ivory
                </h2>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {WEDDING_DATA.gallery.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-t-[999px] rounded-b-xl border border-[var(--gold)]/40 bg-white p-1.5 shadow-sm"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-lg">
                        <Image
                          src={item.src}
                          alt={item.title}
                          fill
                          sizes="220px"
                          className="object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--emerald-deep)]/90 via-[var(--emerald-deep)]/40 to-transparent p-2.5 text-center">
                          <p className="font-serif text-sm font-semibold text-[var(--ivory)]">
                            {item.title}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
