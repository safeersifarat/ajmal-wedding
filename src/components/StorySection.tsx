"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { WEDDING_DATA } from "@/data/wedding";
import { ArabesqueDivider } from "./IslamicOrnament";

gsap.registerPlugin(ScrollTrigger);

export function StorySection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressLineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!progressLineRef.current || !containerRef.current) return;

      gsap.fromTo(
        progressLineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 65%",
            end: "bottom 75%",
            scrub: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="story"
      className="relative bg-[var(--ivory-soft)] py-24 sm:py-32 overflow-hidden"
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
            Our Sacred Journey
          </p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-[var(--emerald-deep)]">
            Two Souls, One Prayer
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            Every chapter guided by faith, gratitude, and the warmth of two
            families becoming one.
          </p>
          <ArabesqueDivider className="mt-7" />
        </motion.div>

        {/* Timeline */}
        <div ref={containerRef} className="relative mt-16 sm:mt-20">
          {/* Background Rail */}
          <div
            className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-[var(--gold)]/20"
            aria-hidden="true"
          />
          {/* GSAP Animated Gold Fill Line */}
          <div
            ref={progressLineRef}
            className="hidden md:block origin-top absolute left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[var(--gold-deep)] via-[var(--gold)] to-[var(--gold-bright)]"
            aria-hidden="true"
          />

          <div className="space-y-14 md:space-y-20">
            {WEDDING_DATA.story.map((chapter, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <motion.div
                  key={chapter.id}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-14 items-center ${
                    isEven ? "" : "md:[&>*:first-child]:order-2"
                  }`}
                >
                  {/* Center Medallion Dot */}
                  <div
                    className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full border border-[var(--gold)] bg-[var(--ivory)] shadow-[0_0_20px_rgba(200,157,40,0.3)]"
                    aria-hidden="true"
                  >
                    <span className="h-3 w-3 rotate-45 bg-[var(--gold)]" />
                  </div>

                  {/* Image Arch */}
                  <div className="group mx-auto max-w-md w-full">
                    <div className="p-2.5 rounded-t-[999px] rounded-b-2xl border border-[var(--gold)]/45 bg-white/80 shadow-[0_20px_50px_rgba(7,29,24,0.08)]">
                      <div className="relative overflow-hidden rounded-t-[999px] rounded-b-xl aspect-[4/3]">
                        <Image
                          src={chapter.image}
                          alt={chapter.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 448px"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Text Card */}
                  <div
                    className={`rounded-3xl border border-[var(--gold)]/30 bg-white/80 backdrop-blur-sm p-7 sm:p-9 shadow-[0_14px_40px_rgba(7,29,24,0.06)] ${
                      isEven ? "md:text-left" : "md:text-right"
                    }`}
                  >
                    <div
                      className={`flex items-center gap-3 text-xs uppercase tracking-[0.26em] text-[var(--gold-deep)] font-semibold ${
                        isEven ? "justify-start" : "md:justify-end justify-start"
                      }`}
                    >
                      <span>{chapter.phase}</span>
                      <span>·</span>
                      <span>{chapter.dateLabel}</span>
                    </div>
                    <h3 className="mt-3 font-serif text-2xl sm:text-3xl font-semibold text-[var(--emerald-deep)]">
                      {chapter.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
                      {chapter.narrative}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
