"use client";

import { isJumping } from "@/lib/smoothScroll";
import { useEffect, useRef } from "react";

// far to near: nearer stars are bigger, rarer and move more with scroll and pointer
const LAYERS = [
  { share: 0.6, radius: 0.55, scroll: 0.03, pointer: 4, streak: 40 },
  { share: 0.3, radius: 0.85, scroll: 0.08, pointer: 10, streak: 90 },
  { share: 0.1, radius: 1.35, scroll: 0.16, pointer: 20, streak: 170 },
] as const;
const DENSITY = 0.0002;
const COLORS = ["#ffffff", "#ffffff", "#c7d2fe", "#a5f3fc"];
const WARP_SPEED = 4; // scroll speed, in px per ms, that gives full-length streaks
const METEOR_ANGLE = Math.PI / 5;
const METEOR_SPEED = 0.9; // px per ms
const METEOR_LIFE = 1100; // ms

type Star = {
  x: number;
  y: number;
  layer: (typeof LAYERS)[number];
  alpha: number;
  color: string;
  phase: number;
  twinkle: number;
};

const wrap = (value: number, size: number) => ((value % size) + size) % size;

function createStars(width: number, height: number): Star[] {
  return LAYERS.flatMap((layer) =>
    Array.from({ length: Math.round(width * height * DENSITY * layer.share) }, () => ({
      x: Math.random(),
      y: Math.random(),
      layer,
      alpha: 0.35 + Math.random() * 0.65,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.0008 + Math.random() * 0.0016,
    })),
  );
}

export function Starfield({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasMouse = window.matchMedia("(pointer: fine)").matches;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let frame = 0;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let warp = 0; // -1 to 1: how far, and which way, the stars are stretched
    let lastScroll = window.scrollY;
    let lastDraw = performance.now();
    let meteor: { x: number; y: number; start: number } | null = null;
    let nextMeteor = performance.now() + 2500;

    const drawMeteor = (now: number) => {
      if (!meteor && now > nextMeteor) {
        meteor = {
          x: Math.random() * width * 0.8,
          y: Math.random() * height * 0.4,
          start: now,
        };
      }
      if (!meteor) return;

      const age = now - meteor.start;
      if (age > METEOR_LIFE) {
        meteor = null;
        nextMeteor = now + 3000 + Math.random() * 5000;
        return;
      }

      const travelled = age * METEOR_SPEED;
      const tail = Math.min(travelled, 160);
      const cos = Math.cos(METEOR_ANGLE);
      const sin = Math.sin(METEOR_ANGLE);
      const headX = meteor.x + travelled * cos;
      const headY = meteor.y + travelled * sin;
      const tailX = headX - tail * cos;
      const tailY = headY - tail * sin;

      const gradient = ctx.createLinearGradient(tailX, tailY, headX, headY);
      gradient.addColorStop(0, "rgba(124, 58, 237, 0)");
      gradient.addColorStop(0.7, "rgba(46, 185, 223, 0.6)");
      gradient.addColorStop(1, "#ffffff");
      ctx.globalAlpha = Math.sin((age / METEOR_LIFE) * Math.PI);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX, headY);
      ctx.stroke();
    };

    const draw = (now: number) => {
      const scroll = still ? 0 : window.scrollY;
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      const elapsed = Math.max(now - lastDraw, 1);
      const speed = (scroll - lastScroll) / elapsed / WARP_SPEED;
      const target = isJumping() ? Math.max(-1, Math.min(1, speed)) : 0;
      warp += (target - warp) * (1 - Math.exp(-elapsed / 110));
      lastScroll = scroll;
      lastDraw = now;

      ctx.clearRect(0, 0, width, height);
      for (const { x, y, layer, alpha, color, phase, twinkle } of stars) {
        const px = wrap(x * width - pointer.x * layer.pointer, width);
        const py = wrap(
          y * height - scroll * layer.scroll - pointer.y * layer.pointer,
          height,
        );
        ctx.globalAlpha = still
          ? alpha
          : alpha * (0.7 + 0.3 * Math.sin(now * twinkle + phase));
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, layer.radius, 0, Math.PI * 2);
        ctx.fill();

        const streak = warp * layer.streak;
        if (Math.abs(streak) > 1) {
          ctx.globalAlpha *= 0.55;
          ctx.strokeStyle = color;
          ctx.lineWidth = layer.radius * 1.4;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px, py + streak);
          ctx.stroke();
        }
      }
      if (!still) drawMeteor(now);
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const widthChanged = canvas.clientWidth !== width;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      // phones change height as the address bar hides, so keep the same stars then
      if (widthChanged) stars = createStars(width, height);
      draw(performance.now());
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.targetX = (event.clientX / width) * 2 - 1;
      pointer.targetY = (event.clientY / height) * 2 - 1;
    };

    resize();
    window.addEventListener("resize", resize);
    if (!still) {
      frame = requestAnimationFrame(loop);
      if (hasMouse) window.addEventListener("pointermove", onPointerMove);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
