export interface Faq {
  q: string;
  a: string;
  /** Where to read more, shown under the answer. */
  links: { label: string; href: string }[];
}

// Draft copy: replace with your own wording whenever you're ready.
// The answers only promise what the rest of the site already says.
export const FAQS: Faq[] = [
  {
    q: "How much does a website cost?",
    a: "You can pay once or monthly. A website with its domain is a one-time K2,500, or K3,500 with SEO implementation included. Monthly plans are K1,350, K2,100 and K3,050, and include building your website and looking after it. If your project needs something different, we'll talk it through and you'll get a clear quote before any work starts.",
    links: [{ label: "See the pricing", href: "/#pricing" }],
  },
  {
    q: "How long does it take to build?",
    a: "It depends on the size of the project. A landing page is much quicker than a full platform with listings and a dashboard. You get a timeline during planning, and a preview link along the way, so you can watch it come together.",
    links: [{ label: "See how a project runs", href: "/how-i-work" }],
  },
  {
    q: "What's the difference between SEO and AEO?",
    a: "SEO (search engine optimisation) helps your site rank on Google when people search. AEO (answer engine optimisation) helps AI assistants like ChatGPT and Perplexity understand your business, so they quote and recommend you in their answers. More and more people find businesses both ways, and I can help you with either one, on a new site or the one you already have.",
    links: [{ label: "See the SEO + AEO service", href: "/#services" }],
  },
  {
    q: "Will my website show up on Google?",
    a: "That's what SEO is for: the work that helps Google find, read and understand your pages, like clear page titles, structured data and a sitemap. It's included in the K3,500 Website + SEO package and in the Get found and Get ahead monthly plans, but not in the K2,500 website or the Get online plan. No one can honestly guarantee a #1 ranking, but SEO makes a real difference: Victor's Hill Estates reached Google's top 3 for \"real estate companies in Zambia\" 73 days after launch, on a brand-new domain.",
    links: [
      {
        label: "Read the Victor's Hill story",
        href: "/projects/victors-hill-estates",
      },
      { label: "Compare the packages", href: "/#one-time" },
    ],
  },
  {
    q: "Can I update the website myself?",
    a: "Yes, if your site needs it. It can include a simple dashboard for things like listings or blog posts. Summit & Stone Properties, for example, add and manage their own properties. At launch you also get a walkthrough of your site and how to keep it up to date.",
    links: [
      {
        label: "See the Summit & Stone project",
        href: "/projects/summit-stone-properties",
      },
    ],
  },
  {
    q: "Can you improve the website I already have?",
    a: "Yes. Sometimes a site needs a fresh design or a full rebuild, and sometimes it only needs its SEO fixed. Classic Zambia Safaris kept their existing site, and the SEO work alone took their monthly visitors from Google from 132 to 227 in 3 months.",
    links: [
      {
        label: "See the Classic Zambia results",
        href: "/projects/classic-zambia",
      },
    ],
  },
  {
    q: "Can you add AI to my website or business?",
    a: "Yes. That can mean a chatbot that answers customer questions around the clock using your own content, tools that take repetitive tasks off your plate, or smart search over your documents and data, all connected to the way your business already works.",
    links: [{ label: "See all my services", href: "/#services" }],
  },
  {
    q: "Do you take care of the domain and hosting?",
    a: "Yes. Setting up your domain, hosting and HTTPS is part of launch, along with connecting the site to Google Search Console and analytics, so you can see who's visiting from the start.",
    links: [
      { label: "See what happens at launch", href: "/how-i-work#launch" },
    ],
  },
  {
    q: "What do you need from me to get started?",
    a: "Just a conversation about your business and what you want the site to do, plus a few websites you like the look of. Later on you'll share your content, like text, photos and your logo, and give feedback on the previews.",
    links: [
      { label: "See your part in each step", href: "/how-i-work" },
      { label: "Start a project", href: "/#contact" },
    ],
  },
  {
    q: "What happens after my site goes live?",
    a: "If you'd like, I keep going: tracking your rankings and visitors in Google Search Console, fixing issues as they show up and adding new content around what people are searching for, so the site keeps climbing.",
    links: [{ label: "See how I help sites grow", href: "/how-i-work#grow" }],
  },
];
