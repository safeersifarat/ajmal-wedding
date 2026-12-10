"use client";

import { useEffect, useRef } from "react";
import { WEDDING_DATA } from "@/data/wedding";
import { GoldDustCanvas } from "./GoldDustCanvas";
import { CoupleCharacterAnimation } from "./CoupleCharacterAnimation";

/**
 * Smoothly cross-dissolves and animates the 4 romantic Middle Eastern couple scenes
 * in the background, keeping the couple visible in the lower half of the screen
 * while gentle motion & golden dust bring the scene alive.
 *
 * Updates scene opacities and transforms directly via refs (0 React re-renders per frame).
 */
export function RomanticBackdropStage({
  progressRef,
  active,
}: {
  progressRef: React.MutableRefObject<number>;
  active: boolean;
}) {
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrimRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    const startTime = performance.now();
    const totalScenes = WEDDING_DATA.romanticScenes.length;

    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, progressRef.current));
      const elapsedSec = (now - startTime) / 1000;

      // Map 0..1 progress across 4 scenes smoothly
      const scaled = p * (totalScenes - 1);

      layerRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dist = Math.abs(scaled - idx);
        const opacity = Math.max(0, 1 - dist * 1.15);
        el.style.opacity = opacity.toFixed(3);

        if (opacity > 0.01) {
          // Continuous slow romantic breathing/sway + subtle Ken Burns zoom
          const swayX = Math.sin(elapsedSec * 0.45 + idx * 1.4) * 5;
          const swayY = Math.cos(elapsedSec * 0.35 + idx * 1.1) * 4;
          const baseZoom = 1.03 + (1 - Math.min(1, dist)) * 0.035;
          const breathZoom = baseZoom + Math.sin(elapsedSec * 0.5 + idx) * 0.01;
          el.style.transform = `translate3d(${swayX.toFixed(1)}px, ${swayY.toFixed(1)}px, 0) scale(${breathZoom.toFixed(4)})`;
        }
      });

      // Gently shift upper scrim warmth when entering twilight / emerald scenes
      if (scrimRef.current) {
        const darkBlend = Math.min(1, Math.max(0, (p - 0.18) * 1.3));
        scrimRef.current.style.opacity = (0.72 + darkBlend * 0.22).toFixed(3);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, progressRef]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[var(--emerald-deep)]"
      aria-hidden="true"
    >
      {/* 4 Romantic Couple Scenes (GPU-composited layers) */}
      {WEDDING_DATA.romanticScenes.map((scene, idx) => (
        <div
          key={scene.id}
          ref={(el) => {
            layerRefs.current[idx] = el;
          }}
          style={{
            opacity: idx === 0 ? 1 : 0,
            willChange: "transform, opacity",
          }}
          className="absolute inset-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={scene.src}
            alt={scene.alt}
            className="h-full w-full object-cover object-bottom"
          />
        </div>
      ))}

      {/* Upper-Half Ivory & Deep-Emerald Luminance Scrim so details above couple stay crisp */}
      <div
        ref={scrimRef}
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(7,29,24,0.84) 0%, rgba(12,46,38,0.68) 38%, rgba(12,46,38,0.18) 62%, rgba(7,29,24,0.48) 100%)",
        }}
      />

      {/* Delicate Ornamental Top Arch Highlight */}
      <div
        className="absolute inset-x-0 top-0 h-56 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 75% 75% at 50% 0%, rgba(236,209,120,0.32) 0%, transparent 72%)",
        }}
      />

      {/* Animated White/Ivory & Gold Romantic Bride & Groom Characters */}
      <CoupleCharacterAnimation progressRef={progressRef} active={active} />

      {/* Ambient Floating Golden Fairy Dust & Petals */}
      <GoldDustCanvas count={26} className="z-20" />
    </div>
  );
}
