export const COUNTRIES = [
  { name: "Pakistan", lat: 30, lon: 69.5, glow: 6 },
  { name: "Saudi Arabia", lat: 24, lon: 45, glow: 8 },
  { name: "Dubai, UAE", lat: 25.2, lon: 55.3, glow: 2.5 },
  { name: "United Kingdom", lat: 53, lon: -1.5, glow: 4 },
  { name: "United States", lat: 39, lon: -98, glow: 12 },
  { name: "Australia", lat: -25, lon: 134, glow: 13 },
] as const;

export type CountryName = (typeof COUNTRIES)[number]["name"];
