import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumbs, PageHeading } from "@/components/site/page-parts";
import { ACCENT } from "@/components/site/process-data";
import { projectHref, type Project } from "@/components/site/projects-data";
import { Reveal, RevealWords } from "@/components/site/reveal";
import { TextLink } from "@/components/site/text-link";
import { cn } from "@/lib/utils";

const panel = "rounded-xl border border-border/60 bg-card/30";

/** Horizontal bars, longest at full width. */
function Bars({
  rows,
  bar,
}: {
  rows: { label: string; value: number }[];
  bar: string;
}) {
  const max = Math.max(...rows.map((row) => row.value));
  return (
    <dl className="space-y-3">
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid grid-cols-[6rem_1fr_3rem] items-center gap-4"
        >
          <dt className="font-mono text-xs text-muted-foreground">
            {row.label}
          </dt>
          <dd aria-hidden className="h-2.5 rounded-[3px] bg-foreground/5">
            <span
              className={cn("block h-full rounded-[3px]", bar)}
              style={{ width: `${(row.value / max) * 100}%` }}
            />
          </dd>
          <dd className="text-right font-bold tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A heading on the left, its content on the right. */
function Block({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <PageHeading eyebrow={eyebrow}>{title}</PageHeading>
      </div>
      <div className="min-w-0 lg:col-span-8">{children}</div>
    </section>
  );
}

/** One project's own page, written up in full. */
export function CaseStudy({
  project,
  related,
  previous,
  next,
}: {
  project: Project;
  related: Project[];
  previous: Project;
  next: Project;
}) {
  const a = ACCENT[project.accent];
  const [cover, ...shots] = project.images ?? [];

  return (
    <article className="mx-auto max-w-6xl px-6">
      <header className="pt-16 pb-12 sm:pt-24">
        <Reveal trigger="mount">
          <Breadcrumbs
            trail={[
              { name: "Projects", path: "/projects" },
              { name: project.name, path: projectHref(project) },
            ]}
          />
        </Reveal>
        <Reveal
          as="p"
          trigger="mount"
          delay={0.1}
          className={cn(
            "mt-10 font-mono text-xs tracking-[0.18em] uppercase",
            a.text,
          )}
        >
          {project.tags.join(" · ")}
        </Reveal>
        <h1 className="mt-3 text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">
          <RevealWords text={project.name} trigger="mount" delay={0.15} />
        </h1>
        <Reveal
          as="p"
          trigger="mount"
          delay={0.4}
          className="mt-4 text-xl text-muted-foreground"
        >
          {project.subtitle}
        </Reveal>
        {(project.liveUrl || project.status) && (
          <Reveal
            trigger="mount"
            delay={0.5}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-4 py-2.5 text-sm font-semibold transition-[filter] hover:brightness-125",
                  a.border,
                  a.soft,
                  a.text,
                )}
              >
                Visit the live site
                <ArrowUpRight className="size-4" />
              </a>
            )}
            {project.status?.map((label) => (
              <span
                key={label}
                className="rounded-md border border-border px-2.5 py-1.5 font-mono text-[11px] tracking-widest text-muted-foreground uppercase"
              >
                {label}
              </span>
            ))}
          </Reveal>
        )}
      </header>

      <div className="grid items-start gap-10 lg:grid-cols-12">
        <Reveal
          as="p"
          className={cn(
            "text-xl leading-relaxed text-foreground/90",
            cover ? "lg:col-span-5" : "lg:col-span-8",
          )}
        >
          {project.summary}
          {project.offline && (
            <span className="mt-5 block text-base text-muted-foreground">
              The website is offline at the moment. The numbers on this page are
              from when it was live.
            </span>
          )}
        </Reveal>
        {cover && (
          <Reveal className="lg:col-span-7" delay={0.1} blur={14} y={32}>
            <figure className="space-y-3">
              <Image
                src={cover.src}
                alt={cover.alt}
                placeholder="blur"
                loading="eager"
                sizes="(min-width: 1024px) 640px, 92vw"
                className="w-full rounded-xl border border-border/60"
              />
              <figcaption className="text-sm text-muted-foreground">
                {cover.caption}
              </figcaption>
            </figure>
          </Reveal>
        )}
      </div>

      {project.metrics && (
        <dl className="mt-16 grid gap-4 sm:grid-cols-3">
          {project.metrics.map((metric, i) => (
            <Reveal
              key={metric.label}
              delay={i * 0.08}
              className={cn("flex flex-col-reverse justify-end p-6", panel)}
            >
              <dt className="mt-2 text-muted-foreground">{metric.label}</dt>
              <dd
                className={cn(
                  "text-4xl font-extrabold tracking-tight tabular-nums",
                  a.text,
                )}
              >
                {metric.value}
              </dd>
            </Reveal>
          ))}
        </dl>
      )}

      <div className="mt-24 space-y-24">
        {project.steps && (
          <Block eyebrow="// the work" title="What I did">
            <ol className="space-y-4">
              {project.steps.map((step, i) => (
                <Reveal
                  as="li"
                  key={step}
                  className={cn("flex gap-4 p-5", panel)}
                >
                  <span className={cn("font-mono text-sm", a.text)}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-[15px] leading-relaxed text-foreground/85">
                    {step}
                  </p>
                </Reveal>
              ))}
            </ol>
          </Block>
        )}

        {project.growth && (
          <Block
            eyebrow="// the growth"
            title="How often it shows up on Google"
          >
            <Reveal className={cn("space-y-6 p-6", panel)}>
              <p className="text-foreground/90">{project.growth.headline}</p>
              <Bars rows={project.growth.points} bar={a.dot} />
              <p className="text-sm text-muted-foreground">
                Times a day the site showed up in Google search, month by month.
              </p>
            </Reveal>
          </Block>
        )}

        {project.keywords && (
          <Block eyebrow="// the rankings" title="Where it ranks on Google">
            <Reveal className={cn("overflow-x-auto p-6", panel)}>
              <table className="w-full min-w-[30rem] text-left text-[15px]">
                <thead className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
                  <tr>
                    <th className="pr-4 pb-3 font-medium">Search</th>
                    <th className="pr-4 pb-3 font-medium">Average position</th>
                    <th className="pb-3 font-medium">Interest</th>
                  </tr>
                </thead>
                <tbody>
                  {project.keywords.map((keyword) => (
                    <tr
                      key={keyword.query}
                      className="border-t border-border/60"
                    >
                      <td className="py-3 pr-4">{keyword.query}</td>
                      <td className={cn("py-3 pr-4 font-bold", a.text)}>
                        {keyword.position.toFixed(1)}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {keyword.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          </Block>
        )}

        {project.ranking && (
          <Block eyebrow="// the rankings" title="Searches it shows up for">
            <Reveal className={cn("space-y-6 p-6", panel)}>
              <Bars
                rows={project.ranking.map((band) => ({
                  label: band.range,
                  value: band.count,
                }))}
                bar={a.dot}
              />
              <p className="text-sm text-muted-foreground">
                How many search terms the site ranked for, by position on
                Google.
              </p>
            </Reveal>
          </Block>
        )}

        {project.insights && (
          <Block eyebrow="// the insights" title="What the numbers say">
            <div className="grid gap-4 sm:grid-cols-2">
              {project.insights.map((insight, i) => (
                <Reveal
                  key={insight.title}
                  delay={(i % 2) * 0.08}
                  className={cn("p-6", panel)}
                >
                  <h3 className="font-bold">{insight.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                    {insight.text}
                  </p>
                </Reveal>
              ))}
            </div>
          </Block>
        )}

        {shots.length > 0 && (
          <Block eyebrow="// the proof" title="More screenshots">
            <div className="space-y-8">
              {shots.map((shot) => (
                <Reveal key={shot.alt} blur={14} y={28}>
                  <figure className="space-y-3">
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      placeholder="blur"
                      sizes="(min-width: 1024px) 740px, 92vw"
                      className="w-full rounded-xl border border-border/60"
                    />
                    <figcaption className="text-sm text-muted-foreground">
                      {shot.caption}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </Block>
        )}

        {project.next && (
          <Block eyebrow="// the plan" title="What's next">
            <ul className="space-y-4">
              {project.next.map((item) => (
                <Reveal as="li" key={item} className="flex gap-3">
                  <span
                    aria-hidden
                    className={cn(
                      "mt-2.5 size-1.5 shrink-0 rounded-[2px]",
                      a.dot,
                    )}
                  />
                  <p className="leading-relaxed text-foreground/85">{item}</p>
                </Reveal>
              ))}
            </ul>
          </Block>
        )}

        {project.tech && (
          <Block eyebrow="// the stack" title="Built with">
            <Reveal as="ul" className="flex flex-wrap gap-2">
              {project.tech.map((tool) => (
                <li
                  key={tool}
                  className="rounded-md border border-border/60 bg-card/30 px-3 py-1.5 font-mono text-sm text-muted-foreground"
                >
                  {tool}
                </li>
              ))}
            </Reveal>
          </Block>
        )}

        <Reveal className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-border/60 pt-8">
          <TextLink href="/#contact">Start something like this</TextLink>
          <TextLink href="/#services">See my services</TextLink>
          <TextLink href="/#pricing">See pricing</TextLink>
          <TextLink href="/how-i-work">How a project runs</TextLink>
        </Reveal>

        <section>
          <PageHeading eyebrow="// related">
            More projects like this
          </PageHeading>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {related.map((item, i) => (
              <Reveal as="li" key={item.id} delay={i * 0.08}>
                <Link
                  href={projectHref(item)}
                  className={cn(
                    "group flex h-full flex-col gap-1.5 p-5 transition-[border-color,translate] duration-300 hover:-translate-y-1 hover:border-primary/50",
                    panel,
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[11px] tracking-widest uppercase",
                      ACCENT[item.accent].text,
                    )}
                  >
                    {item.tags.join(" · ")}
                  </span>
                  <span className="text-lg font-bold tracking-tight">
                    {item.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {item.subtitle}
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>

        <nav
          aria-label="Previous and next project"
          className="flex flex-wrap items-center justify-between gap-4 text-sm font-semibold text-muted-foreground"
        >
          <Link
            href={projectHref(previous)}
            className="tap inline-flex items-center gap-2 transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            <span className="sr-only">Previous project:</span>
            {previous.name}
          </Link>
          <Link
            href={projectHref(next)}
            className="tap inline-flex items-center gap-2 transition-colors hover:text-primary"
          >
            <span className="sr-only">Next project:</span>
            {next.name}
            <ArrowRight className="size-4" />
          </Link>
        </nav>
      </div>
    </article>
  );
}
