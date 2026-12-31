export type Accent = "primary" | "orange" | "red" | "yellow";

export interface PlanItem {
  /** Short line on the card. */
  label: string;
  /** The same thing explained to someone who's never had a website. */
  plain: string;
}

export interface Plan {
  id: string;
  name: string;
  /** In kwacha. */
  price: number;
  billing: "monthly" | "once";
  accent: Accent;
  /** Who it's for, in one line under the price. */
  summary: string;
  features: PlanItem[];
  /** What isn't included, or what to expect. Shown in the pop-up. */
  goodToKnow: string;
  /** A small tag on the card, e.g. "Recommended". */
  tag?: string;
}

// Draft names and details: check them against what you want to offer.
export const MONTHLY_PLANS: Plan[] = [
  {
    id: "monthly-1",
    name: "Get online",
    price: 1350,
    billing: "monthly",
    accent: "primary",
    summary: "A website for your business, built and looked after for you.",
    features: [
      {
        label: "A website built for you",
        plain:
          "I design and build it around your business, and it works on phones, tablets and computers.",
      },
      {
        label: "Your own web address",
        plain:
          "Also called a domain. It's what people type to find you, like yourbusiness.com.",
      },
      {
        label: "Kept online for you",
        plain:
          "A website has to be stored on a computer that's always switched on, which is called hosting. I set that up and look after it.",
      },
      {
        label: "Problems fixed",
        plain:
          "If something stops working, tell me and I'll sort it out. You don't need to know anything technical.",
      },
      {
        label: "Small updates each month",
        plain:
          "New phone number, price or photo? Send it to me and I'll change it on your site.",
      },
    ],
    goodToKnow:
      "This plan gets you online and keeps you there. Work to help you show up on Google starts with the Get found plan.",
  },
  {
    id: "monthly-2",
    name: "Get found",
    price: 2100,
    billing: "monthly",
    accent: "orange",
    summary: "For when you want new customers to find you on Google.",
    features: [
      {
        label: "Everything in Get online",
        plain:
          "Your website, web address, hosting, fixes and small monthly updates.",
      },
      {
        label: "Set up to show on Google",
        plain:
          "This is called SEO. It helps Google understand what you do, so it can show your site to people searching for it.",
      },
      {
        label: "A Google check every month",
        plain:
          "I look at how your site is doing on Google and fix any problems I find.",
      },
      {
        label: "See who's visiting",
        plain:
          "Find out how many people visit your site and what they searched for to get there.",
      },
      {
        label: "A monthly summary",
        plain:
          "A short message in everyday words: what I did, what changed and what's next.",
      },
    ],
    goodToKnow:
      "Google takes time, so expect progress over months rather than days. No one can honestly promise you the number 1 spot.",
  },
  {
    id: "monthly-3",
    name: "Get ahead",
    price: 3050,
    billing: "monthly",
    accent: "yellow",
    summary: "For when you want your website to keep growing every month.",
    features: [
      {
        label: "Everything in Get found",
        plain:
          "Your website and its upkeep, plus the Google work, visitor numbers and monthly summary.",
      },
      {
        label: "New content every month",
        plain:
          "Fresh pages or articles that answer the questions your customers are already typing into Google.",
      },
      {
        label: "Ready for AI assistants",
        plain:
          "People now ask tools like ChatGPT for recommendations. I write and arrange your pages so those tools can understand your business.",
      },
      {
        label: "Pages improved as we learn",
        plain:
          "I look at which pages bring people in and which don't, then improve the weaker ones.",
      },
    ],
    goodToKnow:
      "Google and AI assistants decide for themselves who they show. This plan gives you a better chance, not a guarantee.",
  },
];

export const ONE_TIME_PLANS: Plan[] = [
  {
    id: "once-website",
    name: "Website",
    price: 2500,
    billing: "once",
    accent: "primary",
    summary: "A finished website with its own address, paid for once.",
    features: [
      {
        label: "A website built for you",
        plain:
          "I design and build it around your business, and it works on phones, tablets and computers.",
      },
      {
        label: "Your own web address",
        plain:
          "Also called a domain. It's what people type to find you, like yourbusiness.com.",
      },
      {
        label: "Put online for you",
        plain:
          "I do the technical setup, including the secure connection that keeps visitors' information safe.",
      },
      {
        label: "Shown how it works",
        plain:
          "When it's finished I walk you through your site and how to keep it up to date.",
      },
    ],
    goodToKnow:
      "SEO, the work that helps you show up on Google, isn't part of this package. Neither are monthly updates.",
  },
  {
    id: "once-website-seo",
    name: "Website + SEO",
    price: 3500,
    billing: "once",
    accent: "orange",
    summary: "The same website, also set up to be found on Google.",
    features: [
      {
        label: "Everything in Website",
        plain:
          "Your website, web address, setup and a walkthrough when it's finished.",
      },
      {
        label: "Set up to show on Google",
        plain:
          "This is called SEO. It helps Google understand what you do, so it can show your site to people searching for it.",
      },
      {
        label: "Clear titles for Google",
        plain:
          "The headline people see in search results, written so they know what you offer before they click.",
      },
      {
        label: "A map of your site for Google",
        plain:
          "Also called a sitemap. It's a list of your pages that helps Google find them all.",
      },
    ],
    goodToKnow:
      "The SEO is done once, when your site is built. For ongoing Google work every month, look at the Get found plan.",
  },
];

/** Tailwind classes for each accent. */
export const PLAN_ACCENT: Record<
  Accent,
  { text: string; line: string; glow: string; tile: string; hover: string }
> = {
  primary: {
    text: "text-primary",
    line: "via-primary",
    glow: "bg-primary",
    tile: "border-primary/40 bg-primary/10 text-primary",
    hover: "hover:border-primary/50",
  },
  orange: {
    text: "text-neon-orange",
    line: "via-neon-orange",
    glow: "bg-neon-orange",
    tile: "border-neon-orange/40 bg-neon-orange/10 text-neon-orange",
    hover: "hover:border-neon-orange/50",
  },
  red: {
    text: "text-neon-red",
    line: "via-neon-red",
    glow: "bg-neon-red",
    tile: "border-neon-red/40 bg-neon-red/10 text-neon-red",
    hover: "hover:border-neon-red/50",
  },
  yellow: {
    text: "text-neon-yellow",
    line: "via-neon-yellow",
    glow: "bg-neon-yellow",
    tile: "border-neon-yellow/40 bg-neon-yellow/10 text-neon-yellow",
    hover: "hover:border-neon-yellow/50",
  },
};

/** 1350 → "K1,350" */
export const kwacha = (amount: number) => `K${amount.toLocaleString("en-US")}`;

export const perLabel = (plan: Plan) =>
  plan.billing === "monthly" ? "per month" : "one-time";

/** Sent by a plan's button so the contact form knows which plan was picked. */
export const PLAN_EVENT = "site:choose-plan";

/** Starts the contact form's message off with this plan. */
export function choosePlan(plan: Plan) {
  window.dispatchEvent(
    new CustomEvent(PLAN_EVENT, {
      detail: `I'm interested in the ${plan.name} ${plan.billing === "monthly" ? "plan" : "package"} (${kwacha(plan.price)} ${perLabel(plan)}).`,
    }),
  );
}
