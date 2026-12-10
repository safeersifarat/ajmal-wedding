/**
 * Synthesizes the complete hardware-timed Web Audio SFX sequence synchronized
 * to InvitationGate's GSAP timeline:
 * - 0.00s -> 3.00s: Spark strike, rising fuse sizzle, and randomized crackle pops
 * - 3.00s: Wax-seal explosion punch + golden sparkle chimes
 * - 3.20s -> 4.45s: Subtle sculpted paper-flap unfold rustle
 * - 5.35s -> 7.80s: Sheer organza ribbon & bow untying silk slide + knot release
 * - 7.50s -> 10.10s: Twin tie-back silk curtains parting + royal reveal shimmer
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
  const tScale = fuseDurationSec / 3.0;

  // Reusable 3-second mono white-noise buffer (looped where needed)
  const sampleRate = ctx.sampleRate;
  const noiseLen = Math.ceil(sampleRate * 3.0);
  const noiseBuffer = ctx.createBuffer(1, noiseLen, sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) {
    data[i] = Math.random() * 2 - 1;
  }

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
  strikeGain.gain.exponentialRampToValueAtTime(0.26, t0 + 0.015);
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
  sizzleSrc.loop = true;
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
    const popAt =
      t0 +
      0.1 +
      (i / 24) * (fuseDurationSec - 0.18) +
      (Math.random() - 0.5) * 0.07;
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
  const boomOsc = ctx.createOscillator();
  boomOsc.type = "sine";
  boomOsc.frequency.setValueAtTime(145, tEnd);
  boomOsc.frequency.exponentialRampToValueAtTime(36, tEnd + 0.45);

  const boomGain = ctx.createGain();
  boomGain.gain.setValueAtTime(0.001, tEnd);
  boomGain.gain.exponentialRampToValueAtTime(0.45, tEnd + 0.015);
  boomGain.gain.exponentialRampToValueAtTime(0.0001, tEnd + 0.55);

  boomOsc.connect(boomGain);
  boomGain.connect(master);
  boomOsc.start(tEnd);
  boomOsc.stop(tEnd + 0.6);

  const burstSrc = ctx.createBufferSource();
  burstSrc.buffer = noiseBuffer;
  const burstFilter = ctx.createBiquadFilter();
  burstFilter.type = "lowpass";
  burstFilter.frequency.setValueAtTime(1400, tEnd);
  burstFilter.frequency.exponentialRampToValueAtTime(130, tEnd + 0.65);

  const burstGain = ctx.createGain();
  burstGain.gain.setValueAtTime(0.001, tEnd);
  burstGain.gain.exponentialRampToValueAtTime(0.34, tEnd + 0.012);
  burstGain.gain.exponentialRampToValueAtTime(0.0001, tEnd + 0.72);

  burstSrc.connect(burstFilter);
  burstFilter.connect(burstGain);
  burstGain.connect(master);
  burstSrc.start(tEnd);
  burstSrc.stop(tEnd + 0.75);

  [1046.5, 1318.51, 1567.98, 2093.0].forEach((freq, idx) => {
    const chimeStart = tEnd + 0.02 + idx * 0.028;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, chimeStart);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, chimeStart);
    g.gain.exponentialRampToValueAtTime(0.05, chimeStart + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, chimeStart + 1.15);

    osc.connect(g);
    g.connect(master);
    osc.start(chimeStart);
    osc.stop(chimeStart + 1.2);
  });

  // ------------------------------------------------------------------
  // 5. ENVELOPE PAPER UNFOLD RUSTLE (t = 3.20s -> 4.60s)
  // ------------------------------------------------------------------
  const flapStart = tEnd + 0.2 * tScale;
  const flapEnd = tEnd + 1.65 * tScale;
  const flapSrc = ctx.createBufferSource();
  flapSrc.buffer = noiseBuffer;
  flapSrc.loop = true;

  const flapFilter = ctx.createBiquadFilter();
  flapFilter.type = "bandpass";
  flapFilter.Q.setValueAtTime(1.1, flapStart);
  flapFilter.frequency.setValueAtTime(950, flapStart);
  flapFilter.frequency.linearRampToValueAtTime(1650, flapStart + 0.75 * tScale);
  flapFilter.frequency.linearRampToValueAtTime(750, flapEnd);

  const flapGain = ctx.createGain();
  flapGain.gain.setValueAtTime(0.0001, flapStart);
  flapGain.gain.linearRampToValueAtTime(0.085, flapStart + 0.35 * tScale);
  flapGain.gain.linearRampToValueAtTime(0.06, flapStart + 0.9 * tScale);
  flapGain.gain.exponentialRampToValueAtTime(0.0001, flapEnd);

  flapSrc.connect(flapFilter);
  flapFilter.connect(flapGain);
  flapGain.connect(master);
  flapSrc.start(flapStart, 0.3);
  flapSrc.stop(flapEnd + 0.05);

  // ------------------------------------------------------------------
  // 6. RIBBON & BOW UNFOLDING SFX (t = 5.35s -> 7.80s)
  //    Soft silk tension slide as loops untie + airy glide as bands slip off
  // ------------------------------------------------------------------
  const ribStart = t0 + 5.35 * tScale;
  const ribKnot = t0 + 6.65 * tScale;
  const ribEnd = t0 + 7.8 * tScale;

  // Sheer silk friction whisper during loop untie
  const ribSrc = ctx.createBufferSource();
  ribSrc.buffer = noiseBuffer;
  ribSrc.loop = true;

  const ribFilter = ctx.createBiquadFilter();
  ribFilter.type = "bandpass";
  ribFilter.Q.setValueAtTime(1.8, ribStart);
  ribFilter.frequency.setValueAtTime(1450, ribStart);
  ribFilter.frequency.linearRampToValueAtTime(2650, ribKnot);
  ribFilter.frequency.linearRampToValueAtTime(1250, ribEnd);

  const ribGain = ctx.createGain();
  ribGain.gain.setValueAtTime(0.0001, ribStart);
  ribGain.gain.linearRampToValueAtTime(0.11, ribStart + 0.45 * tScale);
  ribGain.gain.linearRampToValueAtTime(0.14, ribKnot);
  ribGain.gain.linearRampToValueAtTime(0.09, ribEnd - 0.35 * tScale);
  ribGain.gain.exponentialRampToValueAtTime(0.0001, ribEnd);

  ribSrc.connect(ribFilter);
  ribFilter.connect(ribGain);
  ribGain.connect(master);
  ribSrc.start(ribStart, 0.9);
  ribSrc.stop(ribEnd + 0.05);

  // Delicate crystalline silk-release glint right as bow knot slips free (~6.65s)
  [1318.51, 1760.0].forEach((freq, idx) => {
    const tGlint = ribKnot + idx * 0.09;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, tGlint);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, tGlint);
    g.gain.exponentialRampToValueAtTime(0.032, tGlint + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, tGlint + 0.85);

    osc.connect(g);
    g.connect(master);
    osc.start(tGlint);
    osc.stop(tGlint + 0.9);
  });

  // ------------------------------------------------------------------
  // 7. CURTAIN OPENING SFX (t = 7.50s -> 10.10s)
  //    Warm sweeping silk drapery draw + soft royal chord on card reveal
  // ------------------------------------------------------------------
  const curStart = t0 + 7.5 * tScale;
  const curPeak = t0 + 8.75 * tScale;
  const curEnd = t0 + 10.15 * tScale;

  // Warm mid-body cloth swoosh
  const curBodySrc = ctx.createBufferSource();
  curBodySrc.buffer = noiseBuffer;
  curBodySrc.loop = true;

  const curBodyFilter = ctx.createBiquadFilter();
  curBodyFilter.type = "bandpass";
  curBodyFilter.Q.setValueAtTime(0.9, curStart);
  curBodyFilter.frequency.setValueAtTime(420, curStart);
  curBodyFilter.frequency.linearRampToValueAtTime(980, curPeak);
  curBodyFilter.frequency.linearRampToValueAtTime(480, curEnd);

  const curBodyGain = ctx.createGain();
  curBodyGain.gain.setValueAtTime(0.0001, curStart);
  curBodyGain.gain.linearRampToValueAtTime(0.18, curPeak);
  curBodyGain.gain.exponentialRampToValueAtTime(0.0001, curEnd);

  curBodySrc.connect(curBodyFilter);
  curBodyFilter.connect(curBodyGain);
  curBodyGain.connect(master);
  curBodySrc.start(curStart, 1.4);
  curBodySrc.stop(curEnd + 0.05);

  // Soft high silk shimmer layer synced with curtain pleats
  const curSilkSrc = ctx.createBufferSource();
  curSilkSrc.buffer = noiseBuffer;
  curSilkSrc.loop = true;

  const curSilkFilter = ctx.createBiquadFilter();
  curSilkFilter.type = "bandpass";
  curSilkFilter.Q.setValueAtTime(2.0, curStart);
  curSilkFilter.frequency.setValueAtTime(2100, curStart);
  curSilkFilter.frequency.linearRampToValueAtTime(3200, curPeak);
  curSilkFilter.frequency.linearRampToValueAtTime(1750, curEnd);

  const curSilkGain = ctx.createGain();
  curSilkGain.gain.setValueAtTime(0.0001, curStart);
  curSilkGain.gain.linearRampToValueAtTime(0.07, curPeak);
  curSilkGain.gain.exponentialRampToValueAtTime(0.0001, curEnd);

  curSilkSrc.connect(curSilkFilter);
  curSilkFilter.connect(curSilkGain);
  curSilkGain.connect(master);
  curSilkSrc.start(curStart, 2.1);
  curSilkSrc.stop(curEnd + 0.05);

  // Warm airy reveal chord as inner invitation card opens (8.55s -> 10.75s)
  const revealAt = t0 + 8.55 * tScale;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
    const noteStart = revealAt + idx * 0.065;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, noteStart);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, noteStart);
    g.gain.linearRampToValueAtTime(0.036, noteStart + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, noteStart + 1.9);

    osc.connect(g);
    g.connect(master);
    osc.start(noteStart);
    osc.stop(noteStart + 2.0);
  });

  // Cleanly close AudioContext after reveal shimmer tail completes
  const totalSec = 11.4 * tScale;
  const closeTimer = window.setTimeout(() => {
    if (ctx.state !== "closed") {
      ctx.close().catch(() => {});
    }
  }, totalSec * 1000);

  return () => {
    window.clearTimeout(closeTimer);
    if (ctx.state !== "closed") {
      ctx.close().catch(() => {});
    }
  };
}
