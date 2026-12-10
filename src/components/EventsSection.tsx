"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { CalendarPlus, Clock, MapPin, Shirt } from "lucide-react";
import { WEDDING_DATA, type WeddingEvent } from "@/data/wedding";
import { ArabesqueDivider } from "./IslamicOrnament";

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

const THEME_STYLES: Record<
  WeddingEvent["theme"],
  {
    card: string;
    badge: string;
    accentText: string;
    btn: string;
  }
> = {
  amber: {
    card: "bg-gradient-to-b from-[#fffaf0] to-[#f8ecd4] border-[#d69e2e]/45",
    badge: "bg-[#df9a36]/15 text-[#8a570c] border-[#df9a36]/40",
    accentText: "text-[#9c6210]",
    btn: "border-[#c89d28]/55 text-[#7c5611] hover:bg-[#c89d28]/15",
  },
  ivory: {
    card: "bg-gradient-to-b from-white to-[#f9f3e6] border-[var(--gold)]/55",
    badge: "bg-[var(--gold)]/12 text-[var(--gold-deep)] border-[var(--gold)]/40",
    accentText: "text-[var(--gold-deep)]",
    btn: "border-[var(--gold)]/60 text-[var(--emerald-deep)] hover:bg-[var(--gold)]/15",
  },
  emerald: {
    card: "bg-gradient-to-b from-[#0b2a23] to-[#071c17] border-[var(--gold-bright)]/45 text-[var(--ivory)]",
    badge:
      "bg-[var(--gold-bright)]/15 text-[var(--gold-bright)] border-[var(--gold-bright)]/35",
    accentText: "text-[var(--gold-bright)]",
    btn: "border-[var(--gold-bright)]/55 text-[var(--gold-bright)] hover:bg-[var(--gold-bright)]/15",
  },
};

export function EventsSection() {
  return (
    <section
      id="events"
      className="relative bg-[var(--ivory)] mashrabiya-pattern-light py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75 }}
          className="text-center max-w-2xl mx-auto"
        >
          <p className="text-xs uppercase tracking-[0.34em] text-[var(--gold-deep)] font-semibold">
            Wedding Itinerary
          </p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-[var(--emerald-deep)]">
            Three Nights of Barakah
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            Each celebration honors our heritage with warm hospitality, sacred
            prayers, and timeless Middle Eastern elegance.
          </p>
          <ArabesqueDivider className="mt-7" />
        </motion.div>

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {WEDDING_DATA.events.map((event, index) => {
            const style = THEME_STYLES[event.theme];
            const isDark = event.theme === "emerald";

            return (
              <motion.article
                key={event.id}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.75,
                  delay: index * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -8 }}
                className={`group relative flex flex-col rounded-t-[999px] rounded-b-3xl border p-4 pb-7 shadow-[0_22px_55px_rgba(7,29,24,0.1)] transition-shadow hover:shadow-[0_28px_70px_rgba(200,157,40,0.22)] ${style.card}`}
              >
                {/* Arched Image */}
                <div className="relative overflow-hidden rounded-t-[999px] rounded-b-xl border border-[var(--gold)]/35 aspect-[4/3]">
                  <Image
                    src={event.image}
                    alt={event.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>

                {/* Body */}
                <div className="mt-6 px-3 flex-1 flex flex-col text-center">
                  <p className={`font-arabic text-2xl ${style.accentText}`}>
                    {event.arabicTitle}
                  </p>
                  <h3
                    className={`mt-1 font-serif text-3xl font-semibold ${
                      isDark ? "text-[var(--ivory)]" : "text-[var(--emerald-deep)]"
                    }`}
                  >
                    {event.title}
                  </h3>
                  <p
                    className={`mt-1 text-xs uppercase tracking-[0.22em] ${style.accentText}`}
                  >
                    {event.subtitle}
                  </p>

                  <p
                    className={`mt-4 text-sm leading-relaxed ${
                      isDark
                        ? "text-[var(--ivory-soft)]/80"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {event.description}
                  </p>

                  {/* Details List */}
                  <div
                    className={`mt-6 space-y-2.5 text-xs text-left rounded-2xl p-4 border ${
                      isDark
                        ? "bg-black/20 border-[var(--gold-bright)]/20 text-[var(--ivory-soft)]/90"
                        : "bg-white/65 border-[var(--gold)]/25 text-[var(--ink)]"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <Clock className={`w-4 h-4 shrink-0 mt-0.5 ${style.accentText}`} />
                      <div>
                        <p className="font-semibold">{event.date}</p>
                        <p className="opacity-75">{event.time}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className={`w-4 h-4 shrink-0 mt-0.5 ${style.accentText}`} />
                      <div>
                        <p className="font-semibold">{event.venue}</p>
                        <p className="opacity-75">{event.address}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Shirt className={`w-4 h-4 shrink-0 mt-0.5 ${style.accentText}`} />
                      <div>
                        <p className="font-semibold">Dress Code</p>
                        <p className="opacity-75">{event.dressCode}</p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 pt-2 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadIcs(event)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer ${style.btn}`}
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      <span>Add to Calendar</span>
                    </button>
                    <a
                      href={event.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors ${style.btn}`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Map</span>
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
