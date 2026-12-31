import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { Reveal, RevealWords } from "@/components/site/reveal";
import { EXPLORE_LINKS } from "@/components/site/nav";
import { ACCENT } from "@/components/site/process-data";
import { SITE_URL, jsonLd } from "@/lib/site";
import { cn } from "@/lib/utils";

/* Pieces shared by every page other than the home page. */

export const gradientText =
  "bg-gradient-to-r from-primary via-neon-orange to-neon-yellow bg-clip-text text-transparent";

interface Crumb {
  name: string;
  path: string;
}

/** "Home › Projects › …", plus the same trail for search engines. */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      ...trail.map((crumb, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: crumb.name,
        item: `${SITE_URL}${crumb.path}`,
      })),
    ],
  };
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase">
        <li>
          <Link href="/" className="tap transition-colors hover:text-primary">
            Home
          </Link>
        </li>
        {trail.map((crumb, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={crumb.path} className="flex items-center gap-2">
              <ChevronRight aria-hidden className="size-3" />
              {last ? (
                <span aria-current="page" className="text-neon-yellow">
                  {crumb.name}
                </span>
              ) : (
                <Link
                  href={crumb.path}
                  className="tap transition-colors hover:text-primary"
                >
                  {crumb.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(data) }}
      />
    </nav>
  );
}

/** The top of a page: where you are, the headline and one line of intro. */
export function PageHero({
  name,
  path,
  lead,
  accent,
  children,
}: {
  name: string;
  path: string;
  lead: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <header className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 pt-16 pb-14 text-center sm:pt-24 sm:pb-20 short:pt-16 short:pb-14 squat:pt-10">
      <Reveal trigger="mount">
        <Breadcrumbs trail={[{ name, path }]} />
      </Reveal>
      <h1 className="text-5xl leading-[1.04] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl short:text-6xl squat:text-5xl">
        <RevealWords text={lead} trigger="mount" delay={0.1} />{" "}
        <Reveal
          as="span"
          trigger="mount"
          delay={0.35}
          blur={14}
          y={28}
          className={cn("inline-block pb-[0.08em]", gradientText)}
        >
          {accent}
        </Reveal>
      </h1>
      <Reveal
        as="p"
        trigger="mount"
        delay={0.5}
        className="max-w-2xl text-lg text-balance text-muted-foreground sm:text-xl"
      >
        {children}
      </Reveal>
    </header>
  );
}

/** A section heading inside a page. */
export function PageHeading({
  eyebrow,
  children,
}: {
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal className="space-y-3">
      <p className="font-mono text-sm tracking-widest text-neon-yellow uppercase">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
        {children}
      </h2>
    </Reveal>
  );
}

/** The end of every page: start a project, or carry on to another page. */
export function PageEnd({ current }: { current: string }) {
  const links = EXPLORE_LINKS.filter((link) => link.href !== current);
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
      <Reveal className="flex flex-col items-center gap-6 text-center">
        <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
          Got an idea?{" "}
          <span className={cn("inline-block pb-[0.08em]", gradientText)}>
            Let&apos;s build it.
          </span>
        </h2>
        <Link
          href="/#contact"
          className="group inline-flex items-center gap-2 rounded-md bg-primary px-8 py-4 text-base font-semibold text-primary-foreground shadow-[0_0_36px] shadow-primary/45 transition-shadow hover:shadow-[0_0_48px] hover:shadow-primary/60"
        >
          Start a project
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </Reveal>

      <Reveal
        as="p"
        className="mt-20 font-mono text-sm tracking-widest text-neon-yellow uppercase"
      >
        {"// keep exploring"}
      </Reveal>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((link, i) => {
          const a = ACCENT[link.accent];
          return (
            <Reveal as="li" key={link.href} delay={(i % 3) * 0.08}>
              <Link
                href={link.href}
                className={cn(
                  "group flex h-full flex-col gap-2 rounded-xl border border-border/60 bg-card/30 p-5 transition-[border-color,translate] duration-300 hover:-translate-y-1",
                  "hover:border-primary/50",
                )}
              >
                <span
                  className={cn(
                    "flex items-center justify-between text-lg font-bold tracking-tight",
                    a.text,
                  )}
                >
                  {link.label}
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <span className="text-sm text-muted-foreground">
                  {link.text}
                </span>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
