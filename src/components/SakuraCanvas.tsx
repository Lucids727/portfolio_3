"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useAudio } from "./AudioProvider";

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  alpha: number;
  swayOffset: number;
}

export function SakuraCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { entered } = useAudio();

  useEffect(() => {
    if (!entered) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const petalCount = width < 640 ? 12 : 22;
    const petals: Petal[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: -0.25 + Math.random() * 0.55,
      vy: 0.4 + Math.random() * 0.7,
      size: 6 + Math.random() * 7,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      alpha: 0.28 + Math.random() * 0.38,
      swayOffset: Math.random() * Math.PI * 2,
    }));

    const drawPetal = (p: Petal) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;

      ctx.fillStyle = "#F3A9BE";
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 0.65);
      ctx.bezierCurveTo(
        p.size * 0.65,
        -p.size * 0.45,
        p.size * 0.55,
        p.size * 0.45,
        0,
        p.size * 0.75
      );
      ctx.bezierCurveTo(
        -p.size * 0.55,
        p.size * 0.45,
        -p.size * 0.65,
        -p.size * 0.45,
        0,
        -p.size * 0.65
      );
      ctx.fill();
      ctx.restore();
    };

    if (prefersReduced) {
      ctx.clearRect(0, 0, width, height);
      petals.forEach(drawPetal);
      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }

    let rafId = 0;
    let tick = 0;
    let lastFrame = 0;
    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (now - lastFrame < 32) return; // cap at ~30fps for low CPU overhead
      lastFrame = now;
      tick += 0.025;
      ctx.clearRect(0, 0, width, height);

      for (const p of petals) {
        p.x += p.vx + Math.sin(tick + p.swayOffset) * 0.35;
        p.y += p.vy;
        p.angle += p.spin;

        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 20) p.x = -20;
        if (p.x < -20) p.x = width + 20;

        drawPetal(p);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [prefersReduced, entered]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
