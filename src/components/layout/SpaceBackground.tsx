import { Starfield } from "@/components/effects/Starfield";

export function SpaceBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-void" />
      <div className="nebula-glow absolute inset-0" />
      <Starfield className="absolute inset-0 h-full w-full opacity-80" />
    </div>
  );
}
