import type { Metadata } from "next";
import { PageEnd, gradientText } from "@/components/site/page-parts";
import { TextLink } from "@/components/site/text-link";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <header className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 pt-24 text-center sm:pt-32">
        <p className="font-mono text-sm tracking-widest text-neon-yellow uppercase">
          {"// error 404"}
        </p>
        <h1 className="text-5xl leading-[1.04] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">
          This page{" "}
          <span className={cn("inline-block pb-[0.08em]", gradientText)}>
            got lost.
          </span>
        </h1>
        <p className="max-w-xl text-lg text-balance text-muted-foreground">
          The address may have changed, or there was a typo in it. Everything
          else is right where it should be.
        </p>
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
          <TextLink href="/">Back to the home page</TextLink>
          <TextLink href="/projects">See my projects</TextLink>
        </div>
      </header>
      <PageEnd current="" />
    </>
  );
}
