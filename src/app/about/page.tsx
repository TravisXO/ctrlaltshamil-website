import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CONTACT } from "@/components/site/contact-data";
import { PageEnd, PageHeading, PageHero } from "@/components/site/page-parts";
import { ACCENT } from "@/components/site/process-data";
import { PROJECTS, projectHref } from "@/components/site/projects-data";
import { Reveal } from "@/components/site/reveal";
import { SERVICES } from "@/components/site/services-data";
import { ProfileJsonLd } from "@/components/site/structured-data";
import { TextLink } from "@/components/site/text-link";
import { pageMetadata } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "About Shamil, Web Developer in Lusaka",
  description:
    "Alexander Shamil Mondoka is a software engineer in Lusaka, Zambia, building websites, software and SEO for real businesses as CTRL+ALT SHAMIL.",
  path: "/about",
});

// Draft copy: replace with your own wording whenever you're ready.
const STORY = [
  "I'm Alexander Shamil Mondoka, a software engineer with a degree and a drive to build things that actually help people. CTRL+ALT SHAMIL is where that turns into websites and software for real businesses.",
  "I'm at the start of my career, and I treat that as an advantage. I build with today's tools, like Next.js, React, TypeScript and AI, instead of yesterday's habits, and I sweat the details that make a project feel finished.",
  "A good website also has to be found. SEO and AEO are a big part of what I do, so the people searching on Google, or asking an AI assistant, can actually find the business behind the site.",
];

// Every tool here was used on at least one of the projects.
const TOOLS = [...new Set(PROJECTS.flatMap((project) => project.tech ?? []))];

const FEATURED = PROJECTS.filter((project) => project.metrics);

export default function AboutPage() {
  return (
    <>
      <PageHero name="About" path="/about" lead="Hi, I'm" accent="Shamil.">
        Software engineer in {CONTACT.location}. I build websites and software,
        and help them get found.
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-28 px-6">
        <section className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <PageHeading eyebrow="// the story">
              Fresh eyes. Modern tools.
            </PageHeading>
          </div>
          <div className="space-y-6 lg:col-span-8">
            {STORY.map((paragraph) => (
              <Reveal
                as="p"
                key={paragraph}
                className="text-lg leading-relaxed text-foreground/90"
              >
                {paragraph}
              </Reveal>
            ))}
            <Reveal className="flex flex-wrap gap-x-8 gap-y-3 pt-2">
              <TextLink href="/projects">See my projects</TextLink>
              <TextLink href="/how-i-work">See how I work</TextLink>
              <TextLink href="/#contact">Get in touch</TextLink>
            </Reveal>
          </div>
        </section>

        <section>
          <PageHeading eyebrow="// what i do">
            Four ways I can help your business
          </PageHeading>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {SERVICES.map((service, i) => {
              const a = ACCENT[service.accent];
              const Icon = service.icon;
              return (
                <Reveal as="li" key={service.id} delay={(i % 2) * 0.08}>
                  <Link
                    href="/#services"
                    className="flex h-full gap-4 rounded-xl border border-border/60 bg-card/30 p-5 transition-[border-color,translate] duration-300 hover:-translate-y-1 hover:border-primary/50"
                  >
                    <span
                      className={cn(
                        "grid size-11 shrink-0 place-items-center rounded-lg border",
                        a.border,
                        a.soft,
                        a.text,
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-lg font-bold tracking-tight">
                        {service.title}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {service.summary}
                      </span>
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
        </section>

        <section>
          <PageHeading eyebrow="// the proof">
            Some of the work so far
          </PageHeading>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {FEATURED.map((project, i) => {
              const metric = project.metrics?.[0];
              return (
                <Reveal as="li" key={project.id} delay={i * 0.08}>
                  <Link
                    href={projectHref(project)}
                    className="group flex h-full flex-col gap-3 rounded-xl border border-border/60 bg-card/30 p-6 transition-[border-color,translate] duration-300 hover:-translate-y-1 hover:border-primary/50"
                  >
                    <span className="flex items-center justify-between font-semibold">
                      {project.name}
                      <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                    {metric && (
                      <span className="text-sm text-muted-foreground">
                        <span
                          className={cn(
                            "block text-3xl font-extrabold tracking-tight",
                            ACCENT[project.accent].text,
                          )}
                        >
                          {metric.value}
                        </span>
                        {metric.label}
                      </span>
                    )}
                  </Link>
                </Reveal>
              );
            })}
          </ul>
          <Reveal className="mt-6">
            <TextLink href="/projects">See every project</TextLink>
          </Reveal>
        </section>

        <section className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <PageHeading eyebrow="// the toolkit">
              What I build with
            </PageHeading>
          </div>
          <div className="lg:col-span-8">
            <Reveal as="ul" className="flex flex-wrap gap-2">
              {TOOLS.map((tool) => (
                <li
                  key={tool}
                  className="rounded-md border border-border/60 bg-card/30 px-3 py-1.5 font-mono text-sm text-muted-foreground"
                >
                  {tool}
                </li>
              ))}
            </Reveal>
            <Reveal as="p" className="mt-6 text-muted-foreground">
              You can also find me on{" "}
              <a
                href={CONTACT.github}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                GitHub
              </a>{" "}
              and{" "}
              <a
                href={CONTACT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                LinkedIn
              </a>
              .
            </Reveal>
          </div>
        </section>
      </div>

      <PageEnd current="/about" />
      <ProfileJsonLd />
    </>
  );
}
