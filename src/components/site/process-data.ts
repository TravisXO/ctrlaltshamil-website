import {
  CodeXml,
  Compass,
  MessagesSquare,
  Rocket,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type Accent = "primary" | "orange" | "red" | "yellow";

export interface ProcessStep {
  id: string;
  title: string;
  /** One line on the card. */
  summary: string;
  /** Opening paragraph in the pop-up. */
  intro: string;
  happens: string[];
  youGet: string[];
  yourPart: string;
  icon: LucideIcon;
  accent: Accent;
}

// Draft copy: replace with your own wording whenever you're ready.
export const STEPS: ProcessStep[] = [
  {
    id: "discover",
    title: "Discover",
    summary:
      "We talk about your business, your customers and what the site needs to do.",
    intro:
      "Every project starts with a conversation. Before any design or code, I want to understand how your business works, who you're trying to reach and what success looks like for you.",
    happens: [
      "A relaxed call or chat about your business, customers and goals",
      "A look at your current website, if you have one, and at your competitors",
      "Agreeing exactly what's in scope, so we both know what's being built",
    ],
    youGet: ["A clear project brief", "A scope and a quote"],
    yourPart:
      "Tell me about your business, and share a few websites you like the look of.",
    icon: MessagesSquare,
    accent: "primary",
  },
  {
    id: "plan",
    title: "Plan",
    summary: "I map out every page around what your customers need to find.",
    intro:
      "Good websites are planned before they're built. I shape the site's structure and content around what your customers need and, when SEO is part of your package, around what they type into Google and ask AI assistants.",
    happens: [
      "A site plan: every page, and how the pages link together",
      "A content plan, and the right technology for the job",
      "With SEO: keyword research for your market and your location",
    ],
    youGet: [
      "Site and page plan",
      "Project timeline",
      "Keyword map (with SEO)",
    ],
    yourPart:
      "Approve the plan and start gathering your content: text, photos and logos.",
    icon: Compass,
    accent: "orange",
  },
  {
    id: "build",
    title: "Design & build",
    summary:
      "Designed in your brand, built to be fast and tested on every screen.",
    intro:
      "This is where it comes to life. I design in your brand and build with modern tools. When SEO is part of your package, it goes into every page from the start instead of being bolted on later.",
    happens: [
      "A design that matches your brand, made for phones first",
      "Built with Next.js and React, so pages load fast",
      "Tested on phones, tablets and desktops",
      "With SEO: titles, descriptions, structured data and a sitemap",
    ],
    youGet: [
      "A preview link to click through as it's built",
      "Regular progress updates",
    ],
    yourPart:
      "Review the previews and send your feedback, so it ends up exactly right.",
    icon: CodeXml,
    accent: "red",
  },
  {
    id: "launch",
    title: "Launch",
    summary:
      "Final checks, then your site goes live and you get a full walkthrough.",
    intro:
      "Launch day is more than flipping a switch. Every page gets checked, and the site is connected to the tools that tell Google it exists.",
    happens: [
      "Final checks for speed, mobile and broken links",
      "Domain, hosting and HTTPS set up",
      "Connected to Google Search Console and analytics",
      "A walkthrough of your site and how to keep it up to date",
    ],
    youGet: [
      "Your live website",
      "Search Console and analytics access",
      "A handover walkthrough",
    ],
    yourPart:
      "Give the final sign-off, then tell your customers about the new site.",
    icon: Rocket,
    accent: "yellow",
  },
  {
    id: "grow",
    title: "Grow",
    summary:
      "I track rankings and traffic, then keep improving so you climb higher.",
    intro:
      "A website is never really finished. After launch I watch how people find and use it, and keep making the improvements that move it up the results.",
    happens: [
      "Tracking rankings, clicks and visitors in Google Search Console",
      "Fixing issues as soon as they show up",
      "New content around searches people are already making",
      "Shaping pages so AI assistants quote and recommend you",
    ],
    youGet: ["Regular progress reports", "Ongoing improvements"],
    yourPart:
      "Share your news, new services and offers: they make great new content.",
    icon: TrendingUp,
    accent: "primary",
  },
];

/** Tailwind classes for each accent, written out in full so they're generated. */
export const ACCENT: Record<
  Accent,
  {
    text: string;
    border: string;
    soft: string;
    glow: string;
    shadow: string;
    hoverBorder: string;
    dot: string;
  }
> = {
  primary: {
    text: "text-primary",
    border: "border-primary/40",
    soft: "bg-primary/10",
    glow: "bg-primary",
    shadow: "shadow-[0_0_28px] shadow-primary/30",
    hoverBorder: "group-hover:border-primary/60",
    dot: "bg-primary",
  },
  orange: {
    text: "text-neon-orange",
    border: "border-neon-orange/40",
    soft: "bg-neon-orange/10",
    glow: "bg-neon-orange",
    shadow: "shadow-[0_0_28px] shadow-neon-orange/30",
    hoverBorder: "group-hover:border-neon-orange/60",
    dot: "bg-neon-orange",
  },
  red: {
    text: "text-neon-red",
    border: "border-neon-red/40",
    soft: "bg-neon-red/10",
    glow: "bg-neon-red",
    shadow: "shadow-[0_0_28px] shadow-neon-red/30",
    hoverBorder: "group-hover:border-neon-red/60",
    dot: "bg-neon-red",
  },
  yellow: {
    text: "text-neon-yellow",
    border: "border-neon-yellow/40",
    soft: "bg-neon-yellow/10",
    glow: "bg-neon-yellow",
    shadow: "shadow-[0_0_28px] shadow-neon-yellow/30",
    hoverBorder: "group-hover:border-neon-yellow/60",
    dot: "bg-neon-yellow",
  },
};

export const stepNumber = (index: number) => String(index + 1).padStart(2, "0");
