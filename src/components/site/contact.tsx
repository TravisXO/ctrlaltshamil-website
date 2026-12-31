"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { Reveal, RevealWords } from "@/components/site/reveal";
import {
  PIN_QUERY,
  Scrub,
  useMediaQuery,
  useSceneIntro,
} from "@/components/site/scroll-scene";
import { ContactForm } from "@/components/site/contact-form";
import { CONTACT } from "@/components/site/contact-data";
import { WhatsAppIcon } from "@/components/site/social-icons";
import { cn } from "@/lib/utils";

const gradientText =
  "bg-gradient-to-r from-primary via-neon-orange to-neon-yellow bg-clip-text text-transparent";

const SUB = `Tell me about your business and what you need. I'll reply within ${CONTACT.replyTime}.`;

/**
 * The pinned opener: a big "Got an idea? Let's build it." scrubs in with the
 * scroll, holds, then blurs away as it makes room for the form.
 */
function PinnedIntro() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 64px", "end end"],
  });
  const intro = useSceneIntro(ref, 0.4);
  // Fades while it scrolls off, not before, so the screen is never empty.
  const { scrollYProgress: exit } = useScroll({
    target: ref,
    offset: ["end end", "end start"],
  });
  const outOpacity = useTransform(exit, [0.1, 0.6], [1, 0]);
  const outScale = useTransform(exit, [0.1, 0.6], [1, 0.94]);
  const outFilter = useTransform(exit, [0.1, 0.6], ["blur(0px)", "blur(10px)"]);
  const hintOpacity = useTransform(
    scrollYProgress,
    [0.1, 0.25, 0.85, 1],
    [0, 1, 1, 0],
  );

  return (
    <section ref={ref} aria-label="Contact" className="relative h-[160svh]">
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col items-center justify-center overflow-clip px-6">
        <motion.div
          style={{ opacity: outOpacity, scale: outScale, filter: outFilter }}
          className="flex max-w-5xl flex-col items-center gap-6 text-center"
        >
          <Scrub
            as="p"
            progress={intro}
            range={[0, 0.1]}
            className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
          >
            {"// contact"}
          </Scrub>
          <h2 className="text-6xl leading-[0.95] font-extrabold tracking-tight text-balance lg:text-8xl short:text-7xl">
            <Scrub
              as="span"
              progress={intro}
              range={[0.05, 0.2]}
              className="block"
            >
              Got an idea?
            </Scrub>
            <Scrub
              as="span"
              progress={intro}
              range={[0.14, 0.3]}
              className={cn("inline-block pb-[0.1em]", gradientText)}
            >
              Let&apos;s build it.
            </Scrub>
          </h2>
          <Scrub
            as="p"
            progress={intro}
            range={[0.26, 0.4]}
            className="max-w-xl text-lg text-balance text-muted-foreground lg:text-xl"
          >
            {SUB}
          </Scrub>
        </motion.div>

        <motion.div
          aria-hidden
          style={{ opacity: hintOpacity }}
          className="absolute bottom-8 flex flex-col items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase"
        >
          Start here
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="size-4" />
          </motion.span>
        </motion.div>
      </div>
    </section>
  );
}

/** Phones, short screens and reduced motion: the opener, not pinned. */
function StackedIntro() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-6 pt-24 text-center sm:pt-32">
      <Reveal
        as="p"
        className="font-mono text-sm tracking-widest text-neon-yellow uppercase"
      >
        {"// contact"}
      </Reveal>
      <h2 className="text-5xl leading-[1] font-extrabold tracking-tight text-balance">
        <RevealWords text="Got an idea?" delay={0.1} />{" "}
        <Reveal
          as="span"
          delay={0.35}
          blur={12}
          y={24}
          className={cn("inline-block pb-[0.08em]", gradientText)}
        >
          Let&apos;s build it.
        </Reveal>
      </h2>
      <Reveal
        as="p"
        delay={0.5}
        className="text-lg text-balance text-muted-foreground"
      >
        {SUB}
      </Reveal>
    </div>
  );
}

/** Email, with a button that copies the address. */
function EmailCard() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the address is still there to select.
    }
  };

  return (
    <DetailCard icon={Mail} label="Email">
      <div className="flex items-center justify-between gap-3">
        <a
          href={`mailto:${CONTACT.email}`}
          className="font-semibold wrap-anywhere max-sm:text-sm text-foreground transition-colors hover:text-primary"
        >
          {CONTACT.email}
        </a>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Email address copied" : "Copy email address"}
          className="tap grid size-8 shrink-0 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
        >
          {copied ? (
            <Check className="size-3.5 text-primary" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
      </div>
    </DetailCard>
  );
}

function DetailCard({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Mail;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="group flex items-start gap-4 rounded-xl border border-border/60 bg-card/30 p-4 backdrop-blur-sm transition-colors hover:border-primary/30">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="mb-0.5 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
          {label}
        </p>
        {children}
      </div>
    </div>
  );
}

/** How else to reach me, beside the form. */
function ContactDetails() {
  return (
    <div className="flex flex-col gap-3 sm:max-lg:grid sm:max-lg:grid-cols-2">
      <Reveal>
        <EmailCard />
      </Reveal>
      <Reveal delay={0.08} className="sm:max-lg:row-span-2">
        <DetailCard icon={Phone} label="Phone & WhatsApp">
          <a
            href={`tel:${CONTACT.phone}`}
            className="font-semibold text-foreground transition-colors hover:text-primary"
          >
            {CONTACT.phoneDisplay}
          </a>
          <a
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="group/wa mt-3 flex items-center justify-center gap-2 rounded-md border border-[#25D366]/40 bg-[#25D366]/10 px-3 py-2.5 text-sm font-semibold text-foreground transition-[border-color,background-color,box-shadow] hover:border-[#25D366]/70 hover:bg-[#25D366]/15 hover:shadow-[0_0_24px] hover:shadow-[#25D366]/25"
          >
            <WhatsAppIcon className="size-4 text-[#25D366]" />
            Chat on WhatsApp
            <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover/wa:translate-x-0.5 group-hover/wa:-translate-y-0.5" />
          </a>
        </DetailCard>
      </Reveal>
      <Reveal delay={0.16}>
        <DetailCard icon={MapPin} label="Based in">
          <p className="font-semibold text-foreground">{CONTACT.location}</p>
          <p className="text-sm text-muted-foreground">
            {CONTACT.timezone} · working with clients anywhere online
          </p>
        </DetailCard>
      </Reveal>
      <Reveal delay={0.24} className="mt-2 flex gap-3">
        {[
          { label: "GitHub", href: CONTACT.github },
          { label: "LinkedIn", href: CONTACT.linkedin },
        ].map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex flex-1 items-center justify-between gap-2 rounded-xl border border-border/60 bg-card/30 px-4 py-3 text-sm font-semibold backdrop-blur-sm transition-colors hover:border-primary/40"
          >
            {link.label}
            <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
          </a>
        ))}
      </Reveal>
      <Reveal
        delay={0.32}
        className="mt-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase"
      >
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/70" />
          <span className="relative inline-flex size-2 rounded-full bg-primary" />
        </span>
        Replies within {CONTACT.replyTime}
      </Reveal>
    </div>
  );
}

export function Contact() {
  const reduce = useShouldReduceMotion();
  const pin = useMediaQuery(PIN_QUERY);

  return (
    <>
      {pin && !reduce ? <PinnedIntro /> : <StackedIntro />}
      {/* Every "Let's talk" and "Start a project" button lands here. */}
      <section
        id="contact"
        aria-label="Send me a message"
        className="relative pt-16 pb-24 sm:pb-32"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:gap-12">
          {/* On phones the form comes first; the details follow it. */}
          <div className="order-last lg:order-none lg:col-span-5">
            <ContactDetails />
          </div>
          <Reveal blur={14} y={40} delay={0.1} className="lg:col-span-7">
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
