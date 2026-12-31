import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/site/case-study";
import { PageEnd } from "@/components/site/page-parts";
import {
  PROJECTS,
  projectHref,
  type Project,
} from "@/components/site/projects-data";
import { ProjectJsonLd } from "@/components/site/structured-data";
import { SITE_NAME, pageMetadata } from "@/lib/site";

// Only these projects exist; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.id }));
}

/** The start of the summary, cut to the length search results show. */
function shortDescription(text: string, max = 155) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sentence = cut.lastIndexOf(". ");
  if (sentence > 80) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,:;]$/, "")}…`;
}

/** Up to three others, the ones sharing the most tags first. */
function relatedTo(project: Project) {
  const shared = (other: Project) =>
    other.tags.filter((tag) => project.tags.includes(tag)).length;
  return PROJECTS.filter((other) => other !== project)
    .sort((x, y) => shared(y) - shared(x))
    .slice(0, 3);
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.id === slug);
  if (!project) return {};
  return pageMetadata({
    title:
      project.name === SITE_NAME
        ? "How This Portfolio Website Was Built"
        : `${project.name}: ${project.subtitle}`,
    description: shortDescription(project.summary),
    path: projectHref(project),
    image: project.share && {
      ...project.share,
      alt: `${project.name}: ${project.subtitle}`,
    },
  });
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const index = PROJECTS.findIndex((p) => p.id === slug);
  if (index === -1) notFound();

  const project = PROJECTS[index];
  const count = PROJECTS.length;
  return (
    <>
      <CaseStudy
        project={project}
        related={relatedTo(project)}
        previous={PROJECTS[(index - 1 + count) % count]}
        next={PROJECTS[(index + 1) % count]}
      />
      <PageEnd current={projectHref(project)} />
      <ProjectJsonLd project={project} />
    </>
  );
}
