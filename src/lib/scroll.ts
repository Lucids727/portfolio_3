export function smoothScrollTo(targetY: number, duration = 850) {
  if (typeof window === "undefined") return;

  const prefersReduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  if (prefersReduced) {
    window.scrollTo(0, targetY);
    return;
  }

  const startY = window.scrollY;
  const delta = targetY - startY;
  if (Math.abs(delta) < 2) return;

  const startTime = performance.now();
  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    window.scrollTo(0, startY + delta * easeInOutCubic(progress));
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };

  window.requestAnimationFrame(step);
}

export function smoothScrollToId(id: string, duration = 850) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  const targetY = el
    ? el.getBoundingClientRect().top + window.scrollY
    : Math.round(window.innerHeight * 0.9);
  smoothScrollTo(targetY, duration);
}
