"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Neon Flow: an interactive WebGL tubes background that follows the cursor.
 * Click anywhere on it to cycle through the CTRL+ALT SHAMIL colour palettes.
 *
 * The effect comes from `threejs-components` (pinned in package.json) and is
 * bundled with the site, so nothing is loaded from a third-party CDN at runtime.
 */

type Palette = { tubes: string[]; lights: string[] };

// Site colours: pinkish violet, violet, dim pink-red, moody orange, bright yellow.
const PALETTES: Palette[] = [
  {
    tubes: ["#e361e2", "#7552db", "#e44065"],
    lights: ["#f67f2f", "#fee32d", "#e361e2", "#7552db"],
  },
  {
    tubes: ["#f67f2f", "#e44065", "#e361e2"],
    lights: ["#fee32d", "#e361e2", "#7552db", "#f67f2f"],
  },
  {
    tubes: ["#7552db", "#e361e2", "#fee32d"],
    lights: ["#e44065", "#f67f2f", "#e361e2", "#6731a8"],
  },
  {
    tubes: ["#e44065", "#f67f2f", "#fee32d"],
    lights: ["#e361e2", "#7552db", "#e44065", "#f67f2f"],
  },
];

interface TubesBackgroundProps {
  children?: React.ReactNode;
  className?: string;
  enableClickInteraction?: boolean;
}

export function TubesBackground({
  children,
  className,
  enableClickInteraction = true,
}: TubesBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tubesRef = useRef<TubesApp | null>(null);
  const paletteIndex = useRef(0);

  useEffect(() => {
    let mounted = true;

    // Respect reduced motion: skip the animated canvas entirely.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const init = async () => {
      // Coming back to this page reuses the canvas that is already running.
      if (!canvasRef.current || tubesRef.current) return;
      try {
        const { default: TubesCursor } =
          await import("threejs-components/build/cursors/tubes1.min.js");
        if (!mounted || !canvasRef.current || tubesRef.current) return;

        const first = PALETTES[0];
        const app = TubesCursor(canvasRef.current, {
          tubes: {
            // Every tube is rebuilt on every frame, so a few smooth ones rather
            // than many detailed ones.
            count: 11,
            minTubularSegments: 28,
            maxTubularSegments: 64,
            colors: first.tubes,
            lights: { intensity: 200, colors: first.lights },
          },
        });
        // The library draws at double size on every screen. The tubes are soft
        // glows, so one pixel per pixel looks the same for a fraction of the work.
        app.three.minPixelRatio = 1;
        app.three.maxPixelRatio = 1;
        app.three.resize();
        tubesRef.current = app;
      } catch (error) {
        // WebGL unavailable or failed to load: the gradient fallback stays visible.
        console.error("Failed to start the tubes background:", error);
      }
    };

    // Wait for a quiet moment, so the headline appears first and smoothly.
    let idle = 0;
    const timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        idle = window.requestIdleCallback(init, { timeout: 1500 });
      } else init();
    }, 900);

    return () => {
      mounted = false;
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, []);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!enableClickInteraction || !tubesRef.current) return;
    // Clicking a link or button should not recolour the background.
    if ((event.target as HTMLElement).closest("a, button")) return;

    paletteIndex.current = (paletteIndex.current + 1) % PALETTES.length;
    const next = PALETTES[paletteIndex.current];
    tubesRef.current.tubes.setColors(next.tubes);
    tubesRef.current.tubes.setLightsColors(next.lights);
  };

  return (
    <div
      className={cn(
        "relative isolate h-full min-h-[400px] w-full overflow-hidden bg-background",
        className,
      )}
      onClick={handleClick}
    >
      {/* Static fallback shown until (or instead of) the WebGL canvas. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_20%,oklch(0.7_0.22_328/0.18),transparent),radial-gradient(50%_50%_at_85%_85%,oklch(0.72_0.17_50/0.14),transparent)]"
      />
      {/* mix-blend-screen makes the canvas's black transparent, so the glows and
          anything layered under it show through while the tubes still add light. */}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 block h-full w-full mix-blend-screen"
        style={{ touchAction: "none" }}
      />

      {/* Content overlay: only links and buttons receive pointer events. */}
      <div className="pointer-events-none relative z-10 h-full w-full [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        {children}
      </div>
    </div>
  );
}

export default TubesBackground;
