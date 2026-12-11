"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export function HoverVolumeControl({
  volume,
  isMuted,
  onToggleMute,
  onChangeVolume,
  ariaLabel,
  buttonAriaLabel,
  compact = false,
}: {
  volume: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onChangeVolume: (v: number) => void;
  ariaLabel: string;
  buttonAriaLabel: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const draggingRef = useRef(false);
  const hideTimerRef = useRef<number | null>(null);

  const clearHideTimer = () => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const reveal = () => {
    clearHideTimer();
    setOpen(true);
  };

  const scheduleHide = () => {
    clearHideTimer();
    if (draggingRef.current) return;
    // Stay open long enough (~950ms) to comfortably grab/adjust, then hide smoothly
    hideTimerRef.current = window.setTimeout(() => {
      if (!draggingRef.current) setOpen(false);
    }, 950);
  };

  useEffect(() => {
    return () => clearHideTimer();
  }, []);

  const effectiveVol = isMuted ? 0 : volume;

  return (
    <div
      onPointerEnter={reveal}
      onPointerLeave={scheduleHide}
      onFocus={reveal}
      onBlur={scheduleHide}
      className={`flex items-center rounded-full border border-[#E06C8E]/25 bg-white/85 transition-all duration-200 ${
        open ? "gap-1.5 pr-2.5" : "gap-0 pr-0"
      }`}
    >
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={buttonAriaLabel}
        className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full text-[#5C4F54] transition hover:text-[#1A1517] ${
          compact ? "h-7 w-7" : "h-9 w-9"
        }`}
      >
        {isMuted || volume === 0 ? (
          <VolumeX className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
        ) : (
          <Volume2 className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
        )}
      </button>

      <div
        className={`overflow-hidden transition-all duration-200 ease-out ${
          open ? "w-16 opacity-100 sm:w-20" : "w-0 opacity-0"
        }`}
      >
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={effectiveVol}
          onPointerDown={() => {
            draggingRef.current = true;
            clearHideTimer();
          }}
          onPointerUp={() => {
            draggingRef.current = false;
            scheduleHide();
          }}
          onChange={(e) => onChangeVolume(Number(e.target.value))}
          aria-label={ariaLabel}
          tabIndex={open ? 0 : -1}
          className="block h-1 w-full cursor-pointer appearance-none rounded-full accent-[#B83E64]"
          style={{
            background: `linear-gradient(to right, #E06C8E ${effectiveVol * 100}%, rgba(246,194,208,0.55) ${effectiveVol * 100}%)`,
          }}
        />
      </div>
    </div>
  );
}
