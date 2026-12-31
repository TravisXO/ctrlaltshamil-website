"use client";

import Image, { type StaticImageData } from "next/image";
import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type FolderAccent = "primary" | "orange" | "red" | "yellow";

export interface FolderFile {
  name: string;
  meta: string;
  /** Picture shown on the file card. */
  art?: StaticImageData;
}

export interface GlassFolderProps {
  label: string;
  meta?: string;
  /** Small line above the label, e.g. the project's tags. */
  eyebrow?: string;
  accent?: FolderAccent;
  /** Seeds the abstract print behind the glass, so each folder differs. */
  seed?: number;
  files?: FolderFile[];
  labelPlacement?: "bottom-left" | "top-left" | "top-right";
  /** Optional key on the glass, e.g. a link to the live site. */
  actionHref?: string;
  actionLabel?: string;
  onOpen?: () => void;
  className?: string;
}

const ACCENT_VAR: Record<FolderAccent, string> = {
  primary: "var(--primary)",
  orange: "var(--neon-orange)",
  red: "var(--neon-red)",
  yellow: "var(--neon-yellow)",
};
const PALETTE: FolderAccent[] = ["primary", "orange", "red", "yellow"];

// Folder silhouettes in 0-1 units (the folder keeps a fixed aspect ratio).
const BACK_PATH =
  "M0 0.2C0 0.16 0.025 0.13 0.055 0.13L0.4 0.13C0.46 0.13 0.47 0 0.54 0L0.945 0C0.975 0 1 0.03 1 0.07L1 0.93C1 0.97 0.975 1 0.945 1L0.055 1C0.025 1 0 0.97 0 0.93Z";
const FRONT_PATH =
  "M0 0.09C0 0.04 0.025 0 0.055 0L0.36 0C0.43 0 0.44 0.13 0.51 0.13L0.945 0.13C0.975 0.13 1 0.17 1 0.22L1 0.9C1 0.955 0.975 1 0.945 1L0.055 1C0.025 1 0 0.955 0 0.9Z";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A long-exposure style ink print in the site's colours. */
function inkArt(seed: number, accent: FolderAccent) {
  const rand = mulberry32(seed);
  const start = PALETTE.indexOf(accent);
  const colors = PALETTE.map((_, i) => ACCENT_VAR[PALETTE[(start + i) % 4]]);
  const pct = (min: number, span: number) => Math.round(min + rand() * span);

  const streaks = `repeating-linear-gradient(${pct(0, 180)}deg, transparent 0 13px, oklch(1 0 0 / 0.07) 13px 15px, transparent 15px 28px)`;
  const blobs = Array.from(
    { length: 4 },
    (_, i) =>
      `radial-gradient(${pct(35, 35)}% ${pct(35, 35)}% at ${pct(0, 100)}% ${pct(0, 100)}%, color-mix(in oklch, ${colors[i]} ${72 - i * 10}%, transparent), transparent 70%)`,
  );
  const swirl = `conic-gradient(from ${pct(0, 360)}deg at ${pct(30, 40)}% ${pct(30, 40)}%, ${colors[0]}, oklch(0.2 0.05 305), ${colors[1]}, oklch(0.16 0.03 305), ${colors[2]}, ${colors[0]})`;
  return [streaks, ...blobs, swirl].join(", ");
}

export default function GlassFolder({
  label,
  meta,
  eyebrow,
  accent = "primary",
  seed = 1,
  files = [],
  labelPlacement = "bottom-left",
  actionHref,
  actionLabel = "Open",
  onOpen,
  className,
}: GlassFolderProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const backId = `folder-back-${rawId}`;
  const frontId = `folder-front-${rawId}`;
  const [hovered, setHovered] = useState(false);
  const reduce = useReducedMotion();
  const lifted = hovered && !reduce;

  const accentVar = ACCENT_VAR[accent];
  // The first file sits at the front of the stack.
  const peek = files.slice(0, 4).reverse();
  const n = peek.length;
  const mid = (n - 1) / 2;
  const spring = { type: "spring", stiffness: 260, damping: 24 } as const;

  return (
    <div
      className={cn(
        "group/folder relative aspect-[280/216] w-full select-none",
        className,
      )}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <svg aria-hidden width="0" height="0" className="absolute">
        <defs>
          <clipPath id={backId} clipPathUnits="objectBoundingBox">
            <path d={BACK_PATH} />
          </clipPath>
          <clipPath id={frontId} clipPathUnits="objectBoundingBox">
            <path d={FRONT_PATH} />
          </clipPath>
        </defs>
      </svg>

      <motion.div
        aria-hidden
        animate={{ y: lifted ? -6 : 0 }}
        transition={spring}
        className="pointer-events-none absolute inset-0"
      >
        {/* Back of the folder, with the print */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `url(#${backId})` }}
        >
          <div
            className="absolute -inset-6"
            style={{
              background: inkArt(seed, accent),
              filter: "blur(9px) saturate(1.25)",
            }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,oklch(0.12_0.03_305/0.55))]" />
        </div>
        <FolderEdge path={BACK_PATH} />

        {/* Files: tucked in, then dealt out like cards on hover */}
        <div className="absolute inset-x-[8%] top-[9%] bottom-[24%]">
          {peek.map((file, i) => {
            const fromFront = n - 1 - i;
            return (
              <motion.div
                key={file.name}
                initial={false}
                animate={
                  lifted
                    ? {
                        y: `${-34 - fromFront * 6}%`,
                        x: `${(i - mid) * 15}%`,
                        rotate: (i - mid) * 6.5,
                        scale: 1,
                      }
                    : {
                        y: `${-fromFront * 7}%`,
                        x: "0%",
                        rotate: i % 2 === 0 ? -1.2 : 1.2,
                        scale: 1 - fromFront * 0.03,
                      }
                }
                transition={{ ...spring, delay: lifted ? i * 0.035 : 0 }}
                className="absolute inset-0"
              >
                <FileCard file={file} accentVar={accentVar} />
              </motion.div>
            );
          })}
        </div>

        {/* Front glass: leans toward you on hover */}
        <div className="absolute inset-x-0 top-[30%] bottom-0 [perspective:900px]">
          <motion.div
            initial={false}
            animate={{ rotateX: lifted ? -13 : 0 }}
            transition={spring}
            style={{ transformOrigin: "50% 100%" }}
            className="absolute inset-0"
          >
            <div
              className="absolute inset-0"
              style={{
                clipPath: `url(#${frontId})`,
                backdropFilter: "blur(16px) saturate(1.5)",
                WebkitBackdropFilter: "blur(16px) saturate(1.5)",
                background: `radial-gradient(90% 100% at 100% 100%, color-mix(in oklch, ${accentVar} 24%, transparent), transparent 70%), linear-gradient(165deg, oklch(1 0 0 / 0.14), oklch(0.2 0.04 305 / 0.35) 40%, oklch(0.14 0.03 305 / 0.7))`,
              }}
            />
            <FolderEdge path={FRONT_PATH} strong />

            <div
              className={cn(
                "absolute flex flex-col gap-1",
                labelPlacement === "bottom-left" && "bottom-5 left-5",
                labelPlacement === "top-left" && "top-4 left-5",
                labelPlacement === "top-right" &&
                  "top-[calc(13%+0.9rem)] right-5 items-end text-right",
              )}
            >
              {eyebrow && (
                <span
                  className="font-mono text-[10px] tracking-[0.2em] uppercase"
                  style={{ color: accentVar }}
                >
                  {eyebrow}
                </span>
              )}
              <span className="max-w-[13rem] text-[1.3rem] leading-tight font-semibold tracking-tight text-balance text-foreground drop-shadow-[0_1px_10px_rgba(0,0,0,0.5)]">
                {label}
              </span>
              {meta && (
                <span className="font-mono text-xs text-foreground/60">
                  {meta}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* The whole folder opens it */}
      <button
        type="button"
        onClick={onOpen}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        aria-label={`Open the ${label} project folder${meta ? `, ${meta}` : ""}`}
        className="absolute inset-x-0 top-[12%] bottom-0 z-20 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      />

      {actionHref && (
        <motion.a
          href={actionHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={actionLabel}
          title={actionLabel}
          animate={{ y: lifted ? -6 : 0 }}
          transition={spring}
          className={cn(
            "absolute bottom-4 z-30 flex size-11 items-center justify-center rounded-lg border border-white/15 bg-[linear-gradient(160deg,oklch(0.3_0.03_305),oklch(0.12_0.02_305))] shadow-[0_8px_24px_-6px_rgba(0,0,0,0.7),inset_0_1px_0_oklch(1_0_0/0.15)] transition-[border-color,box-shadow] hover:border-white/35",
            labelPlacement === "top-right" ? "left-4" : "right-4",
          )}
          style={{ color: accentVar }}
        >
          <ArrowUpRight className="size-5" />
        </motion.a>
      )}
    </div>
  );
}

/** A thin light edge along the folder's outline, like light on glass. */
function FolderEdge({ path, strong }: { path: string; strong?: boolean }) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      aria-hidden
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full overflow-visible"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity={strong ? 0.5 : 0.3} />
          <stop offset="1" stopColor="white" stopOpacity="0.06" />
        </linearGradient>
      </defs>
      <path
        d={path}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function FileCard({
  file,
  accentVar,
}: {
  file: FolderFile;
  accentVar: string;
}) {
  if (file.art) {
    return (
      <div className="relative size-full overflow-hidden rounded-xl border border-white/15 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.8)]">
        <Image
          src={file.art}
          alt=""
          fill
          sizes="240px"
          className="object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-transparent" />
        <div className="absolute inset-x-3 top-2.5 flex items-baseline justify-between gap-2 text-white">
          <span className="truncate text-sm font-semibold">{file.name}</span>
          <span className="shrink-0 font-mono text-[10px] text-white/70">
            {file.meta}
          </span>
        </div>
      </div>
    );
  }
  return (
    <div className="relative size-full overflow-hidden rounded-xl border border-white/12 bg-[linear-gradient(170deg,oklch(0.3_0.035_305),oklch(0.22_0.03_305))] px-3 pt-2.5 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.8)]">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate text-sm font-semibold text-foreground">
          {file.name}
        </span>
        <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
          {file.meta}
        </span>
      </div>
      <div className="mt-3 space-y-2">
        <div
          className="h-2 w-2/3 rounded-sm opacity-60"
          style={{ background: accentVar }}
        />
        <div className="h-1.5 w-full rounded-sm bg-white/10" />
        <div className="h-1.5 w-5/6 rounded-sm bg-white/10" />
        <div className="h-1.5 w-3/4 rounded-sm bg-white/10" />
      </div>
    </div>
  );
}
