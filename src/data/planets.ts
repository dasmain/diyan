export type Planet = {
  name: string;
  /** orbit and radius are fractions of the scene's half width, squeezed to fit */
  orbit: number;
  radius: number;
  /** seconds per lap: the real order and proportions, heavily compressed */
  year: number;
  /** where on its orbit it starts, in radians */
  start: number;
  /** axial tilt in radians */
  tilt: number;
  surface: "bands" | "patches";
  colors: string[];
  /** share of the globe, from each pole, that is ice */
  ice?: number;
  rings?: boolean;
  moon?: boolean;
};

export const PLANETS: Planet[] = [
  {
    name: "Mercury", orbit: 0.2, radius: 0.019, year: 8, start: 0.6, tilt: 0,
    surface: "patches", colors: ["#6b6460", "#9c948c", "#c4bab0"],
  },
  {
    name: "Venus", orbit: 0.285, radius: 0.031, year: 12, start: 3.9, tilt: 0.05,
    surface: "bands", colors: ["#d9a25f", "#f0d090", "#e2b26c", "#f5deb0", "#d9a25f"],
  },
  {
    name: "Earth", orbit: 0.38, radius: 0.034, year: 15, start: 2.2, tilt: 0.41,
    surface: "patches", colors: ["#1e50b8", "#2563eb", "#2f78e8", "#3f9150", "#b9a56a"],
    ice: 0.09, moon: true,
  },
  {
    name: "Mars", orbit: 0.47, radius: 0.025, year: 19, start: 5.4, tilt: 0.44,
    surface: "patches", colors: ["#7c2d12", "#c2410c", "#e07a45"], ice: 0.05,
  },
  {
    name: "Jupiter", orbit: 0.62, radius: 0.066, year: 40, start: 0.9, tilt: 0.05,
    surface: "bands",
    colors: [
      "#a58a72", "#d9c2a3", "#a4694a", "#f0e0c8", "#e6cfae", "#b06f4c",
      "#ecd9bd", "#c49a78", "#a58a72",
    ],
  },
  {
    name: "Saturn", orbit: 0.77, radius: 0.052, year: 57, start: 2.75, tilt: 0.47,
    surface: "bands",
    colors: ["#b39a6b", "#e3cc95", "#cfb27a", "#f0dfb0", "#d8bd85", "#b39a6b"],
    rings: true,
  },
  {
    name: "Uranus", orbit: 0.89, radius: 0.034, year: 86, start: 4.5, tilt: 1.7,
    surface: "bands", colors: ["#7fd6dc", "#a6e8ea", "#8adfe3", "#7fd6dc"],
  },
  {
    name: "Neptune", orbit: 1, radius: 0.033, year: 113, start: 6.1, tilt: 0.49,
    surface: "bands", colors: ["#2742b8", "#3f66e0", "#5b8bf5", "#3658d6", "#2742b8"],
  },
];
