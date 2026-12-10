"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { motion } from "framer-motion";

export interface SparklerHandle {
  emitSpark: (clientX: number, clientY: number, count?: number) => void;
  explodeAt: (clientX: number, clientY: number) => void;
}

export interface FuseWickHandle {
  setProgress: (p: number) => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
}

const GOLD_SPARK_COLORS = [
  "#fffbe6",
  "#ffea94",
  "#f4c94e",
  "#df9a36",
  "#ff8b2b",
  "#ffffff",
];

// Path goes from outer fuse tip (142, 70) -> down into the wax seal (42, 136)
export const WICK_PATH =
  "M 142 70 C 134 54, 118 46, 92 58 C 62 72, 58 106, 42 136";

/**
 * Mobile-optimized 60fps HTML5 Canvas layer using additive blending ("lighter")
 * instead of slow mobile shadowBlur calls.
 */
export const SparklerCanvas = forwardRef<SparklerHandle>(
  function SparklerCanvas(_props, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const sparksRef = useRef<Spark[]>([]);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const resize = () => {
        const parent = canvas.parentElement;
        const w = parent ? parent.clientWidth : window.innerWidth;
        const h = parent ? parent.clientHeight : window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();
      window.addEventListener("resize", resize);

      let rafId = 0;
      const tick = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const list = sparksRef.current;
        if (list.length > 0) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";

          for (let i = list.length - 1; i >= 0; i--) {
            const s = list[i];
            s.x += s.vx;
            s.y += s.vy;
            s.vy += s.gravity;
            s.vx *= 0.984;
            s.life += 1;

            const progress = s.life / s.maxLife;
            if (progress >= 1) {
              list.splice(i, 1);
              continue;
            }

            const alpha = 1 - progress * progress;
            const r = s.size * (1 - progress * 0.45);

            // Soft outer halo without slow shadowBlur
            ctx.globalAlpha = alpha * 0.35;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, r * 2.6, 0, Math.PI * 2);
            ctx.fill();

            // Bright core spark
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
            ctx.fill();

            // Trailing streak
            ctx.strokeStyle = s.color;
            ctx.lineWidth = Math.max(0.7, r * 0.6);
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - s.vx * 1.9, s.y - s.vy * 1.9);
            ctx.stroke();
          }

          ctx.restore();
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
      return () => {
        window.removeEventListener("resize", resize);
        window.cancelAnimationFrame(rafId);
      };
    }, []);

    useImperativeHandle(ref, () => ({
      emitSpark(clientX: number, clientY: number, count = 4) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.8 + Math.random() * 2.8;
          sparksRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.15,
            life: 0,
            maxLife: 14 + Math.random() * 16,
            size: 1.3 + Math.random() * 2.0,
            color:
              GOLD_SPARK_COLORS[
                Math.floor(Math.random() * GOLD_SPARK_COLORS.length)
              ],
            gravity: 0.08,
          });
        }
      },

      explodeAt(clientX: number, clientY: number) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        for (let i = 0; i < 85; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.4 + Math.random() * 9.8;
          sparksRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.5,
            life: 0,
            maxLife: 26 + Math.random() * 30,
            size: 1.8 + Math.random() * 3.2,
            color:
              GOLD_SPARK_COLORS[
                Math.floor(Math.random() * GOLD_SPARK_COLORS.length)
              ],
            gravity: 0.14,
          });
        }
      },
    }));

    return (
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-50"
        aria-hidden="true"
      />
    );
  }
);

/**
 * Braided ivory-and-gold fuse wick sticking out top-right of Wax Seal.
 * Updated directly via imperative ref (zero React re-renders per frame).
 */
export const SealFuseWick = forwardRef<
  FuseWickHandle,
  {
    exploded: boolean;
    wickPathRef: React.RefObject<SVGPathElement | null>;
    isBurning: boolean;
    onClick: () => void;
  }
>(function SealFuseWick({ exploded, wickPathRef, isBurning, onClick }, ref) {
  const ashRef = useRef<SVGPathElement | null>(null);
  const highlightRef = useRef<SVGPathElement | null>(null);

  useImperativeHandle(ref, () => ({
    setProgress(rawP: number) {
      const p = Math.min(1, Math.max(0, rawP));
      const hidden = p >= 0.99 ? "0" : "1";

      if (wickPathRef.current) {
        wickPathRef.current.setAttribute("stroke-dashoffset", String(-p));
        wickPathRef.current.style.opacity = hidden;
      }
      if (highlightRef.current) {
        highlightRef.current.setAttribute("stroke-dashoffset", String(-p));
        highlightRef.current.style.opacity = hidden;
      }
      if (ashRef.current) {
        ashRef.current.setAttribute("stroke-dasharray", `${p} 2`);
        ashRef.current.style.opacity = p > 0.01 ? "1" : "0";
      }
    },
  }));

  if (exploded) return null;

  return (
    <svg
      viewBox="0 0 180 180"
      onClick={onClick}
      className="pointer-events-auto absolute -top-14 -right-12 h-28 w-28 z-30 cursor-pointer overflow-visible touch-manipulation"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wickCord" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b88b2e" />
          <stop offset="50%" stopColor="#f3e1b4" />
          <stop offset="100%" stopColor="#8d6414" />
        </linearGradient>
      </defs>

      {/* Faint charred ash trail ONLY behind the burning spark (0 -> p) */}
      <path
        ref={ashRef}
        d={WICK_PATH}
        pathLength={1}
        fill="none"
        stroke="rgba(60,40,12,0.28)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="0 2"
        strokeDashoffset={0}
        style={{ opacity: 0 }}
      />

      {/* Active Unburned Braided Fuse: burns strictly from outer tip inward */}
      <path
        ref={wickPathRef}
        d={WICK_PATH}
        pathLength={1}
        fill="none"
        stroke="url(#wickCord)"
        strokeWidth="5.8"
        strokeLinecap="round"
        strokeDasharray="1 2"
        strokeDashoffset={0}
      />

      {/* Braided Twist Highlight */}
      <path
        ref={highlightRef}
        d={WICK_PATH}
        pathLength={1}
        fill="none"
        stroke="rgba(255,250,235,0.68)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="1 2"
        strokeDashoffset={0}
      />

      {/* Idle Glowing Ready Spark at Outer Wick Tip before tapping */}
      {!isBurning && (
        <g transform="translate(142, 70)">
          <motion.circle
            r="9"
            fill="rgba(255,214,102,0.42)"
            animate={{ scale: [0.9, 1.5, 0.9], opacity: [0.45, 0.92, 0.45] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <circle r="3.6" fill="#fff7d6" />
        </g>
      )}
    </svg>
  );
});

/**
 * Radial golden explosion shockwave & spinning metallic wax shards at detonation.
 */
export function SealExplosionBurst({ exploded }: { exploded: boolean }) {
  if (!exploded) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
      aria-hidden="true"
    >
      <motion.div
        initial={{ scale: 0.2, opacity: 0.98 }}
        animate={{ scale: 3.4, opacity: 0 }}
        transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute h-32 w-32 rounded-full border-2 border-[#fff3b8] bg-[radial-gradient(circle,rgba(255,248,214,0.88)_0%,rgba(223,154,54,0.42)_42%,transparent_75%)]"
      />
      {[
        { x: -125, y: -102, rot: -145 },
        { x: 122, y: -96, rot: 140 },
        { x: -138, y: 26, rot: -95 },
        { x: 136, y: 42, rot: 115 },
        { x: -82, y: 124, rot: -165 },
        { x: 92, y: 118, rot: 155 },
        { x: -18, y: -135, rot: -80 },
        { x: 14, y: 134, rot: 95 },
      ].map((shard, idx) => (
        <motion.svg
          key={idx}
          viewBox="0 0 24 24"
          initial={{ x: 0, y: 0, scale: 1.05, rotate: 0, opacity: 1 }}
          animate={{
            x: shard.x,
            y: shard.y,
            scale: 0.25,
            rotate: shard.rot,
            opacity: 0,
          }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute h-7 w-7"
        >
          <polygon
            points="4,2 20,7 16,21 2,15"
            fill="url(#shardGold)"
            stroke="#fff2bc"
            strokeWidth="0.9"
          />
          <defs>
            <linearGradient id="shardGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8e196" />
              <stop offset="100%" stopColor="#8d6210" />
            </linearGradient>
          </defs>
        </motion.svg>
      ))}
    </div>
  );
}
