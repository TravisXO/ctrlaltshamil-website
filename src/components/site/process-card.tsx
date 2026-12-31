"use client";

import { ArrowUpRight } from "lucide-react";
import {
  ACCENT,
  stepNumber,
  type ProcessStep,
} from "@/components/site/process-data";
import { cn } from "@/lib/utils";

const hidden = { backfaceVisibility: "hidden" } as const;

/**
 * The face of a process card, like a premium playing card: corner indices,
 * a glowing icon, the step's name and one line on what happens.
 */
export function CardFace({
  step,
  index,
}: {
  step: ProcessStep;
  index: number;
}) {
  const a = ACCENT[step.accent];
  const Icon = step.icon;
  const n = stepNumber(index);

  return (
    <div
      style={hidden}
      className={cn(
        "absolute inset-0 overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(160deg,oklch(0.27_0.045_305),oklch(0.18_0.035_305)_55%,oklch(0.14_0.025_300))] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9)] transition-colors duration-300",
        a.hoverBorder,
      )}
    >
      {/* Accent light in the corner */}
      <div
        aria-hidden
        className={cn(
          "absolute -top-20 -right-20 size-48 rounded-full opacity-35 blur-3xl transition-opacity duration-500 group-hover:opacity-60",
          a.glow,
        )}
      />
      {/* Inner frame */}
      <div
        aria-hidden
        className="absolute inset-2 rounded-xl border border-white/[0.07]"
      />
      {/* Big faint number */}
      <span
        aria-hidden
        className="absolute top-5 -right-3 text-[7rem] leading-none font-extrabold tracking-tighter text-white/[0.035] select-none sm:text-[8rem]"
      >
        {n}
      </span>
      {/* Corner indices */}
      <span
        aria-hidden
        className={cn(
          "absolute top-4 left-4 font-mono text-[11px] font-bold tracking-wider",
          a.text,
        )}
      >
        {n}
      </span>
      <span
        aria-hidden
        className={cn(
          "absolute right-4 bottom-4 rotate-180 font-mono text-[11px] font-bold tracking-wider",
          a.text,
        )}
      >
        {n}
      </span>

      <div className="relative flex h-full flex-col p-4 pt-11 text-left sm:p-5 sm:pt-12">
        <span
          className={cn(
            "grid size-11 place-items-center rounded-xl border transition-transform duration-500 group-hover:scale-110 sm:size-12",
            a.border,
            a.soft,
            a.text,
            a.shadow,
          )}
        >
          <Icon className="size-5" />
        </span>
        <div className="mt-auto">
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
            Step {index + 1}
          </p>
          <h3 className="mt-1 text-lg leading-tight font-bold tracking-tight text-foreground sm:text-xl">
            {step.title}
          </h3>
          <p className="mt-2 hidden text-sm leading-snug text-muted-foreground sm:block">
            {step.summary}
          </p>
          <span
            className={cn(
              "mt-3 inline-flex items-center gap-1 font-mono text-[11px] tracking-widest uppercase sm:mt-4",
              a.text,
            )}
          >
            Read more
            <ArrowUpRight className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>

      {/* A sheen that sweeps across on hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-12deg] bg-gradient-to-r from-transparent via-white/[0.08] to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />
    </div>
  );
}

/** The back of every card: a fine pattern and the CTRL + ALT keys. */
export function CardBack() {
  return (
    <div
      aria-hidden
      style={{ ...hidden, transform: "rotateY(180deg)" }}
      className="absolute inset-0 overflow-hidden rounded-2xl border border-primary/30 bg-[linear-gradient(160deg,oklch(0.24_0.06_320),oklch(0.15_0.04_300))] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9)]"
    >
      <div className="absolute inset-2 rounded-xl border border-primary/25 bg-[repeating-linear-gradient(45deg,color-mix(in_oklch,var(--color-primary)_14%,transparent)_0_1px,transparent_1px_10px),repeating-linear-gradient(-45deg,color-mix(in_oklch,var(--color-neon-orange)_10%,transparent)_0_1px,transparent_1px_10px)]" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-background/85 px-3 py-2 font-mono text-[10px] font-bold tracking-wider shadow-[0_0_30px] shadow-primary/25">
          <span className="rounded border border-primary/50 px-1.5 py-0.5 text-primary">
            CTRL
          </span>
          <span className="text-muted-foreground">+</span>
          <span className="rounded border border-neon-orange/50 px-1.5 py-0.5 text-neon-orange">
            ALT
          </span>
        </div>
      </div>
    </div>
  );
}
