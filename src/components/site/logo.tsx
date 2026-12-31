import Link from "next/link";
import { cn } from "@/lib/utils";

const keyCap =
  "rounded-md border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[0.7rem] font-bold tracking-wider text-primary shadow-[0_2px_0_0] shadow-primary/40 transition-transform group-hover:-translate-y-px";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="CTRL+ALT SHAMIL, home"
      className={cn("group tap inline-flex items-center gap-1.5", className)}
    >
      <span className={keyCap}>CTRL</span>
      <span className="font-mono text-xs text-muted-foreground">+</span>
      <span className={keyCap}>ALT</span>
      <span className="ml-1 text-sm font-bold tracking-[0.2em] text-foreground">
        SHAMIL
      </span>
    </Link>
  );
}
