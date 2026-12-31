import { PenLine } from "lucide-react";
import { PageEnd, PageHero } from "@/components/site/page-parts";
import { Reveal } from "@/components/site/reveal";
import { TextLink } from "@/components/site/text-link";
import { pageMetadata } from "@/lib/site";
import { POSTS } from "./posts";

export const metadata = {
  ...pageMetadata({
    title: "Blog",
    description:
      "Articles on websites, software, SEO and AI by Alexander Shamil Mondoka.",
    path: "/blog",
  }),
  ...(POSTS.length === 0 && { robots: { index: false, follow: true } }),
};

export default function BlogPage() {
  return (
    <>
      <PageHero name="Blog" path="/blog" lead="Notes from" accent="the build.">
        Articles on websites, software, SEO and AI, written for business owners.
      </PageHero>

      <div className="mx-auto max-w-3xl px-6">
        {/* TODO: list POSTS here once the first article is written. */}
        <Reveal
          blur={14}
          y={32}
          className="flex flex-col items-center gap-5 rounded-2xl border border-dashed border-primary/30 bg-card/25 px-6 py-16 text-center"
        >
          <span className="grid size-14 place-items-center rounded-lg border border-primary/40 bg-primary/10 text-primary shadow-[0_0_28px] shadow-primary/30">
            <PenLine className="size-6" />
          </span>
          <h2 className="text-2xl font-bold tracking-tight">
            First posts are on the way
          </h2>
          <p className="max-w-md text-muted-foreground">
            Nothing here yet. Until then, the projects show the work, and the
            numbers behind it.
          </p>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
            <TextLink href="/projects">See my projects</TextLink>
            <TextLink href="/#faq">Read the FAQ</TextLink>
          </div>
        </Reveal>
      </div>

      <PageEnd current="/blog" />
    </>
  );
}
