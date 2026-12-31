"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  FolderOpen,
  ImageIcon,
  Square,
  X,
} from "lucide-react";
import { TextLink } from "@/components/site/text-link";
import { cn } from "@/lib/utils";
import {
  projectFiles,
  projectHref,
  type Accent,
  type FileKind,
  type Project,
  type ProjectFile,
} from "@/components/site/projects-data";

const ACCENT: Record<
  Accent,
  {
    text: string;
    bg: string;
    border: string;
    soft: string;
    hoverBorder: string;
  }
> = {
  primary: {
    text: "text-primary",
    bg: "bg-primary",
    border: "border-primary/40",
    soft: "bg-primary/10",
    hoverBorder: "hover:border-primary/60",
  },
  orange: {
    text: "text-neon-orange",
    bg: "bg-neon-orange",
    border: "border-neon-orange/40",
    soft: "bg-neon-orange/10",
    hoverBorder: "hover:border-neon-orange/60",
  },
  red: {
    text: "text-neon-red",
    bg: "bg-neon-red",
    border: "border-neon-red/40",
    soft: "bg-neon-red/10",
    hoverBorder: "hover:border-neon-red/60",
  },
  yellow: {
    text: "text-neon-yellow",
    bg: "bg-neon-yellow",
    border: "border-neon-yellow/40",
    soft: "bg-neon-yellow/10",
    hoverBorder: "hover:border-neon-yellow/60",
  },
};

const enter = { opacity: 0, y: 24, filter: "blur(10px)" };
const shown = { opacity: 1, y: 0, filter: "blur(0px)" };

function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/** Opens a project folder: its files are dealt onto the table, and each opens. */
export function ProjectViewer({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {project && (
        <ViewerDialog key={project.id} project={project} onClose={onClose} />
      )}
    </AnimatePresence>,
    document.body,
  );
}

function ViewerDialog({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const [fileId, setFileId] = useState<FileKind | null>(null);
  const files = projectFiles(project);
  const file = files.find((f) => f.id === fileId) ?? null;
  const a = ACCENT[project.accent];
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Lock the page behind, focus the dialog, and hand focus back when it closes.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      html.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  // Escape steps back: file → folder → closed.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (fileId) setFileId(null);
      else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fileId, onClose]);

  const open = (id: FileKind | null) => {
    setFileId(id);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-start justify-center p-3 sm:p-6"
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
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-viewer-title"
        initial={{ opacity: 0, y: 40, scale: 0.97, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: 30, scale: 0.98, filter: "blur(8px)" }}
        transition={{ type: "spring", stiffness: 220, damping: 26 }}
        className="relative mt-[3svh] flex max-h-[calc(97svh-1.5rem)] sm:max-h-[calc(97svh-3rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-card/85 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl"
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-6 sm:py-4">
          {file ? (
            <button
              type="button"
              onClick={() => open(null)}
              className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
              aria-label={`Back to the ${project.name} folder`}
            >
              <ArrowLeft className="size-4" />
            </button>
          ) : (
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-md border",
                a.border,
                a.soft,
                a.text,
              )}
            >
              <FolderOpen className="size-4" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
              {file ? (
                <>
                  {project.name}
                  <span className="mx-1.5 opacity-50">/</span>
                  {file.meta}
                </>
              ) : (
                project.tags.join(" · ")
              )}
            </p>
            <h2
              id="project-viewer-title"
              className="truncate text-lg font-bold tracking-tight sm:text-xl"
            >
              {file ? file.name : project.name}
            </h2>
          </div>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "hidden items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-semibold transition-colors sm:inline-flex",
                a.border,
                a.text,
                a.hoverBorder,
              )}
            >
              Live site
              <ArrowUpRight className="size-4" />
            </a>
          )}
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

        {/* Body */}
        <div
          ref={scrollRef}
          className="overflow-y-auto px-4 py-6 sm:px-8 sm:py-8"
        >
          <AnimatePresence mode="wait" initial={false}>
            {file ? (
              <motion.div
                key={file.id}
                initial={enter}
                animate={shown}
                exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
                transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
              >
                <FileContent project={project} file={file} />
                <RelatedFiles
                  files={files.filter((f) => f.id !== file.id)}
                  accent={project.accent}
                  onOpen={open}
                />
              </motion.div>
            ) : (
              <motion.div
                key="folder"
                initial={enter}
                animate={shown}
                exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
                transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
              >
                <FolderTable project={project} files={files} onOpen={open} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="border-t border-border px-4 py-3 sm:px-8">
          <TextLink href={projectHref(project)} onClick={onClose}>
            Read the full write-up
          </TextLink>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** The folder's files, dealt out onto the table one by one. */
function FolderTable({
  project,
  files,
  onOpen,
}: {
  project: Project;
  files: ProjectFile[];
  onOpen: (id: FileKind) => void;
}) {
  const reduce = useReducedMotion();
  const a = ACCENT[project.accent];
  const mid = (files.length - 1) / 2;

  return (
    <div>
      <p className="text-lg font-semibold text-foreground/90">
        {project.subtitle}
      </p>
      <p className="mt-2 max-w-3xl text-muted-foreground">{project.summary}</p>
      {project.status && (
        <div className="mt-4 flex flex-wrap gap-2">
          {project.status.map((s) => (
            <StatusChip key={s} label={s} />
          ))}
        </div>
      )}

      <p className="mt-8 mb-4 font-mono text-xs tracking-widest text-muted-foreground uppercase">
        {files.length} files · pick one to open it
      </p>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {files.map((file, i) => (
          <motion.li
            key={file.id}
            initial={
              reduce
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 140,
                    x: (mid - i) * 40,
                    rotate: (i - mid) * 9,
                    scale: 0.8,
                  }
            }
            animate={{ opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 22,
              delay: 0.1 + i * 0.07,
            }}
          >
            <button
              type="button"
              onClick={() => onOpen(file.id)}
              className={cn(
                "group/file block aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-background/60 text-left transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1.5 hover:-rotate-1 hover:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.9)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                a.hoverBorder,
              )}
            >
              <TableCard file={file} accent={project.accent} />
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function TableCard({ file, accent }: { file: ProjectFile; accent: Accent }) {
  const a = ACCENT[accent];
  const Icon = file.art ? ImageIcon : FileText;
  return (
    <div className="relative flex size-full flex-col">
      {file.art ? (
        <div className="relative flex-1 overflow-hidden">
          <Image
            src={file.art}
            alt=""
            fill
            sizes="(min-width: 1024px) 240px, 45vw"
            className="object-cover object-top transition-transform duration-500 group-hover/file:scale-105"
          />
        </div>
      ) : (
        <div className="flex-1 space-y-2 p-4">
          <div className={cn("h-2 w-1/2 rounded-sm opacity-70", a.bg)} />
          <div className="h-1.5 w-full rounded-sm bg-foreground/10" />
          <div className="h-1.5 w-5/6 rounded-sm bg-foreground/10" />
          <div className="h-1.5 w-2/3 rounded-sm bg-foreground/10" />
        </div>
      )}
      <div className="flex items-center gap-2 border-t border-border bg-card/80 px-3 py-2.5">
        <Icon className={cn("size-4 shrink-0", a.text)} />
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">
          {file.name}
        </span>
        <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
          {file.meta}
        </span>
      </div>
    </div>
  );
}

function RelatedFiles({
  files,
  accent,
  onOpen,
}: {
  files: ProjectFile[];
  accent: Accent;
  onOpen: (id: FileKind) => void;
}) {
  const a = ACCENT[accent];
  if (!files.length) return null;
  return (
    <div className="mt-10 border-t border-border pt-6">
      <p className="mb-3 font-mono text-xs tracking-widest text-muted-foreground uppercase">
        More in this folder
      </p>
      <div className="flex flex-wrap gap-2">
        {files.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onOpen(f.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-md border border-border bg-background/50 px-3 py-2 text-sm transition-colors hover:text-foreground",
              a.hoverBorder,
            )}
          >
            {f.art ? (
              <ImageIcon className={cn("size-4", a.text)} />
            ) : (
              <FileText className={cn("size-4", a.text)} />
            )}
            <span className="font-medium">{f.name}</span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {f.meta}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function StatusChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-sm border border-neon-yellow/40 bg-neon-yellow/10 px-2.5 py-1 font-mono text-[10px] tracking-wider text-neon-yellow uppercase">
      {label}
    </span>
  );
}

function FileContent({
  project,
  file,
}: {
  project: Project;
  file: ProjectFile;
}) {
  const a = ACCENT[project.accent];

  switch (file.id) {
    case "overview":
      return (
        <div className="max-w-3xl">
          <p
            className={cn(
              "font-mono text-xs tracking-widest uppercase",
              a.text,
            )}
          >
            {project.tags.join(" · ")}
          </p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {project.name}: {project.subtitle}
          </h3>
          <p className="mt-4 text-lg leading-relaxed text-foreground/85">
            {project.summary}
          </p>
          {project.status && (
            <div className="mt-5 flex flex-wrap gap-2">
              {project.status.map((s) => (
                <StatusChip key={s} label={s} />
              ))}
            </div>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_0_28px] shadow-primary/40"
            >
              Visit the live site
              <ArrowUpRight className="size-4" />
            </a>
          )}
        </div>
      );

    case "results":
      return (
        <div className="space-y-10">
          <div className="grid gap-4 sm:grid-cols-3">
            {project.metrics?.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-border bg-background/50 p-5"
              >
                <p
                  className={cn(
                    "text-3xl font-extrabold tracking-tight",
                    a.text,
                  )}
                >
                  {m.value}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{m.label}</p>
              </div>
            ))}
          </div>
          {project.growth && (
            <Bars
              title="Times a day the site showed up in Google search"
              caption={project.growth.headline}
              bars={project.growth.points.map((p) => ({
                label: p.label,
                value: p.value,
              }))}
              accent={project.accent}
            />
          )}
          {project.ranking && (
            <Bars
              title="Where these pages rank on Google"
              caption="Number of search terms in each range of Google positions."
              bars={project.ranking.map((r) => ({
                label: r.range,
                value: r.count,
              }))}
              accent={project.accent}
            />
          )}
        </div>
      );

    case "images":
      return (
        <div className="grid gap-8">
          {project.images?.map((img) => (
            <figure key={img.caption}>
              <div className="overflow-hidden rounded-xl border border-border bg-background">
                <Image
                  src={img.src}
                  alt={img.alt}
                  sizes="(min-width: 1024px) 60rem, 100vw"
                  className="h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-sm text-muted-foreground">
                {img.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      );

    case "steps":
      return (
        <ol className="max-w-3xl space-y-5">
          {project.steps?.map((step, i) => (
            <li key={step} className="flex gap-4">
              <span
                className={cn(
                  "mt-0.5 font-mono text-sm font-semibold tabular-nums",
                  a.text,
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="leading-relaxed text-foreground/85">{step}</p>
            </li>
          ))}
        </ol>
      );

    case "keywords":
      return (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="bg-background/60 font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Search term</th>
                <th className="px-4 py-3 font-medium">Avg. position</th>
                <th className="px-4 py-3 font-medium">What happened</th>
              </tr>
            </thead>
            <tbody>
              {project.keywords?.map((k) => (
                <tr key={k.query} className="border-t border-border">
                  <td className="px-4 py-3 font-medium">{k.query}</td>
                  <td
                    className={cn(
                      "px-4 py-3 font-mono font-semibold tabular-nums",
                      a.text,
                    )}
                  >
                    {k.position.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{k.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "insights":
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          {project.insights?.map((ins) => (
            <div
              key={ins.title}
              className="rounded-xl border border-border bg-background/50 p-5"
            >
              <p className="font-semibold">{ins.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {ins.text}
              </p>
            </div>
          ))}
        </div>
      );

    case "next":
      return (
        <ul className="max-w-3xl space-y-4">
          {project.next?.map((task) => (
            <li key={task} className="flex gap-3">
              <Square className={cn("mt-1 size-4 shrink-0", a.text)} />
              <p className="leading-relaxed text-foreground/85">{task}</p>
            </li>
          ))}
        </ul>
      );

    case "stack":
      return (
        <div>
          <p className="mb-4 text-muted-foreground">Built with</p>
          <div className="flex flex-wrap gap-2">
            {project.tech?.map((t) => (
              <span
                key={t}
                className={cn(
                  "rounded-md border px-3 py-1.5 font-mono text-sm",
                  a.border,
                  a.soft,
                )}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      );
  }
}

/** Simple labelled bars: each value is printed on its bar. */
function Bars({
  title,
  caption,
  bars,
  accent,
}: {
  title: string;
  caption: string;
  bars: { label: string; value: number }[];
  accent: Accent;
}) {
  const a = ACCENT[accent];
  const max = Math.max(...bars.map((b) => b.value));
  return (
    <figure>
      <p className="font-semibold">{title}</p>
      <div className="mt-4 flex h-40 items-end gap-2 sm:gap-3">
        {bars.map((b, i) => (
          <div
            key={b.label}
            className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
          >
            <span className="font-mono text-xs font-semibold tabular-nums">
              {b.value}
            </span>
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{
                type: "spring",
                stiffness: 160,
                damping: 20,
                delay: 0.15 + i * 0.06,
              }}
              style={{
                height: `${Math.max(4, (b.value / max) * 100)}%`,
                transformOrigin: "50% 100%",
              }}
              className={cn("w-full max-w-16 rounded-t-sm opacity-85", a.bg)}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 border-t border-border pt-2 sm:gap-3">
        {bars.map((b) => (
          <span
            key={b.label}
            className="flex-1 text-center font-mono text-[11px] text-muted-foreground"
          >
            {b.label}
          </span>
        ))}
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}
