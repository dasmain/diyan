import Lenis from "lenis";

const JUMP_SECONDS = 1.25;

let lenis: Lenis | null = null;
let jumpEndsAt = 0;

const easeOut = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function getLenis() {
  return lenis;
}

/** True while the page is travelling to a clicked section link. */
export function isJumping() {
  return performance.now() < jumpEndsAt;
}

export function initSmoothScroll() {
  if (typeof window === "undefined") return () => {};

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (prefersReduced) {
    const onClick = (event: MouseEvent) => {
      const anchor = getHashAnchor(event);
      if (!anchor) return;
      event.preventDefault();
      const target = document.querySelector(anchor.hash);
      if (target instanceof HTMLElement) {
        target.scrollIntoView({ behavior: "auto", block: "start" });
        history.pushState(null, "", anchor.hash);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }

  lenis = new Lenis({
    duration: 1.2,
    easing: easeOut,
    smoothWheel: true,
  });

  let frame = 0;
  const raf = (time: number) => {
    lenis?.raf(time);
    frame = requestAnimationFrame(raf);
  };
  frame = requestAnimationFrame(raf);

  const onClick = (event: MouseEvent) => {
    const anchor = getHashAnchor(event);
    if (!anchor || !lenis) return;

    event.preventDefault();
    event.stopPropagation();

    const hash = decodeURIComponent(anchor.hash);
    const distance = anchorDistance(hash);
    const isLong = distance > window.innerHeight * 1.5;
    if (isLong) hideContentWhileTravelling();

    jumpEndsAt = performance.now() + JUMP_SECONDS * 1000;
    lenis.scrollTo(hash, {
      offset: 0,
      duration: JUMP_SECONDS,
      easing: isLong ? easeInOut : easeOut,
      onComplete: () => {
        history.pushState(null, "", hash);
      },
    });
  };

  document.addEventListener("click", onClick, true);

  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("click", onClick, true);
    lenis?.destroy();
    lenis = null;
  };
}

function anchorDistance(hash: string) {
  const target = document.querySelector(hash);
  return target ? Math.abs(target.getBoundingClientRect().top) : 0;
}

/** Drawing every section as it flies past is what makes long jumps stutter. */
function hideContentWhileTravelling() {
  const hidden = { opacity: 0, visibility: "hidden" };
  document.querySelector("main")?.animate(
    [
      { opacity: 1, visibility: "visible" },
      { ...hidden, offset: 0.18 },
      { ...hidden, offset: 0.72 },
      { opacity: 1, visibility: "visible" },
    ],
    { duration: JUMP_SECONDS * 1000 },
  );
}

function getHashAnchor(event: MouseEvent): HTMLAnchorElement | null {
  const target = event.target;
  if (!(target instanceof Element)) return null;

  const anchor = target.closest("a");
  if (!(anchor instanceof HTMLAnchorElement)) return null;
  if (!anchor.hash || anchor.target === "_blank") return null;

  try {
    const url = new URL(anchor.href);
    const current = new URL(window.location.href);
    if (url.origin !== current.origin || url.pathname !== current.pathname) {
      return null;
    }
  } catch {
    return null;
  }

  if (!document.querySelector(anchor.hash)) return null;
  return anchor;
}
