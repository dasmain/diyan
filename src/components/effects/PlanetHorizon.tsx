"use client";

import earthLarge from "@/assets/earth-4096.webp";
import earthSmall from "@/assets/earth-2560.webp";
import { createEarth } from "@/lib/earth";
import { cn } from "@/lib/utils";
import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type RefObject } from "react";

const START_LONGITUDE = 67; // Pakistan faces the visitor first
const DEGREES_PER_SECOND = 1.5;
const TEXT_MARGIN = 16;

/**
 * The top of a slowly turning Earth behind the footer. A plain CSS curve shows
 * until the globe has loaded, and stays where it cannot.
 */
export function PlanetHorizon({ textRef }: { textRef: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  // a function, not a range: framer hands ranged opacity to the browser's
  // scroll timeline, which gets the fade wrong here
  const opacity = useTransform(() => Math.min(scrollYProgress.get() / 0.6, 1));

  useEffect(() => {
    const root = ref.current;
    const canvas = canvasRef.current;
    const text = textRef.current;
    if (!root || !canvas || !text) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let drawEarth: ReturnType<typeof createEarth> = null;
    let facing = START_LONGITUDE;
    let dark = 0;
    let frame = 0;
    let last = 0;
    let stopped = false;

    const measure = () => {
      const textTop =
        root.getBoundingClientRect().bottom - text.getBoundingClientRect().top + TEXT_MARGIN;
      root.style.setProperty("--text-top", `${textTop}px`);
      dark = textTop / canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      drawEarth?.(facing, dark);
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(canvas);
    sizes.observe(text);

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      // it turns slowly: 30 frames a second look the same as 60
      if (now - last < 30) return;
      facing -= Math.min((now - last) / 1000, 0.1) * DEGREES_PER_SECOND;
      last = now;
      drawEarth?.(facing, dark);
    };
    const visibility = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      // a busy page can deliver several changes at once: the last one counts
      if (entries.at(-1)?.isIntersecting) frame = requestAnimationFrame(loop);
    });

    const load = async () => {
      const response = await fetch(window.innerWidth < 768 ? earthSmall : earthLarge);
      const photo = await createImageBitmap(await response.blob());
      if (stopped) return;
      drawEarth = createEarth(canvas, photo);
      photo.close();
      if (!drawEarth) return;
      drawEarth(facing, dark);
      setReady(true);
      if (!still) visibility.observe(canvas);
    };
    // about a screen and a half early, so it is ready on arrival
    const approach = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        approach.disconnect();
        load().catch(() => {}); // the curve is already showing
      },
      { rootMargin: "150% 0px" },
    );
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (!connection?.saveData) approach.observe(root);

    const onLost = () => {
      visibility.disconnect();
      cancelAnimationFrame(frame);
      setReady(false);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visibility.disconnect();
      approach.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, [textRef]);

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[calc(var(--earth-visible)+130px)] overflow-hidden"
      aria-hidden
    >
      <motion.div className="h-full" style={{ opacity }}>
        <div className="planet-horizon h-full" />
        <canvas
          ref={canvasRef}
          className={cn(
            "absolute bottom-0 left-1/2 h-(--earth-visible) w-[min(100%,calc(var(--earth-r)*2))] -translate-x-1/2 transition-opacity duration-1000",
            !ready && "opacity-0",
          )}
        />
      </motion.div>
    </div>
  );
}
