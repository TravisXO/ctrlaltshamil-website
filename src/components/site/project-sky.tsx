"use client";

import { memo, startTransition, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Star } from "lucide-react";
import {
  CONSTELLATIONS,
  timeline,
  type Constellation,
} from "@/components/site/constellations";
import {
  axes,
  createSky,
  dot,
  onSky,
  type Camera,
  type Sky,
  type SkyLine,
  type SkyStar,
  type Vec3,
} from "@/components/site/star-sky";
import type { Accent } from "@/components/site/projects-data";
import { cn } from "@/lib/utils";

/*
  The projects page as a night sky. You stand in the middle of it, scrolling
  turns you all the way round, and each project is a constellation whose bright
  stars are its milestones.
*/

export interface SkyProject {
  id: string;
  name: string;
  subtitle: string;
  accent: Accent;
  href: string;
  liveUrl?: string;
}

const COLOR: Record<Accent, { css: string; rgb: Vec3 }> = {
  primary: { css: "var(--primary)", rgb: [0.89, 0.38, 0.89] },
  orange: { css: "var(--neon-orange)", rgb: [0.96, 0.5, 0.18] },
  red: { css: "var(--neon-red)", rgb: [0.95, 0.27, 0.42] },
  yellow: { css: "var(--neon-yellow)", rgb: [1, 0.89, 0.2] },
};

// How far you scroll for each part, in screen heights.
const OPENING = 0.7;
const EACH = 1.8;
const CLOSING = 1;
const COUNT = CONSTELLATIONS.length;
const TOTAL = OPENING + EACH * COUNT + CLOSING;

const TURN = (Math.PI * 2) / (COUNT + 1);
const PITCH = [0.14, -0.05, 0.16, 0.02, 0.1];
/** The share of each project's scroll spent turning towards it. */
const TRAVEL = 0.62;
/** The view never quite stops: it drifts this far (radians) across a project. */
const DRIFT = 0.06;
/** Half the width of a constellation, at distance one. */
const SIZE = 0.33;
const HEADER = 64;

const PLACES = CONSTELLATIONS.map((constellation, i) => {
  const yaw = TURN * (i + 1);
  const pitch = PITCH[i % PITCH.length];
  const times = timeline(constellation);
  return {
    yaw,
    pitch,
    times,
    /** Milestone stars, in order. */
    marks: constellation.milestones.map((_, m) => {
      const at = constellation.stars.findIndex((s) => s.milestone === m);
      const star = constellation.stars[at];
      return {
        dir: onSky(yaw, pitch, star.at[0], star.at[1], SIZE),
        lit: times.lit[at],
        side: star.label ?? "right",
      };
    }),
  };
});

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Moves towards a target the way a heavy camera would: it speeds up, then slows
 * down, so each notch of a mouse wheel blends into one glide.
 */
function glide(
  state: { at: number; speed: number },
  target: number,
  dt: number,
) {
  const TIME = 0.19;
  /** Screen heights a second, so jumping across the sky stays comfortable. */
  const FASTEST = 7;
  const omega = 2 / TIME;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = clamp(state.at - target, -FASTEST * TIME, FASTEST * TIME);
  const aim = state.at - change;
  const step = (state.speed + omega * change) * dt;
  state.speed = (state.speed - omega * step) * decay;
  state.at = aim + (change + step) * decay;
}

function skyParts(projects: SkyProject[]) {
  const stars: SkyStar[] = [];
  const lines: SkyLine[] = [];
  CONSTELLATIONS.forEach((c, group) => {
    const { yaw, pitch, times } = PLACES[group];
    const color = COLOR[projects[group].accent].rgb;
    const at = ([x, y]: readonly [number, number]) =>
      onSky(yaw, pitch, x, y, SIZE);
    c.stars.forEach((star, i) => {
      const bright = star.milestone !== undefined;
      stars.push({
        dir: at(star.at),
        group,
        lit: times.lit[i],
        size: bright ? 26 : 8,
        color,
      });
    });
    c.figure.forEach((path) => {
      for (let i = 0; i < path.length - 1; i++) {
        lines.push({
          from: at(path[i]),
          to: at(path[i + 1]),
          group,
          start: 0.62 + (0.36 * i) / (path.length - 1),
          end: 0.62 + (0.36 * (i + 1)) / (path.length - 1),
          faint: true,
          color,
        });
      }
    });
    c.lines.forEach(([a, b], i) => {
      lines.push({
        from: at(c.stars[a].at),
        to: at(c.stars[b].at),
        group,
        start: times.lines[i][0],
        end: times.lines[i][1],
        faint: false,
        color,
      });
    });
  });
  return { stars, lines };
}

/** Where the camera points, and what has been drawn, at a point in the scroll. */
function scene(u: number) {
  const reveal = PLACES.map((_, i) => {
    const s = (u - OPENING - EACH * i) / EACH;
    return clamp((s - 0.42) / 0.5);
  });
  const closing = OPENING + EACH * COUNT;
  // Where the view is around project i, at s through its scroll.
  const on = (i: number, s: number) => ({
    yaw: PLACES[i].yaw + DRIFT * (s - 0.8),
    pitch: PLACES[i].pitch,
    near: 1,
  });
  let from = { yaw: 0, pitch: 0.08, near: 0 };
  let to = from;
  let t = 0;
  let active = -1;
  // Only the constellation you are on is bright, so it never fights the text.
  let show = PLACES.map(() => 0.03);
  if (u >= closing) {
    from = on(COUNT - 1, 1);
    to = { yaw: Math.PI * 2, pitch: 0.08, near: -1 };
    t = ease(clamp((u - closing) / (CLOSING * 0.85)));
    active = t > 0.2 ? COUNT : COUNT - 1;
    show = show.map((dim, i) => (i === COUNT - 1 ? 1 : mix(dim, 1, t)));
  } else if (u >= OPENING) {
    const i = Math.min(COUNT - 1, Math.floor((u - OPENING) / EACH));
    const s = (u - OPENING) / EACH - i;
    if (i > 0) from = on(i - 1, 1 + s);
    to = on(i, s);
    t = ease(clamp(s / TRAVEL));
    active = s > 0.28 ? i : i - 1;
    show[i] = mix(show[i], 1, t);
    if (i > 0) show[i - 1] = mix(1, show[i - 1], t);
  }
  return {
    reveal,
    show,
    active,
    yaw: mix(from.yaw, to.yaw, t),
    pitch: mix(from.pitch, to.pitch, t),
    /** 0 for the opening view, 1 on a constellation, -1 for the last view. */
    near: mix(from.near, to.near, t),
    travel: Math.sin(Math.PI * t) ** 2,
    opening: 1 - clamp((u - 0.08) / 0.5),
  };
}

/** A milestone's name on screen, with its size so drawing never has to ask. */
interface Label {
  el: HTMLElement;
  group: number;
  width: number;
  height: number;
  shown: boolean;
}

export function ProjectSky({
  projects,
  children,
}: {
  /** In the same order as CONSTELLATIONS. */
  projects: SkyProject[];
  /** The page's heading, shown before you start scrolling. */
  children: React.ReactNode;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const openingRef = useRef<HTMLDivElement>(null);
  const labels = useRef<(Label | null)[]>([]);

  const [active, setActive] = useState(-1);
  const [lit, setLit] = useState(0);
  // Without WebGL the page is just its heading and the list of projects.
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!section || !frame || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const { stars, lines } = skyParts(projects);
    const small = window.matchMedia("(max-width: 767px)").matches;
    const landscape = window.matchMedia("(orientation: landscape)");

    let sky: Sky | null = null;
    let ready = false;
    const start = () => {
      ready = false;
      try {
        sky = createSky(canvas, stars, lines, small);
      } catch (error) {
        console.error("Failed to start the sky:", error);
      }
      if (sky) resize();
      else setFlat(true);
    };

    // Fewer pixels on a machine that can't keep up, so it stays smooth.
    let ratio = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);
    let pace = 1 / 60;
    let judgeAt = Infinity;
    const keepUp = (now: number, dt: number) => {
      pace = mix(pace, dt, 0.04);
      if (now < judgeAt) return;
      judgeAt = now + 1500;
      if (pace < 1 / 46 || ratio <= 0.8) return;
      ratio = Math.max(0.8, ratio * 0.78);
      sky?.resize(width, height, ratio);
    };

    let width = 1;
    let height = 1;
    /** On upright screens, where the tallest block of text starts. */
    let textTop = 1;
    const resize = () => {
      width = frame.clientWidth;
      height = frame.clientHeight;
      textTop = Math.min(
        height,
        ...[...frame.querySelectorAll<HTMLElement>("[data-panel]")].map(
          (panel) => panel.offsetTop,
        ),
      );
      sky?.resize(width, height, ratio);
      labels.current.forEach((label) => {
        if (!label) return;
        label.width = label.el.offsetWidth;
        label.height = label.el.offsetHeight;
      });
    };

    let raf = 0;
    let last = 0;
    let time = 0;
    const scroll = { at: -1, speed: 0 };
    let shade = 0;
    let shownOpening = -1;
    let shownActive = -1;
    let shownLit = 0;
    let camera: Camera = {
      yaw: 0,
      pitch: 0,
      focal: 600,
      offsetX: 0,
      offsetY: 0,
    };

    const frameAt = (now: number) => {
      raf = requestAnimationFrame(frameAt);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      if (!ready && sky) {
        try {
          ready = sky.prepare();
        } catch (error) {
          console.error("Failed to start the sky:", error);
          sky = null;
          setFlat(true);
          return;
        }
        if (ready) {
          canvas.style.opacity = "1";
          judgeAt = now + 2500;
        }
      }
      if (ready) keepUp(now, dt);

      const range = section.offsetHeight - height;
      const scrolled = HEADER - section.getBoundingClientRect().top;
      const target = clamp(scrolled / range) * TOTAL;
      if (scroll.at < 0) scroll.at = target;
      else glide(scroll, target, dt);
      const view = scene(Math.max(0, scroll.at));

      // Fit the constellation into the space beside (or above) the text.
      const wide = landscape.matches;
      const span = 2 * SIZE;
      const focal = wide
        ? Math.min((width * 0.56 - 230) / span, (height - 170) / span)
        : Math.min((width - 120) / span, (textTop - 90) / span);
      const near = Math.max(0, view.near);
      const back = Math.max(0, -view.near);
      camera = {
        yaw: view.yaw,
        pitch: view.pitch,
        focal:
          Math.max(focal, 120) * (1 - 0.16 * view.travel) * (1 - 0.3 * back),
        offsetX: wide ? 0.36 * near : 0,
        offsetY: wide ? 0.05 * near : (1 - (textTop + 10) / height) * near,
      };
      const onProject = view.active >= 0 && view.active < COUNT;
      shade = mix(shade, onProject ? 1 : 0, 1 - Math.exp(-dt * 4));
      if (ready) {
        sky?.draw(camera, time, view.reveal, view.show, {
          text: shade,
          side: wide ? "left" : "bottom",
          heading: view.opening,
        });
      }

      if (openingRef.current && shownOpening !== view.opening) {
        shownOpening = view.opening;
        openingRef.current.style.opacity = String(view.opening);
        openingRef.current.style.transform = `translateY(${(view.opening - 1) * 60}px)`;
        openingRef.current.style.visibility =
          view.opening <= 0.01 ? "hidden" : "visible";
      }

      const place = PLACES[view.active];
      if (place) {
        const [right, up, forward] = axes(camera.yaw, camera.pitch);
        place.marks.forEach((mark, i) => {
          const label = labels.current[i];
          if (label?.group !== view.active) return;
          const z = dot(mark.dir, forward);
          const x =
            (dot(mark.dir, right) / z) * camera.focal +
            (width / 2) * (1 + camera.offsetX);
          const y =
            (height / 2) * (1 - camera.offsetY) -
            (dot(mark.dir, up) / z) * camera.focal;
          const { width: w, height: h } = label;
          const gap = 18;
          const left = { left: x - w - gap, right: x + gap }[
            mark.side as string
          ];
          const top = { top: y - h - gap, bottom: y + gap }[
            mark.side as string
          ];
          label.el.style.transform = `translate3d(${clamp(left ?? x - w / 2, 8, width - w - 8).toFixed(2)}px, ${Math.max(6, top ?? y - h / 2).toFixed(2)}px, 0)`;
          if (label.shown !== z > 0.1) {
            label.shown = z > 0.1;
            label.el.style.visibility = label.shown ? "visible" : "hidden";
          }
        });
      }

      const nowLit = place
        ? place.marks.filter((m) => view.reveal[view.active] >= m.lit).length
        : 0;
      if (view.active !== shownActive) {
        shownActive = view.active;
        const next = shownActive;
        startTransition(() => setActive(next));
      }
      if (nowLit !== shownLit) {
        shownLit = nowLit;
        const next = shownLit;
        startTransition(() => setLit(next));
      }
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      sky = null;
    };

    start();
    const sized = new ResizeObserver(resize);
    sized.observe(frame);
    // Only draw while the sky is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(frameAt);
    });
    seen.observe(section);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", start);
    return () => {
      cancelAnimationFrame(raf);
      sized.disconnect();
      seen.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", start);
      sky?.dispose();
    };
  }, [projects]);

  const project = projects[active];
  const constellation = CONSTELLATIONS[active];

  return (
    <section
      ref={sectionRef}
      id="project-sky"
      aria-label="Projects as constellations"
      style={{ "--sky": `${(TOTAL + 1) * 100}svh` } as React.CSSProperties}
      className={cn("relative", !flat && "h-(--sky) motion-reduce:h-auto")}
    >
      <noscript>
        <style>{`#project-sky { height: auto }`}</style>
      </noscript>
      <div
        ref={frameRef}
        className={cn(
          "overflow-clip",
          !flat &&
            "sticky top-16 h-[calc(100svh-4rem)] motion-reduce:static motion-reduce:h-auto",
        )}
      >
        <canvas
          ref={canvasRef}
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-1000 motion-reduce:hidden",
            flat && "hidden",
          )}
        />

        {/* The opening view: the page's heading under the Milky Way. */}
        <div
          ref={openingRef}
          className={cn(
            "pointer-events-none flex flex-col items-center justify-center [&_a]:pointer-events-auto [&_header>p]:text-foreground/80",
            !flat &&
              "absolute inset-0 will-change-[transform,opacity] motion-reduce:static",
          )}
        >
          {children}
          <div
            className={cn(
              "-mt-4 flex flex-col items-center gap-5 px-6 text-center motion-reduce:hidden squat:-mt-10 squat:flex-row squat:gap-8",
              flat && "hidden",
            )}
          >
            <p className="flex items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase">
              Scroll to look around
              <ArrowDown className="size-3.5 animate-bounce" />
            </p>
            <a
              href="#all-projects"
              className="tap text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Skip to the list
            </a>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 motion-reduce:hidden">
          {/* Milestone names next to their stars. */}
          {project && (
            <div
              key={project.id}
              aria-hidden
              style={
                { "--c": COLOR[project.accent].css } as React.CSSProperties
              }
              className="pointer-events-none absolute inset-0"
            >
              {constellation.milestones.map((milestone, i) => (
                <span
                  key={milestone.title}
                  ref={(el) => {
                    labels.current[i] = el && {
                      el,
                      group: active,
                      width: el.offsetWidth,
                      height: el.offsetHeight,
                      shown: el.style.visibility === "visible",
                    };
                  }}
                  className="invisible absolute top-0 left-0 will-change-transform"
                >
                  <span
                    className={cn(
                      "block rounded-sm bg-background/60 px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap transition-opacity duration-500 sm:text-sm",
                      i < lit ? "opacity-100" : "opacity-0",
                      i === lit - 1
                        ? "text-(--c)"
                        : "text-foreground/85 max-sm:opacity-0 squat:opacity-0",
                    )}
                  >
                    {milestone.title}
                  </span>
                </span>
              ))}
            </div>
          )}

          {/* What you're looking at. */}
          {projects.map((p, i) => (
            <ProjectPanel
              key={p.id}
              project={p}
              constellation={CONSTELLATIONS[i]}
              number={i + 1}
              shown={i === active}
              lit={i === active ? lit : 0}
              hidden={flat}
            />
          ))}
        </div>

        {/* The last view: all the way round, with everything lit. */}
        <div
          inert={active !== COUNT}
          className={cn(
            "pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center transition-[opacity,translate] duration-700 motion-reduce:hidden",
            active === COUNT ? "opacity-100" : "translate-y-6 opacity-0",
            flat && "hidden",
          )}
        >
          <p className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
            That&apos;s the{" "}
            <span className="bg-gradient-to-r from-primary via-neon-orange to-neon-yellow bg-clip-text text-transparent">
              whole sky.
            </span>
          </p>
          <p className="max-w-md text-lg text-balance text-foreground/80">
            Pick a constellation to go back to it, or keep scrolling for the
            full list.
          </p>
        </div>

        {/* Every constellation in miniature, to jump between them. */}
        <nav
          aria-label="Constellations"
          className={cn(
            "absolute inset-x-0 bottom-3 flex justify-center transition-opacity duration-500 motion-reduce:hidden sm:bottom-5 squat:bottom-1.5",
            active < 0 && "pointer-events-none opacity-0",
            flat && "hidden",
          )}
          inert={active < 0}
        >
          <ul className="flex gap-1 sm:gap-2">
            {projects.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() =>
                    sectionRef.current && travelTo(sectionRef.current, i)
                  }
                  aria-label={`${p.name}: ${CONSTELLATIONS[i].name}`}
                  title={CONSTELLATIONS[i].name}
                  aria-current={i === active ? "true" : undefined}
                  style={{ "--c": COLOR[p.accent].css } as React.CSSProperties}
                  className={cn(
                    "flex size-10 items-center justify-center rounded-md border transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary sm:size-11 squat:size-9",
                    i === active
                      ? "border-(--c) bg-background/70 text-(--c)"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Glyph constellation={CONSTELLATIONS[i]} />
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}

/** Scrolls to a constellation, at the point where it's fully drawn. */
function travelTo(section: HTMLElement, i: number) {
  const frame = window.innerHeight - HEADER;
  const top = section.getBoundingClientRect().top + window.scrollY - HEADER;
  const u = OPENING + EACH * (i + 0.96);
  window.scrollTo({
    top: top + (u / TOTAL) * (section.offsetHeight - frame),
    behavior: "smooth",
  });
}

const ProjectPanel = memo(function ProjectPanel({
  project,
  constellation,
  number,
  shown,
  lit,
  hidden,
}: {
  project: SkyProject;
  constellation: Constellation;
  number: number;
  shown: boolean;
  lit: number;
  hidden: boolean;
}) {
  return (
    <div
      data-panel
      inert={!shown}
      style={{ "--c": COLOR[project.accent].css } as React.CSSProperties}
      className={cn(
        "pointer-events-none absolute transition-[opacity,translate] duration-500 ease-out will-change-[opacity,translate] motion-reduce:hidden [&_a]:pointer-events-auto",
        "portrait:inset-x-5 portrait:bottom-18 portrait:sm:inset-x-12 portrait:sm:bottom-24",
        "landscape:top-0 landscape:bottom-10 landscape:left-6 landscape:flex landscape:w-[38%] landscape:max-w-md landscape:flex-col landscape:justify-center landscape:lg:left-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]",
        shown ? "opacity-100" : "translate-y-5 opacity-0",
        hidden && "hidden",
      )}
    >
      <p className="font-mono text-xs tracking-[0.18em] text-(--c) uppercase">
        {String(number).padStart(2, "0")} · {constellation.name}
      </p>
      <p className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl short:text-3xl squat:text-2xl">
        {project.name}
      </p>
      <p className="mt-1.5 text-sm text-muted-foreground sm:text-base portrait:[@media(max-height:660px)]:hidden">
        {project.subtitle}
      </p>

      <ol className="mt-5 grid short:mt-4 squat:mt-3 portrait:[@media(max-height:660px)]:mt-3">
        {constellation.milestones.map((milestone, i) => {
          const current = i === lit - 1;
          return (
            <li
              key={milestone.title}
              className={cn(
                "flex gap-3 transition-opacity duration-500",
                // Small screens only have room for the latest milestone.
                "max-lg:col-start-1 max-lg:row-start-1 squat:col-start-1 squat:row-start-1",
                current
                  ? "opacity-100"
                  : cn(
                      "max-lg:opacity-0 squat:opacity-0",
                      i < lit ? "lg:opacity-70" : "lg:opacity-30",
                    ),
              )}
            >
              <span
                aria-hidden
                className="flex flex-col items-center gap-1 pt-1 max-lg:hidden squat:hidden"
              >
                <Star
                  className={cn(
                    "size-3.5 shrink-0 transition-colors duration-500",
                    i < lit ? "fill-(--c) text-(--c)" : "text-muted-foreground",
                  )}
                />
                {i < constellation.milestones.length - 1 && (
                  <span
                    className={cn(
                      "w-px flex-1 transition-colors duration-500",
                      i < lit - 1 ? "bg-(--c)/60" : "bg-border",
                    )}
                  />
                )}
              </span>
              <span className="pb-3 short:pb-2">
                <span
                  className={cn(
                    "block font-bold transition-colors duration-500 max-lg:text-lg",
                    current && "text-(--c)",
                  )}
                >
                  {milestone.title}
                </span>
                <span
                  className={cn(
                    "block text-sm text-muted-foreground",
                    !current && "short:hidden",
                  )}
                >
                  {milestone.text}
                </span>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3 short:mt-2 squat:mt-0">
        <Link
          href={project.href}
          className="group inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_0_28px] shadow-primary/40 transition-shadow hover:shadow-[0_0_40px] hover:shadow-primary/60"
        >
          See the project
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tap inline-flex items-center gap-1 text-sm font-semibold text-foreground/85 underline-offset-4 hover:text-primary hover:underline"
          >
            Visit the website
            <ArrowUpRight className="size-3.5" />
          </a>
        )}
      </div>
    </div>
  );
});

const Glyph = memo(function Glyph({
  constellation,
}: {
  constellation: Constellation;
}) {
  const { stars, lines } = constellation;
  return (
    <svg
      viewBox="-1.2 -1.2 2.4 2.4"
      aria-hidden
      className="size-7 overflow-visible squat:size-6"
    >
      {lines.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={stars[a].at[0]}
          y1={-stars[a].at[1]}
          x2={stars[b].at[0]}
          y2={-stars[b].at[1]}
          stroke="currentColor"
          strokeWidth={0.07}
          strokeOpacity={0.75}
        />
      ))}
      {stars.map((star) => (
        <circle
          key={star.at.join()}
          cx={star.at[0]}
          cy={-star.at[1]}
          r={star.milestone === undefined ? 0.07 : 0.14}
          fill="currentColor"
        />
      ))}
    </svg>
  );
});
