"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type Direction = "forward" | "back" | "none";
type Phase =
  | "idle"
  | "exit-left"
  | "exit-right"
  | "enter-from-right"
  | "enter-from-left";

interface TransitionContextValue {
  navigateWithSlide: (href: string, direction: "forward" | "back") => void;
}

const TransitionCtx = createContext<TransitionContextValue>({
  navigateWithSlide: () => {},
});

export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const pendingDirRef = useRef<Direction>("none");
  const navTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const dir = pendingDirRef.current;
    pendingDirRef.current = "none";

    if (dir === "none") {
      setPhase("idle");
      return;
    }

    // Position the newly mounted route offscreen with transition disabled,
    // wait two animation frames so the browser commits that starting state,
    // then transition smoothly into place.
    setPhase(dir === "forward" ? "enter-from-right" : "enter-from-left");

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setPhase("idle");
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [pathname]);

  const navigateWithSlide = useCallback(
    (href: string, direction: "forward" | "back") => {
      if (navTimerRef.current) {
        window.clearTimeout(navTimerRef.current);
      }

      pendingDirRef.current = direction;
      setPhase(direction === "forward" ? "exit-left" : "exit-right");

      navTimerRef.current = window.setTimeout(() => {
        router.push(href);
      }, 260);
    },
    [router]
  );

  const isSnapReset =
    phase === "enter-from-right" || phase === "enter-from-left";

  const transform =
    phase === "exit-left"
      ? "translate3d(-32vw, 0, 0)"
      : phase === "exit-right"
      ? "translate3d(32vw, 0, 0)"
      : phase === "enter-from-right"
      ? "translate3d(32vw, 0, 0)"
      : phase === "enter-from-left"
      ? "translate3d(-32vw, 0, 0)"
      : "none";

  const opacity = phase === "idle" ? 1 : 0;

  return (
    <TransitionCtx.Provider value={{ navigateWithSlide }}>
      <div
        data-slide-phase={phase}
        style={{
          transform,
          opacity,
          transition: isSnapReset
            ? "none"
            : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease",
          willChange: phase === "idle" ? "auto" : "transform, opacity",
        }}
      >
        {children}
      </div>
    </TransitionCtx.Provider>
  );
}

export function SlideLink({
  href,
  direction,
  className,
  children,
}: {
  href: string;
  direction: "forward" | "back";
  className?: string;
  children: React.ReactNode;
}) {
  const { navigateWithSlide } = useContext(TransitionCtx);

  return (
    <Link
      href={href}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          return;
        }
        e.preventDefault();
        navigateWithSlide(href, direction);
      }}
      className={className}
    >
      {children}
    </Link>
  );
}
