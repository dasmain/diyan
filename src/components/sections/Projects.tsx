import { CaseStudyView } from "@/components/effects/CaseStudyView";
import { Constellation } from "@/components/effects/Constellation";
import { ProjectGlobe } from "@/components/effects/ProjectGlobe";
import {
  CardBody,
  CardContainer,
  CardItem,
} from "@/components/ui/3d-card";
import type { CountryName } from "@/data/countries";
import { PROJECTS } from "@/data/projects";
import { cn } from "@/lib/utils";
import { AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const projectInAddress = () =>
  PROJECTS.find(({ caseStudy }) => caseStudy && location.hash === `#${caseStudy.slug}`);

export function Projects() {
  const [country, setCountry] = useState<CountryName | null>(null);
  const [opened, setOpened] = useState(projectInAddress);
  const drawingRef = useRef<Element | null>(null);

  // the address decides what is open, so links and the Back button work
  useEffect(() => {
    const sync = () => setOpened(projectInAddress());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const openCaseStudy = (slug: string, card: Element) => {
    drawingRef.current = card.querySelector(".constellation");
    history.pushState({ fromCard: true }, "", `#${slug}`);
    setOpened(projectInAddress());
  };

  const closeCaseStudy = () => {
    if (!projectInAddress()) return; // already closing
    if (history.state?.fromCard) return history.back();
    history.replaceState(null, "", "#work-projects");
    setOpened(undefined);
    document.querySelector("#work-projects")?.scrollIntoView();
  };

  return (
    <section id="projects" className="relative z-10 px-6 pb-24 pt-20">
      <ProjectGlobe onSelect={setCountry} />
      <div id="work-projects" className="mx-auto max-w-6xl pt-24">
        <h2 data-reveal className="font-display text-3xl font-semibold text-soft-white sm:text-4xl">
          Work Projects
        </h2>
        <p data-reveal className="mt-2 max-w-2xl text-sm text-soft-white/55">
          Employer and client delivery: product surfaces shipped in production.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <div key={project.name} data-reveal className="grid">
              <CardContainer
                containerClassName="items-stretch py-0"
                className="w-full items-stretch"
              >
                <CardBody
                  data-active={country !== null && project.countries.includes(country)}
                  className={cn(
                    "glass-panel group/card relative rounded-2xl p-6",
                    project.caseStudy && "cursor-pointer",
                  )}
                  // the whole card opens it; keyboards reach it through the button
                  onClick={(event) =>
                    project.caseStudy && openCaseStudy(project.caseStudy.slug, event.currentTarget)
                  }
                >
                  <CardItem translateZ={60} className="w-full">
                    <Constellation name={project.constellation} />
                  </CardItem>
                  <CardItem
                    translateZ={40}
                    className="mt-4 font-display text-xl font-semibold text-soft-white"
                  >
                    {project.name}
                  </CardItem>
                  {project.highlight ? (
                    <CardItem
                      translateZ={30}
                      className="mt-2 text-xs tracking-wide text-cyan-accent uppercase"
                    >
                      {project.highlight}
                    </CardItem>
                  ) : null}
                  <CardItem
                    as="p"
                    translateZ={50}
                    className="mt-3 text-sm leading-relaxed text-soft-white/65"
                  >
                    {project.description}
                  </CardItem>
                  <CardItem translateZ={20} className="mt-5 flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-soft-white/70"
                      >
                        {tech}
                      </span>
                    ))}
                  </CardItem>
                  {project.caseStudy && (
                    <CardItem translateZ={40} className="mt-5">
                      <button
                        type="button"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-accent/40 px-4 py-2 text-xs text-cyan-accent transition hover:bg-cyan-accent/10"
                      >
                        Read the case study <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </CardItem>
                  )}
                </CardBody>
              </CardContainer>
            </div>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {opened?.caseStudy && (
          <CaseStudyView
            key={opened.caseStudy.slug}
            project={opened}
            study={opened.caseStudy}
            drawing={drawingRef.current}
            onClose={closeCaseStudy}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
