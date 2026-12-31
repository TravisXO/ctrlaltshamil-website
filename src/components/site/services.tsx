"use client";

import { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { Reveal, RevealWords } from "@/components/site/reveal";
import {
  PIN_QUERY,
  Scrub,
  useMediaQuery,
  useSceneIntro,
} from "@/components/site/scroll-scene";
import RadialOrbitalTimeline from "@/components/ui/radial-orbital-timeline";
import { SERVICES } from "@/components/site/services-data";
import { cn } from "@/lib/utils";

const gradientText =
  "bg-gradient-to-r from-primary via-neon-orange to-neon-yellow bg-clip-text text-transparent";

/** The scene: "// services", the headline and the intro, scrolling in one by one. */
function PinnedHeading({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-2 pb-8 text-center short:gap-2 short:pb-5">
      <Scrub
        as="p"
        progress={progress}
        range={[0, 0.06]}
        className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
      >
        {"// services"}
      </Scrub>
      <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl short:text-4xl">
        <Scrub as="span" progress={progress} range={[0.03, 0.11]}>
          What I can build
        </Scrub>{" "}
        <Scrub
          as="span"
          progress={progress}
          range={[0.07, 0.15]}
          className={cn("inline-block pb-[0.08em]", gradientText)}
        >
          for you
        </Scrub>
      </h2>
      <Scrub
        as="p"
        progress={progress}
        range={[0.1, 0.18]}
        className="text-lg short:hidden text-balance text-muted-foreground"
      >
        Pick a service to see what&apos;s included. Everything is built to be
        fast, accessible and easy to use.
      </Scrub>
    </div>
  );
}

/**
 * Pinned scene, like the Animate UI home page: the section sticks to the screen
 * while the heading scrolls in, then the wheel fans out. Opening a service
 * tucks the heading away so the card has room inside the frame.
 */
function PinnedServices() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 64px", "end end"],
  });
  const intro = useSceneIntro(ref);
  const fan = useTransform(scrollYProgress, [0.12, 0.42], [0, 1], {
    clamp: true,
  });

  return (
    <section ref={ref} className="relative isolate h-[250svh]">
      <HeroBlend />
      {/*
        Menu links land here (about halfway through the scene) so the heading
        and wheel are already on screen. Scrolling there still plays the intro.
      */}
      <span
        id="services"
        aria-hidden
        className="absolute left-0 size-px"
        style={{ top: "calc(75svh + 32px)" }}
      />
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col items-center justify-center overflow-clip px-6 [--wheel:clamp(20rem,calc(100svh-20.5rem),42rem)] short:[--wheel:calc(100svh-15.5rem)]">
        <motion.div
          initial={false}
          animate={{ height: open ? 0 : "auto", opacity: open ? 0 : 1 }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="overflow-hidden"
        >
          <PinnedHeading progress={intro} />
        </motion.div>
        <RadialOrbitalTimeline
          items={SERVICES}
          fanSource={fan}
          onActiveChange={(id) => setOpen(id !== null)}
          maxWheel="var(--wheel)"
        />
      </div>
    </section>
  );
}

/**
 * Fades the hero's solid background into the shared backdrop behind every
 * other section, so there is no hard line where the hero ends.
 */
function HeroBlend() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-background to-transparent"
    />
  );
}

/** Phones, short screens and reduced motion: the same content, not pinned. */
function StackedServices() {
  return (
    <section
      id="services"
      className="relative isolate overflow-clip py-24 sm:py-32"
    >
      <HeroBlend />
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto mb-16 flex max-w-2xl flex-col items-center gap-4 text-center">
          <Reveal
            as="p"
            className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
          >
            {"// services"}
          </Reveal>
          <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
            <RevealWords text="What I can build" delay={0.1} />{" "}
            <Reveal
              as="span"
              delay={0.45}
              blur={12}
              y={24}
              className={cn("inline-block pb-[0.08em]", gradientText)}
            >
              for you
            </Reveal>
          </h2>
          <Reveal
            as="p"
            delay={0.6}
            className="text-lg text-balance text-muted-foreground"
          >
            Pick a service to see what&apos;s included. Everything is built to
            be fast, accessible and easy to use.
          </Reveal>
        </div>

        {/* Capped by height too, so the wheel fits a phone held sideways. */}
        <RadialOrbitalTimeline
          items={SERVICES}
          maxWheel="clamp(19rem, 80svh, 42rem)"
        />
      </div>
    </section>
  );
}

export function Services() {
  const reduce = useShouldReduceMotion();
  const pinnable = useMediaQuery(PIN_QUERY);
  return pinnable && !reduce ? <PinnedServices /> : <StackedServices />;
}
