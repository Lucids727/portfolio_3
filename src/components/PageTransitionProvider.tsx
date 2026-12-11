"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";

type Direction = "forward" | "back" | "none";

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
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "exit-left" | "exit-right" | "enter-from-right" | "enter-from-left">("idle");
  const pendingDirRef = React.useRef<Direction>("none");

  useEffect(() => {
    if (pendingDirRef.current === "forward") {
      setPhase("enter-from-right");
    } else if (pendingDirRef.current === "back") {
      setPhase("enter-from-left");
    } else {
      setPhase("idle");
    }
    pendingDirRef.current = "none";

    const id = window.requestAnimationFrame(() => {
      setPhase("idle");
    });
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);

  const navigateWithSlide = useCallback(
    (href: string, direction: "forward" | "back") => {
      if (prefersReduced) {
        router.push(href);
        return;
      }

      pendingDirRef.current = direction;
      setPhase(direction === "forward" ? "exit-left" : "exit-right");

      window.setTimeout(() => {
        router.push(href);
      }, 210);
    },
    [prefersReduced, router]
  );

  const animateProps =
    prefersReduced
      ? { x: 0, opacity: 1 }
      : phase === "exit-left"
      ? { x: -48, opacity: 0 }
      : phase === "exit-right"
      ? { x: 48, opacity: 0 }
      : phase === "enter-from-right"
      ? { x: 56, opacity: 0 }
      : phase === "enter-from-left"
      ? { x: -56, opacity: 0 }
      : { x: 0, opacity: 1 };

  const isEnteringReset =
    phase === "enter-from-right" || phase === "enter-from-left";

  return (
    <TransitionCtx.Provider value={{ navigateWithSlide }}>
      <motion.div
        animate={animateProps}
        transition={
          isEnteringReset
            ? { duration: 0 }
            : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
        }
      >
        {children}
      </motion.div>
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
