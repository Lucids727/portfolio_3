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

const RETURN_Y_KEY = "lucids_return_y";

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

    // When returning to "/", restore the exact vertical scroll position where the user left off
    let restoreRaf = 0;
    if (dir === "back" && pathname === "/") {
      try {
        const rawY = sessionStorage.getItem(RETURN_Y_KEY);
        if (rawY !== null) {
          const targetY = Number(rawY);
          sessionStorage.removeItem(RETURN_Y_KEY);
          if (Number.isFinite(targetY) && targetY > 0) {
            const html = document.documentElement;
            const prevBehavior = html.style.scrollBehavior;
            html.style.scrollBehavior = "auto";
            const deadline = performance.now() + 900;

            const tryRestore = () => {
              const maxScroll = Math.max(0, html.scrollHeight - window.innerHeight);
              if (maxScroll >= targetY - 10 || performance.now() >= deadline) {
                window.scrollTo(0, Math.min(targetY, maxScroll));
                html.style.scrollBehavior = prevBehavior;
              } else {
                window.scrollTo(0, Math.min(targetY, maxScroll));
                restoreRaf = window.requestAnimationFrame(tryRestore);
              }
            };
            restoreRaf = window.requestAnimationFrame(tryRestore);
          }
        }
      } catch {
        // ignore storage errors
      }
    }

    if (dir === "none") {
      setPhase("idle");
      return () => {
        if (restoreRaf) window.cancelAnimationFrame(restoreRaf);
      };
    }

    // Snap the incoming page offscreen first, wait two frames so the browser
    // commits that starting state, then slide smoothly to idle.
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
      if (restoreRaf) window.cancelAnimationFrame(restoreRaf);
    };
  }, [pathname]);

  const navigateWithSlide = useCallback(
    (href: string, direction: "forward" | "back") => {
      if (navTimerRef.current) {
        window.clearTimeout(navTimerRef.current);
      }

      if (direction === "forward" && pathname === "/") {
        try {
          sessionStorage.setItem(RETURN_Y_KEY, String(Math.round(window.scrollY)));
        } catch {
          // ignore
        }
      }

      pendingDirRef.current = direction;
      setPhase(direction === "forward" ? "exit-left" : "exit-right");

      navTimerRef.current = window.setTimeout(() => {
        if (direction === "back") {
          router.push(href, { scroll: false });
        } else {
          router.push(href);
        }
      }, 260);
    },
    [pathname, router]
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
