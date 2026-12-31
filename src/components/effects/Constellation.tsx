import { CONSTELLATIONS, type ConstellationName } from "@/data/constellations";

const LINE_STAGGER = 110; // ms

/** Draws itself when scrolled into view; the motion lives in index.css. */
export function Constellation({ name }: { name: ConstellationName }) {
  const { stars, lines } = CONSTELLATIONS[name];

  return (
    <svg
      data-reveal="draw"
      viewBox="0 0 320 140"
      className="constellation h-40 w-full"
      aria-hidden
    >
      <radialGradient id={`glow-${name}`} className="text-cyan-accent">
        <stop stopColor="currentColor" stopOpacity="0.7" />
        <stop offset="1" stopColor="currentColor" stopOpacity="0" />
      </radialGradient>
      {lines.map(([from, to], i) => (
        <line
          key={`${from}-${to}`}
          x1={stars[from][0]}
          y1={stars[from][1]}
          x2={stars[to][0]}
          y2={stars[to][1]}
          pathLength={1}
          className="constellation-line"
          style={{ transitionDelay: `${300 + i * LINE_STAGGER}ms` }}
        />
      ))}
      {stars.map(([x, y], i) => {
        // light a star as the first line reaches it
        const line = lines.findIndex((pair) => pair.includes(i));
        const delay = 200 + Math.max(line, 0) * LINE_STAGGER;
        return (
          <g
            key={`${x}-${y}`}
            className="constellation-star"
            style={{ transitionDelay: `${delay}ms` }}
          >
            <circle cx={x} cy={y} r={8} fill={`url(#glow-${name})`} />
            <circle cx={x} cy={y} r={i % 3 === 0 ? 2.1 : 1.5} className="fill-white" />
          </g>
        );
      })}
    </svg>
  );
}
