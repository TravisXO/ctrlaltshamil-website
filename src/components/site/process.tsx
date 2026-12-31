"use client";

import { useRef, useState } from "react";
import {
  easeOut,
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { Reveal, RevealWords } from "@/components/site/reveal";
import {
  BARELY,
  PIN_QUERY,
  Scrub,
  useFitScale,
  useMediaQuery,
  useSceneIntro,
} from "@/components/site/scroll-scene";
import { STEPS, type ProcessStep } from "@/components/site/process-data";
import { CardBack, CardFace } from "@/components/site/process-card";
import { ProcessDialog } from "@/components/site/process-dialog";
import { TextLink } from "@/components/site/text-link";
import { cn } from "@/lib/utils";

const gradientText =
  "bg-gradient-to-r from-primary via-neon-orange to-neon-yellow bg-clip-text text-transparent";

const COPY = {
  eyebrow: "// how i work",
  lead: "From first chat",
  accent: "to page one.",
  sub: "Five clear steps, no surprises. Open a card to see what happens at each stage.",
};

// The pinned hand is laid out at a fixed size, then scaled to fit the screen.
const CARD_W = 208;
const CARD_H = 291;
const SPACING = 236;
const STAGE_W = 1180;
const TOP = 52;
const STAGE_H = TOP + 60 + CARD_H + 28;
const MID = (STEPS.length - 1) / 2;

/** Where each card lands: a gentle fan, like a hand of cards. */
function slotFor(index: number) {
  const offset = index - MID;
  return {
    x:
      (STAGE_W - ((STEPS.length - 1) * SPACING + CARD_W)) / 2 + index * SPACING,
    y: TOP + offset * offset * 14,
    rotate: offset * 4,
  };
}

// The deck the cards are dealt from: off the top right of the screen.
const DECK = { x: STAGE_W + 420, y: -320 };

/** The whole card as one button that opens the step's details. */
function CardButton({
  step,
  index,
  onOpen,
  straighten = 0,
}: {
  step: ProcessStep;
  index: number;
  onOpen: (index: number) => void;
  /** Rotation that cancels the card's tilt in the fan, so it lifts upright. */
  straighten?: number;
}) {
  return (
    <motion.button
      type="button"
      onClick={() => onOpen(index)}
      aria-haspopup="dialog"
      aria-label={`Step ${index + 1}: ${step.title}. ${step.summary} Read more.`}
      whileHover={{ y: -18, rotate: straighten, scale: 1.05 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      style={{ transformStyle: "preserve-3d" }}
      className="group relative block size-full cursor-pointer rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <CardBack />
      <CardFace step={step} index={index} />
    </motion.button>
  );
}

/**
 * One card, dealt by the scroll: it flies in face-down from the deck,
 * spinning, then flips face-up as it lands in its place in the fan.
 */
function DealtCard({
  index,
  progress,
  onOpen,
}: {
  index: number;
  progress: MotionValue<number>;
  onOpen: (index: number) => void;
}) {
  const slot = slotFor(index);
  const start = 0.16 + index * 0.07;
  const end = start + 0.2;
  const range = [start, end];

  // x eases out while y runs straight, so the card swoops in on a curve.
  const x = useTransform(progress, range, [DECK.x - slot.x, 0], {
    ease: easeOut,
  });
  const y = useTransform(progress, range, [DECK.y - slot.y, 0]);
  const rotate = useTransform(progress, range, [-42, slot.rotate], {
    ease: easeOut,
  });
  const scale = useTransform(progress, range, [0.82, 1]);
  const rotateY = useTransform(progress, [start + 0.09, end], [180, 0], {
    clamp: true,
  });
  const opacity = useTransform(progress, [start, start + 0.03], [BARELY, 1]);
  const pointerEvents = useTransform(progress, (p) =>
    p >= end - 0.01 ? "auto" : "none",
  );

  return (
    <motion.div
      style={{
        left: slot.x,
        top: slot.y,
        width: CARD_W,
        height: CARD_H,
        x,
        y,
        rotate,
        rotateY,
        scale,
        opacity,
        pointerEvents,
        transformStyle: "preserve-3d",
        zIndex: 10 + index,
      }}
      className="absolute will-change-transform hover:!z-30 focus-within:!z-30"
    >
      <CardButton
        step={STEPS[index]}
        index={index}
        onOpen={onOpen}
        straighten={-slot.rotate}
      />
    </motion.div>
  );
}

function PinnedProcess({ onOpen }: { onOpen: (index: number) => void }) {
  const ref = useRef<HTMLElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const scale = useFitScale(areaRef, STAGE_W, STAGE_H);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 64px", "end end"],
  });
  const intro = useSceneIntro(ref);
  const hintOpacity = useTransform(scrollYProgress, [0.62, 0.68], [0, 1]);
  const tableOpacity = useTransform(scrollYProgress, [0.14, 0.5], [BARELY, 1]);

  return (
    <section ref={ref} className="relative isolate h-[300svh]">
      {/* Links land once every card is face-up. */}
      <span
        id="process"
        aria-hidden
        className="absolute left-0 size-px"
        style={{ top: "calc(132svh + 42px)" }}
      />
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col items-center overflow-clip px-6 pt-10 pb-6 short:pt-6 short:pb-4">
        <div className="mx-auto flex max-w-2xl shrink-0 flex-col items-center gap-3 text-center">
          <Scrub
            as="p"
            progress={intro}
            range={[0, 0.05]}
            className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
          >
            {COPY.eyebrow}
          </Scrub>
          <h2 className="text-4xl font-extrabold tracking-tight text-balance xl:text-5xl short:text-4xl">
            <Scrub as="span" progress={intro} range={[0.03, 0.1]}>
              {COPY.lead}
            </Scrub>{" "}
            <Scrub
              as="span"
              progress={intro}
              range={[0.06, 0.13]}
              className={cn("inline-block pb-[0.08em]", gradientText)}
            >
              {COPY.accent}
            </Scrub>
          </h2>
          <Scrub
            as="p"
            progress={intro}
            range={[0.09, 0.15]}
            className="short:hidden text-lg text-balance text-muted-foreground"
          >
            {COPY.sub}
          </Scrub>
        </div>

        <div ref={areaRef} className="relative min-h-0 w-full flex-1">
          <div
            className="absolute top-1/2 left-1/2"
            style={{
              width: STAGE_W,
              height: STAGE_H,
              transform: `translate(-50%, -50%) scale(${scale})`,
              perspective: 1600,
            }}
          >
            {/* A soft pool of light on the table, under the hand */}
            <motion.div
              aria-hidden
              style={{ opacity: tableOpacity }}
              className="pointer-events-none absolute inset-x-24 bottom-0 h-40 bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--color-primary)_20%,transparent),color-mix(in_oklch,var(--color-primary)_7%,transparent)_55%,transparent)]"
            />
            {STEPS.map((step, index) => (
              <DealtCard
                key={step.id}
                index={index}
                progress={scrollYProgress}
                onOpen={onOpen}
              />
            ))}
          </div>
        </div>

        <motion.div
          style={{ opacity: hintOpacity }}
          className="flex shrink-0 items-center gap-8"
        >
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
            <span className="pointer-coarse:hidden">Hover to lift · </span>
            Pick a card to read more
          </p>
          <TextLink href="/how-i-work">See the whole process</TextLink>
        </motion.div>
      </div>
    </section>
  );
}

/** Phones, tablets, short screens and reduced motion: dealt in as they appear. */
function StackedProcess({ onOpen }: { onOpen: (index: number) => void }) {
  const reduce = useShouldReduceMotion();

  return (
    <section id="process" className="relative overflow-x-clip py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <Reveal
            as="p"
            className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
          >
            {COPY.eyebrow}
          </Reveal>
          <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
            <RevealWords text={COPY.lead} delay={0.1} />{" "}
            <Reveal
              as="span"
              delay={0.35}
              blur={12}
              y={24}
              className={cn("inline-block pb-[0.08em]", gradientText)}
            >
              {COPY.accent}
            </Reveal>
          </h2>
          <Reveal
            as="p"
            delay={0.5}
            className="text-lg text-balance text-muted-foreground"
          >
            {COPY.sub}
          </Reveal>
        </div>

        <ul
          className="mt-14 flex flex-wrap justify-center gap-4 sm:gap-6"
          style={{ perspective: 1400 }}
        >
          {STEPS.map((step, index) => (
            // The slot is watched, not the card: the card starts off screen,
            // where it would never count as scrolled into view.
            <motion.li
              key={step.id}
              initial="dealing"
              whileInView="dealt"
              viewport={{ once: true, margin: "-60px" }}
              className="aspect-[5/7] w-[calc(50%-0.5rem)] max-w-[11.5rem] sm:w-52 sm:max-w-none md:w-[13.75rem]"
            >
              <motion.div
                variants={{
                  dealing: reduce
                    ? { opacity: 0 }
                    : { opacity: 0, x: 180, y: -90, rotate: -32, rotateY: 180 },
                  dealt: { opacity: 1, x: 0, y: 0, rotate: 0, rotateY: 0 },
                }}
                transition={{
                  type: "spring",
                  stiffness: 80,
                  damping: 17,
                  delay: (index % 2) * 0.14,
                  opacity: { duration: 0.3, delay: (index % 2) * 0.14 },
                }}
                style={{ transformStyle: "preserve-3d" }}
                className="size-full"
              >
                <CardButton step={step} index={index} onOpen={onOpen} />
              </motion.div>
            </motion.li>
          ))}
        </ul>
        <div className="mt-12 text-center">
          <TextLink href="/how-i-work">See the whole process</TextLink>
        </div>
      </div>
    </section>
  );
}

export function Process() {
  const reduce = useShouldReduceMotion();
  const pin = useMediaQuery(PIN_QUERY);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      {pin && !reduce ? (
        <PinnedProcess onOpen={setOpenIndex} />
      ) : (
        <StackedProcess onOpen={setOpenIndex} />
      )}
      <ProcessDialog
        index={openIndex}
        onClose={() => setOpenIndex(null)}
        onNavigate={setOpenIndex}
      />
    </>
  );
}
