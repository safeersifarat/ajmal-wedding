"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Expand, MapPin, ShieldCheck, Sparkles, X, ChevronLeft, ChevronRight } from "lucide-react";
import { WEDDING_DATA } from "@/data/wedding";
import { ArabesqueDivider } from "./IslamicOrnament";

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const items = WEDDING_DATA.gallery;

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev + 1) % items.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, items.length]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <section
        id="gallery"
        className="relative bg-[var(--ivory-soft)] py-24 sm:py-32"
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
              Visual Inspiration
            </p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-[var(--emerald-deep)]">
              Palette of Gold &amp; Ivory
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
              A glimpse into the ambiance awaiting our guests—marble arches,
              warm brass lanterns, and candlelit serenity.
            </p>
            <ArabesqueDivider className="mt-7" />
          </motion.div>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: idx * 0.1 }}
                whileHover={{ y: -6 }}
                className="group relative text-left rounded-t-[999px] rounded-b-2xl border border-[var(--gold)]/45 bg-white p-2.5 shadow-[0_16px_42px_rgba(7,29,24,0.08)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
              >
                <div className="relative overflow-hidden rounded-t-[999px] rounded-b-xl aspect-[3/4]">
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--emerald-deep)]/85 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                  <div className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[var(--emerald-deep)] opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                    <Expand className="w-4 h-4" />
                  </div>
                  <div className="absolute inset-x-0 bottom-4 px-4 text-center">
                    <p className="font-serif text-xl font-semibold text-[var(--ivory)]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--gold-bright)]/90 line-clamp-2">
                      {item.caption}
                    </p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Venue & Hospitality Banner */}
      <section
        id="venue"
        className="relative overflow-hidden bg-[var(--emerald-deep)] mashrabiya-pattern-dark py-20 sm:py-24 text-[var(--ivory)]"
      >
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8 }}
            className="relative rounded-3xl border border-[var(--gold-bright)]/35 bg-[var(--emerald)]/80 backdrop-blur-md p-8 sm:p-12 shadow-[0_25px_70px_rgba(0,0,0,0.45)]"
          >
            <div className="pointer-events-none absolute inset-2.5 rounded-2xl border border-[var(--gold-bright)]/15" />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7">
                <p className="text-xs uppercase tracking-[0.32em] text-[var(--gold-bright)]">
                  Venue &amp; Guest Hospitality
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[var(--ivory)]">
                  {WEDDING_DATA.venueDetails.complexName}
                </h2>
                <p className="mt-2 flex items-center gap-2 text-sm text-[var(--gold-bright)]/90">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>{WEDDING_DATA.venueDetails.address}</span>
                </p>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[var(--ivory-soft)]/80">
                  {WEDDING_DATA.venueDetails.conciergeNote}
                </p>
              </div>

              <div className="md:col-span-5 space-y-4">
                <div className="rounded-2xl border border-[var(--gold-bright)]/25 bg-black/20 p-5">
                  <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.22em] text-[var(--gold-bright)]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Islamic Hospitality</span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-[var(--ivory-soft)]/80">
                    100% Zabiha Halal fine dining · Dedicated Musalla prayer
                    spaces · Family-friendly seating
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--gold-bright)]/25 bg-black/20 p-5">
                  <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.22em] text-[var(--gold-bright)]">
                    <Sparkles className="w-4 h-4" />
                    <span>RSVP Concierge</span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-[var(--ivory-soft)]/80">
                    Kindly respond before{" "}
                    <strong className="text-[var(--gold-bright)]">
                      {WEDDING_DATA.venueDetails.rsvpDeadline}
                    </strong>{" "}
                    · {WEDDING_DATA.venueDetails.contactEmail}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-3xl border border-[var(--gold-bright)]/40 bg-[var(--emerald-deep)] p-3 sm:p-5 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="absolute top-5 right-5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-[var(--ivory)] hover:bg-[var(--gold)] hover:text-[var(--emerald-deep)] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative overflow-hidden rounded-2xl h-[65vh] w-full">
                <Image
                  src={activeItem.src}
                  alt={activeItem.title}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </div>

              <div className="mt-4 flex items-center justify-between gap-4 px-2 pb-1">
                <div>
                  <h3 className="font-serif text-2xl text-[var(--gold-bright)]">
                    {activeItem.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--ivory-soft)]/80">
                    {activeItem.caption}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + items.length) % items.length
                      )
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--gold-bright)]/35 text-[var(--gold-bright)] hover:bg-[var(--gold-bright)]/15 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % items.length)
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--gold-bright)]/35 text-[var(--gold-bright)] hover:bg-[var(--gold-bright)]/15 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
