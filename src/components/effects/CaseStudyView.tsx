"use client";

import { Constellation } from "@/components/effects/Constellation";
import type { CaseStudy } from "@/data/caseStudies";
import type { ProjectItem } from "@/data/projects";
import { flyThrough } from "@/lib/flyThrough";
import { getLenis } from "@/lib/smoothScroll";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check, X } from "lucide-react";
import { useLayoutEffect, useRef, type ReactNode } from "react";

type CaseStudyViewProps = {
  project: ProjectItem;
  study: CaseStudy;
  /** the card drawing to fly into; null when opened from a link */
  drawing: Element | null;
  onClose: () => void;
};

export function CaseStudyView({ project, study, drawing, onClose }: CaseStudyViewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flies = !useReducedMotion() && drawing !== null;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const canvas = canvasRef.current;
    if (!dialog || !canvas) return;

    dialog.showModal();
    getLenis()?.stop();
    const stopFlight = flies ? flyThrough(canvas, drawing, project.constellation) : undefined;
    return () => {
      stopFlight?.();
      getLenis()?.start();
      dialog.close(); // also hands the focus back to the card
    };
  }, [flies, drawing, project.constellation]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="case-study-title"
      className="fixed inset-0 h-full max-h-none w-full max-w-none overflow-hidden bg-transparent text-soft-white backdrop:bg-transparent"
      onCancel={(event) => {
        event.preventDefault(); // Escape leaves through the same animation
        onClose();
      }}
    >
      <motion.div
        className="absolute inset-0 bg-void"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.4 } }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
      >
        <div className="nebula-glow h-full" />
      </motion.div>
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <motion.div
        data-lenis-prevent
        className="absolute inset-0 overflow-y-auto overscroll-contain"
        initial={{ opacity: 0, scale: flies ? 0.9 : 1 }}
        animate={{
          opacity: 1,
          scale: 1,
          transition: { duration: 0.55, delay: flies ? 0.7 : 0, ease: [0.22, 1, 0.36, 1] },
        }}
        exit={{ opacity: 0, scale: flies ? 0.94 : 1, transition: { duration: 0.25 } }}
      >
        <button
          type="button"
          onClick={onClose}
          className="sticky top-4 z-10 float-right mr-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-void/85 px-4 py-2 text-xs text-soft-white transition hover:border-cyan-accent/40 hover:text-cyan-accent"
        >
          <X className="h-3.5 w-3.5" /> Close
        </button>

        <article className="clear-both mx-auto max-w-3xl px-6 pb-20 text-soft-white/75">
          <Constellation name={project.constellation} />
          <p className="mt-6 text-xs tracking-wide text-cyan-accent uppercase">Case study</p>
          <h2
            id="case-study-title"
            className="mt-2 font-display text-3xl font-semibold text-soft-white sm:text-5xl"
          >
            {project.name}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-soft-white/85">{study.summary}</p>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-white/10 py-5 text-sm sm:grid-cols-4">
            {study.facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-xs text-soft-white/60">{label}</dt>
                <dd className="mt-1 text-soft-white">{value}</dd>
              </div>
            ))}
          </dl>

          <Part title="The problem">
            <p>{study.problem}</p>
          </Part>
          <Part title="What I built">
            <p>{study.part}</p>
          </Part>

          <Part title="How it works">
            <ol className="grid gap-6 sm:grid-cols-5 sm:gap-3">
              {study.steps.map(({ title, text }, i) => (
                <li key={title} className="relative pl-8 sm:pl-0 sm:pt-8">
                  {i < study.steps.length - 1 && (
                    <span className="absolute -bottom-8 left-[5px] top-2 w-px bg-cyan-accent/40 sm:-right-4 sm:bottom-auto sm:left-1.5 sm:top-[5px] sm:h-px sm:w-auto" />
                  )}
                  <span className="absolute left-0 top-1.5 size-[11px] rounded-full bg-white shadow-[0_0_12px_4px_rgba(34,211,238,0.55)] sm:top-0" />
                  <h4 className="font-display text-base font-semibold text-soft-white">{title}</h4>
                  <p className="mt-1 text-sm leading-relaxed">{text}</p>
                </li>
              ))}
            </ol>
          </Part>

          <Part title={study.decision.title}>
            {study.decision.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {study.decision.points && <Points points={study.decision.points} />}
          </Part>

          {study.example && (
            <Part title="Checking the AI's answer">
              <p>
                When a rule depends on exact prices, the model has to show its numbers, and code
                compares them with the real ones. Here is a made-up example for the strategy{" "}
                <q className="text-soft-white">{study.example.strategy}</q>
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {study.example.outcomes.map(({ claim, found, verdict, passed }) => (
                  <div
                    key={verdict}
                    className={cn(
                      "rounded-xl border bg-white/3 p-5 text-sm",
                      passed ? "border-cyan-accent/40" : "border-rose-300/40",
                    )}
                  >
                    <p className="text-xs text-soft-white/60">The AI says</p>
                    <p className="mt-1 text-soft-white">{claim}</p>
                    <p className="mt-4 text-xs text-soft-white/60">The real closing prices</p>
                    <p className="mt-1 text-soft-white">{found}</p>
                    <p className={cn("mt-4 flex gap-2", passed ? "text-cyan-accent" : "text-rose-300")}>
                      {passed ? (
                        <Check className="mt-0.5 h-4 w-4 shrink-0" />
                      ) : (
                        <X className="mt-0.5 h-4 w-4 shrink-0" />
                      )}
                      {verdict}
                    </p>
                  </div>
                ))}
              </div>
              <Points points={study.example.checks} />
            </Part>
          )}

          {study.sections.map(({ title, intro, cards, paragraphs }) => (
            <Part key={title} title={title}>
              <p>{intro}</p>
              <ul className={cn("grid gap-4", cards.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
                {cards.map((card) => (
                  <li key={card.title} className="rounded-xl border border-white/15 bg-white/3 p-5">
                    <h4 className="font-display text-base font-semibold text-soft-white">{card.title}</h4>
                    <p className="mt-1 text-sm leading-relaxed">{card.text}</p>
                  </li>
                ))}
              </ul>
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </Part>
          ))}

          <Part title="The result">
            <p>{study.result}</p>
            <p className="border-l-2 border-cyan-accent pl-5 font-display text-xl leading-snug text-soft-white">
              {study.lesson}
            </p>
          </Part>

          <ul aria-label="Built with" className="mt-12 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-soft-white/70"
              >
                {tech}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onClose}
            className="mt-10 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-cyan-accent transition hover:bg-white/5"
          >
            <ArrowLeft className="h-4 w-4" /> Back to projects
          </button>
        </article>
      </motion.div>
    </dialog>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h3 className="text-balance font-display text-2xl font-semibold text-soft-white">{title}</h3>
      <div className="mt-4 space-y-4 leading-relaxed">{children}</div>
    </section>
  );
}

function Points({ points }: { points: { title: string; text: string }[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-5 pt-4 sm:grid-cols-2">
      {points.map(({ title, text }) => (
        <li key={title}>
          <h4 className="font-display text-base font-semibold text-soft-white">{title}</h4>
          <p className="mt-1 text-sm leading-relaxed">{text}</p>
        </li>
      ))}
    </ul>
  );
}
