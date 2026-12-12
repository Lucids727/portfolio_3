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
  navigateWithSlide: (
    href: string,
    direction: "forward" | "back",
    returnId?: string
  ) => void;
}

const TransitionCtx = createContext<TransitionContextValue>({
  navigateWithSlide: () => {},
});

const RETURN_Y_KEY = "lucids_return_y";
const RETURN_ID_KEY = "lucids_return_id";
const RETURN_OFFSET_KEY = "lucids_return_offset";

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

  // Prefetch home route when viewing a story so going back has zero server stall
  useEffect(() => {
    if (pathname.startsWith("/work")) {
      router.prefetch("/");
    }
  }, [pathname, router]);

  useEffect(() => {
    const dir = pendingDirRef.current;
    pendingDirRef.current = "none";

    if (dir === "none") {
      setPhase("idle");
      return;
    }

    const startPhase: Phase =
      dir === "forward" ? "enter-from-right" : "enter-from-left";
    setPhase(startPhase);

    let raf1 = 0;
    let raf2 = 0;

    const triggerSlideIn = () => {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setPhase("idle");
        });
      });
    };

    if (dir === "back" && pathname === "/") {
      let targetY = 0;
      let returnId = "";
      let returnOffset: number | null = null;
      try {
        const rawY = sessionStorage.getItem(RETURN_Y_KEY);
        const rawOffset = sessionStorage.getItem(RETURN_OFFSET_KEY);
        returnId = sessionStorage.getItem(RETURN_ID_KEY) || "";
        if (rawY !== null) {
          targetY = Math.max(0, Number(rawY) || 0);
        }
        if (rawOffset !== null && Number.isFinite(Number(rawOffset))) {
          returnOffset = Number(rawOffset);
        }
        sessionStorage.removeItem(RETURN_Y_KEY);
        sessionStorage.removeItem(RETURN_ID_KEY);
        sessionStorage.removeItem(RETURN_OFFSET_KEY);
      } catch {
        // ignore
      }

      if (targetY > 0 || returnId) {
        const html = document.documentElement;
        const prevBehavior = html.style.scrollBehavior;
        html.style.scrollBehavior = "auto";
        const deadline = performance.now() + 900;

        const waitUntilSeated = () => {
          const anchor = returnId ? document.getElementById(returnId) : null;
          let desiredY = targetY;

          if (anchor && returnOffset !== null) {
            const anchorTop = anchor.getBoundingClientRect().top + window.scrollY;
            desiredY = Math.max(0, Math.round(anchorTop + returnOffset));
          }

          const maxScroll = Math.max(0, html.scrollHeight - window.innerHeight);
          const clampedTarget = Math.min(desiredY, maxScroll);
          window.scrollTo(0, clampedTarget);

          const ready =
            (!returnId || Boolean(anchor)) &&
            maxScroll >= desiredY - 10 &&
            Math.abs(window.scrollY - clampedTarget) < 6;

          if (ready || performance.now() >= deadline) {
            html.style.scrollBehavior = prevBehavior;
            triggerSlideIn();
          } else {
            raf1 = window.requestAnimationFrame(waitUntilSeated);
          }
        };

        raf1 = window.requestAnimationFrame(waitUntilSeated);
        return () => {
          html.style.scrollBehavior = prevBehavior;
          window.cancelAnimationFrame(raf1);
          if (raf2) window.cancelAnimationFrame(raf2);
        };
      }
    }

    triggerSlideIn();

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [pathname]);

  const navigateWithSlide = useCallback(
    (href: string, direction: "forward" | "back", returnId?: string) => {
      if (navTimerRef.current) {
        window.clearTimeout(navTimerRef.current);
      }

      if (direction === "forward" && pathname === "/") {
        try {
          const scrollY = Math.round(window.scrollY);
          sessionStorage.setItem(RETURN_Y_KEY, String(scrollY));
          if (returnId) {
            sessionStorage.setItem(RETURN_ID_KEY, returnId);
            const anchor = document.getElementById(returnId);
            if (anchor) {
              const anchorTop = anchor.getBoundingClientRect().top + scrollY;
              sessionStorage.setItem(
                RETURN_OFFSET_KEY,
                String(Math.round(scrollY - anchorTop))
              );
            }
          }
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
      }, 240);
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
        className="relative z-10"
        style={{
          transform,
          opacity,
          transition: isSnapReset
            ? "none"
            : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease",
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
  returnId,
  className,
  children,
}: {
  href: string;
  direction: "forward" | "back";
  returnId?: string;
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
        navigateWithSlide(href, direction, returnId);
      }}
      className={className}
    >
      {children}
    </Link>
  );
}
