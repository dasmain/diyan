import { Constellation } from "@/components/effects/Constellation";
import { ProjectGlobe } from "@/components/effects/ProjectGlobe";
import {
  CardBody,
  CardContainer,
  CardItem,
} from "@/components/ui/3d-card";
import type { CountryName } from "@/data/countries";
import { PROJECTS } from "@/data/projects";
import { useState } from "react";

export function Projects() {
  const [country, setCountry] = useState<CountryName | null>(null);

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
                  className="glass-panel group/card relative rounded-2xl p-6"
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
                </CardBody>
              </CardContainer>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
