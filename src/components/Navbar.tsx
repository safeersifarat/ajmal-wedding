"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { WEDDING_DATA } from "@/data/wedding";

const NAV_LINKS = [
  { label: "Story", href: "#story" },
  { label: "Events", href: "#events" },
  { label: "Gallery", href: "#gallery" },
  { label: "Venue", href: "#venue" },
  { label: "Duas", href: "#rsvp" },
];

export function Navbar({ onReplayGate }: { onReplayGate?: () => void }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-4 pointer-events-none"
    >
      <nav
        className={`pointer-events-auto flex items-center justify-between gap-4 sm:gap-8 rounded-full px-5 py-2.5 transition-all duration-500 ${
          scrolled
            ? "bg-[var(--ivory)]/90 backdrop-blur-md border border-[var(--gold)]/35 shadow-[0_10px_35px_rgba(7,29,24,0.12)]"
            : "bg-[var(--ivory)]/70 backdrop-blur-sm border border-[var(--gold)]/20"
        }`}
      >
        <a
          href="#top"
          className="font-serif text-lg sm:text-xl font-semibold tracking-wider text-[var(--emerald-deep)] flex items-center gap-2"
        >
          <span className="text-[var(--gold)]">✦</span>
          <span>{WEDDING_DATA.couple.monogram}</span>
        </a>

        <ul className="hidden md:flex items-center gap-6 text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)] font-medium">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="relative py-1 hover:text-[var(--gold-deep)] transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-px after:scale-x-0 after:bg-[var(--gold)] after:transition-transform hover:after:scale-x-100"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {onReplayGate && (
            <AnimatePresence>
              <button
                type="button"
                onClick={onReplayGate}
                title="Replay Royal Gate"
                className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[var(--gold)]/35 px-3 py-1.5 text-[11px] uppercase tracking-widest text-[var(--gold-deep)] hover:bg-[var(--gold)]/10 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Seal</span>
              </button>
            </AnimatePresence>
          )}
          <a
            href="#rsvp"
            className="rounded-full bg-gradient-to-r from-[var(--gold-deep)] via-[var(--gold)] to-[var(--gold-deep)] px-4 sm:px-5 py-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-white shadow-[0_6px_18px_rgba(200,157,40,0.35)] hover:brightness-110 transition-all"
          >
            RSVP
          </a>
        </div>
      </nav>
    </motion.header>
  );
}
