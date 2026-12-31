import { Hero } from "@/components/site/hero";
import { Services } from "@/components/site/services";
import { Results } from "@/components/site/results";
import { Projects } from "@/components/site/projects";
import { About } from "@/components/site/about";
import { Process } from "@/components/site/process";
import { Pricing } from "@/components/site/pricing";
import { Faq } from "@/components/site/faq";
import { FAQS } from "@/components/site/faq-data";
import { Contact } from "@/components/site/contact";
import { JsonLd } from "@/components/site/structured-data";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Web Developer & SEO in Lusaka, Zambia",
  description:
    "Websites, software, AI integration and SEO for businesses in Zambia, by Alexander Shamil Mondoka. Websites from K2,500 once, or K1,350 a month.",
  path: "/",
});

// Tells Google and AI assistants these are questions with answers, so they
// can show and quote them directly.
const faqJsonLd = {
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function Home() {
  return (
    <>
      {/* Hero stays first: Next.js scrolls to the first element for Home links. */}
      <Hero />
      <Services />
      <Results />
      <Projects />
      <About />
      <Process />
      <Pricing />
      <Faq />
      <Contact />
      <JsonLd data={faqJsonLd} />
    </>
  );
}
