"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Reveal, RevealWords } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

const gradientText =
  "bg-gradient-to-r from-primary via-neon-orange to-neon-yellow bg-clip-text text-transparent";

/*
  Shared pieces for the pinned, scroll-driven scenes (Services, Projects),
  modelled on the Animate UI home page.
*/

/**
 * Too faint to see, but enough for the browser to get something ready before
 * it's needed. From a true zero it does that work mid-scroll, which stutters.
 */
export const BARELY = 0.002;

/**
 * Where the pinned scenes run: landscape screens from small laptops up. Phones,
 * upright tablets and very short windows get the stacked version instead.
 */
export const PIN_QUERY =
  "(min-width: 1024px) and (min-height: 600px) and (min-aspect-ratio: 1/1)";

/** True while a media query matches. Always false during server rendering. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Scale for a fixed-size stage so it always fits the element `ref` points at. */
export function useFitScale(
  ref: React.RefObject<HTMLElement | null>,
  stageWidth: number,
  stageHeight: number,
) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(1, width / stageWidth, height / stageHeight));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, stageWidth, stageHeight]);
  return scale;
}

/**
 * Plays the first `to` of a scene while it's still scrolling up into place, so
 * its heading is on screen by the time it pins instead of after a blank screen.
 */
export function useSceneIntro(
  ref: React.RefObject<HTMLElement | null>,
  to = 0.18,
) {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 64px"],
  });
  return useTransform(scrollYProgress, [0.45, 1], [0, to]);
}

type ScrubTag = "p" | "h2" | "span" | "div";

/** Blurs in and rises as the scroll progress passes through `range`. */
export function Scrub({
  as = "div",
  progress,
  range,
  className,
  children,
}: {
  as?: ScrubTag;
  progress: MotionValue<number>;
  range: [number, number];
  className?: string;
  children: React.ReactNode;
}) {
  const opacity = useTransform(progress, range, [BARELY, 1]);
  const y = useTransform(progress, range, [24, 0]);
  const filter = useTransform(progress, range, ["blur(12px)", "blur(0px)"]);
  const Component = motion[as] as typeof motion.div;
  return (
    <Component style={{ opacity, y, filter }} className={className}>
      {children}
    </Component>
  );
}

/** A scene's eyebrow, two-part headline and intro line. */
export interface SceneCopy {
  eyebrow: string;
  lead: string;
  accent: string;
  sub: string;
}

/** Eyebrow, headline and intro scrolling in one by one, starting at `at`. */
export function ScrubHeading({
  progress,
  at,
  copy,
}: {
  progress: MotionValue<number>;
  at: number;
  copy: SceneCopy;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
      <Scrub
        as="p"
        progress={progress}
        range={[at, at + 0.04]}
        className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
      >
        {copy.eyebrow}
      </Scrub>
      <h2 className="text-4xl font-extrabold tracking-tight text-balance lg:text-5xl short:text-4xl">
        <Scrub as="span" progress={progress} range={[at + 0.02, at + 0.07]}>
          {copy.lead}
        </Scrub>{" "}
        <Scrub
          as="span"
          progress={progress}
          range={[at + 0.04, at + 0.09]}
          className={cn("inline-block pb-[0.08em]", gradientText)}
        >
          {copy.accent}
        </Scrub>
      </h2>
      <Scrub
        as="p"
        progress={progress}
        range={[at + 0.06, at + 0.11]}
        className="text-lg text-balance text-muted-foreground"
      >
        {copy.sub}
      </Scrub>
    </div>
  );
}

/** The same heading for scenes that aren't pinned. */
export function StackedHeading({ copy }: { copy: SceneCopy }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
      <Reveal
        as="p"
        className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
      >
        {copy.eyebrow}
      </Reveal>
      <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
        <RevealWords text={copy.lead} delay={0.1} />{" "}
        <Reveal
          as="span"
          delay={0.35}
          blur={12}
          y={24}
          className={cn("inline-block pb-[0.08em]", gradientText)}
        >
          {copy.accent}
        </Reveal>
      </h2>
      <Reveal
        as="p"
        delay={0.5}
        className="text-lg text-balance text-muted-foreground"
      >
        {copy.sub}
      </Reveal>
    </div>
  );
}

export interface SceneStep {
  label: string;
  range: readonly [number, number];
}

/** "01 Results · 02 Clients": shows which part of a scene you're on. */
export function SceneSteps({
  progress,
  steps,
  className,
}: {
  progress: MotionValue<number>;
  steps: readonly SceneStep[];
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex",
        className,
      )}
    >
      {steps.map((step) => (
        <StepBar key={step.label} progress={progress} {...step} />
      ))}
    </div>
  );
}

function StepBar({
  progress,
  label,
  range,
}: {
  progress: MotionValue<number>;
  label: string;
  range: readonly [number, number];
}) {
  const scaleX = useTransform(progress, [...range], [0, 1], { clamp: true });
  const opacity = useTransform(progress, [...range], [0.45, 1], {
    clamp: true,
  });
  return (
    <motion.div style={{ opacity }} className="flex items-center gap-3">
      <span className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
        {label}
      </span>
      <span className="relative h-px w-16 overflow-hidden bg-border">
        <motion.span
          style={{ scaleX }}
          className="absolute inset-0 origin-left bg-gradient-to-r from-primary to-neon-orange"
        />
      </span>
    </motion.div>
  );
}
