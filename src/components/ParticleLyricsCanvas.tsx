"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  alpha: number;
  nx: number;
  isSakura: boolean;
}

export function ParticleLyricsCanvas({
  text,
  progress,
}: {
  text: string;
  progress: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const progressRef = useRef(progress);
  const prefersReduced = useReducedMotion();

  progressRef.current = progress;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = canvas.parentElement?.clientWidth || 760;
    const height = canvas.parentElement?.clientHeight || 220;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    // Sample text pixel points on an offscreen canvas
    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = width;
    sampleCanvas.height = height;
    const sCtx = sampleCanvas.getContext("2d");
    if (!sCtx) return;

    const displayText = text || "♪ seisyun complex · kessoku band";
    const baseSize = width < 520 ? 30 : 48;
    const fontSize =
      displayText.length > 34
        ? Math.round(baseSize * 0.68)
        : displayText.length > 24
        ? Math.round(baseSize * 0.82)
        : baseSize;

    sCtx.clearRect(0, 0, width, height);
    sCtx.fillStyle = "#1A1517";
    sCtx.textAlign = "center";
    sCtx.textBaseline = "middle";
    sCtx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;

    // Wrap into max 2 lines if long
    const words = displayText.split(" ");
    if (words.length >= 4 && displayText.length > 22) {
      const mid = Math.ceil(words.length / 2);
      const line1 = words.slice(0, mid).join(" ");
      const line2 = words.slice(mid).join(" ");
      sCtx.fillText(line1, width / 2, height / 2 - fontSize * 0.62, width - 36);
      sCtx.fillText(line2, width / 2, height / 2 + fontSize * 0.62, width - 36);
    } else {
      sCtx.fillText(displayText, width / 2, height / 2, width - 36);
    }

    const imgData = sCtx.getImageData(0, 0, width, height).data;
    const step = width < 520 ? 3 : 4;
    const targets: { x: number; y: number }[] = [];
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const alpha = imgData[(y * width + x) * 4 + 3];
        if (alpha > 110) {
          targets.push({ x, y });
        }
      }
    }

    // Cap particle count for 60fps smoothness
    const maxParticles = 1150;
    const stride = Math.max(1, Math.ceil(targets.length / maxParticles));
    const sampled = targets.filter((_, idx) => idx % stride === 0);

    const existing = particlesRef.current;
    const nextParticles: Particle[] = sampled.map((pt, idx) => {
      const prev = existing[idx % Math.max(1, existing.length)];
      return {
        x: prev ? prev.x : Math.random() * width,
        y: prev ? prev.y : Math.random() * height,
        vx: prev ? prev.vx + (Math.random() - 0.5) * 1.4 : 0,
        vy: prev ? prev.vy + (Math.random() - 0.5) * 1.4 : 0,
        tx: pt.x,
        ty: pt.y,
        size: 1.4 + Math.random() * 1.1,
        alpha: 0.72 + Math.random() * 0.28,
        nx: pt.x / Math.max(1, width),
        isSakura: Math.random() > 0.72,
      };
    });

    particlesRef.current = nextParticles;

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.04;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const prog = progressRef.current;
      for (const p of particlesRef.current) {
        if (prefersReduced) {
          p.x = p.tx;
          p.y = p.ty;
        } else {
          const dx = p.tx - p.x;
          const dy = p.ty - p.y;
          p.vx = (p.vx + dx * 0.14) * 0.74;
          p.vy = (p.vy + dy * 0.14) * 0.74;
          p.x += p.vx + Math.sin(tick + p.tx * 0.03) * 0.12;
          p.y += p.vy + Math.cos(tick + p.ty * 0.03) * 0.12;
        }

        const highlighted = p.nx <= prog + 0.08;
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = highlighted
          ? p.isSakura
            ? "#E06C8E"
            : "#B83E64"
          : p.isSakura
          ? "#E9A9BE"
          : "#3B3136";

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [text, prefersReduced]);

  return (
    <div className="relative h-[180px] w-full max-w-[780px] sm:h-[220px]">
      <canvas
        ref={canvasRef}
        aria-label={`particle lyrics: ${text}`}
        className="h-full w-full"
      />
    </div>
  );
}
