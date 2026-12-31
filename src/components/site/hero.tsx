"use client";

import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { TubesBackground } from "@/components/ui/neon-flow";
import { GravityStarsBackground } from "@/components/animate-ui/backgrounds/gravity-stars";
import { MorphingText } from "@animate-ui/react/primitives/texts/morphing";
import { Magnetic } from "@animate-ui/react/primitives/effects/magnetic";
import {
  RippleButton,
  RippleButtonRipples,
} from "@animate-ui/react/primitives/buttons/ripple";
import { Reveal, RevealWords, ScrollOut } from "@/components/site/reveal";

// Short on purpose: the morphing text stays on one line, including on phones.
const QUIPS = [
  "Found on Google. Cited by AI. 🔍",
  "Clean code, bold design ✨",
  "Ctrl + Alt + Deliver ⚡",
];

export function Hero() {
  return (
    // Neon Flow tubes: they follow the cursor, and clicking the background cycles the palette.
    <TubesBackground className="min-h-[calc(100svh-4rem)]">
      {/* Star field above the tubes: it reacts to the pointer too. Stars use the primary color. */}
      <GravityStarsBackground
        className="pointer-events-auto absolute inset-0 text-primary"
        starsCount={80}
        starsOpacity={0.55}
        glowIntensity={12}
        mouseGravity="attract"
        mouseInfluence={140}
      />
      {/* Soft darkening behind the copy so it stays readable over the glowing tubes. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_50%,oklch(0.14_0.025_305/0.78),transparent)]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent"
      />

      <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-5xl items-center justify-center px-6 py-24 squat:py-5">
        {/* The copy loads in word by word, then drifts away as you scroll on. */}
        <ScrollOut className="flex flex-col items-center gap-8 text-center squat:gap-4">
          <h1 className="text-5xl leading-[1.02] font-extrabold tracking-tighter text-balance drop-shadow-[0_2px_30px_rgba(0,0,0,0.55)] sm:text-6xl lg:text-7xl xl:text-8xl squat:text-5xl">
            <RevealWords
              text="Websites & Software"
              trigger="mount"
              delay={0.15}
              className="block"
            />
            <Reveal
              as="span"
              trigger="mount"
              delay={0.5}
              blur={14}
              y={28}
              className="block bg-gradient-to-r from-primary via-neon-orange to-neon-yellow bg-clip-text pb-[0.08em] text-transparent"
            >
              Built to Get Found.
            </Reveal>
          </h1>

          <Reveal trigger="mount" delay={0.8}>
            <MorphingText
              text={QUIPS}
              loop
              holdDelay={2800}
              className="block h-9 text-xl font-medium text-foreground/80 drop-shadow-[0_1px_12px_rgba(0,0,0,0.7)] sm:text-2xl"
            />
          </Reveal>

          <Reveal
            trigger="mount"
            delay={1}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Magnetic strength={0.3} range={110}>
              <RippleButton asChild hoverScale={1.03} tapScale={0.97}>
                <Link
                  href="/#contact"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-md bg-primary px-8 py-4 squat:py-3 text-base font-semibold text-primary-foreground shadow-[0_0_36px] shadow-primary/45"
                >
                  Start a project
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  <RippleButtonRipples className="bg-white/40" />
                </Link>
              </RippleButton>
            </Magnetic>
            <Link
              href="/#services"
              className="inline-flex items-center rounded-md border border-foreground/20 bg-background/30 px-8 py-4 squat:py-3 text-base font-semibold text-foreground backdrop-blur-md transition-colors hover:border-primary/60 hover:bg-primary/10"
            >
              See what I do
            </Link>
          </Reveal>
        </ScrollOut>

        {/* Scroll cue: jumps to the next section with a smooth scroll. */}
        <Reveal
          trigger="mount"
          delay={1.4}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 squat:hidden"
        >
          <Link
            href="/#services"
            aria-label="Scroll down to services"
            className="group flex flex-col items-center gap-1 font-mono text-[0.7rem] tracking-[0.3em] text-muted-foreground uppercase transition-colors hover:text-primary"
          >
            Scroll
            <ChevronDown className="size-5 motion-safe:animate-bounce" />
          </Link>
        </Reveal>
      </div>
    </TubesBackground>
  );
}
