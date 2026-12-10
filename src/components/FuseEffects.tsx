"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";

export interface SparklerHandle {
  emitSpark: (clientX: number, clientY: number, count?: number) => void;
  explodeAt: (clientX: number, clientY: number) => void;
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
 * High-FPS HTML5 Canvas layer for realistic fuse sparkler showers
 * and the celebratory golden wax-seal explosion.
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
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;
          ctx.shadowColor = s.color;
          ctx.shadowBlur = s.size * 3.5;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * (1 - progress * 0.45), 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(0.6, s.size * 0.45);
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 1.9, s.y - s.vy * 1.9);
          ctx.stroke();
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
          const speed = 0.8 + Math.random() * 2.9;
          sparksRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.15,
            life: 0,
            maxLife: 15 + Math.random() * 18,
            size: 1.3 + Math.random() * 2.1,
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

        for (let i = 0; i < 110; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.4 + Math.random() * 10.2;
          sparksRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.6,
            life: 0,
            maxLife: 28 + Math.random() * 34,
            size: 1.8 + Math.random() * 3.5,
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
 */
export function SealFuseWick({
  fuseProgress,
  exploded,
  wickPathRef,
  isBurning,
  onClick,
}: {
  fuseProgress: number;
  exploded: boolean;
  wickPathRef: React.RefObject<SVGPathElement | null>;
  isBurning: boolean;
  onClick: () => void;
}) {
  const [totalLen, setTotalLen] = useState(145);

  useEffect(() => {
    if (wickPathRef.current) {
      setTotalLen(wickPathRef.current.getTotalLength());
    }
  }, [wickPathRef]);

  if (exploded) return null;

  const offset = totalLen * Math.min(1, Math.max(0, fuseProgress));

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

      {/* Faint charred ash trail behind the burning ember */}
      {isBurning && (
        <path
          d={WICK_PATH}
          fill="none"
          stroke="rgba(60,40,12,0.22)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="2 5"
        />
      )}

      {/* Active Unburned Braided Fuse (erases smoothly from outer tip inward) */}
      <path
        ref={wickPathRef}
        d={WICK_PATH}
        fill="none"
        stroke="url(#wickCord)"
        strokeWidth="5.8"
        strokeLinecap="round"
        strokeDasharray={totalLen}
        strokeDashoffset={offset}
        className="drop-shadow-[0_3px_5px_rgba(44,29,4,0.35)]"
      />

      {/* Braided Twist Highlight */}
      <path
        d={WICK_PATH}
        fill="none"
        stroke="rgba(255,250,235,0.68)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={totalLen}
        strokeDashoffset={offset}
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
}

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
          className="pointer-events-none absolute h-7 w-7 drop-shadow-[0_4px_10px_rgba(107,75,11,0.55)]"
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
