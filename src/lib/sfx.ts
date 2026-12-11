"use client";

let audioCtx: AudioContext | null = null;
let lastHoverAt = 0;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Subtle warm PBT-style mechanical thock on hovering interactive elements.
 */
export function playHoverThock() {
  const nowMs = performance.now();
  if (nowMs - lastHoverAt < 50) return;
  lastHoverAt = nowMs;

  const ctx = getCtx();
  if (!ctx || ctx.state !== "running") return;

  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(240, t);
  osc.frequency.exponentialRampToValueAtTime(92, t + 0.028);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(750, t);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.055, t + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 0.036);
}

/**
 * Tactile click-thock sound on pressing buttons and links.
 */
export function playClickThock() {
  const ctx = getCtx();
  if (!ctx) return;

  const t = ctx.currentTime;

  // Low warm keycap body
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(320, t);
  osc.frequency.exponentialRampToValueAtTime(82, t + 0.042);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1100, t);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.11, t + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.046);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 0.05);
}
