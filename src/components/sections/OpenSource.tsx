import { LINKS } from "@/data/links";
import { ACADEMIC_PROJECTS, OPEN_SOURCE, type OpenSourceItem } from "@/data/openSource";
import { ExternalLink, Github } from "lucide-react";

export function OpenSource() {
  return (
    <RepoSection
      id="opensource"
      title="Open Source"
      intro="Independent builds and developer tools."
      items={OPEN_SOURCE}
    />
  );
}

export function AcademicProjects() {
  return (
    <RepoSection
      id="academic"
      title="Academic Projects"
      intro="Built during my software engineering degree at Bahria University."
      items={ACADEMIC_PROJECTS}
    />
  );
}

type RepoSectionProps = {
  id: string;
  title: string;
  intro: string;
  items: OpenSourceItem[];
};

function RepoSection({ id, title, intro, items }: RepoSectionProps) {
  return (
    <section id={id} className="relative z-10 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <h2 data-reveal className="font-display text-3xl font-semibold text-soft-white sm:text-4xl">
          {title}
        </h2>
        <p data-reveal className="mt-2 max-w-2xl text-sm text-soft-white/55">
          {intro}
        </p>

        <div className="mt-10 space-y-4">
          {items.map((item) => {
            const href = LINKS[item.linkKey];
            return (
              <article
                key={item.name}
                data-reveal
                className="flex flex-col gap-4 rounded-xl border border-dashed border-white/15 bg-transparent px-5 py-4 transition hover:border-cyan-accent/30 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3 className="font-display text-lg text-soft-white">
                    {item.name}
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-soft-white/60">
                    {item.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.stack.map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] text-soft-white/50"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-cyan-accent transition hover:bg-white/5"
                  >
                    <Github className="h-3.5 w-3.5" />
                    View repo
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="shrink-0 text-xs text-soft-white/40">
                    Link coming soon. Edit LINKS.
                  </span>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
