"use client";

import { useEffect } from "react";

const targetOf = (hash: string) =>
  hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;

/** Makes links to a section land where they should, in two cases Next.js misses. */
export function AnchorScroll() {
  // Clicking a link to the address you're already on does nothing in Next.js,
  // e.g. pressing "Let's talk" again after scrolling away from Contact. This
  // scrolls there again, the way a plain link would.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
        return;
      }
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link || link.target === "_blank") return;
      if (link.href !== window.location.href) return;

      if (window.location.hash)
        targetOf(window.location.hash)?.scrollIntoView();
      else window.scrollTo({ top: 0 });
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  // Opening a link like /#pricing directly: the page gets taller once the
  // pinned scenes switch on, so keep the section in place until it settles or
  // the visitor starts scrolling.
  useEffect(() => {
    const [entry] = performance.getEntriesByType(
      "navigation",
    ) as PerformanceNavigationTiming[];
    const target = targetOf(window.location.hash);
    if (!target || entry?.type !== "navigate") return;

    const id = target.id;
    const observer = new ResizeObserver(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" }),
    );
    const userEvents = ["wheel", "touchstart", "keydown", "pointerdown"];
    const stop = () => {
      observer.disconnect();
      clearTimeout(timer);
      userEvents.forEach((name) => window.removeEventListener(name, stop));
    };
    const timer = setTimeout(stop, 2000);
    userEvents.forEach((name) =>
      window.addEventListener(name, stop, { passive: true }),
    );
    observer.observe(document.body);
    return stop;
  }, []);

  return null;
}
