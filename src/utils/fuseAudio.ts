/**
 * Synthesizes realistic, zero-latency fuse-burning sizzle/crackle (0 -> 3.0s)
 * and a celebratory golden wax-seal explosion + chime at exact t = durationSec
 * using the Web Audio API hardware clock.
 */
export function playFuseAndExplosionSound(fuseDurationSec = 3.0): () => void {
  if (typeof window === "undefined") return () => {};

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return () => {};

  let ctx: AudioContext;
  try {
    ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  } catch {
    return () => {};
  }

  const t0 = ctx.currentTime;
  const tEnd = t0 + fuseDurationSec;

  // Create reusable 3.8s white noise buffer
  const sampleRate = ctx.sampleRate;
  const noiseLen = Math.ceil(sampleRate * (fuseDurationSec + 1.0));
  const noiseBuffer = ctx.createBuffer(1, noiseLen, sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  // Master compressor/gain so peaks stay crisp and non-clipping on mobile speakers
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.85, t0);
  master.connect(ctx.destination);

  // ------------------------------------------------------------------
  // 1. INITIAL SPARK IGNITION STRIKE (t = 0.00 -> 0.14s)
  // ------------------------------------------------------------------
  const strikeSrc = ctx.createBufferSource();
  strikeSrc.buffer = noiseBuffer;
  const strikeFilter = ctx.createBiquadFilter();
  strikeFilter.type = "highpass";
  strikeFilter.frequency.setValueAtTime(3000, t0);
  const strikeGain = ctx.createGain();
  strikeGain.gain.setValueAtTime(0.001, t0);
  strikeGain.gain.exponentialRampToValueAtTime(0.28, t0 + 0.015);
  strikeGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);

  strikeSrc.connect(strikeFilter);
  strikeFilter.connect(strikeGain);
  strikeGain.connect(master);
  strikeSrc.start(t0);
  strikeSrc.stop(t0 + 0.16);

  // ------------------------------------------------------------------
  // 2. CONTINUOUS FUSE SIZZLE (t = 0.00 -> 3.00s)
  // ------------------------------------------------------------------
  const sizzleSrc = ctx.createBufferSource();
  sizzleSrc.buffer = noiseBuffer;
  const sizzleFilter = ctx.createBiquadFilter();
  sizzleFilter.type = "bandpass";
  sizzleFilter.Q.setValueAtTime(1.5, t0);
  sizzleFilter.frequency.setValueAtTime(2200, t0);
  sizzleFilter.frequency.linearRampToValueAtTime(3900, tEnd);

  const sizzleGain = ctx.createGain();
  sizzleGain.gain.setValueAtTime(0.001, t0);
  sizzleGain.gain.linearRampToValueAtTime(0.15, t0 + 0.08);
  sizzleGain.gain.setValueAtTime(0.15, tEnd - 0.12);
  sizzleGain.gain.linearRampToValueAtTime(0.21, tEnd - 0.01);
  sizzleGain.gain.exponentialRampToValueAtTime(0.0001, tEnd + 0.02);

  sizzleSrc.connect(sizzleFilter);
  sizzleFilter.connect(sizzleGain);
  sizzleGain.connect(master);
  sizzleSrc.start(t0);
  sizzleSrc.stop(tEnd + 0.03);

  // ------------------------------------------------------------------
  // 3. RANDOMIZED WICK CRACKLE POPS (0.12s -> 2.92s)
  // ------------------------------------------------------------------
  for (let i = 0; i < 24; i++) {
    const popAt = t0 + 0.1 + (i / 24) * (fuseDurationSec - 0.18) + (Math.random() - 0.5) * 0.07;
    if (popAt >= tEnd - 0.03) continue;

    const popSrc = ctx.createBufferSource();
    popSrc.buffer = noiseBuffer;
    const popFilter = ctx.createBiquadFilter();
    popFilter.type = "bandpass";
    popFilter.frequency.setValueAtTime(2800 + Math.random() * 2600, popAt);
    popFilter.Q.setValueAtTime(3.2, popAt);

    const popGain = ctx.createGain();
    const peak = 0.09 + Math.random() * 0.12;
    popGain.gain.setValueAtTime(0.001, popAt);
    popGain.gain.exponentialRampToValueAtTime(peak, popAt + 0.004);
    popGain.gain.exponentialRampToValueAtTime(0.0001, popAt + 0.028);

    popSrc.connect(popFilter);
    popFilter.connect(popGain);
    popGain.connect(master);
    popSrc.start(popAt, Math.random() * 1.5, 0.035);
  }

  // ------------------------------------------------------------------
  // 4. EXACT t = 3.00s WAX-SEAL DETONATION BOOM + GOLDEN SHIMMER
  // ------------------------------------------------------------------
  // Sub-bass punch
  const boomOsc = ctx.createOscillator();
  boomOsc.type = "sine";
  boomOsc.frequency.setValueAtTime(145, tEnd);
  boomOsc.frequency.exponentialRampToValueAtTime(36, tEnd + 0.45);

  const boomGain = ctx.createGain();
  boomGain.gain.setValueAtTime(0.001, tEnd);
  boomGain.gain.exponentialRampToValueAtTime(0.46, tEnd + 0.015);
  boomGain.gain.exponentialRampToValueAtTime(0.0001, tEnd + 0.55);

  boomOsc.connect(boomGain);
  boomGain.connect(master);
  boomOsc.start(tEnd);
  boomOsc.stop(tEnd + 0.6);

  // Warm airy burst
  const burstSrc = ctx.createBufferSource();
  burstSrc.buffer = noiseBuffer;
  const burstFilter = ctx.createBiquadFilter();
  burstFilter.type = "lowpass";
  burstFilter.frequency.setValueAtTime(1400, tEnd);
  burstFilter.frequency.exponentialRampToValueAtTime(130, tEnd + 0.65);

  const burstGain = ctx.createGain();
  burstGain.gain.setValueAtTime(0.001, tEnd);
  burstGain.gain.exponentialRampToValueAtTime(0.36, tEnd + 0.012);
  burstGain.gain.exponentialRampToValueAtTime(0.0001, tEnd + 0.72);

  burstSrc.connect(burstFilter);
  burstFilter.connect(burstGain);
  burstGain.connect(master);
  burstSrc.start(tEnd);
  burstSrc.stop(tEnd + 0.75);

  // Luxury golden sparkle chime overtones
  [1046.5, 1318.51, 1567.98, 2093.0].forEach((freq, idx) => {
    const chimeStart = tEnd + 0.02 + idx * 0.028;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, chimeStart);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, chimeStart);
    g.gain.exponentialRampToValueAtTime(0.055, chimeStart + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, chimeStart + 1.15);

    osc.connect(g);
    g.connect(master);
    osc.start(chimeStart);
    osc.stop(chimeStart + 1.2);
  });

  // Auto-close AudioContext cleanly after explosion tail finishes
  const closeTimer = window.setTimeout(() => {
    if (ctx.state !== "closed") {
      ctx.close().catch(() => {});
    }
  }, (fuseDurationSec + 1.6) * 1000);

  return () => {
    window.clearTimeout(closeTimer);
    if (ctx.state !== "closed") {
      ctx.close().catch(() => {});
    }
  };
}
