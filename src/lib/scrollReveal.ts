const PENDING = "reveal-pending";

/**
 * Fades each [data-reveal] element in, once, when it scrolls into view.
 * With data-reveal="draw" it waits until most of the element is visible and
 * leaves the animation to CSS.
 */
export function initScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return () => {};
  }

  const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");

  const observer = new IntersectionObserver(
    (entries) => {
      let order = 0;
      for (const entry of entries) {
        const { isIntersecting, intersectionRatio, boundingClientRect } = entry;
        const target = entry.target as HTMLElement;
        const draws = target.dataset.reveal === "draw";
        if (!isIntersecting || (draws && intersectionRatio < 0.6)) continue;
        observer.unobserve(target);
        target.classList.remove(PENDING);
        if (draws || boundingClientRect.bottom < 0) continue; // already scrolled past
        target.animate(
          [
            { opacity: 0, transform: "translateY(24px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 700,
            delay: Math.min(order++ * 50, 600),
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          },
        );
      }
    },
    // the huge top margin also reveals sections skipped by a menu jump
    { rootMargin: "100000px 0px -10% 0px", threshold: [0, 0.6] },
  );

  elements.forEach((element) => {
    element.classList.add(PENDING);
    observer.observe(element);
  });

  return () => {
    observer.disconnect();
    elements.forEach((element) => element.classList.remove(PENDING));
  };
}
