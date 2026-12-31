import type { Planet } from "@/data/planets";

const TEX_W = 96; // a multiple of SPIN_FRAMES
const TEX_H = 48;
const TAU = Math.PI * 2;
const SPIN_FRAMES = 48;
const PHASES = 33;
const SHADE_SIZE = 96;

type Vec3 = [number, number, number];

// Everything here is painted once and only combined while animating: sending
// new pixels to the graphics chip every frame halved the frame rate.

const hexToRgb = (hex: string): Vec3 => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** A flat colour map of the planet: longitude across, latitude down. */
function paintSurface({ surface, colors, ice = 0 }: Planet) {
  const palette = colors.map(hexToRgb);
  const map = new Uint8ClampedArray(TEX_W * TEX_H * 3);

  for (let y = 0; y < TEX_H; y++) {
    for (let x = 0; x < TEX_W; x++) {
      const lon = (x / TEX_W) * TAU;
      const lat = y / (TEX_H - 1);
      const swirl =
        Math.sin(lon * 2 + lat * 9) + Math.sin(lon * 3 - lat * 14 + 1.7) +
        Math.sin(lon * 5 + lat * 21 + 4) * 0.6;
      const share = surface === "bands" ? lat + swirl * 0.008 : 0.5 + swirl * 0.2;
      const at = Math.max(0, Math.min(1, share)) * (palette.length - 1);
      const low = Math.floor(at);
      const from = palette[low];
      const to = palette[Math.min(low + 1, palette.length - 1)];
      const icy = Math.min(lat, 1 - lat) < ice + swirl * 0.01 && ice > 0;
      for (let c = 0; c < 3; c++) {
        map[(y * TEX_W + x) * 3 + c] = icy
          ? 240
          : from[c] + (to[c] - from[c]) * (at - low);
      }
    }
  }
  return map;
}

/** Calls paint for each pixel of a globe with its surface normal and opacity. */
function eachPixel(
  size: number,
  paint: (index: number, normal: Vec3, alpha: number) => void,
) {
  for (let i = 0; i < size * size; i++) {
    const nx = (((i % size) + 0.5) / size) * 2 - 1;
    const ny = ((Math.floor(i / size) + 0.5) / size) * 2 - 1;
    const flat = Math.hypot(nx, ny);
    const alpha = Math.max(0, Math.min(1, ((1 - flat) * size) / 2));
    if (alpha > 0) paint(i, [nx, ny, Math.sqrt(1 - flat * flat)], alpha);
  }
}

function createStrip(size: number, frames: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size * frames;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext("2d")! };
}

/** A planet's full turn, evenly lit, as a strip of frames. */
export function createGlobe(planet: Planet, diameter: number) {
  const size = Math.max(6, Math.ceil(diameter));
  const { canvas, ctx } = createStrip(size, SPIN_FRAMES);
  const surface = paintSurface(planet);
  const cos = Math.cos(planet.tilt);
  const sin = Math.sin(planet.tilt);

  const strip = ctx.createImageData(size * SPIN_FRAMES, size);
  const { data } = strip;
  const step = TEX_W / SPIN_FRAMES;

  eachPixel(size, (i, [nx, ny, nz], alpha) => {
    const lon = Math.atan2(nx * cos + ny * sin, nz) / TAU + 1;
    const lat = Math.asin(Math.max(-1, Math.min(1, ny * cos - nx * sin)));
    const row = Math.round((lat / Math.PI + 0.5) * (TEX_H - 1)) * TEX_W;
    const column = Math.floor(lon * TEX_W);
    const start = Math.floor(i / size) * size * SPIN_FRAMES + (i % size);
    for (let frame = 0; frame < SPIN_FRAMES; frame++) {
      const texel = (row + ((column + frame * step) % TEX_W)) * 3;
      const at = (start + frame * size) * 4;
      data[at] = surface[texel];
      data[at + 1] = surface[texel + 1];
      data[at + 2] = surface[texel + 2];
      data[at + 3] = alpha * 255;
    }
  });
  ctx.putImageData(strip, 0, 0);

  /** Draws the globe centred on x, y; turns is how far it has spun. */
  return (
    target: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    turns: number,
  ) => {
    const at = (turns % 1) * SPIN_FRAMES;
    const alpha = target.globalAlpha;
    const drawFrame = (frame: number) =>
      target.drawImage(
        canvas, (frame % SPIN_FRAMES) * size, 0, size, size,
        x - width / 2, y - width / 2, width, width,
      );
    drawFrame(Math.floor(at));
    // blend towards the next frame, so the spin looks continuous
    target.globalAlpha = alpha * (at % 1);
    drawFrame(Math.floor(at) + 1);
    target.globalAlpha = alpha;
  };
}

/** Night side shadows, from lit behind (first) to lit in front (last). */
export function createShade() {
  const { canvas, ctx } = createStrip(SHADE_SIZE, PHASES);
  for (let phase = 0; phase < PHASES; phase++) {
    const lz = (phase / (PHASES - 1)) * 2 - 1;
    const lx = Math.sqrt(1 - lz * lz);
    const image = ctx.createImageData(SHADE_SIZE, SHADE_SIZE);
    eachPixel(SHADE_SIZE, (i, [nx, , nz], alpha) => {
      const facing = nx * lx + nz * lz;
      // light wraps past the edge a little, so night sides stay readable
      const light = 0.24 + Math.max(0, (facing + 0.55) / 1.55) * 0.95;
      image.data[i * 4 + 3] = Math.max(0, 1 - light) * alpha * 255;
    });
    ctx.putImageData(image, phase * SHADE_SIZE, 0);
  }

  /** light points from the planet to the sun */
  return (
    target: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    [lx, ly, lz]: Vec3,
  ) => {
    const phase = Math.round(((lz + 1) / 2) * (PHASES - 1));
    target.save();
    target.translate(x, y);
    target.rotate(Math.atan2(ly, lx));
    target.drawImage(
      canvas, phase * SHADE_SIZE, 0, SHADE_SIZE, SHADE_SIZE,
      -width / 2, -width / 2, width, width,
    );
    target.restore();
  };
}
