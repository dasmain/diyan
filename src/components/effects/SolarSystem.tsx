"use client";

import { PLANETS, type Planet } from "@/data/planets";
import { createGlobe, createShade } from "@/lib/sphere";
import { cn } from "@/lib/utils";
import { useScroll } from "framer-motion";
import { useEffect, useRef } from "react";

const TAU = Math.PI * 2;
const EDGE_FADE = "radial-gradient(closest-side, black 75%, transparent)";
const SUN_RADIUS = 0.105;
const CAMERA_DISTANCE = 2.7; // in scene half widths
const CAMERA_HEIGHT = 0.46; // radians above the plane of the orbits
const ROLL = -0.16;
const ORBIT_STEPS = 72;
const RINGS = [
  { radius: 1.35, width: 0.16, alpha: 0.35 },
  { radius: 1.62, width: 0.3, alpha: 0.75 },
  { radius: 2.05, width: 0.24, alpha: 0.5 },
];
const ASTEROIDS = Array.from({ length: 110 }, () => ({
  angle: Math.random() * TAU,
  orbit: 0.525 + Math.random() * 0.045,
  height: (Math.random() - 0.5) * 0.015,
  size: 0.4 + Math.random() * 0.5,
}));

type Point = { x: number; y: number; depth: number; scale: number };
type Vec3 = [number, number, number];
type Body = { planet: Planet; index: number; at: Point; light: Vec3; world: Vec3 };

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function SolarSystem({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // starts once the system is centred, so phones see it whole before it departs
  const { scrollYProgress } = useScroll({
    target: rootRef,
    offset: ["center center", "end start"],
  });

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasMouse = window.matchMedia("(pointer: fine)").matches;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let unit = 0; // px per scene half width
    let ratio = 1;
    let globes: ReturnType<typeof createGlobe>[] = [];
    const drawShade = createShade();
    let frame = 0;

    const draw = (seconds: number) => {
      if (globes.length === 0) return; // not measured yet
      const leaving = still ? 0 : clamp(scrollYProgress.get());
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const fade = 1 - clamp((leaving - 0.25) / 0.65);
      // only the departure reaches the canvas edge, and masking is costly
      const mask = leaving > 0 && fade > 0 ? EDGE_FADE : "none";
      if (canvas.style.maskImage !== mask) canvas.style.maskImage = mask;
      if (fade === 0) return;

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;
      const yaw = pointer.x * 0.25;
      const height =
        CAMERA_HEIGHT + Math.sin(seconds * 0.25) * 0.05 + pointer.y * 0.12 +
        leaving * 0.25;
      const distance = CAMERA_DISTANCE - leaving * 1.1;
      const [cosY, sinY] = [Math.cos(yaw), Math.sin(yaw)];
      const [cosH, sinH] = [Math.cos(height), Math.sin(height)];
      const [cosR, sinR] = [Math.cos(ROLL), Math.sin(ROLL)];

      /** Turns a direction or position in the scene to face the camera. */
      const toCamera = ([x, y, z]: Vec3): Vec3 => {
        const sideways = x * cosY + z * sinY;
        const forward = z * cosY - x * sinY;
        const down = forward * sinH - y * cosH;
        return [
          sideways * cosR - down * sinR,
          sideways * sinR + down * cosR,
          forward * cosH + y * sinH,
        ];
      };
      const project = (world: Vec3): Point => {
        const [x, y, depth] = toCamera(world);
        const scale = distance / Math.max(distance - depth, 0.3);
        return {
          x: canvas.width / 2 + x * scale * unit,
          y: canvas.height / 2 + y * scale * unit,
          depth,
          scale,
        };
      };
      // planets that drift past the camera fade out instead of popping
      const nearness = (depth: number) => clamp((distance - depth - 0.35) / 0.5);

      const orbits = PLANETS.map(
        ({ orbit }, i) => orbit * (1 + leaving * (0.15 + i * 0.12)),
      );
      const trace = (point: (angle: number) => Vec3, front: boolean, middle = 0) => {
        ctx.beginPath();
        let last = project(point(0));
        let drawing = false;
        for (let i = 1; i <= ORBIT_STEPS; i++) {
          const next = project(point((i / ORBIT_STEPS) * TAU));
          if (last.depth >= middle === front) {
            if (!drawing) ctx.moveTo(last.x, last.y);
            ctx.lineTo(next.x, next.y);
            drawing = true;
          } else {
            drawing = false;
          }
          last = next;
        }
        ctx.stroke();
      };

      const drawPaths = (front: boolean) => {
        ctx.globalAlpha = fade;
        ctx.lineWidth = ratio;
        ctx.strokeStyle = front ? "rgba(199,210,254,0.2)" : "rgba(199,210,254,0.09)";
        for (const orbit of orbits) {
          trace((a) => [Math.cos(a) * orbit, 0, Math.sin(a) * orbit], front);
        }
        ctx.fillStyle = "#b8a898";
        ctx.globalAlpha = fade * (front ? 0.6 : 0.3);
        ctx.beginPath();
        for (const { angle, orbit, height: y, size } of ASTEROIDS) {
          const a = angle + (seconds / 27) * TAU;
          const spread = orbit * (1 + leaving * 0.6);
          const at = project([Math.cos(a) * spread, y, Math.sin(a) * spread]);
          if (at.depth >= 0 !== front) continue;
          const r = size * at.scale * ratio;
          ctx.moveTo(at.x + r, at.y);
          ctx.arc(at.x, at.y, r, 0, TAU);
        }
        ctx.fill();
      };

      const drawRings = ({ planet, world, at }: Body, front: boolean) => {
        const lean = planet.tilt;
        for (const ring of RINGS) {
          const r = planet.radius * ring.radius;
          ctx.strokeStyle = `rgba(226,205,160,${ring.alpha})`;
          ctx.lineWidth = planet.radius * ring.width * unit * at.scale;
          trace(
            (a) => [
              world[0] + Math.cos(a) * r * Math.cos(lean),
              world[1] - Math.cos(a) * r * Math.sin(lean),
              world[2] + Math.sin(a) * r,
            ],
            front,
            at.depth,
          );
        }
      };

      const drawMoon = ({ planet, world, at }: Body, front: boolean) => {
        const a = (seconds / 4) * TAU;
        const r = planet.radius * 2;
        const moon = project([world[0] + Math.cos(a) * r, 0, world[2] + Math.sin(a) * r]);
        if (moon.depth >= at.depth !== front) return;
        ctx.fillStyle = "#d6d3d1";
        ctx.beginPath();
        ctx.arc(moon.x, moon.y, planet.radius * 0.27 * unit * moon.scale, 0, TAU);
        ctx.fill();
      };

      const drawBody = (body: Body) => {
        const { planet, index, at, light } = body;
        ctx.globalAlpha = fade * nearness(at.depth);
        if (planet.rings) drawRings(body, false);
        if (planet.moon) drawMoon(body, false);
        const size = planet.radius * 2 * unit * at.scale;
        globes[index](ctx, at.x, at.y, size, seconds / (14 + index));
        drawShade(ctx, at.x, at.y, size, light);
        if (planet.rings) drawRings(body, true);
        if (planet.moon) drawMoon(body, true);
      };

      const drawSun = () => {
        const { x, y } = project([0, 0, 0]);
        const r = SUN_RADIUS * unit * (1 - leaving * 0.5) * (1 + Math.sin(seconds * 2) * 0.02);
        const glow = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 3.2);
        glow.addColorStop(0, "rgba(251,146,60,0.55)");
        glow.addColorStop(0.35, "rgba(251,146,60,0.16)");
        glow.addColorStop(1, "rgba(251,146,60,0)");
        ctx.globalAlpha = fade;
        ctx.fillStyle = glow;
        ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
        const surface = ctx.createRadialGradient(x, y, 0, x, y, r);
        surface.addColorStop(0, "#fff7d6");
        surface.addColorStop(0.45, "#fde08a");
        surface.addColorStop(0.8, "#fbab3c");
        surface.addColorStop(1, "#f97316");
        ctx.fillStyle = surface;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      };

      const bodies = PLANETS.map((planet, index): Body => {
        const a = planet.start - (seconds / planet.year) * TAU;
        const world: Vec3 = [Math.cos(a) * orbits[index], 0, Math.sin(a) * orbits[index]];
        const [x, y, z] = toCamera(world);
        const far = Math.hypot(x, y, z);
        const light: Vec3 = [-x / far, -y / far, -z / far];
        return { planet, index, world, light, at: project(world) };
      }).sort((a, b) => a.at.depth - b.at.depth);

      drawPaths(false);
      bodies.filter(({ at }) => at.depth < 0).forEach(drawBody);
      drawSun();
      drawPaths(true);
      bodies.filter(({ at }) => at.depth >= 0).forEach(drawBody);
    };

    let skipped = false;
    let lastProgress = 0;
    const loop = (now: number) => {
      // planets move slowly: every other frame is enough unless scrolling
      const progress = scrollYProgress.get();
      skipped = !skipped && progress === lastProgress;
      lastProgress = progress;
      if (!skipped) draw(now / 1000);
      frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      ratio = Math.min(window.devicePixelRatio, 1.5);
      unit = (root.clientWidth / 2) * ratio * 0.88;
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      // sharp enough for the closest pass, when planets look about 1.5x bigger
      globes = PLANETS.map((planet) => createGlobe(planet, planet.radius * 2 * unit * 1.5));
      draw(performance.now() / 1000);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);

    const onPointerMove = (event: PointerEvent) => {
      pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = (event.clientY / window.innerHeight) * 2 - 1;
    };
    if (!still) {
      frame = requestAnimationFrame(loop);
      if (hasMouse) window.addEventListener("pointermove", onPointerMove);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [scrollYProgress]);

  return (
    <div
      ref={rootRef}
      className={cn("pointer-events-none relative aspect-[4/3] w-full max-w-[560px]", className)}
      aria-hidden
    >
      {/* bigger than its box, so planets have room to drift away */}
      <canvas
        ref={canvasRef}
        className="absolute left-1/2 top-1/2 h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}
