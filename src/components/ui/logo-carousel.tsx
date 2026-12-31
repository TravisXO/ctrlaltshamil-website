"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { cn } from "@/lib/utils";

export interface CarouselLogo {
  id: string;
  name: string;
  node: React.ReactNode;
}

interface LogoCarouselProps {
  logos: CarouselLogo[];
  /** How many logos are on screen at once. */
  columnCount?: number;
  /** Milliseconds each set of logos stays before the next one swaps in. */
  interval?: number;
  /** Seconds between one column swapping and the next. */
  stagger?: number;
  /** Cycles only while true, so it rests while off screen. */
  active?: boolean;
  className?: string;
  slotClassName?: string;
}

/**
 * A row of slots, each showing one logo. Every few seconds the slots swap to
 * the next logos one after another: the old one rises and blurs away, the new
 * one springs up from below. No logo is ever on screen twice at once.
 */
export function LogoCarousel({
  logos,
  columnCount = 3,
  interval = 2800,
  stagger = 0.16,
  active = true,
  className,
  slotClassName,
}: LogoCarouselProps) {
  const reduce = useShouldReduceMotion();
  const columns = Math.min(columnCount, logos.length);
  const cycles = logos.length > columns;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!active || reduce || !cycles) return;
    const id = window.setInterval(() => setTick((t) => t + 1), interval);
    return () => window.clearInterval(id);
  }, [active, reduce, cycles, interval]);

  const names = (
    <ul className="sr-only">
      {logos.map((logo) => (
        <li key={logo.id}>{logo.name}</li>
      ))}
    </ul>
  );

  // Reduced motion: every logo at once, nothing moving.
  if (reduce) {
    return (
      <div className={className}>
        {names}
        <div aria-hidden className="flex flex-wrap justify-center gap-4">
          {logos.map((logo) => (
            <div key={logo.id} className={cn(slotBase, slotClassName)}>
              {logo.node}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {names}
      <div aria-hidden className="flex justify-center gap-4">
        {Array.from({ length: columns }, (_, col) => {
          const logo = logos[(tick * columns + col) % logos.length];
          return (
            <div key={col} className={cn(slotBase, slotClassName)}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={logo.id}
                  className="flex size-full items-center justify-center"
                  initial={{ y: "45%", opacity: 0, filter: "blur(8px)" }}
                  animate={{
                    y: "0%",
                    opacity: 1,
                    filter: "blur(0px)",
                    transition: {
                      y: { type: "spring", stiffness: 260, damping: 22 },
                      opacity: { duration: 0.45, ease: "easeOut" },
                      filter: { duration: 0.45, ease: "easeOut" },
                    },
                  }}
                  exit={{
                    y: "-35%",
                    opacity: 0,
                    filter: "blur(6px)",
                    transition: {
                      duration: 0.3,
                      ease: "easeIn",
                      delay: col * stagger,
                    },
                  }}
                >
                  {logo.node}
                </motion.div>
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const slotBase =
  "relative flex items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-card/25";
