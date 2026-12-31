/**
 * The main menu. Services, Pricing and Contact are sections of the home page;
 * the rest are pages of their own.
 */
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/#services" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "How I work", href: "/how-i-work" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/#contact" },
] as const;

/** Where to go next, shown at the bottom of every page. */
export const EXPLORE_LINKS = [
  {
    label: "Projects",
    href: "/projects",
    text: "Real websites for real businesses, with the numbers behind them.",
    accent: "primary",
  },
  {
    label: "Services",
    href: "/#services",
    text: "Websites, AI integration, SEO + AEO and custom software.",
    accent: "orange",
  },
  {
    label: "How I work",
    href: "/how-i-work",
    text: "Five clear steps, from first chat to launch and beyond.",
    accent: "red",
  },
  {
    label: "Pricing",
    href: "/#pricing",
    text: "Pay monthly or once. Every price is on the page.",
    accent: "yellow",
  },
  {
    label: "About",
    href: "/about",
    text: "Who you'd be working with, and how I think about the work.",
    accent: "primary",
  },
  {
    label: "FAQ",
    href: "/#faq",
    text: "The questions clients usually ask before we start.",
    accent: "orange",
  },
  {
    label: "Blog",
    href: "/blog",
    text: "Articles on websites, SEO and AI. First posts coming soon.",
    accent: "red",
  },
] as const;
