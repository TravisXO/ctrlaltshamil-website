"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { ACCENT, STEPS, stepNumber } from "@/components/site/process-data";
import { TextLink } from "@/components/site/text-link";
import { cn } from "@/lib/utils";

function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/** The pop-up with everything about one step of the process. */
export function ProcessDialog({
  index,
  onClose,
  onNavigate,
}: {
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {index !== null && (
        <Dialog
          key="process-dialog"
          index={index}
          onClose={onClose}
          onNavigate={onNavigate}
        />
      )}
    </AnimatePresence>,
    document.body,
  );
}

// Stepping forwards slides the new step in from the right, backwards from the left.
const slide: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: 28 * dir, filter: "blur(6px)" }),
  shown: { opacity: 1, x: 0, filter: "blur(0px)" },
  exit: (dir: number) => ({ opacity: 0, x: -28 * dir, filter: "blur(6px)" }),
};
const slideTransition = { duration: 0.32, ease: [0.23, 1, 0.32, 1] } as const;

function Dialog({
  index,
  onClose,
  onNavigate,
}: {
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const step = STEPS[index];
  const a = ACCENT[step.accent];
  const Icon = step.icon;
  const n = stepNumber(index);
  const last = index === STEPS.length - 1;
  const [dir, setDir] = useState(1);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const go = (to: number) => {
    if (to < 0 || to >= STEPS.length || to === index) return;
    setDir(to > index ? 1 : -1);
    onNavigate(to);
    bodyRef.current?.scrollTo({ top: 0 });
  };

  // Lock the page behind, focus the dialog, and hand focus back when it closes.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      html.style.overflow = overflow;
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  // Escape closes, the arrow keys step through, and Tab stays inside.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === "Tab" && dialogRef.current) {
        const items = dialogRef.current.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])",
        );
        const first = items[0];
        const lastItem = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          lastItem.focus();
        } else if (!e.shiftKey && document.activeElement === lastItem) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const startProject = (e: React.MouseEvent) => {
    // Close first so the page can scroll again, then go to the contact form.
    e.preventDefault();
    onClose();
    window.setTimeout(() => {
      window.location.hash = "contact";
    }, 60);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-background/75 backdrop-blur-md"
        onClick={onClose}
      />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="process-step-title"
        initial={{ opacity: 0, y: 48, scale: 0.94, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: 32, scale: 0.97, filter: "blur(8px)" }}
        transition={{ type: "spring", stiffness: 230, damping: 26 }}
        className="relative flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card/85 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl md:flex-row"
      >
        {/* The card side: number, icon and title */}
        <div className="relative shrink-0 overflow-hidden border-b border-border md:w-72 md:border-r md:border-b-0">
          <div
            aria-hidden
            className={cn(
              "absolute -top-24 -left-24 size-72 rounded-full opacity-25 blur-3xl transition-colors duration-500",
              a.glow,
            )}
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[repeating-linear-gradient(45deg,color-mix(in_oklch,var(--color-primary)_7%,transparent)_0_1px,transparent_1px_12px)]"
          />
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div
              key={step.id}
              custom={dir}
              variants={slide}
              initial="enter"
              animate="shown"
              exit="exit"
              transition={slideTransition}
              className="relative flex items-center gap-4 p-5 md:h-full md:flex-col md:items-start md:gap-0 md:p-8"
            >
              <span
                className={cn(
                  "bg-gradient-to-b from-foreground to-foreground/25 bg-clip-text text-5xl leading-none font-extrabold tracking-tighter text-transparent md:text-[6.5rem]",
                )}
              >
                {n}
              </span>
              <div className="md:mt-8">
                <span
                  className={cn(
                    "hidden size-12 place-items-center rounded-xl border md:grid",
                    a.border,
                    a.soft,
                    a.text,
                    a.shadow,
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase md:mt-6">
                  Step {index + 1} of {STEPS.length}
                </p>
                <h2
                  id="process-step-title"
                  className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl"
                >
                  {step.title}
                </h2>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Jump to any step */}
          <div className="absolute bottom-8 left-8 hidden gap-2 md:flex">
            {STEPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Step ${i + 1}: ${s.title}`}
                aria-current={i === index ? "step" : undefined}
                className="group/dot flex h-6 items-center"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-[2px] transition-all duration-300",
                    i === index
                      ? cn("w-7", ACCENT[s.accent].dot)
                      : "w-3 bg-border group-hover/dot:bg-muted-foreground",
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        {/* The details */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-3 px-5 pt-4 sm:px-8 sm:pt-6">
            <p className="font-mono text-[11px] tracking-widest text-neon-yellow uppercase">
              {"// how i work"}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          <div
            ref={bodyRef}
            className="min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-6 sm:px-8 sm:pb-8"
          >
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                key={step.id}
                custom={dir}
                variants={slide}
                initial="enter"
                animate="shown"
                exit="exit"
                transition={slideTransition}
              >
                <p className="text-lg leading-relaxed text-foreground/90">
                  {step.intro}
                </p>

                <h3 className="mt-8 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                  What happens
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {step.happens.map((item) => (
                    <li key={item} className="flex gap-3 text-[15px]">
                      <span
                        className={cn(
                          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border",
                          a.border,
                          a.soft,
                          a.text,
                        )}
                      >
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="mt-8 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                  What you get
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {step.youGet.map((item) => (
                    <li
                      key={item}
                      className={cn(
                        "rounded-md border px-3 py-1.5 text-sm font-medium",
                        a.border,
                        a.soft,
                      )}
                    >
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="relative mt-8 overflow-hidden rounded-xl border border-border bg-background/40 p-4 pl-5">
                  <span
                    aria-hidden
                    className={cn("absolute inset-y-0 left-0 w-1", a.dot)}
                  />
                  <h3 className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                    Your part
                  </h3>
                  <p className="mt-1.5 text-[15px] text-foreground/90">
                    {step.yourPart}
                  </p>
                </div>

                <TextLink
                  href={`/how-i-work#${step.id}`}
                  onClick={onClose}
                  className="mt-6"
                >
                  See the whole process on one page
                </TextLink>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Previous and next */}
          <div className="flex items-center gap-3 border-t border-border px-5 py-4 sm:px-8">
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              aria-label={
                index > 0
                  ? `Previous step: ${STEPS[index - 1].title}`
                  : "Previous step"
              }
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
            >
              <ArrowLeft className="size-4" />
              <span className="hidden sm:inline">
                {index > 0 ? STEPS[index - 1].title : "Previous"}
              </span>
            </button>
            <span className="mx-auto font-mono text-[11px] tracking-widest text-muted-foreground">
              {n} / {stepNumber(STEPS.length - 1)}
            </span>
            {last ? (
              <Link
                href="/#contact"
                onClick={startProject}
                className="group inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-[0_0_28px] shadow-primary/40 transition-shadow hover:shadow-[0_0_40px] hover:shadow-primary/60"
              >
                Start a project
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label={`Next step: ${STEPS[index + 1].title}`}
                className={cn(
                  "group inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition-colors",
                  ACCENT[STEPS[index + 1].accent].border,
                  ACCENT[STEPS[index + 1].accent].text,
                )}
              >
                {STEPS[index + 1].title}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
