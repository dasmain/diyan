import { CONSTELLATIONS, type ConstellationName } from "@/data/constellations";

const DURATION = 950; // ms
const NEAR = 0.04; // closer than this, a star has passed the visitor
const PASSING_STARS = 170;

/** Flies the visitor through a constellation, starting from its drawing on the page. */
export function flyThrough(canvas: HTMLCanvasElement, drawing: Element, name: ConstellationName) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};

  const { stars, lines } = CONSTELLATIONS[name];
  const box = drawing.getBoundingClientRect();
  const scale = Math.min(box.width / 320, box.height / 140);
  const start = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  const width = window.innerWidth;
  const height = window.innerHeight;
  const ratio = Math.min(window.devicePixelRatio, 1.5);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.scale(ratio, ratio);
  context.lineCap = "round";

  // x and y are measured from the middle of the drawing; depth 1 is the page itself
  const shape = stars.map(([x, y], i) => ({
    x: (x - 160) * scale,
    y: (y - 70) * scale,
    depth: 1 + (i % 4) * 0.12,
  }));
  const passing = Array.from({ length: PASSING_STARS }, () => ({
    x: (Math.random() - 0.5) * width * 1.6,
    y: (Math.random() - 0.5) * height * 1.6,
    depth: 0.5 + Math.random() * 1.9,
  }));

  let frame = 0;
  let begin = 0;
  let before = 0;

  const draw = (now: number) => {
    begin ||= now;
    const t = Math.min((now - begin) / DURATION, 1);
    context.clearRect(0, 0, width, height);
    if (t === 1) return;
    frame = requestAnimationFrame(draw);

    const travel = 2.4 * t ** 2.4;
    const turn = 1 - (1 - t) ** 3; // the drawing swings to the middle of the screen
    const middleX = start.x + (width / 2 - start.x) * turn;
    const middleY = start.y + (height / 2 - start.y) * turn;
    const place = (star: (typeof shape)[number], distance: number) => {
      const left = star.depth - distance;
      if (left < NEAR) return null;
      const zoom = star.depth / left;
      return { x: middleX + star.x * zoom, y: middleY + star.y * zoom, zoom };
    };

    context.strokeStyle = "#e2e8f0";
    context.globalAlpha = Math.min(t * 5, 1) * (1 - t ** 4);
    for (const star of passing) {
      const to = place(star, travel);
      const from = place(star, before);
      if (!to || !from) continue;
      context.lineWidth = Math.min(0.6 + to.zoom * 0.25, 3);
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(to.x + 0.1, to.y); // a dot while it is still slow
      context.stroke();
    }

    const placed = shape.map((star) => place(star, travel));
    context.strokeStyle = "#22d3ee";
    context.globalAlpha = 0.55 * (1 - t);
    context.lineWidth = 1.2;
    context.beginPath();
    for (const [a, b] of lines) {
      const from = placed[a];
      const to = placed[b];
      if (!from || !to) continue;
      context.moveTo(from.x, from.y);
      context.lineTo(to.x, to.y);
    }
    context.stroke();

    for (const star of placed) {
      if (!star) continue;
      const size = Math.min(1.8 * scale * star.zoom ** 0.6, 9);
      context.fillStyle = "#22d3ee";
      context.globalAlpha = 0.25;
      context.beginPath();
      context.arc(star.x, star.y, size * 3, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#ffffff";
      context.globalAlpha = 1;
      context.beginPath();
      context.arc(star.x, star.y, size, 0, Math.PI * 2);
      context.fill();
    }
    before = travel;
  };
  frame = requestAnimationFrame(draw);

  return () => cancelAnimationFrame(frame);
}
