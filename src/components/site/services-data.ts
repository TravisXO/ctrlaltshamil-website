import { Bot, CodeXml, Globe, SearchCheck } from "lucide-react";
import type { OrbitalItem } from "@/components/ui/radial-orbital-timeline";

// Draft copy: replace with your own wording whenever you're ready.
export const SERVICES: OrbitalItem[] = [
  {
    id: 1,
    title: "Website Development",
    summary: "Fast, responsive websites that look sharp on every screen.",
    description:
      "Your website is often the first impression customers get. I design and build sites that load quickly, work beautifully on phones and desktops, and make it easy for customers to get in touch.",
    points: [
      "Custom design and build, from landing pages to full business sites",
      "Mobile-first, accessible and quick to load",
      "Built with Next.js and React, with SEO there when you want it",
    ],
    icon: Globe,
    relatedIds: [3, 4],
    accent: "primary",
  },
  {
    id: 2,
    title: "AI Integration",
    summary: "Chatbots and AI tools that work for your business.",
    description:
      "Put AI to practical use: a chatbot that answers customer questions around the clock, tools that take repetitive work off your plate, and smart search over your own documents, all connected to the way your business already runs.",
    points: [
      "Website and support chatbots trained on your own content",
      "Automating repetitive tasks and workflows",
      "Smart search and Q&A over your documents and data",
    ],
    icon: Bot,
    relatedIds: [1, 4],
    accent: "orange",
  },
  {
    id: 3,
    title: "SEO + AEO",
    summary: "Be found on Google and cited by AI answer engines.",
    description:
      "People now find businesses through search engines and AI assistants like ChatGPT and Perplexity. I make sure your site is technically sound, clearly structured and written so both can find it, understand it and recommend it.",
    points: [
      "Technical SEO audits and fixes",
      "Structured data so search and AI understand your pages",
      "Content shaped to be quoted in AI-generated answers",
    ],
    icon: SearchCheck,
    relatedIds: [1, 2],
    accent: "red",
  },
  {
    id: 4,
    title: "Custom Software Development",
    summary: "Tailor-made apps, dashboards and tools for how you work.",
    description:
      "When off-the-shelf software doesn't fit, I build it around you: web apps, dashboards and internal tools with clean, tested code, designed to be easy to use today and easy to extend as your needs grow.",
    points: [
      "Web apps, dashboards and internal tools",
      "APIs and integrations with the tools you already use",
      "Clean, maintainable code you can grow with",
    ],
    icon: CodeXml,
    relatedIds: [1, 2],
    accent: "yellow",
  },
];
