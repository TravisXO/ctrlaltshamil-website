import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";

type Accent = "primary" | "orange" | "red" | "yellow";

export interface Client {
  id: string;
  name: string;
  /** What the business does, shown under the name. */
  industry: string;
  /** Initials for the placeholder mark. */
  mono: string;
  accent: Accent;
  /**
   * The client's real logo. Drop the file in src/assets/clients/, import it
   * above and set it here; it replaces the placeholder mark automatically.
   */
  logo?: StaticImageData;
}

// The client businesses from the projects (this site is my own).
export const CLIENTS: Client[] = [
  {
    id: "victors-hill-estates",
    name: "Victor's Hill Estates",
    industry: "Real estate",
    mono: "VH",
    accent: "orange",
  },
  {
    id: "summit-stone-properties",
    name: "Summit & Stone Properties",
    industry: "Real estate",
    mono: "S&S",
    accent: "red",
  },
  {
    id: "classic-zambia",
    name: "Classic Zambia Safaris",
    industry: "Safari tours",
    mono: "CZ",
    accent: "yellow",
  },
  {
    id: "house-to-home",
    name: "House to Home",
    industry: "Property platform",
    mono: "H2H",
    accent: "primary",
  },
];

const MONO_BG: Record<Accent, string> = {
  primary: "from-primary to-primary/55",
  orange: "from-neon-orange to-neon-red/70",
  red: "from-neon-red to-primary/70",
  yellow: "from-neon-yellow to-neon-orange/80",
};

/** The client's logo, or until there is one, a mark built from its name. */
export function ClientMark({ client }: { client: Client }) {
  if (client.logo) {
    return (
      <Image
        src={client.logo}
        alt={client.name}
        className="max-h-14 w-auto max-w-[85%] object-contain"
      />
    );
  }
  return (
    <div className="flex w-full items-center gap-3 px-3 sm:px-4">
      <span
        aria-hidden
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br font-mono text-[10px] font-bold text-background sm:size-11 sm:text-xs",
          MONO_BG[client.accent],
        )}
      >
        {client.mono}
      </span>
      <span className="flex min-w-0 flex-col text-left">
        <span className="text-xs leading-tight font-bold text-foreground sm:text-sm lg:text-base">
          {client.name}
        </span>
        <span className="mt-1 font-mono text-[9px] tracking-widest text-muted-foreground uppercase sm:text-[10px]">
          {client.industry}
        </span>
      </span>
    </div>
  );
}
