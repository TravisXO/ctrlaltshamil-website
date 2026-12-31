"use client";

import Link from "next/link";
import { createContext, use, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { Reveal } from "@/components/site/reveal";
import {
  BARELY,
  PIN_QUERY,
  SceneSteps,
  ScrubHeading,
  StackedHeading,
  useMediaQuery,
  useSceneIntro,
} from "@/components/site/scroll-scene";
import {
  MONTHLY_PLANS,
  ONE_TIME_PLANS,
  PLAN_ACCENT,
  choosePlan,
  kwacha,
  perLabel,
  type Plan,
} from "@/components/site/pricing-data";
import { PlanDialog } from "@/components/site/plan-dialog";
import { cn } from "@/lib/utils";

const MONTHLY_COPY = {
  eyebrow: "// pricing",
  lead: "Simple plans,",
  accent: "paid monthly.",
  sub: "One monthly price to build your website and look after it.",
};

const ONE_TIME_COPY = {
  eyebrow: "// one-time",
  lead: "Rather pay",
  accent: "just once?",
  sub: "One fee, no subscription, and a finished website.",
};

const SCENE_STEPS = [
  { label: "01 Pricing", range: [0.08, 0.42] },
  { label: "02 One-time", range: [0.5, 0.9] },
] as const;

/** Opens the pop-up that explains a plan. */
const ExplainContext = createContext<(plan: Plan) => void>(() => {});

/** A glass card for one price. */
function PriceCard({ plan }: { plan: Plan }) {
  const explain = use(ExplainContext);
  const a = PLAN_ACCENT[plan.accent];
  const price = kwacha(plan.price);
  const per = perLabel(plan);

  // Given a wide space, as on tablets, the card lays itself out in two columns.
  return (
    <div className="@container h-full">
      <div
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card/35 p-5 transition-[border-color,translate] duration-300 hover:-translate-y-1.5 lg:p-6 @xl:grid @xl:grid-cols-2 @xl:gap-x-10 @xl:p-7 short:p-5",
          a.hover,
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent to-transparent",
            a.line,
          )}
        />
        <span
          aria-hidden
          className={cn(
            "absolute -top-24 -right-20 size-52 rounded-full opacity-15 blur-3xl transition-opacity duration-500 group-hover:opacity-35",
            a.glow,
          )}
        />

        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
              {plan.name}
            </h3>
            {plan.tag && (
              <span
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[10px] tracking-widest uppercase",
                  a.tile,
                )}
              >
                {plan.tag}
              </span>
            )}
          </div>

          <p className="mt-4 flex flex-wrap items-baseline gap-x-2 short:mt-2">
            <span
              className={cn(
                "text-4xl font-extrabold tracking-tight tabular-nums lg:text-5xl short:text-4xl",
                a.text,
              )}
            >
              {price}
            </span>
            <span className="text-sm text-muted-foreground">{per}</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground short:mt-2">
            {plan.summary}
          </p>
        </div>

        <div className="relative my-4 h-px shrink-0 bg-border @xl:hidden short:my-3" />

        <ul className="relative mb-5 space-y-2.5 @xl:col-start-2 @xl:row-span-2 @xl:row-start-1 @xl:mb-0 @xl:self-center short:mb-4 short:space-y-2">
          {plan.features.map((feature) => (
            <li
              key={feature.label}
              className="flex gap-3 text-[15px] leading-5"
            >
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-[4px] border",
                  a.tile,
                )}
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
              {feature.label}
            </li>
          ))}
        </ul>

        <div className="relative mt-auto flex flex-col @xl:mt-6">
          <Link
            href="/#contact"
            // Tells the contact form which plan was picked; the link scrolls there.
            onClick={() => choosePlan(plan)}
            aria-label={`Ask about ${plan.name}, ${price} ${per}`}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-md border px-2 py-3 short:py-2.5 text-sm font-semibold whitespace-nowrap outline-none transition-[filter] hover:brightness-125 focus-visible:ring-2 focus-visible:ring-primary",
              a.tile,
            )}
          >
            Ask about this plan
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <button
            type="button"
            onClick={() => explain(plan)}
            aria-haspopup="dialog"
            aria-label={`What does this mean? ${plan.name}, explained`}
            className="mt-2 -mb-2 rounded-md py-2 pointer-coarse:py-3 text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
          >
            What does this mean?
          </button>
        </div>
      </div>
    </div>
  );
}

/** Tips a card up onto its feet as the scroll passes through `range`. */
function RisingCard({
  progress,
  range,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  children: React.ReactNode;
}) {
  const opacity = useTransform(progress, range, [BARELY, 1]);
  const y = useTransform(progress, range, [90, 0]);
  const rotateX = useTransform(progress, range, [-38, 0]);
  const filter = useTransform(progress, range, ["blur(12px)", "blur(0px)"]);
  return (
    <motion.div
      style={{ opacity, y, rotateX, filter, transformPerspective: 1200 }}
      className="h-full origin-bottom"
    >
      {children}
    </motion.div>
  );
}

/**
 * Pinned scene: the monthly plans scroll in and hold, then blur away as the
 * one-time prices take over.
 */
function PinnedPricing() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 64px", "end end"],
  });

  const intro = useSceneIntro(ref);
  const outOpacity = useTransform(scrollYProgress, [0.44, 0.52], [1, 0]);
  const outY = useTransform(scrollYProgress, [0.44, 0.52], [0, -48]);
  const outFilter = useTransform(
    scrollYProgress,
    [0.44, 0.52],
    ["blur(0px)", "blur(12px)"],
  );

  // The halves share one spot, so only the one on show can be clicked.
  const monthlyEvents = useTransform(scrollYProgress, (p) =>
    p < 0.48 ? "auto" : "none",
  );
  const onceEvents = useTransform(scrollYProgress, (p) =>
    p > 0.58 ? "auto" : "none",
  );

  // Tabbing to a button in the half that's hidden scrolls that half into view.
  const reveal = (id: string, from: number, to: number) => () => {
    const p = scrollYProgress.get();
    if (p < from || p > to) document.getElementById(id)?.scrollIntoView();
  };

  return (
    <section ref={ref} className="relative isolate h-[340svh]">
      {/* Links land once each half is fully in. */}
      <span
        id="pricing"
        aria-hidden
        className="absolute left-0 size-px"
        style={{ top: "calc(82svh + 22px)" }}
      />
      <span
        id="one-time"
        aria-hidden
        className="absolute left-0 size-px"
        style={{ top: "calc(192svh + 51px)" }}
      />
      <div className="sticky top-16 grid h-[calc(100svh-4rem)] place-items-center overflow-clip px-6">
        <motion.div
          style={{
            opacity: outOpacity,
            y: outY,
            filter: outFilter,
            pointerEvents: monthlyEvents,
          }}
          onFocusCapture={reveal("pricing", 0.28, 0.46)}
          className="col-start-1 row-start-1 w-full max-w-6xl"
        >
          <ScrubHeading progress={intro} at={0} copy={MONTHLY_COPY} />
          <div className="mt-10 grid grid-cols-3 gap-4 xl:gap-6 short:mt-5">
            {MONTHLY_PLANS.map((plan, i) => {
              const start = 0.1 + i * 0.05;
              return (
                <RisingCard
                  key={plan.id}
                  progress={scrollYProgress}
                  range={[start, start + 0.1]}
                >
                  <PriceCard plan={plan} />
                </RisingCard>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          style={{ pointerEvents: onceEvents }}
          onFocusCapture={reveal("one-time", 0.72, 1)}
          className="col-start-1 row-start-1 w-full max-w-3xl"
        >
          <ScrubHeading
            progress={scrollYProgress}
            at={0.52}
            copy={ONE_TIME_COPY}
          />
          <div className="mt-10 grid grid-cols-2 gap-4 xl:gap-6 short:mt-5">
            {ONE_TIME_PLANS.map((plan, i) => {
              const start = 0.6 + i * 0.05;
              return (
                <RisingCard
                  key={plan.id}
                  progress={scrollYProgress}
                  range={[start, start + 0.1]}
                >
                  <PriceCard plan={plan} />
                </RisingCard>
              );
            })}
          </div>
        </motion.div>

        {/* No room for these under the cards on short screens. */}
        <SceneSteps
          progress={scrollYProgress}
          steps={SCENE_STEPS}
          className="lg:[@media(max-height:839px)]:hidden"
        />
      </div>
    </section>
  );
}

/** Phones, short screens and reduced motion: the same content, not pinned. */
function StackedPricing() {
  return (
    <section id="pricing" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <StackedHeading copy={MONTHLY_COPY} />
        <ul className="mt-14 grid gap-4 lg:grid-cols-3">
          {MONTHLY_PLANS.map((plan, i) => (
            <Reveal as="li" key={plan.id} delay={i * 0.08} blur={12} y={36}>
              <PriceCard plan={plan} />
            </Reveal>
          ))}
        </ul>

        <div id="one-time" className="mx-auto mt-28 max-w-3xl scroll-mt-10">
          <StackedHeading copy={ONE_TIME_COPY} />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2">
            {ONE_TIME_PLANS.map((plan, i) => (
              <Reveal as="li" key={plan.id} delay={i * 0.08} blur={12} y={36}>
                <PriceCard plan={plan} />
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Pricing() {
  const reduce = useShouldReduceMotion();
  const pin = useMediaQuery(PIN_QUERY);
  // A new object on every click, so the same plan can be opened again.
  const [selected, setSelected] = useState<{ plan: Plan } | null>(null);
  return (
    <ExplainContext value={(plan) => setSelected({ plan })}>
      {pin && !reduce ? <PinnedPricing /> : <StackedPricing />}
      <PlanDialog selected={selected} />
    </ExplainContext>
  );
}
