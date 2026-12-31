"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight } from "lucide-react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { useMediaQuery } from "@/components/site/scroll-scene";
import { Reveal } from "@/components/site/reveal";
import { TextLink } from "@/components/site/text-link";
import { cn } from "@/lib/utils";

// Draft copy: replace with your own wording whenever you're ready.
const CHAPTERS = [
  {
    plain: "Hi, I'm ",
    accent: "Shamil.",
    body: "I'm Alexander Shamil Mondoka, a software engineer with a degree and a drive to build things that actually help people. CTRL+ALT SHAMIL is where that turns into websites and software for real businesses.",
  },
  {
    plain: "Fresh eyes. ",
    accent: "Modern tools.",
    body: "I'm at the start of my career, and I treat that as an advantage. I build with today's tools, like Next.js, React, TypeScript and AI, instead of yesterday's habits, and I sweat the details that make a project feel finished.",
  },
  {
    plain: "Built to ",
    accent: "be found.",
    body: "SEO and AEO are a big part of what I do, so the people searching for you on Google, or asking an AI assistant, can actually find you. Got an idea? Let's build it.",
    cta: true,
  },
] as const;

const gradientText =
  "bg-gradient-to-r from-primary via-neon-orange to-neon-yellow bg-clip-text text-transparent";

type Chapter = (typeof CHAPTERS)[number];

function ChapterContent({ chapter }: { chapter: Chapter }) {
  return (
    <>
      <h2 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl">
        {chapter.plain}
        <span className={cn("inline-block pb-[0.08em]", gradientText)}>
          {chapter.accent}
        </span>
      </h2>
      <p className="max-w-2xl text-lg leading-relaxed text-balance text-muted-foreground sm:text-xl">
        {chapter.body}
      </p>
      {"cta" in chapter && chapter.cta && (
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <AboutCta />
          <TextLink href="/about" className="text-base">
            More about me
          </TextLink>
        </div>
      )}
    </>
  );
}

function AboutCta() {
  return (
    <Link
      href="/#contact"
      className="group inline-flex items-center gap-2 rounded-md bg-primary px-8 py-4 text-base font-semibold text-primary-foreground shadow-[0_0_36px] shadow-primary/45 transition-shadow hover:shadow-[0_0_48px] hover:shadow-primary/60"
    >
      Let&apos;s work together
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/**
 * One headline-and-paragraph "chapter". As the scroll progress passes its slot
 * it blurs in, holds, then blurs away while the next chapter takes over.
 */
function PinnedChapter({
  index,
  count,
  progress,
}: {
  index: number;
  count: number;
  progress: MotionValue<number>;
}) {
  const fade = 0.06;
  const start = index / count;
  const end = (index + 1) / count;
  const first = index === 0;
  const last = index === count - 1;

  const range = first
    ? [0, end - fade, end]
    : last
      ? [start - fade, start, 1]
      : [start - fade, start, end - fade, end];
  const values = <T,>(inV: T, midV: T, outV: T) =>
    first
      ? [midV, midV, outV]
      : last
        ? [inV, midV, midV]
        : [inV, midV, midV, outV];

  const opacity = useTransform(progress, range, values(0, 1, 0));
  const y = useTransform(progress, range, values(28, 0, -28));
  const filter = useTransform(
    progress,
    range,
    values("blur(12px)", "blur(0px)", "blur(12px)"),
  );
  const pointerEvents = useTransform(opacity, (o) =>
    o > 0.5 ? "auto" : "none",
  );

  return (
    <motion.div
      style={{ opacity, y, filter, pointerEvents }}
      className="col-start-1 row-start-1 flex flex-col items-center gap-6"
    >
      <ChapterContent chapter={CHAPTERS[index]} />
    </motion.div>
  );
}

function PinnedAbout() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const counterRotate = useTransform(scrollYProgress, [0, 1], [20, -120]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.9, 1.06, 0.94]);

  return (
    <section id="about" ref={ref} className="relative h-[280vh]">
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-center justify-center overflow-clip">
        {/* Slowly turning frames: they move with your scroll, like the logo on Animate UI. */}
        <motion.div
          aria-hidden
          style={{ rotate, scale }}
          className="pointer-events-none absolute top-1/2 left-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-[3rem] border border-primary/20 bg-primary/5 sm:size-[38rem]"
        />
        <motion.div
          aria-hidden
          style={{ rotate: counterRotate, scale }}
          className="pointer-events-none absolute top-1/2 left-1/2 size-[21rem] -translate-x-1/2 -translate-y-1/2 rounded-[2.5rem] border border-neon-orange/20 sm:size-[27rem]"
        />

        <div className="relative mx-auto w-full max-w-3xl px-6 text-center">
          <Reveal
            as="p"
            className="mb-8 font-mono text-sm tracking-widest text-neon-yellow uppercase"
          >
            {"// about me"}
          </Reveal>
          <div className="grid">
            {CHAPTERS.map((chapter, index) => (
              <PinnedChapter
                key={chapter.accent}
                index={index}
                count={CHAPTERS.length}
                progress={scrollYProgress}
              />
            ))}
          </div>
        </div>

        {/* Scroll progress through this scene */}
        <div
          aria-hidden
          className="absolute bottom-8 left-1/2 h-0.5 w-40 -translate-x-1/2 bg-border"
        >
          <motion.div
            style={{ scaleX: scrollYProgress }}
            className="h-full origin-left bg-gradient-to-r from-primary via-neon-orange to-neon-yellow"
          />
        </div>
      </div>
    </section>
  );
}

/** Reduced motion and phones held sideways: the chapters simply stack. */
function StaticAbout() {
  return (
    <section id="about" className="py-24">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-20 px-6 text-center">
        <p className="font-mono text-sm tracking-widest text-neon-yellow uppercase">
          {"// about me"}
        </p>
        {CHAPTERS.map((chapter) => (
          <Reveal
            key={chapter.accent}
            className="flex flex-col items-center gap-6"
          >
            <ChapterContent chapter={chapter} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function About() {
  const reduce = useShouldReduceMotion();
  // A phone held sideways is too short to hold a whole chapter.
  const squat = useMediaQuery("(max-height: 500px)");
  return reduce || squat ? <StaticAbout /> : <PinnedAbout />;
}
