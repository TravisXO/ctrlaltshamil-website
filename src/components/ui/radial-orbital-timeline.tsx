"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  type MotionValue,
} from "motion/react";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { Reveal } from "@/components/site/reveal";
import { TextLink } from "@/components/site/text-link";
import { cn } from "@/lib/utils";

export type OrbitalAccent = "primary" | "orange" | "red" | "yellow";

export interface OrbitalItem {
  id: number;
  title: string;
  /** One-line description. */
  summary: string;
  /** Optional longer paragraph shown in the card above the bullet points. */
  description?: string;
  /** What's included. */
  points: string[];
  icon: React.ElementType;
  /** Ids of items that pair well with this one. */
  relatedIds: number[];
  accent: OrbitalAccent;
}

// Static class names so Tailwind can see them.
const ACCENTS: Record<
  OrbitalAccent,
  {
    text: string;
    border: string;
    softBorder: string;
    bg: string;
    hoverBg: string;
    soft: string;
    glow: string;
  }
> = {
  primary: {
    text: "text-primary",
    border: "border-primary",
    softBorder: "border-primary/40",
    bg: "bg-primary",
    hoverBg: "hover:bg-primary",
    soft: "bg-primary/10",
    glow: "shadow-primary/50",
  },
  orange: {
    text: "text-neon-orange",
    border: "border-neon-orange",
    softBorder: "border-neon-orange/40",
    bg: "bg-neon-orange",
    hoverBg: "hover:bg-neon-orange",
    soft: "bg-neon-orange/10",
    glow: "shadow-neon-orange/50",
  },
  red: {
    text: "text-neon-red",
    border: "border-neon-red",
    softBorder: "border-neon-red/40",
    bg: "bg-neon-red",
    hoverBg: "hover:bg-neon-red",
    soft: "bg-neon-red/10",
    glow: "shadow-neon-red/50",
  },
  yellow: {
    text: "text-neon-yellow",
    border: "border-neon-yellow",
    softBorder: "border-neon-yellow/40",
    bg: "bg-neon-yellow",
    hoverBg: "hover:bg-neon-yellow",
    soft: "bg-neon-yellow/10",
    glow: "shadow-neon-yellow/50",
  },
};

const SPOTLIGHT_ANGLE = 270; // a selected node rotates to the top of the wheel
const SPIN_SPEED = 0.008; // degrees per millisecond

interface Props {
  items: OrbitalItem[];
  /**
   * 0 to 1 progress of the fan-out entrance. When a parent drives it (for
   * example a pinned scene), that is used; otherwise the wheel drives it from
   * its own position on the page.
   */
  fanSource?: MotionValue<number>;
  /** Called when a service is opened or closed. */
  onActiveChange?: (id: number | null) => void;
  /** CSS length that caps the wheel's width (and so its height). */
  maxWheel?: string;
}

/**
 * A spinning wheel of services. Selecting one freezes the wheel, brings that
 * service to the top and flies a detail card in that attaches to its icon.
 * The wheel pauses on hover, while off screen, and with reduced motion.
 */
export default function RadialOrbitalTimeline({
  items,
  fanSource,
  onActiveChange,
  maxWheel = "42rem",
}: Props) {
  const [activeId, setActiveId] = useState<number | null>(null);
  // The id whose node has finished rotating to the top (the card flies in then).
  const [arrivedId, setArrivedId] = useState<number | null>(null);
  const [angle, setAngle] = useState(0);
  const [size, setSize] = useState(640);
  const [extraSpace, setExtraSpace] = useState(0);

  const wheelRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const renderedAngle = useRef(0);
  const targetRef = useRef<number | null>(null);
  const arrivedRef = useRef<number | null>(null);
  const activeRef = useRef<number | null>(null);
  const reducedRef = useRef(false);
  const onScreen = useInView(wheelRef);
  const reduceMotion = useReducedMotion();

  // Scroll-driven entrance: the rings open up and the services fan out from
  // the core as the wheel scrolls into view (and fold back when you scroll up).
  const [fanRaw, setFanRaw] = useState(0);
  const { scrollYProgress: ownProgress } = useScroll({
    target: wheelRef,
    offset: ["start end", "center 75%"],
  });
  const source = fanSource ?? ownProgress;
  useMotionValueEvent(source, "change", setFanRaw);
  useEffect(() => {
    // Pick up the starting position when the page loads already scrolled down.
    const frame = requestAnimationFrame(() => setFanRaw(source.get()));
    return () => cancelAnimationFrame(frame);
  }, [source]);

  const onActiveChangeRef = useRef(onActiveChange);
  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  }, [onActiveChange]);
  useEffect(() => {
    onActiveChangeRef.current?.(activeId);
  }, [activeId]);
  const progress = reduceMotion ? 1 : Math.min(1, Math.max(0, fanRaw));
  const fan = 1 - Math.pow(1 - progress, 3); // ease out
  const fanned = fan > 0.96;

  // Keep the wheel sized to its container, so it fits phones and large screens.
  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = () => (reducedRef.current = mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // One animation loop: ease toward a selected node, otherwise drift slowly.
  useEffect(() => {
    if (!onScreen) return;
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;

      const target = targetRef.current;
      if (target !== null) {
        const diff = ((target - angleRef.current + 540) % 360) - 180;
        if (Math.abs(diff) > 0.4) {
          angleRef.current += diff * Math.min(1, dt / 130);
        } else if (arrivedRef.current !== activeRef.current) {
          // Arrived: snap into place and let the card fly in.
          angleRef.current = target;
          arrivedRef.current = activeRef.current;
          setArrivedId(activeRef.current);
        }
      } else if (!reducedRef.current) {
        angleRef.current = (angleRef.current + dt * SPIN_SPEED) % 360;
      }

      if (angleRef.current !== renderedAngle.current) {
        renderedAngle.current = angleRef.current;
        setAngle(angleRef.current);
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onScreen]);

  const select = useCallback(
    (id: number | null) => {
      activeRef.current = id;
      arrivedRef.current = null;
      setActiveId(id);
      setArrivedId(null);
      if (id === null) {
        targetRef.current = null;
        return;
      }
      const index = items.findIndex((item) => item.id === id);
      const wanted = SPOTLIGHT_ANGLE - (index / items.length) * 360;
      targetRef.current = ((wanted % 360) + 360) % 360;
    },
    [items],
  );

  const toggle = (id: number) => select(activeId === id ? null : id);

  // Escape closes the card and sets the wheel spinning again.
  useEffect(() => {
    if (activeId === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeId, select]);

  const active = items.find((item) => item.id === activeId) ?? null;
  const showCard = active !== null && arrivedId === activeId;

  const node = size >= 520 ? 56 : 44;
  const fullRadius = size * 0.38;
  const radius = fullRadius * fan;
  // The card hangs just below the top node, like it's attached to it.
  const cardTop = size / 2 - fullRadius + node * 0.69 + 44;

  // On small screens the card is taller than the wheel: make room for it.
  useEffect(() => {
    const el = cardRef.current;
    if (!showCard || !el) return;
    const update = () =>
      setExtraSpace(Math.max(0, cardTop + el.offsetHeight - size + 24));
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      observer.disconnect();
      setExtraSpace(0);
    };
  }, [showCard, cardTop, size]);

  return (
    <div className="mx-auto w-full" style={{ maxWidth: maxWheel }}>
      <Reveal blur={14} y={36}>
        <div
          className="transition-[padding] duration-500 ease-out"
          style={{ paddingBottom: extraSpace }}
        >
          <div
            ref={wheelRef}
            className="relative aspect-square w-full"
            onClick={(e) => {
              if (e.target === e.currentTarget) select(null);
            }}
          >
            {/* Orbit paths */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/20"
              style={{ width: radius * 2, height: radius * 2, opacity: fan }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary/10"
              style={{
                width: radius * 2 + 72 * fan,
                height: radius * 2 + 72 * fan,
                opacity: fan,
              }}
            />

            {/* Core */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ scale: 0.6 + 0.4 * fan, opacity: fan }}
            >
              <div className="absolute -inset-6 rotate-45 rounded-2xl border border-primary/30 motion-safe:animate-ping" />
              <div className="relative flex size-16 rotate-45 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-neon-red to-neon-orange shadow-[0_0_50px] shadow-primary/50 motion-safe:animate-pulse sm:size-20">
                <Sparkles className="size-6 -rotate-45 text-primary-foreground sm:size-8" />
              </div>
            </div>

            {/* Nodes */}
            {items.map((item, index) => {
              // The extra (1 - fan) * -140 swirls the nodes out as they fan.
              const theta =
                ((index / items.length) * 360 + angle + (1 - fan) * -140) *
                (Math.PI / 180);
              const x = radius * Math.cos(theta);
              const y = radius * Math.sin(theta);
              const depth = (1 + Math.sin(theta)) / 2; // 1 = nearest (bottom)
              const isActive = item.id === activeId;
              const isRelated = !!active && active.relatedIds.includes(item.id);
              const a = ACCENTS[item.accent];
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.title}
                  aria-pressed={isActive}
                  onClick={() => toggle(item.id)}
                  tabIndex={fanned ? 0 : -1}
                  className={cn(
                    "group absolute top-1/2 left-1/2 outline-none",
                    !fanned && "pointer-events-none",
                  )}
                  style={{
                    width: node,
                    height: node,
                    marginLeft: -node / 2,
                    marginTop: -node / 2,
                    transform: `translate(${x}px, ${y}px) scale(${
                      activeId === null ? 0.85 + 0.25 * depth : 1
                    })`,
                    opacity:
                      (isActive
                        ? 1
                        : activeId === null
                          ? 0.55 + 0.45 * depth
                          : 0.35) * fan,
                    zIndex: isActive ? 50 : Math.round(10 + depth * 10),
                  }}
                >
                  <span
                    className={cn(
                      "flex size-full items-center justify-center rounded-lg border-2 bg-background transition-[background-color,box-shadow,transform] duration-300 group-focus-visible:ring-2 group-focus-visible:ring-ring",
                      a.text,
                      isActive
                        ? cn(
                            a.bg,
                            a.border,
                            "scale-125 text-primary-foreground shadow-[0_0_30px]",
                            a.glow,
                          )
                        : cn(a.softBorder, "group-hover:scale-110"),
                      isRelated && "motion-safe:animate-pulse",
                    )}
                  >
                    <Icon className="size-5 sm:size-6" />
                  </span>
                  <span
                    className={cn(
                      "pointer-events-none absolute top-full left-1/2 hidden -translate-x-1/2 font-mono text-xs tracking-widest whitespace-nowrap uppercase transition-all duration-300 sm:block",
                      isActive
                        ? cn(a.text, "mt-5 font-semibold")
                        : "mt-3 text-muted-foreground",
                    )}
                  >
                    {item.title}
                  </span>
                </button>
              );
            })}

            {/* Detail card: flies in and attaches to the selected node. */}
            <AnimatePresence>
              {showCard && active && (
                <DetailCard
                  key={active.id}
                  ref={cardRef}
                  item={active}
                  related={items.filter((i) =>
                    active.relatedIds.includes(i.id),
                  )}
                  top={cardTop}
                  reduceMotion={!!reduceMotion}
                  onSelect={select}
                  onClose={() => select(null)}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </Reveal>

      <p
        style={{ opacity: fan }}
        className={cn(
          "mt-6 text-center font-mono text-xs tracking-widest text-muted-foreground uppercase",
          activeId !== null && "short:hidden",
        )}
      >
        {activeId === null ? (
          "Select a service to explore"
        ) : (
          <>
            <span className="pointer-coarse:hidden">Esc or click</span>
            <span className="hidden pointer-coarse:inline">Tap</span> the wheel
            to close
          </>
        )}
      </p>

      {/* The same content as plain text for screen readers and search engines. */}
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item.id}>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            {item.description && <p>{item.description}</p>}
            <ul>
              {item.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface DetailCardProps {
  item: OrbitalItem;
  related: OrbitalItem[];
  top: number;
  reduceMotion: boolean;
  onSelect: (id: number) => void;
  onClose: () => void;
  ref: React.Ref<HTMLDivElement>;
}

function DetailCard({
  item,
  related,
  top,
  reduceMotion,
  onSelect,
  onClose,
  ref,
}: DetailCardProps) {
  const a = ACCENTS[item.accent];
  const Icon = item.icon;

  return (
    <motion.div
      ref={ref}
      role="region"
      aria-label={item.title}
      initial={
        reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.25, y: -56, filter: "blur(10px)" }
      }
      animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
      exit={
        reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.4, y: -40, filter: "blur(8px)" }
      }
      transition={{ type: "spring", stiffness: 240, damping: 22 }}
      style={{ top, transformOrigin: "50% 0%" }}
      className={cn(
        "absolute left-1/2 z-[60] -ml-[calc(var(--card-w)/2)] w-(--card-w) rounded-lg border bg-card/90 p-5 text-left shadow-2xl [--card-w:min(36rem,calc(100vw-4rem))] sm:p-7 short:p-5 short:[--card-w:46rem] backdrop-blur-xl",
        a.softBorder,
        a.glow,
      )}
    >
      {/* Sized by the screen, not the wheel: on short screens the wheel is small. */}
      {/* Connector to the icon above */}
      <span
        aria-hidden
        className={cn("absolute -top-4 left-1/2 h-4 w-px", a.bg, "opacity-70")}
      />

      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg border",
            a.soft,
            a.softBorder,
            a.text,
          )}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-xl leading-tight font-bold">{item.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base short:text-sm">
            {item.summary}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="tap -mt-1 -mr-1 flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      {item.description && (
        <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-foreground/85 sm:text-base short:mt-3 short:pt-3 short:text-sm">
          {item.description}
        </p>
      )}

      <ul
        className={cn(
          "mt-4 space-y-2.5 short:mt-3 short:space-y-1.5",
          !item.description && "border-t border-border pt-4",
        )}
      >
        {item.points.map((point) => (
          <li
            key={point}
            className="flex items-start gap-3 text-sm sm:text-base short:text-sm"
          >
            <span
              className={cn("mt-1.5 size-1.5 shrink-0 rounded-[2px]", a.bg)}
            />
            <span className="text-foreground/85">{point}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-col items-start gap-4 short:mt-4 short:gap-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href="/#contact"
            className={cn(
              "group/cta inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition-colors hover:text-primary-foreground",
              a.softBorder,
              a.text,
              a.hoverBg,
            )}
          >
            Discuss this service
            <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-1" />
          </Link>
          <TextLink href="/projects">See my projects</TextLink>
          <TextLink href="/#pricing">See pricing</TextLink>
        </div>

        {related.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Pairs well with</span>
            {related.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelect(r.id)}
                className="rounded-md border border-border px-2 py-1 font-medium text-foreground/80 transition-colors hover:border-primary/60 hover:text-primary"
              >
                {r.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
