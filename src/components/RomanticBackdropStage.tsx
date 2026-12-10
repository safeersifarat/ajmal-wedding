"use client";

import { useEffect, useRef } from "react";
import { GoldDustCanvas } from "./GoldDustCanvas";

/**
 * Plays the muted 19s 3D romantic palace courtyard video in the background,
 * synchronized with the auto-scroll journey and user swipe/scrubbing.
 *
 * When the white clouds fill the camera near the end (~16s–19s),
 * smoothly dissolves into our static Warm Ivory (#fbf8f1) website canvas.
 */
export function RomanticBackdropStage({
  videoRef,
  progressRef,
  active,
  onVideoEnded,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  progressRef: React.MutableRefObject<number>;
  active: boolean;
  onVideoEnded: () => void;
}) {
  const ivoryWashRef = useRef<HTMLDivElement | null>(null);
  const topScrimRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
  }, [videoRef]);

  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    const tick = () => {
      const p = Math.min(1, Math.max(0, progressRef.current));

      // Blend white clouds (p: 0.88 -> 0.99) smoothly into our static ivory website color (#fbf8f1)
      const cloudT = Math.max(0, Math.min(1, (p - 0.88) / 0.11));
      const cloudEase = cloudT * cloudT * (3 - 2 * cloudT);

      if (ivoryWashRef.current) {
        ivoryWashRef.current.style.opacity = cloudEase.toFixed(3);
      }
      if (topScrimRef.current) {
        topScrimRef.current.style.opacity = (1 - cloudEase).toFixed(3);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, progressRef]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[var(--ivory)]"
      aria-hidden="true"
    >
      {/* Warm Ivory Top Backdrop that feathers smoothly into the shifted 3D video */}
      <div className="absolute inset-0 bg-[var(--ivory)] mashrabiya-pattern-light" />

      {/* Muted 3D Animated Wedding Video shifted down (+14%) with feathered top edge so faces stay clear */}
      <div
        className="absolute inset-x-0 bottom-0 top-0"
        style={{
          transform: "translateY(14%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.55) 7%, black 16%, black 100%)",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.55) 7%, black 16%, black 100%)",
        }}
      >
        <video
          ref={videoRef}
          src="/videos/couple-story.mp4"
          muted
          playsInline
          preload="auto"
          onEnded={onVideoEnded}
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/* Subtle Bottom Scrim for footer legibility */}
      <div
        ref={topScrimRef}
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(251,248,241,0.18) 0%, rgba(251,248,241,0) 24%, rgba(16,24,20,0) 78%, rgba(16,24,20,0.48) 100%)",
        }}
      />

      {/* Cloud-to-Ivory Seamless Finale Background (matches video's billowing white clouds!) */}
      <div
        ref={ivoryWashRef}
        style={{ opacity: 0, willChange: "opacity" }}
        className="absolute inset-0 bg-[var(--ivory)] mashrabiya-pattern-light"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 85% 65% at 50% 40%, rgba(255,255,255,0.85) 0%, rgba(244,237,224,0.65) 55%, rgba(232,220,196,0.55) 100%)",
          }}
        />
      </div>

      {/* Subtle Floating Golden Sparkles */}
      <GoldDustCanvas count={22} className="z-10" />
    </div>
  );
}
