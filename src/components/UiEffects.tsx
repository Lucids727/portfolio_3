"use client";

import { useEffect, useRef } from "react";
import { useAudio } from "./AudioProvider";
import { playClickThock, playHoverThock } from "@/lib/sfx";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input[type="range"]';

export function UiEffects() {
  const { soundEnabled, isMuted } = useAudio();
  const lastTargetRef = useRef<Element | null>(null);

  useEffect(() => {
    const sfxActive = soundEnabled && !isMuted;

    const onPointerOver = (e: PointerEvent) => {
      if (!sfxActive) return;
      const target = (e.target as HTMLElement | null)?.closest(
        INTERACTIVE_SELECTOR
      );
      if (!target || target === lastTargetRef.current) return;
      lastTargetRef.current = target;
      playHoverThock();
    };

    const onPointerOut = (e: PointerEvent) => {
      const leaving = (e.target as HTMLElement | null)?.closest(
        INTERACTIVE_SELECTOR
      );
      if (leaving && leaving === lastTargetRef.current) {
        const next = (e.relatedTarget as HTMLElement | null)?.closest(
          INTERACTIVE_SELECTOR
        );
        if (next !== leaving) lastTargetRef.current = null;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!sfxActive) return;
      const target = (e.target as HTMLElement | null)?.closest(
        INTERACTIVE_SELECTOR
      );
      if (!target) return;
      playClickThock();
    };

    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [soundEnabled, isMuted]);

  return null;
}
