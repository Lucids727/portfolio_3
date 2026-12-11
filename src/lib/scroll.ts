let activeRafId = 0;

function stopActiveScroll() {
  if (activeRafId) {
    window.cancelAnimationFrame(activeRafId);
    activeRafId = 0;
  }
}

export function smoothScrollTo(targetY: number, duration = 900) {
  if (typeof window === "undefined") return;

  stopActiveScroll();

  const html = document.documentElement;
  const prevBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";

  const startY = window.scrollY;
  const delta = targetY - startY;
  if (Math.abs(delta) < 2) {
    html.style.scrollBehavior = prevBehavior;
    return;
  }

  const startTime = performance.now();
  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const cleanup = () => {
    stopActiveScroll();
    html.style.scrollBehavior = prevBehavior;
    window.removeEventListener("wheel", cleanup);
    window.removeEventListener("touchstart", cleanup);
  };

  window.addEventListener("wheel", cleanup, { passive: true, once: true });
  window.addEventListener("touchstart", cleanup, { passive: true, once: true });

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    window.scrollTo(0, startY + delta * easeInOutCubic(progress));
    if (progress < 1) {
      activeRafId = window.requestAnimationFrame(step);
    } else {
      cleanup();
    }
  };

  activeRafId = window.requestAnimationFrame(step);
}

export function smoothScrollToId(id: string, duration = 900) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  const targetY = el
    ? el.getBoundingClientRect().top + window.scrollY
    : Math.round(window.innerHeight * 0.9);
  smoothScrollTo(targetY, duration);
}
