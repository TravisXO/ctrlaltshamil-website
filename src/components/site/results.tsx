"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { CountingNumber } from "@animate-ui/react/primitives/texts/counting-number";
import { Reveal } from "@/components/site/reveal";
import {
  PIN_QUERY,
  SceneSteps,
  Scrub,
  ScrubHeading,
  StackedHeading,
  useMediaQuery,
  useSceneIntro,
} from "@/components/site/scroll-scene";
import { CLIENTS, ClientMark } from "@/components/site/clients-data";
import { LogoCarousel, type CarouselLogo } from "@/components/ui/logo-carousel";
import { TextLink } from "@/components/site/text-link";
import { cn } from "@/lib/utils";

type Accent = "primary" | "orange" | "red" | "yellow";

interface Stat {
  value: number;
  prefix?: string;
  suffix?: string;
  /** Smaller word after the number, e.g. "days". */
  unit?: string;
  /** The finished figure, read out by screen readers. */
  text: string;
  label: string;
  source: string;
  /** The write-up this figure comes from. */
  href: string;
  accent: Accent;
}

// Every figure comes from the project write-ups.
const STATS: Stat[] = [
  {
    value: 316,
    suffix: "K+",
    text: "316K+",
    label: "Google impressions earned for client websites",
    source: "Across 3 client sites",
    href: "/projects",
    accent: "primary",
  },
  {
    value: 73,
    unit: "days",
    text: "73 days",
    label: "for a brand-new domain to rank top 3 on Google",
    source: "Victor's Hill Estates",
    href: "/projects/victors-hill-estates",
    accent: "orange",
  },
  {
    value: 72,
    prefix: "+",
    suffix: "%",
    text: "+72%",
    label: "more monthly visitors from Google in 3 months",
    source: "Classic Zambia Safaris",
    href: "/projects/classic-zambia",
    accent: "red",
  },
  {
    value: 9,
    suffix: "×",
    text: "9×",
    label: "stronger search trust score, from 2 up to 18",
    source: "House to Home",
    href: "/projects/house-to-home",
    accent: "yellow",
  },
];

const RESULTS_COPY = {
  eyebrow: "// results",
  lead: "Real numbers,",
  accent: "real growth.",
  sub: "What my work has done for the businesses behind it, measured on their own websites.",
};

const CLIENTS_COPY = {
  eyebrow: "// clients",
  lead: "Businesses I've",
  accent: "worked with.",
  sub: "From safari tours to real estate, across Zambia.",
};

const SCENE_STEPS = [
  { label: "01 Results", range: [0.08, 0.42] },
  { label: "02 Clients", range: [0.5, 0.9] },
] as const;

const LOGOS: CarouselLogo[] = CLIENTS.map((client) => ({
  id: client.id,
  name: client.name,
  node: <ClientMark client={client} />,
}));

const ACCENT_TEXT: Record<Accent, string> = {
  primary: "text-primary",
  orange: "text-neon-orange",
  red: "text-neon-red",
  yellow: "text-neon-yellow",
};
const ACCENT_LINE: Record<Accent, string> = {
  primary: "via-primary",
  orange: "via-neon-orange",
  red: "via-neon-red",
  yellow: "via-neon-yellow",
};
const ACCENT_DOT: Record<Accent, string> = {
  primary: "bg-primary",
  orange: "bg-neon-orange",
  red: "bg-neon-red",
  yellow: "bg-neon-yellow",
};

/** One result: a big glowing figure, what it means and whose site it's from. */
function StatTile({
  stat,
  children,
}: {
  stat: Stat;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex h-full flex-col gap-2 overflow-hidden rounded-xl border border-border/60 bg-card/30 p-5 lg:gap-3 lg:p-6">
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent to-transparent",
          ACCENT_LINE[stat.accent],
        )}
      />
      <p
        className={cn(
          "text-5xl font-extrabold tracking-tight tabular-nums [text-shadow:0_0_36px_currentColor] lg:text-6xl",
          ACCENT_TEXT[stat.accent],
        )}
      >
        <span className="sr-only">{stat.text}</span>
        <span aria-hidden>
          {stat.prefix}
          {children}
          {stat.suffix}
          {stat.unit && (
            <span className="ml-2 text-2xl font-bold lg:text-3xl">
              {stat.unit}
            </span>
          )}
        </span>
      </p>
      <p className="text-sm text-balance text-foreground/85">{stat.label}</p>
      <p className="mt-auto flex items-center gap-2 pt-2 font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
        <span
          aria-hidden
          className={cn("size-1.5 rounded-[2px]", ACCENT_DOT[stat.accent])}
        />
        <Link
          href={stat.href}
          className="tap underline-offset-4 transition-colors hover:text-primary hover:underline"
        >
          {stat.source}
        </Link>
      </p>
    </div>
  );
}

/** A number that counts up as the scroll passes through `range`. */
function ScrubCount({
  progress,
  range,
  value,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  value: number;
}) {
  const count = useTransform(progress, range, [0, value], { clamp: true });
  const text = useTransform(count, (v) => Math.round(v).toString());
  return <motion.span>{text}</motion.span>;
}

/**
 * Pinned scene: the results scroll in and their figures count up, then they
 * blur away and the clients take over, with their logos cycling in a carousel.
 */
function PinnedResults() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 64px", "end end"],
  });
  const intro = useSceneIntro(ref);
  const inView = useInView(ref);
  const [clientsShown, setClientsShown] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (v) =>
    setClientsShown(v > 0.62),
  );

  // The results hand over to the clients.
  const outOpacity = useTransform(scrollYProgress, [0.44, 0.52], [1, 0]);
  const outY = useTransform(scrollYProgress, [0.44, 0.52], [0, -48]);
  const outFilter = useTransform(
    scrollYProgress,
    [0.44, 0.52],
    ["blur(0px)", "blur(12px)"],
  );

  // The halves share one spot, so only the one on show can be clicked.
  const resultsEvents = useTransform(scrollYProgress, (p) =>
    p < 0.48 ? "auto" : "none",
  );
  const clientsEvents = useTransform(scrollYProgress, (p) =>
    p > 0.58 ? "auto" : "none",
  );

  return (
    <section ref={ref} className="relative isolate h-[340svh]">
      {/* Links land once every figure has counted up, and once the clients are in. */}
      <span
        id="results"
        aria-hidden
        className="absolute left-0 size-px"
        style={{ top: "calc(100svh + 27px)" }}
      />
      <span
        id="clients"
        aria-hidden
        className="absolute left-0 size-px"
        style={{ top: "calc(178svh + 48px)" }}
      />
      <div className="sticky top-16 grid h-[calc(100svh-4rem)] place-items-center overflow-clip px-6">
        <motion.div
          style={{
            opacity: outOpacity,
            y: outY,
            filter: outFilter,
            pointerEvents: resultsEvents,
          }}
          // Tabbing to a link here while the clients are on show scrolls back.
          onFocusCapture={() => {
            if (scrollYProgress.get() > 0.46)
              document.getElementById("results")?.scrollIntoView();
          }}
          className="col-start-1 row-start-1 w-full max-w-6xl"
        >
          <ScrubHeading progress={intro} at={0} copy={RESULTS_COPY} />
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
            {STATS.map((stat, i) => {
              const start = 0.1 + i * 0.04;
              return (
                <Scrub
                  key={stat.text}
                  progress={scrollYProgress}
                  range={[start, start + 0.08]}
                  className="h-full"
                >
                  <StatTile stat={stat}>
                    <ScrubCount
                      progress={scrollYProgress}
                      range={[start + 0.02, start + 0.2]}
                      value={stat.value}
                    />
                  </StatTile>
                </Scrub>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          style={{ pointerEvents: clientsEvents }}
          className="col-start-1 row-start-1 w-full max-w-5xl"
        >
          <ScrubHeading
            progress={scrollYProgress}
            at={0.52}
            copy={CLIENTS_COPY}
          />
          <Scrub
            progress={scrollYProgress}
            range={[0.6, 0.68]}
            className="mt-12"
          >
            <LogoCarousel
              logos={LOGOS}
              columnCount={3}
              active={inView && clientsShown}
              slotClassName="h-28 w-[13rem] lg:h-32 lg:w-[17rem]"
            />
            <div className="mt-8 text-center">
              <TextLink href="/projects">See the work behind each one</TextLink>
            </div>
          </Scrub>
        </motion.div>

        <SceneSteps progress={scrollYProgress} steps={SCENE_STEPS} />
      </div>
    </section>
  );
}

/** Phones, short screens and reduced motion: the same content, not pinned. */
function StackedResults() {
  const reduce = useShouldReduceMotion();
  const wide = useMediaQuery("(min-width: 640px)");

  return (
    <section id="results" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <StackedHeading copy={RESULTS_COPY} />
        <ul className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <Reveal
              as="li"
              key={stat.text}
              delay={(i % 2) * 0.1}
              blur={12}
              y={32}
            >
              <StatTile stat={stat}>
                {reduce ? (
                  stat.value
                ) : (
                  <CountingNumber
                    number={stat.value}
                    inView
                    inViewOnce
                    inViewMargin="-60px"
                    transition={{ stiffness: 70, damping: 30 }}
                  />
                )}
              </StatTile>
            </Reveal>
          ))}
        </ul>

        <div id="clients" className="mt-28 scroll-mt-16">
          <StackedHeading copy={CLIENTS_COPY} />
          <Reveal delay={0.2} className="mt-12">
            <LogoCarousel
              logos={LOGOS}
              columnCount={wide ? 3 : 2}
              slotClassName="h-24 w-[9.75rem] sm:h-28 sm:w-[13rem]"
            />
            <div className="mt-8 text-center">
              <TextLink href="/projects">See the work behind each one</TextLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Results() {
  const reduce = useShouldReduceMotion();
  const pin = useMediaQuery(PIN_QUERY);
  return pin && !reduce ? <PinnedResults /> : <StackedResults />;
}
