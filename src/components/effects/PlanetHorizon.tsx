"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/** The edge of a planet that rises behind the footer as the page ends. */
export function PlanetHorizon() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [220, 0]);
  // a function, not a range: framer hands ranged opacity to the browser's
  // scroll timeline, which gets the fade wrong here
  const opacity = useTransform(() => Math.min(scrollYProgress.get() / 0.6, 1));

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-x-0 -top-56 bottom-0 -z-10 overflow-hidden"
      aria-hidden
    >
      <motion.div
        className="planet-horizon h-full"
        style={still ? undefined : { y, opacity }}
      />
    </div>
  );
}
