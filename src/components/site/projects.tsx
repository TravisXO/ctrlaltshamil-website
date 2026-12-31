"use client";

import { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import GlassFolder from "@/components/ui/glass-folder";
import { Reveal, RevealWords } from "@/components/site/reveal";
import {
  BARELY,
  PIN_QUERY,
  Scrub,
  useFitScale,
  useMediaQuery,
  useSceneIntro,
} from "@/components/site/scroll-scene";
import { ProjectViewer } from "@/components/site/project-viewer";
import {
  PROJECTS,
  projectFiles,
  type Project,
} from "@/components/site/projects-data";
import { TextLink } from "@/components/site/text-link";
import { cn } from "@/lib/utils";

const gradientText =
  "bg-gradient-to-r from-primary via-neon-orange to-neon-yellow bg-clip-text text-transparent";

const PLACEMENTS = [
  "bottom-left",
  "bottom-left",
  "top-right",
  "bottom-left",
  "top-right",
] as const;

// The pinned desk is laid out at a fixed size, then scaled to fit the screen.
const FOLDER_W = 280;
const FOLDER_H = 216;
const PER_ROW = 3;
const GAP = 48;
const rowWidth = (count: number) => count * FOLDER_W + (count - 1) * GAP;
const STAGE_W = rowWidth(PER_ROW);
const ROW_Y = [96, 96 + FOLDER_H + 64];
const STAGE_H = ROW_Y[1] + FOLDER_H + 8;

/** Full rows first, and a last row that sits in the middle. */
function slotFor(index: number) {
  const row = Math.floor(index / PER_ROW);
  const inRow = Math.min(PER_ROW, PROJECTS.length - row * PER_ROW);
  const left = (STAGE_W - rowWidth(inRow)) / 2;
  return { x: left + (index % PER_ROW) * (FOLDER_W + GAP), y: ROW_Y[row] };
}

function ProjectFolder({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: (p: Project) => void;
}) {
  const files = projectFiles(project);
  return (
    <GlassFolder
      label={project.name}
      eyebrow={project.tags.join(" · ")}
      meta={`${files.length} files`}
      accent={project.accent}
      seed={project.seed}
      files={files}
      labelPlacement={PLACEMENTS[index % PLACEMENTS.length]}
      actionHref={project.liveUrl}
      actionLabel={`Visit the ${project.name} live site`}
      onOpen={() => onOpen(project)}
    />
  );
}

const SUBTITLE =
  "Real websites for real businesses. See the visitor growth, the search rankings and the results, backed by real numbers.";

/** One folder, dealt from a stack in the middle of the desk to its place. */
function DealtFolder({
  index,
  progress,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  children: React.ReactNode;
}) {
  const slot = slotFor(index);
  const start = 0.14 + index * 0.04;
  const range = [start, start + 0.18];
  const fromX = (STAGE_W - FOLDER_W) / 2 - slot.x;
  const fromY = (STAGE_H - FOLDER_H) / 2 + 120 - slot.y;

  const x = useTransform(progress, range, [fromX, 0]);
  const y = useTransform(progress, range, [fromY, 0]);
  const rotate = useTransform(progress, range, [
    (index - (PROJECTS.length - 1) / 2) * 7,
    0,
  ]);
  const scale = useTransform(progress, range, [0.72, 1]);
  const opacity = useTransform(progress, [start, start + 0.05], [BARELY, 1]);
  const pointerEvents = useTransform(progress, (p) =>
    p >= start + 0.16 ? "auto" : "none",
  );

  return (
    <motion.div
      style={{
        left: slot.x,
        top: slot.y,
        width: FOLDER_W,
        x,
        y,
        rotate,
        scale,
        opacity,
        pointerEvents,
      }}
      className="absolute z-10 will-change-transform hover:z-30 focus-within:z-30"
    >
      {children}
    </motion.div>
  );
}

/**
 * Pinned scene, like Services: the section sticks while the heading scrolls in
 * and the project folders are dealt onto the desk.
 */
function PinnedProjects({ onOpen }: { onOpen: (p: Project) => void }) {
  const ref = useRef<HTMLElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const scale = useFitScale(areaRef, STAGE_W, STAGE_H);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 64px", "end end"],
  });
  const intro = useSceneIntro(ref);
  const hintOpacity = useTransform(scrollYProgress, [0.5, 0.56], [0, 1]);

  return (
    <section ref={ref} className="relative isolate h-[280svh]">
      {/* Menu links land once every folder is on the desk. */}
      <span
        id="projects"
        aria-hidden
        className="absolute left-0 size-px"
        style={{ top: "calc(108svh + 38px)" }}
      />
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col items-center overflow-clip px-6 pt-8 pb-5 short:pt-5 short:pb-4">
        <div className="mx-auto flex max-w-2xl shrink-0 flex-col items-center gap-3 text-center">
          <Scrub
            as="p"
            progress={intro}
            range={[0, 0.05]}
            className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
          >
            {"// projects"}
          </Scrub>
          <h2 className="text-4xl font-extrabold tracking-tight text-balance xl:text-5xl short:text-4xl">
            <Scrub as="span" progress={intro} range={[0.03, 0.1]}>
              Work that speaks
            </Scrub>{" "}
            <Scrub
              as="span"
              progress={intro}
              range={[0.06, 0.13]}
              className={cn("inline-block pb-[0.08em]", gradientText)}
            >
              in numbers.
            </Scrub>
          </h2>
          <Scrub
            as="p"
            progress={intro}
            range={[0.09, 0.15]}
            className="short:hidden text-lg text-balance text-muted-foreground"
          >
            {SUBTITLE}
          </Scrub>
        </div>

        <div ref={areaRef} className="relative min-h-0 w-full flex-1">
          <div
            className="absolute top-1/2 left-1/2"
            style={{
              width: STAGE_W,
              height: STAGE_H,
              transform: `translate(-50%, -50%) scale(${scale})`,
            }}
          >
            {PROJECTS.map((project, index) => (
              <DealtFolder
                key={project.id}
                index={index}
                progress={scrollYProgress}
              >
                <ProjectFolder
                  project={project}
                  index={index}
                  onOpen={onOpen}
                />
              </DealtFolder>
            ))}
          </div>
        </div>

        <motion.div
          style={{ opacity: hintOpacity }}
          className="flex shrink-0 items-center gap-8"
        >
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
            <span className="pointer-coarse:hidden">Hover to peek · </span>
            Pick a folder to open it
          </p>
          <TextLink href="/projects">See all projects</TextLink>
        </motion.div>
      </div>
    </section>
  );
}

/** Phones, tablets, short screens and reduced motion: a plain grid. */
function StackedProjects({ onOpen }: { onOpen: (p: Project) => void }) {
  return (
    <section
      id="projects"
      className="relative isolate overflow-clip py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto mb-20 flex max-w-2xl flex-col items-center gap-4 text-center">
          <Reveal
            as="p"
            className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
          >
            {"// projects"}
          </Reveal>
          <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
            <RevealWords text="Work that speaks" delay={0.1} />{" "}
            <Reveal
              as="span"
              delay={0.4}
              blur={12}
              y={24}
              className={cn("inline-block pb-[0.08em]", gradientText)}
            >
              in numbers.
            </Reveal>
          </h2>
          <Reveal
            as="p"
            delay={0.55}
            className="text-lg text-balance text-muted-foreground"
          >
            {SUBTITLE}
          </Reveal>
        </div>

        {/* Wraps from the middle, so a row that isn't full stays centred. */}
        <ul className="flex flex-wrap justify-center gap-x-10 gap-y-14 sm:gap-y-20">
          {PROJECTS.map((project, index) => (
            <Reveal
              as="li"
              key={project.id}
              delay={(index % 3) * 0.1}
              blur={12}
              y={36}
              className="w-full max-w-[20rem] sm:w-[calc(50%-1.25rem)] lg:w-[calc(33.333%-1.75rem)]"
            >
              <ProjectFolder project={project} index={index} onOpen={onOpen} />
            </Reveal>
          ))}
        </ul>
        <p className="mt-16 text-center font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
          Pick a folder to open it
        </p>
        <div className="mt-6 text-center">
          <TextLink href="/projects">See all projects</TextLink>
        </div>
      </div>
    </section>
  );
}

export function Projects() {
  const reduce = useShouldReduceMotion();
  const pinnable = useMediaQuery(PIN_QUERY);
  const [open, setOpen] = useState<Project | null>(null);

  return (
    <>
      {pinnable && !reduce ? (
        <PinnedProjects onOpen={setOpen} />
      ) : (
        <StackedProjects onOpen={setOpen} />
      )}
      <ProjectViewer project={open} onClose={() => setOpen(null)} />
    </>
  );
}
