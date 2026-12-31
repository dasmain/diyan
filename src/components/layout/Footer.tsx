import { PlanetHorizon } from "@/components/effects/PlanetHorizon";
import { PERSONAL } from "@/data/personal";
import { PROFILE } from "@/data/profile";
import { Gamepad2, Sparkles, Tv } from "lucide-react";
import { useRef } from "react";

const INTEREST_ICONS = {
  Gamepad2,
  Sparkles,
  Tv,
} as const;

export function Footer() {
  const year = new Date().getFullYear();
  const textRef = useRef<HTMLDivElement>(null);

  return (
    <footer className="earth-footer relative z-0 flex min-h-(--earth-visible) items-end px-6 pb-24 pt-12 md:pb-10">
      <PlanetHorizon textRef={textRef} />
      <div ref={textRef} className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-8 md:flex-row">
        <div>
          <p className="font-display text-sm text-soft-white">
            {PROFILE.name}
          </p>
          <p className="mt-1 max-w-xs text-xs text-soft-white/75">
            {PERSONAL.offDutyLine}
          </p>
          <div className="mt-3 flex gap-3">
            {PERSONAL.interests.map((interest) => {
              const Icon = INTEREST_ICONS[interest.icon];
              return (
                <span
                  key={interest.label}
                  className="inline-flex items-center gap-1 text-xs text-soft-white/75"
                  title={interest.label}
                >
                  <Icon className="h-3.5 w-3.5 text-cyan-accent" />
                  {interest.label}
                </span>
              );
            })}
          </div>
        </div>
        <p className="self-center text-center text-xs text-soft-white/75">
          © {year} {PROFILE.name}. Crafted in deep space.{" "}
          <span className="block md:inline">Earth imagery: NASA.</span>
        </p>
      </div>
    </footer>
  );
}
