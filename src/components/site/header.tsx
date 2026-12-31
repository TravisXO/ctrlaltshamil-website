"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import {
  ScrollProgress,
  ScrollProgressProvider,
} from "@animate-ui/react/primitives/scroll-progress";
import { Magnetic } from "@animate-ui/react/primitives/effects/magnetic";
import { Logo } from "@/components/site/logo";
import { NAV_LINKS } from "@/components/site/nav";

/** Marks the page you're on, or the section it belongs to. */
function currentFor(href: string, pathname: string) {
  if (href === pathname) return "page";
  return href !== "/" && pathname.startsWith(`${href}/`) ? "true" : undefined;
}

export function Header() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <ScrollProgressProvider global>
      <motion.header
        initial={{ opacity: 0, y: -20, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
        className="sticky top-0 z-50 border-b border-border bg-background/70 backdrop-blur-xl"
      >
        <ScrollProgress
          mode="scaleX"
          className="absolute inset-x-0 top-0 h-0.5 origin-left bg-gradient-to-r from-primary via-neon-orange to-neon-yellow"
        />
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />

          <nav
            aria-label="Main"
            className="hidden items-center gap-1 lg:flex"
            onMouseLeave={() => setHovered(null)}
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onMouseEnter={() => setHovered(link.label)}
                onFocus={() => setHovered(link.label)}
                aria-current={currentFor(link.href, pathname)}
                className="relative rounded-md px-2.5 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground aria-[current]:text-primary xl:px-4"
              >
                {hovered === link.label && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-md bg-primary/15 ring-1 ring-primary/30"
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  />
                )}
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <Magnetic strength={0.25} range={90}>
                <Link
                  href="/#contact"
                  className="inline-flex items-center rounded-md whitespace-nowrap bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_0_24px] shadow-primary/40 transition-shadow hover:shadow-[0_0_34px] hover:shadow-primary/60"
                >
                  Let&apos;s talk
                </Link>
              </Magnetic>
            </div>

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex size-11 items-center justify-center rounded-md border border-border text-foreground lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              aria-label="Mobile"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute inset-x-0 top-full max-h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain border-y border-border bg-background px-6 py-4 lg:hidden"
            >
              <ul className="grid gap-1 sm:grid-cols-2">
                {NAV_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={currentFor(link.href, pathname)}
                      className="block rounded-lg px-3 py-3 text-base font-medium text-muted-foreground hover:bg-primary/10 hover:text-foreground aria-[current]:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>
    </ScrollProgressProvider>
  );
}
