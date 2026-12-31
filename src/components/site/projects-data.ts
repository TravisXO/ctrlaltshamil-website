import type { StaticImageData } from "next/image";

import victorsHome from "@/assets/projects/victors-home.png";
import victorsAhrefs from "@/assets/projects/victors-ahrefs.png";
import summitAhrefs from "@/assets/projects/summit-ahrefs.png";
import czsHome from "@/assets/projects/czs-home.png";
import czsAhrefs from "@/assets/projects/czs-ahrefs.png";
import czsLighthouse from "@/assets/projects/czs-lighthouse.png";
import czsSpeedDesktop from "@/assets/projects/czs-speed-desktop.png";
import czsSpeedMobile from "@/assets/projects/czs-speed-mobile.png";
import h2hAhrefs from "@/assets/projects/h2h-ahrefs.png";
import h2hSpeedDesktop from "@/assets/projects/h2h-speed-desktop.png";
import h2hSpeedMobile from "@/assets/projects/h2h-speed-mobile.png";
import shareVictors from "@/assets/share/victors-hill-estates.jpg";
import shareSummit from "@/assets/share/summit-stone-properties.jpg";
import shareClassic from "@/assets/share/classic-zambia.jpg";
import shareHouse from "@/assets/share/house-to-home.jpg";
import sharePortfolio from "@/assets/share/portfolio.jpg";

export type Accent = "primary" | "orange" | "red" | "yellow";

export interface ProjectImage {
  src: StaticImageData;
  alt: string;
  caption: string;
}

export interface Project {
  id: string;
  name: string;
  subtitle: string;
  tags: string[];
  accent: Accent;
  /** Seeds the abstract print behind the folder's glass. */
  seed: number;
  summary: string;
  status?: string[];
  liveUrl?: string;
  /** The site is down: its page says so, and nothing links to it. */
  offline?: boolean;
  tech?: string[];
  metrics?: { value: string; label: string }[];
  ranking?: { range: string; count: number }[];
  growth?: {
    headline: string;
    points: { label: string; value: number }[];
  };
  keywords?: { query: string; position: number; note: string }[];
  steps?: string[];
  insights?: { title: string; text: string }[];
  next?: string[];
  images?: ProjectImage[];
  /** The picture shown when the project's page is shared, 1200 by 630. */
  share?: StaticImageData;
}

export type FileKind =
  | "overview"
  | "results"
  | "images"
  | "steps"
  | "keywords"
  | "insights"
  | "next"
  | "stack";

export interface ProjectFile {
  id: FileKind;
  name: string;
  meta: string;
  /** Image shown on the file card, for picture files. */
  art?: StaticImageData;
}

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

/** Every project is a folder; each part of its write-up is a file inside it. */
export function projectFiles(p: Project): ProjectFile[] {
  const files: ProjectFile[] = [
    { id: "overview", name: "Overview.md", meta: "MD · Summary" },
  ];
  if (p.metrics?.length)
    files.push({
      id: "results",
      name: "Results.csv",
      meta: plural(p.metrics.length, "metric"),
    });
  if (p.images?.length)
    files.push({
      id: "images",
      name: "Screenshots",
      meta: plural(p.images.length, "image"),
      art: p.images[0].src,
    });
  if (p.steps?.length)
    files.push({
      id: "steps",
      name: "What I did.txt",
      meta: plural(p.steps.length, "step"),
    });
  if (p.keywords?.length)
    files.push({
      id: "keywords",
      name: "Keywords.csv",
      meta: plural(p.keywords.length, "query", "queries"),
    });
  if (p.insights?.length)
    files.push({
      id: "insights",
      name: "Insights.md",
      meta: plural(p.insights.length, "note"),
    });
  if (p.next?.length)
    files.push({
      id: "next",
      name: "What's next.todo",
      meta: plural(p.next.length, "task"),
    });
  if (p.tech?.length)
    files.push({
      id: "stack",
      name: "Stack.json",
      meta: plural(p.tech.length, "tool"),
    });
  return files;
}

/** A project's own page. */
export const projectHref = (project: Project) => `/projects/${project.id}`;

// Content from the original portfolio draft.
export const PROJECTS: Project[] = [
  {
    id: "victors-hill-estates",
    share: shareVictors,
    name: "Victor's Hill Estates",
    subtitle: "Real Estate Platform Build and SEO",
    tags: ["SEO", "Full-Stack"],
    accent: "orange",
    seed: 11,
    summary:
      'A licensed real estate agency in Lusaka needed a brand-new website built from a domain with zero history behind it. 73 days after launch, with no paid ads and no link building, it\'s already ranking in the top 3 on Google for "real estate companies in Zambia" and similar high-intent searches.',
    liveUrl: "https://www.victorshillestates.com",
    tech: [
      "React 19",
      "Vite",
      "ASP.NET Core 8",
      "Cloudinary",
      "SendGrid",
      "Render",
    ],
    metrics: [
      { value: "5,830", label: "Google impressions" },
      { value: "0 → 169", label: "clicks from Google in the first 73 days" },
      { value: "Top 3", label: 'for "real estate in Zambia"' },
    ],
    growth: {
      headline:
        "More than doubled: up from 53 to 108 times a day showing up in Google search, in under two months, with no paid ads and no link building.",
      points: [
        { label: "May 2026", value: 53 },
        { label: "June 2026", value: 78 },
        { label: "July 2026", value: 108 },
      ],
    },
    keywords: [
      {
        query: "real estate companies in zambia",
        position: 1.4,
        note: "145 people saw it, 9 clicked",
      },
      {
        query: "real estate lusaka",
        position: 2.2,
        note: "83 people saw it, 4 clicked",
      },
      {
        query: "real estate companies in lusaka",
        position: 2.3,
        note: "38 people saw it, 2 clicked",
      },
      {
        query: "victors hill estates",
        position: 2.6,
        note: "62 people searched the brand by name",
      },
      {
        query: "flats for sale in lusaka",
        position: 8.2,
        note: "43 people saw it, 3 clicked",
      },
      {
        query: "cheap houses for sale in lusaka zambia",
        position: 1.0,
        note: "1 in 4 people who saw it clicked",
      },
    ],
    steps: [
      "Built the entire site so Google can read every page properly the instant it loads, even though modern, fast-loading sites like this one are normally invisible to search engines until their code finishes running in the browser.",
      "Gave every page (the homepage, each property listing, every blog post) its own custom title and description, generated automatically instead of typed out one by one.",
      "Built a sitemap (a map of every page, for Google to follow) that updates itself instantly whenever a listing or article is added or removed, with zero manual work.",
      'Made sure every possible version of the web address, with or without "www", secure or not, all lead to one single official address, so Google never mistakes the site for several competing copies of itself.',
      "Added invisible shortcuts so Google can discover brand-new property listings immediately, without needing to fully load and run the page first.",
      "Caught and fixed a sneaky issue where the WhatsApp contact button was accidentally being flagged as a broken link by SEO tools, fixed with zero change to how it works for real visitors.",
      'Cleaned up 103 pages that were quietly sending Google mixed signals about which version was the "real" one to rank: a common, hard-to-spot mistake that makes pages compete with each other instead of climbing the results.',
    ],
    insights: [
      {
        title: "Mobile-first, just like Zambia",
        text: "7 in 10 visits come from a phone, matching how most people in Zambia actually browse the internet. The site was built mobile-first from day one, so it was ready.",
      },
      {
        title: "Interest from outside Zambia too",
        text: "A solid share of visits came from South Africa, the UK and Zimbabwe, most likely Zambians abroad and investors researching property back home.",
      },
      {
        title: "The blog is already pulling its weight",
        text: "A single article comparing commercial and residential property has already shown up in search 208 times and started ranking on page one, a strong early sign for the content plan.",
      },
      {
        title: "A note on conflicting numbers",
        text: 'Some SEO tools still show this site at "zero traffic". That\'s completely normal for a two-month-old domain, since those tools crawl the web on their own delayed schedule. The numbers on this page come straight from Google itself, which is the source that actually matters.',
      },
    ],
    next: [
      "Turn the strongest listing page into a top ten result by adding more listings and a couple of relevant backlinks, to push it up from its current position just outside Google's first page.",
      "Publish 2-3 more blog articles around searches people are already making, such as renting a house, buying land or investing in Zambian property, to open up more ways to be found.",
      "Keep earning genuine backlinks from real estate and Zambia-focused websites, the single biggest lever left to pull for a brand-new domain like this one.",
      "Let Google finish merging the www and non-www versions of the homepage into one. Once it does, all of that traffic folds into a single, stronger signal instead of two smaller ones.",
    ],
    images: [
      {
        src: victorsHome,
        alt: "Victor's Hill Estates homepage with a property search over a photo of a house",
        caption: "The homepage, with the property search front and centre.",
      },
      {
        src: victorsAhrefs,
        alt: "Website health report showing a 91 out of 100 score rated Excellent",
        caption:
          "A 91 out of 100 website health score, with 128 of the 141 pages checked completely free of technical errors.",
      },
    ],
  },
  {
    id: "summit-stone-properties",
    share: shareSummit,
    name: "Summit & Stone Properties",
    subtitle: "Full-Stack Real Estate Platform",
    tags: ["SEO", "Full-Stack"],
    accent: "red",
    seed: 7,
    summary:
      "Another Lusaka real estate agency needed a complete website built from nothing: a place for buyers to search listings, a blog to bring in visitors from Google and a private dashboard behind the scenes so the team can add and manage properties themselves. Every listing is built to get discovered and indexed by search engines automatically.",
    status: ["Case study coming soon"],
    tech: [
      "React 19",
      "Vite",
      "ASP.NET Core 8",
      "EF Core",
      "PostgreSQL",
      "Cloudinary",
      "Leaflet",
    ],
    images: [
      {
        src: summitAhrefs,
        alt: "Website health report for Summit & Stone Properties",
        caption: "The site's technical health report.",
      },
    ],
  },
  {
    id: "classic-zambia",
    share: shareClassic,
    name: "Classic Zambia Safaris",
    subtitle: "SEO Case Study",
    tags: ["SEO"],
    accent: "yellow",
    seed: 19,
    summary:
      "A 3-month project that took a Zambian safari company from barely showing up on Google to getting real, steady interest online. Monthly visitors from Google search nearly doubled and the site started showing up for 137 search terms it wasn't ranking for before.",
    liveUrl: "https://www.classiczambiasafaris.com",
    metrics: [
      { value: "200K", label: "Google impressions" },
      { value: "132 → 227", label: "monthly visitors" },
      { value: "$75 → $187", label: "estimated monthly traffic value" },
    ],
    ranking: [
      { range: "#1-3", count: 13 },
      { range: "#4-10", count: 22 },
      { range: "#11-20", count: 47 },
      { range: "#21-30", count: 18 },
      { range: "#31-40", count: 22 },
      { range: "#41-50", count: 12 },
    ],
    steps: [
      "Ran a full technical check-up on the website and fixed the hidden issues that were quietly stopping Google from finding and trusting its pages.",
      "Researched exactly what people type into Google when planning a safari in Zambia, so the site could speak directly to real customers.",
      "Rewrote the site's key pages so they actually answer visitors' questions, instead of just talking about the business.",
      "Connected pages across the site with smart internal links, helping Google understand which pages matter most and rank them higher.",
      "Polished their Google Business listing so the company shows up properly when nearby customers search for safari operators.",
      "Checked performance every single week and kept fine-tuning underperforming pages until they started climbing the rankings.",
    ],
    images: [
      {
        src: czsHome,
        alt: "Classic Zambia Safaris homepage with a close-up photo of an elephant",
        caption: "The Classic Zambia Safaris homepage.",
      },
      {
        src: czsAhrefs,
        alt: "Website health report showing a 99 out of 100 score with zero broken links",
        caption:
          "A 99 out of 100 website health score, with virtually no broken links or hidden technical errors anywhere on the site.",
      },
      {
        src: czsLighthouse,
        alt: "Google's site quality report showing a perfect accessibility score and 92 for SEO",
        caption:
          "Google's own site-quality test gave the site a perfect accessibility score and 92 out of 100 for SEO.",
      },
      {
        src: czsSpeedDesktop,
        alt: "Google speed test results for desktop showing the site passed every check",
        caption:
          "On desktop, pages load in about a second and every click responds instantly: a clean pass on Google's speed test.",
      },
      {
        src: czsSpeedMobile,
        alt: "Google speed test results for mobile showing the site passed every check",
        caption:
          "On mobile, the site also loads in under 2 seconds, even on slower connections common in Zambia.",
      },
    ],
  },
  {
    id: "house-to-home",
    share: shareHouse,
    name: "House to Home",
    subtitle: "SEO and Web Development",
    tags: ["SEO", "Web Dev"],
    accent: "primary",
    seed: 23,
    summary:
      "An 11-month project to build a Zambian property platform completely from scratch, then grow it from an invisible website into one Google trusts. Visitors went from zero to a steadily growing audience every month and the site's trust with Google grew nine times over.",
    // TODO: when the site is back, replace these two lines with
    // liveUrl: "https://housetohomezam.com",
    status: ["Website offline for now"],
    offline: true,
    metrics: [
      { value: "111K", label: "Google impressions" },
      { value: "0 → 20", label: "monthly visitors" },
      { value: "2 → 18", label: "search trust score" },
    ],
    ranking: [
      { range: "#1-3", count: 1 },
      { range: "#4-10", count: 2 },
      { range: "#11-20", count: 15 },
      { range: "#21-30", count: 9 },
      { range: "#31-40", count: 7 },
      { range: "#41-50", count: 2 },
    ],
    steps: [
      "Designed and built the entire website and everything behind it, including the property listings, the database and an automatic deployment system that pushes updates live safely, completely from scratch.",
      'Built a clever behind-the-scenes system so Google can properly "read" every page, even though the site runs as a fast, modern app that search engines normally struggle to understand.',
      "Made sure every property has a clean, readable web address instead of a string of random numbers, which looks more professional and helps it rank better.",
      "Built a full map of every page for Google to follow and fixed every single error Google flagged, so nothing important got missed.",
      "Researched what people actually search for when house-hunting in Zambia, then shaped the site's content around real search habits.",
      "Set up extra infrastructure to make the site load faster everywhere, helping it score 95 or higher out of 100 on Google's own speed and quality test.",
    ],
    images: [
      {
        src: h2hAhrefs,
        alt: "Website health report showing a 95 out of 100 score rated Excellent",
        caption:
          "A 95 out of 100 website health score, with 216 of 228 pages completely free of errors.",
      },
      {
        src: h2hSpeedDesktop,
        alt: "Google's site quality report for desktop showing high scores across every category",
        caption:
          "Google's site-quality test gave the desktop version 96 out of 100 for best practices and 92 for SEO.",
      },
      {
        src: h2hSpeedMobile,
        alt: "Google's site quality report for mobile showing high scores across every category",
        caption:
          "On mobile, the site scored 92 out of 100 for both SEO and best practices under real-world conditions.",
      },
    ],
  },
  {
    id: "portfolio",
    share: sharePortfolio,
    name: "CTRL+ALT SHAMIL",
    subtitle: "This Portfolio Website",
    tags: ["Web Dev"],
    accent: "red",
    seed: 41,
    summary:
      "This very website, designed and built from scratch to load fast, look sharp and rank well on Google. It holds itself to the same standard as every other project here.",
    tech: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Motion",
      "Animate UI",
    ],
  },
];
