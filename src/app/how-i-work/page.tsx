import Link from "next/link";
import { Check } from "lucide-react";
import { PageEnd, PageHero } from "@/components/site/page-parts";
import { ACCENT, STEPS, stepNumber } from "@/components/site/process-data";
import { Reveal } from "@/components/site/reveal";
import { TextLink } from "@/components/site/text-link";
import { pageMetadata } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "How a Website Project Works, Step by Step",
  description:
    "How a website project runs, step by step: discover, plan, design and build, launch and grow. What happens, what you get and what I need from you.",
  path: "/how-i-work",
});

/** The most useful place to go next from each step. */
const STEP_LINKS: Record<string, { label: string; href: string }> = {
  discover: { label: "Start the conversation", href: "/#contact" },
  plan: { label: "See the pricing", href: "/#pricing" },
  build: { label: "See what I've built", href: "/projects" },
  launch: {
    label: "See a site that ranked in 73 days",
    href: "/projects/victors-hill-estates",
  },
  grow: {
    label: "See how Classic Zambia Safaris grew",
    href: "/projects/classic-zambia",
  },
};

const label =
  "font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase";

export default function HowIWorkPage() {
  return (
    <>
      <PageHero
        name="How I work"
        path="/how-i-work"
        lead="From first chat"
        accent="to page one."
      >
        Five clear steps, no surprises: what happens at each one, what you get
        and what I need from you.
      </PageHero>

      <div className="mx-auto max-w-4xl px-6">
        <nav aria-label="Steps on this page" className="pb-16">
          <ol className="flex flex-wrap justify-center gap-2">
            {STEPS.map((step, i) => (
              <li key={step.id}>
                <Link
                  href={`/how-i-work#${step.id}`}
                  className="inline-flex items-center gap-2 rounded-md border border-border/60 bg-card/30 px-3 py-2 text-sm font-semibold transition-colors hover:border-primary/50 hover:text-primary"
                >
                  <span
                    className={cn(
                      "font-mono text-xs",
                      ACCENT[step.accent].text,
                    )}
                  >
                    {stepNumber(i)}
                  </span>
                  {step.title}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <ol className="relative space-y-6 sm:space-y-8">
          {STEPS.map((step, i) => {
            const a = ACCENT[step.accent];
            const Icon = step.icon;
            const link = STEP_LINKS[step.id];
            return (
              <li key={step.id} id={step.id} className="scroll-mt-6">
                <Reveal
                  blur={14}
                  y={36}
                  className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/30 p-6 sm:p-10"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -top-6 right-4 text-[8rem] leading-none font-extrabold text-foreground/[0.04] select-none sm:text-[11rem]"
                  >
                    {stepNumber(i)}
                  </span>
                  <div className="relative flex items-center gap-4">
                    <span
                      className={cn(
                        "grid size-12 shrink-0 place-items-center rounded-lg border",
                        a.border,
                        a.soft,
                        a.text,
                        a.shadow,
                      )}
                    >
                      <Icon className="size-6" />
                    </span>
                    <div>
                      <p className={label}>
                        Step {i + 1} of {STEPS.length}
                      </p>
                      <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                        {step.title}
                      </h2>
                    </div>
                  </div>

                  <p className="relative mt-6 text-lg leading-relaxed text-foreground/90">
                    {step.intro}
                  </p>

                  <div className="relative mt-8 grid gap-8 sm:grid-cols-5">
                    <div className="sm:col-span-3">
                      <h3 className={label}>What happens</h3>
                      <ul className="mt-3 space-y-2.5">
                        {step.happens.map((item) => (
                          <li key={item} className="flex gap-3 text-[15px]">
                            <span
                              className={cn(
                                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-[4px] border",
                                a.border,
                                a.soft,
                                a.text,
                              )}
                            >
                              <Check className="size-3" strokeWidth={3} />
                            </span>
                            <span className="text-muted-foreground">
                              {item}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-6 sm:col-span-2">
                      <div>
                        <h3 className={label}>What you get</h3>
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {step.youGet.map((item) => (
                            <li
                              key={item}
                              className={cn(
                                "rounded-md border px-2.5 py-1.5 text-sm font-medium",
                                a.border,
                                a.soft,
                              )}
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h3 className={label}>Your part</h3>
                        <p className="mt-2 text-[15px] text-foreground/90">
                          {step.yourPart}
                        </p>
                      </div>
                    </div>
                  </div>

                  {link && (
                    <TextLink href={link.href} className="relative mt-8">
                      {link.label}
                    </TextLink>
                  )}
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>

      <PageEnd current="/how-i-work" />
    </>
  );
}
