import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** A small "read more" style link with an arrow that nudges on hover. */
export function TextLink({
  href,
  onClick,
  className,
  children,
}: {
  href: string;
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "group/link tap inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary",
        className,
      )}
    >
      {children}
      <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover/link:translate-x-0.5" />
    </Link>
  );
}
