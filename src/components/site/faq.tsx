"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { ArrowRight, Plus } from "lucide-react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { Reveal, RevealWords } from "@/components/site/reveal";
import { FAQS, type Faq } from "@/components/site/faq-data";
import { TextLink } from "@/components/site/text-link";
import { cn } from "@/lib/utils";

const gradientText =
  "bg-gradient-to-r from-primary via-neon-orange to-neon-yellow bg-clip-text text-transparent";

const ease = [0.23, 1, 0.32, 1] as const;

/** One question. Opening it draws a neon edge and blurs the answer in. */
function FaqItem({
  item,
  index,
  open,
  onToggle,
}: {
  item: Faq;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  const reduce = useShouldReduceMotion();
  const n = String(index + 1).padStart(2, "0");

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border transition-colors duration-300",
        open
          ? "border-primary/45 bg-card/55 shadow-[0_20px_60px_-30px] shadow-primary/40"
          : "border-border/60 bg-card/25 hover:border-primary/30 hover:bg-card/40",
      )}
    >
      {/* Neon edge that draws down when the question opens */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-0 w-[3px] origin-top bg-gradient-to-b from-primary via-neon-orange to-neon-yellow transition-transform duration-500 ease-out",
          open ? "scale-y-100" : "scale-y-0",
        )}
      />
      <h3>
        <button
          type="button"
          id={`${id}-q`}
          aria-expanded={open}
          aria-controls={`${id}-a`}
          onClick={onToggle}
          className="flex w-full items-center gap-4 rounded-xl px-5 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset sm:px-6"
        >
          <span
            className={cn(
              "w-6 shrink-0 font-mono text-xs tabular-nums transition-colors duration-300",
              open ? "text-neon-yellow" : "text-muted-foreground",
            )}
          >
            {n}
          </span>
          <span className="flex-1 text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {item.q}
          </span>
          <span
            aria-hidden
            className={cn(
              "grid size-8 shrink-0 place-items-center rounded-md border transition-all duration-300",
              open
                ? "rotate-45 border-primary/50 bg-primary/15 text-primary"
                : "border-border text-muted-foreground group-hover:border-primary/40 group-hover:text-foreground",
            )}
          >
            <Plus className="size-4" />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-a`}
            role="region"
            aria-labelledby={`${id}-q`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.45, ease }}
            className="overflow-hidden"
          >
            <motion.div
              initial={reduce ? false : { filter: "blur(8px)", y: -6 }}
              animate={{ filter: "blur(0px)", y: 0 }}
              exit={reduce ? undefined : { filter: "blur(6px)", y: -4 }}
              transition={{ duration: 0.45, ease }}
              className="space-y-3 px-5 pb-6 pl-[3.75rem] text-[15px] leading-relaxed text-muted-foreground sm:px-6 sm:pl-[4.25rem]"
            >
              <p>{item.a}</p>
              <p className="flex flex-wrap gap-x-6 gap-y-2">
                {item.links.map((link) => (
                  <TextLink key={link.href} href={link.href}>
                    {link.label}
                  </TextLink>
                ))}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * The heading stays pinned on the left while the questions scroll past on
 * the right, each blurring in as it arrives. One question is open at a time.
 */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const listRef = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 75%", "end 60%"],
  });

  return (
    <section id="faq" className="relative py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="flex flex-col items-center gap-4 text-center lg:sticky lg:top-32 lg:items-start lg:text-left">
            <Reveal
              as="p"
              className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
            >
              {"// faq"}
            </Reveal>
            <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
              <RevealWords text="Questions," delay={0.1} />{" "}
              <Reveal
                as="span"
                delay={0.3}
                blur={12}
                y={24}
                className={cn("inline-block pb-[0.08em]", gradientText)}
              >
                answered.
              </Reveal>
            </h2>
            <Reveal
              as="p"
              delay={0.45}
              className="max-w-md text-lg text-balance text-muted-foreground"
            >
              Everything clients usually ask before we start. Can&apos;t find
              yours? Just ask.
            </Reveal>
            <Reveal delay={0.6} className="mt-2">
              <Link
                href="/#contact"
                className="group inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[0_0_32px] shadow-primary/40 transition-shadow hover:shadow-[0_0_44px] hover:shadow-primary/60"
              >
                Ask me directly
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>

            {/* How far through the questions you've scrolled */}
            <Reveal
              delay={0.7}
              className="mt-8 hidden items-center gap-3 lg:flex"
            >
              <span className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                {String(FAQS.length).padStart(2, "0")} questions
              </span>
              <span className="relative h-px w-32 overflow-hidden bg-border">
                <motion.span
                  style={{ scaleX: scrollYProgress }}
                  className="absolute inset-0 origin-left bg-gradient-to-r from-primary via-neon-orange to-neon-yellow"
                />
              </span>
            </Reveal>
          </div>
        </div>

        <ul ref={listRef} className="flex flex-col gap-3 lg:col-span-7">
          {FAQS.map((item, index) => (
            <Reveal as="li" key={item.q} blur={12} y={28} margin="-40px">
              <FaqItem
                item={item}
                index={index}
                open={open === index}
                onToggle={() => setOpen(open === index ? null : index)}
              />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
