"use client";

import { ArrowUp } from "lucide-react";
import { WEDDING_DATA } from "@/data/wedding";
import { ArabesqueDivider, RubElHizb } from "./IslamicOrnament";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[var(--emerald-deep)] mashrabiya-pattern-dark py-16 text-center text-[var(--ivory)] border-t border-[var(--gold-bright)]/25">
      <div className="relative z-10 mx-auto max-w-4xl px-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center text-[var(--gold-bright)]">
          <RubElHizb className="w-16 h-16" spin />
        </div>

        <p className="mt-4 font-arabic text-2xl sm:text-3xl text-[var(--gold-bright)]">
          بَارَكَ ٱللَّٰهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ
        </p>
        <p className="mt-2 text-xs sm:text-sm italic text-[var(--ivory-soft)]/75">
          &ldquo;May Allah bless you both, shower His blessings upon you, and
          unite you together in goodness.&rdquo;
        </p>

        <ArabesqueDivider dark className="my-8" />

        <h3 className="font-serif text-3xl sm:text-4xl font-semibold tracking-wide text-[var(--ivory)]">
          {WEDDING_DATA.couple.groomFull}{" "}
          <span className="font-script text-[var(--gold-bright)]">&amp;</span>{" "}
          {WEDDING_DATA.couple.brideFull}
        </h3>
        <p className="mt-2 text-xs uppercase tracking-[0.28em] text-[var(--gold-bright)]/85">
          {WEDDING_DATA.hero.dateDisplay} · {WEDDING_DATA.couple.hashtag}
        </p>

        <a
          href="#top"
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-[var(--gold-bright)]/40 px-5 py-2 text-[11px] uppercase tracking-[0.24em] text-[var(--gold-bright)] hover:bg-[var(--gold-bright)]/15 transition-colors"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span>Back to Top</span>
        </a>
      </div>
    </footer>
  );
}
