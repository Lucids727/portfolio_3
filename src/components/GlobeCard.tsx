"use client";

import { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import { useReducedMotion } from "framer-motion";
import { siteConfig } from "@/config/site";

export function GlobeCard({ temp }: { temp: number | null }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerInteracting = useRef<number | null>(null);
  const pointerDelta = useRef(0);
  const phiRef = useRef(1.9); // oriented near Vietnam
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let globe: ReturnType<typeof createGlobe> | null = null;
    try {
      const size = Math.min(260, canvas.parentElement?.clientWidth || 250);
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width: size * dpr,
        height: size * dpr,
        phi: phiRef.current,
        theta: 0.22,
        dark: 0,
        diffuse: 1.15,
        mapSamples: 8000,
        mapBrightness: 3.2,
        baseColor: [0.99, 0.96, 0.97],
        markerColor: [0.88, 0.42, 0.56],
        glowColor: [0.98, 0.87, 0.91],
        markers: [
          {
            location: [siteConfig.location.lat, siteConfig.location.lng],
            size: 0.08,
          },
        ],
        onRender: (state) => {
          if (pointerInteracting.current === null && !prefersReduced) {
            phiRef.current += 0.0032;
          }
          state.phi = phiRef.current + pointerDelta.current;
        },
      });
    } catch {
      setWebglFailed(true);
    }

    return () => {
      globe?.destroy();
    };
  }, [prefersReduced, visible]);

  return (
    <div
      ref={containerRef}
      className="shoji-card relative flex flex-col items-center justify-between overflow-hidden rounded-3xl p-5"
    >
      <div className="flex w-full items-center justify-between">
        <span className="font-mono-label text-[11px] tracking-[0.14em] text-[#5C4F54] uppercase">
          location · 3d globe
        </span>
        <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-[#E06C8E]/30 bg-[#FDEFF3] px-2.5 py-0.5 text-[11px] text-[#B83E64]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E06C8E]" />
          <span>{temp !== null ? `${temp}°c` : "hcmc"}</span>
        </span>
      </div>

      <div
        className="relative my-2 flex aspect-square w-full max-w-[260px] items-center justify-center"
        onPointerEnter={() => setHovering(true)}
        onPointerLeave={() => {
          setHovering(false);
          pointerInteracting.current = null;
          setDragging(false);
        }}
      >
        {webglFailed ? (
          <div className="flex h-60 w-60 flex-col items-center justify-center rounded-full border border-dashed border-[#E06C8E]/50 bg-[#FDEFF3]/70 text-center">
            <span className="font-mono-label text-xs text-[#B83E64]">10.82° N, 106.63° E</span>
            <span className="font-mono-label mt-1 text-[11px] text-[#5C4F54]">
              ho chi minh city
            </span>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            aria-label="interactive 3d globe centered on ho chi minh city"
            onPointerDown={(e) => {
              pointerInteracting.current = e.clientX - pointerDelta.current * 140;
              setDragging(true);
            }}
            onPointerUp={() => {
              phiRef.current += pointerDelta.current;
              pointerDelta.current = 0;
              pointerInteracting.current = null;
              setDragging(false);
            }}
            onPointerMove={(e) => {
              if (pointerInteracting.current !== null) {
                pointerDelta.current = (e.clientX - pointerInteracting.current) / 140;
              }
            }}
            className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
          />
        )}

        {(hovering || dragging) && !webglFailed && (
          <span className="font-mono-label pointer-events-none absolute bottom-2 rounded-full bg-[#1A1517] px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-white uppercase shadow-sm">
            {dragging ? "rotating" : "drag"}
          </span>
        )}
      </div>

      <div className="flex w-full items-center justify-between text-xs text-[#5C4F54]">
        <span className="font-mono-label">{siteConfig.location.city}</span>
        <span className="font-mono-label">10.82°n · 106.63°e</span>
      </div>
    </div>
  );
}
