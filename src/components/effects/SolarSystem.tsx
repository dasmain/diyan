"use client";

import { cn } from "@/lib/utils";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";

// spread: how large the orbit grows as you scroll away; outer planets leave first
const PLANETS = [
  { size: 10, orbit: 56, color: "#94a3b8", seconds: 8, spread: 1.25 },
  { size: 14, orbit: 88, color: "#22d3ee", seconds: 12, spread: 1.5 },
  { size: 20, orbit: 124, color: "#7c3aed", seconds: 16, spread: 1.8 },
  { size: 14, orbit: 160, color: "#6366f1", seconds: 20, spread: 2.15 },
  { size: 26, orbit: 200, color: "#2eb9df", seconds: 26, spread: 2.6, ringed: true },
] as const;

type SolarSystemProps = {
  className?: string;
};

export function SolarSystem({ className }: SolarSystemProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  // starts once the system is centred, so phones see it whole before it departs
  const { scrollYProgress } = useScroll({
    target: rootRef,
    offset: ["center center", "end start"],
  });
  const sunScale = useTransform(scrollYProgress, [0, 1], [1, 0.45]);
  const sunOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  return (
    <div
      ref={rootRef}
      className={cn(
        "pointer-events-none relative mx-auto aspect-square w-[min(90vw,420px)]",
        className,
      )}
      aria-hidden
    >
      <motion.div
        className="absolute inset-0 z-10"
        style={still ? undefined : { scale: sunScale, opacity: sunOpacity }}
      >
        <div className="animate-sun absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_38%_32%,#fef3c7,#fcd34d_25%,#fb923c_60%,#f43f5e)] shadow-[0_0_40px_rgba(251,146,60,0.55)]" />
      </motion.div>
      {PLANETS.map((planet) => (
        <Orbit
          key={planet.orbit}
          planet={planet}
          progress={scrollYProgress}
          still={still}
        />
      ))}
    </div>
  );
}

function Orbit({
  planet,
  progress,
  still,
}: {
  planet: (typeof PLANETS)[number];
  progress: MotionValue<number>;
  still: boolean | null;
}) {
  const scale = useTransform(progress, [0, 1], [1, planet.spread]);
  const opacity = useTransform(progress, [0.2, 0.9], [1, 0]);

  return (
    <motion.div
      className="absolute inset-0"
      style={still ? undefined : { scale, opacity }}
    >
      <div
        className="absolute left-1/2 top-1/2 animate-spin rounded-full border border-white/10"
        style={{
          width: planet.orbit * 2,
          height: planet.orbit * 2,
          marginLeft: -planet.orbit,
          marginTop: -planet.orbit,
          animationDuration: `${planet.seconds}s`,
        }}
      >
        <span
          className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2"
          style={{ width: planet.size, height: planet.size, color: planet.color }}
        >
          {"ringed" in planet && <RingHalf side="back" seconds={planet.seconds} />}
          {/* the sun is always below the planet here, because the whole orbit turns */}
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_95%,color-mix(in_srgb,currentColor_45%,white),currentColor_40%,color-mix(in_srgb,currentColor_22%,#030014)_85%)] shadow-[0_3px_14px_-1px_currentColor]" />
          {"ringed" in planet && <RingHalf side="front" seconds={planet.seconds} />}
        </span>
      </div>
    </motion.div>
  );
}

/** Half a planet's ring, turning against the orbit so its tilt stays put. */
function RingHalf({ side, seconds }: { side: "back" | "front"; seconds: number }) {
  return (
    <span
      className="absolute inset-0 animate-spin [animation-direction:reverse]"
      style={{ animationDuration: `${seconds}s` }}
    >
      <span
        className={cn(
          "absolute left-1/2 top-1/2 h-[55%] w-[210%] -translate-x-1/2 -translate-y-1/2 -rotate-20 rounded-[50%] border-2 border-indigo-200/70",
          side === "back"
            ? "[clip-path:inset(0_0_50%_0)]"
            : "[clip-path:inset(50%_0_0_0)]",
        )}
      />
    </span>
  );
}
