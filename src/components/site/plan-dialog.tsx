"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import {
  PLAN_ACCENT,
  choosePlan,
  kwacha,
  perLabel,
  type Plan,
} from "@/components/site/pricing-data";
import { cn } from "@/lib/utils";

/**
 * The pop-up explaining what a plan includes in everyday words. Opens each
 * time `selected` changes, and keeps the last plan so it can fade out.
 */
export function PlanDialog({ selected }: { selected: { plan: Plan } | null }) {
  const ref = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selected || ref.current?.open) return;
    ref.current?.showModal();
    bodyRef.current?.scrollTo({ top: 0 });
  }, [selected]);

  if (!selected) return null;
  const { plan } = selected;
  const a = PLAN_ACCENT[plan.accent];
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      data-lock-scroll
      aria-labelledby="plan-dialog-title"
      // The dialog has no padding, so a click on itself is on the backdrop.
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto w-[calc(100%-1.5rem)] max-w-2xl translate-y-6 overflow-hidden rounded-2xl border border-border bg-card/95 text-foreground opacity-0 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] transition-[opacity,translate,overlay,display] transition-discrete duration-300 backdrop:bg-background/75 backdrop:backdrop-blur-md open:translate-y-0 open:opacity-100 motion-reduce:transition-none starting:open:translate-y-6 starting:open:opacity-0"
    >
      <div className="relative flex max-h-[88svh] flex-col">
        <span
          aria-hidden
          className={cn(
            "absolute -top-28 -right-20 size-64 rounded-full opacity-20 blur-3xl",
            a.glow,
          )}
        />
        <header className="relative flex items-start justify-between gap-4 border-b border-border px-5 py-5 sm:px-8">
          <div>
            <h3
              id="plan-dialog-title"
              className="text-2xl font-extrabold tracking-tight"
            >
              {plan.name}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              <span className={cn("text-lg font-bold", a.text)}>
                {kwacha(plan.price)}
              </span>{" "}
              {perLabel(plan)}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </header>

        <div
          ref={bodyRef}
          className="relative min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8"
        >
          <p className="text-lg leading-relaxed text-foreground/90">
            {plan.summary}
          </p>
          <h4 className="mt-6 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
            What you get
          </h4>
          <ul className="mt-4 space-y-5">
            {plan.features.map((item) => (
              <li key={item.label} className="flex gap-3">
                <span
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-[4px] border",
                    a.tile,
                  )}
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
                <div>
                  <p className="font-semibold">{item.label}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
                    {item.plain}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="relative mt-7 overflow-hidden rounded-xl border border-border bg-background/40 p-4 pl-5">
            <span
              aria-hidden
              className={cn("absolute inset-y-0 left-0 w-1", a.glow)}
            />
            <h4 className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
              Good to know
            </h4>
            <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/90">
              {plan.goodToKnow}
            </p>
          </div>
        </div>

        <footer className="relative border-t border-border px-5 py-4 sm:px-8">
          <Link
            href="/#contact"
            onClick={() => {
              close();
              choosePlan(plan);
            }}
            className={cn(
              "group flex items-center justify-center gap-2 rounded-md border px-4 py-3 text-sm font-semibold transition-[filter] hover:brightness-125",
              a.tile,
            )}
          >
            Ask about {plan.name}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </footer>
      </div>
    </dialog>
  );
}
