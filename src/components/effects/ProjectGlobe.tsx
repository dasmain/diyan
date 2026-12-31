"use client";

import landMap from "@/assets/land-1024.webp";
import { COUNTRIES, type CountryName } from "@/data/countries";
import { PROJECTS } from "@/data/projects";
import { createGlobe, GLOBE_MARGIN, toScreen, type View } from "@/lib/globe";
import { cn } from "@/lib/utils";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const HOME: View = { lat: 14, lon: 60 }; // every pin but the United States shows
const SWAY_DEGREES = 6;
const LABEL_WIDTH = 224;

const PLACES = COUNTRIES.map((country) => ({
  ...country,
  projects: PROJECTS.filter(({ countries }) => countries.includes(country.name)),
}));

const plural = (count: number) => `${count} project${count === 1 ? "" : "s"}`;
const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(high, value));

type ProjectGlobeProps = {
  /** called with each country the visitor looks at */
  onSelect: (country: CountryName) => void;
};

export function ProjectGlobe({ onSelect }: ProjectGlobeProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinsRef = useRef<HTMLUListElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const aimRef = useRef<View>({ ...HOME });
  const openRef = useRef<CountryName | null>(null);
  const redrawRef = useRef(true);
  const [open, setOpen] = useState<CountryName | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    openRef.current = open;
    redrawRef.current = true; // the new label needs a place
  }, [open]);

  const show = (country: CountryName) => {
    setOpen(country);
    onSelect(country);
  };

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const pins = pinsRef.current;
    if (!stage || !canvas || !pins) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const aim = aimRef.current;
    const view = { ...HOME };
    let drawGlobe: ReturnType<typeof createGlobe> = null;
    let size = 0;
    let frame = 0;
    let last = 0;
    let sway = 0;
    let hovered = false;
    let drag: { x: number; y: number } | null = null;
    let stopped = false;

    const draw = () => {
      drawGlobe?.(view);
      const radius = size / 2 - GLOBE_MARGIN;
      PLACES.forEach((place, i) => {
        const pin = pins.children[i] as HTMLElement;
        const { x, y, z } = toScreen(place, view);
        const left = size / 2 + x * radius;
        const top = size / 2 + y * radius;
        pin.style.transform = `translate(${left}px, ${top}px)`;
        pin.style.opacity = String(clamp((z - 0.05) / 0.12, 0, 1));
        pin.style.visibility = z > 0.05 ? "visible" : "hidden";
        if (place.name !== openRef.current) return;
        // keep the label inside the stage: slide it sideways, or flip it above
        const half = LABEL_WIDTH / 2;
        const shift = clamp(left, half, Math.max(size - half, half)) - left;
        pin.style.setProperty("--shift", `${shift}px`);
        const label = pin.lastElementChild as HTMLElement;
        pin.toggleAttribute("data-above", top + label.offsetHeight > size);
      });
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const lonLeft = () => {
        const target = aim.lon + Math.sin(sway * 0.35) * SWAY_DEGREES;
        return ((((target - view.lon + 180) % 360) + 360) % 360) - 180;
      };
      const travelling = Math.abs(lonLeft()) + Math.abs(aim.lat - view.lat) > 1;
      // swaying is slow: 30 frames a second look the same as 60
      if (!drag && !travelling && now - last < 30) return;
      const seconds = Math.min((now - last) / 1000, 0.1);
      last = now;
      // it holds still for anyone pointing at it or reading a label
      if (!still && !hovered && !drag && !openRef.current) sway += seconds;

      const lonStep = lonLeft();
      const latStep = aim.lat - view.lat;
      const settled = Math.abs(lonStep) + Math.abs(latStep) < 0.01;
      if (settled && !redrawRef.current) return;
      redrawRef.current = false;
      const share = still || drag ? 1 : 1 - Math.exp(-seconds * 5);
      view.lon += lonStep * share;
      view.lat += latStep * share;
      draw();
    };

    const sizes = new ResizeObserver(() => {
      size = stage.clientWidth;
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.height = size * ratio;
      draw();
    });
    sizes.observe(stage);

    const visibility = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      // a busy page can deliver several changes at once: the last one counts
      if (entries.at(-1)?.isIntersecting) frame = requestAnimationFrame(loop);
    });
    visibility.observe(stage);

    const load = async () => {
      const response = await fetch(landMap);
      const land = await createImageBitmap(await response.blob());
      if (stopped) return;
      drawGlobe = createGlobe(canvas, land);
      land.close();
      if (!drawGlobe) return;
      draw();
      setReady(true);
    };
    const approach = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        approach.disconnect();
        load().catch(() => {}); // the pins still work on the plain globe
      },
      { rootMargin: "100% 0px" },
    );
    approach.observe(stage);

    const listeners = new AbortController();
    const { signal } = listeners;
    const onHover = (event: PointerEvent) => {
      hovered = event.type === "pointerenter" && event.pointerType === "mouse";
    };
    stage.addEventListener("pointerenter", onHover, { signal });
    stage.addEventListener("pointerleave", onHover, { signal });
    canvas.addEventListener(
      "pointerdown",
      (event) => {
        setOpen(null);
        drag = { x: event.clientX, y: event.clientY };
        canvas.setPointerCapture(event.pointerId);
      },
      { signal },
    );
    canvas.addEventListener(
      "pointermove",
      (event) => {
        if (!drag) return;
        const degrees = 180 / Math.PI / (size / 2 - GLOBE_MARGIN);
        aim.lon -= (event.clientX - drag.x) * degrees;
        // up and down belong to the page on touch screens
        if (event.pointerType === "mouse") {
          aim.lat = clamp(aim.lat + (event.clientY - drag.y) * degrees, -50, 60);
        }
        drag = { x: event.clientX, y: event.clientY };
      },
      { signal },
    );
    // also fires after pointerup and when the page takes over a touch
    canvas.addEventListener("lostpointercapture", () => (drag = null), { signal });
    canvas.addEventListener(
      "webglcontextlost",
      () => {
        drawGlobe = null;
        setReady(false);
      },
      { signal },
    );

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visibility.disconnect();
      approach.disconnect();
      listeners.abort();
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl text-center">
      <h2 data-reveal className="text-balance font-display text-3xl font-semibold text-soft-white sm:text-4xl">
        Where my work has shipped
      </h2>
      <p data-reveal className="mt-2 text-balance text-sm text-soft-white/70">
        {plural(PROJECTS.length)} across {COUNTRIES.length} countries. Pick a pin or a country.
      </p>

      <div
        ref={stageRef}
        data-reveal
        className="relative z-10 mx-auto mt-4 aspect-square w-full max-w-[526px]"
      >
        <div
          className={cn(
            "absolute inset-7 rounded-full border border-cyan-accent/30 bg-[radial-gradient(circle_at_35%_25%,#141a45,#05061a_70%)] transition-opacity duration-700",
            ready && "opacity-0",
          )}
        />
        <canvas
          ref={canvasRef}
          aria-hidden
          className={cn(
            "absolute inset-0 h-full w-full cursor-grab touch-pan-y transition-opacity duration-700 active:cursor-grabbing",
            !ready && "opacity-0",
          )}
        />
        <ul ref={pinsRef} aria-label="Project locations">
          {PLACES.map(({ name, projects }) => (
            <li
              key={name}
              className={cn("group absolute left-0 top-0", open === name && "z-10")}
              onPointerEnter={(event) => event.pointerType === "mouse" && show(name)}
              onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(null)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null);
              }}
              onKeyDown={(event) => event.key === "Escape" && setOpen(null)}
            >
              {open === name && (
                // bridges the gap, so the mouse can reach the label
                <span className="absolute -left-3 top-0 size-6 group-data-above:-top-6" />
              )}
              <button
                type="button"
                aria-label={`${name}, ${plural(projects.length)}`}
                aria-expanded={open === name}
                className="absolute grid size-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full md:size-8"
                onFocus={(event) => event.currentTarget.matches(":focus-visible") && show(name)}
                // a hovered or focused pin is already open, so this goes to the
                // projects; the first tap on a touch screen only opens it
                onClick={() => (open === name ? linkRef.current?.click() : show(name))}
              >
                <span className="size-2.5 rounded-full border-2 border-cyan-accent bg-cyan-50 shadow-[0_0_12px_3px_rgba(34,211,238,0.6)] transition-transform group-hover:scale-140 in-aria-expanded:scale-140" />
              </button>
              {open === name && (
                <div
                  className="pointer-events-none absolute left-(--shift) top-0 -translate-x-1/2 py-[22px] group-data-above:bottom-0 group-data-above:top-auto"
                  style={{ width: LABEL_WIDTH }}
                >
                  <div className="pointer-events-auto rounded-xl border border-cyan-accent/40 bg-[#07071e]/95 px-4 py-3 text-left text-xs text-soft-white/80 shadow-xl shadow-black/60">
                    <p className="font-display text-sm text-soft-white">
                      {name} <span className="text-cyan-accent">· {plural(projects.length)}</span>
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {projects.map((project) => (
                        <li key={project.name}>{project.name}</li>
                      ))}
                    </ul>
                    <a
                      ref={linkRef}
                      href="#work-projects"
                      className="mt-2 inline-flex items-center gap-1 py-1 text-cyan-accent hover:underline"
                    >
                      See {projects.length === 1 ? "it" : "them"} below
                      <ArrowDown className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

      <ul data-reveal className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Turn the globe to">
        {PLACES.map(({ name, lat, lon, projects }) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => {
                Object.assign(aimRef.current, { lat: lat * 0.6, lon });
                show(name);
              }}
              className={cn(
                "cursor-pointer rounded-full border border-white/15 bg-white/3 px-3.5 py-1.5 text-xs text-soft-white/80 transition hover:border-cyan-accent/40 hover:text-cyan-accent",
                open === name && "border-cyan-accent/50 text-cyan-accent",
              )}
            >
              {name} <span className="font-semibold text-cyan-accent">{projects.length}</span>
              <span className="sr-only"> {projects.length === 1 ? "project" : "projects"}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
