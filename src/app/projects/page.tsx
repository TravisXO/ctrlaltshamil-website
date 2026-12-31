import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CONSTELLATIONS } from "@/components/site/constellations";
import { PageEnd, PageHeading, PageHero } from "@/components/site/page-parts";
import { ACCENT } from "@/components/site/process-data";
import { ProjectSky, type SkyProject } from "@/components/site/project-sky";
import { PROJECTS, projectHref } from "@/components/site/projects-data";
import { Reveal } from "@/components/site/reveal";
import { ProjectListJsonLd } from "@/components/site/structured-data";
import { pageMetadata } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "Website and SEO Projects in Zambia",
  description:
    "Real websites and SEO work for Zambian businesses, by Alexander Shamil Mondoka, with the rankings, visitors and results behind each project.",
  path: "/projects",
});

// Each constellation's project, with just what the sky needs to show.
const SKY_PROJECTS = CONSTELLATIONS.map(({ project: id }): SkyProject => {
  const project = PROJECTS.find((p) => p.id === id);
  if (!project) throw new Error(`No project for the constellation "${id}"`);
  return {
    id,
    name: project.name,
    subtitle: project.subtitle,
    accent: project.accent,
    href: projectHref(project),
    liveUrl: project.liveUrl,
  };
});

export default function ProjectsPage() {
  return (
    <>
      <ProjectSky projects={SKY_PROJECTS}>
        <PageHero
          name="Projects"
          path="/projects"
          lead="Work that speaks"
          accent="in numbers."
        >
          Every project is a constellation, and every bright star in it is a
          real milestone.
        </PageHero>
      </ProjectSky>

      <div
        id="all-projects"
        className="mx-auto max-w-6xl px-6 pt-16 pb-10 sm:pt-24"
      >
        <PageHeading eyebrow="// all projects">
          Open one for the full story.
        </PageHeading>
      </div>
      <ul className="mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-2">
        {PROJECTS.map((project, i) => {
          const a = ACCENT[project.accent];
          const cover = project.images?.[0];
          return (
            // With an odd number of projects, the last one fills its row.
            <Reveal
              as="li"
              key={project.id}
              delay={(i % 2) * 0.1}
              blur={14}
              y={32}
              className="md:last:odd:col-span-2"
            >
              <Link
                href={projectHref(project)}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card/30 transition-[border-color,translate] duration-300 hover:-translate-y-1.5 hover:border-primary/50"
              >
                {cover && (
                  <div className="aspect-[16/9] overflow-hidden border-b border-border/60">
                    <Image
                      src={cover.src}
                      alt=""
                      placeholder="blur"
                      sizes="(min-width: 768px) 540px, 92vw"
                      className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <p
                    className={cn(
                      "font-mono text-xs tracking-[0.18em] uppercase",
                      a.text,
                    )}
                  >
                    {project.tags.join(" · ")}
                  </p>
                  <h3 className="text-2xl font-extrabold tracking-tight">
                    {project.name}
                  </h3>
                  <p className="line-clamp-3 text-[15px] leading-relaxed text-muted-foreground">
                    {project.summary}
                  </p>
                  {project.metrics && (
                    <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-3">
                      {project.metrics.slice(0, 2).map((metric) => (
                        <div
                          key={metric.label}
                          className="flex flex-col-reverse"
                        >
                          <dt className="text-xs text-muted-foreground">
                            {metric.label}
                          </dt>
                          <dd
                            className={cn(
                              "text-2xl font-extrabold tracking-tight",
                              a.text,
                            )}
                          >
                            {metric.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <p className="mt-auto flex items-center gap-1.5 pt-3 text-sm font-semibold text-primary">
                    See the project
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                  </p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </ul>

      <PageEnd current="/projects" />
      <ProjectListJsonLd projects={PROJECTS} />
    </>
  );
}
