import Link from "next/link";
import { CONTACT } from "@/components/site/contact-data";
import { CopyrightYear } from "@/components/site/copyright-year";
import { Logo } from "@/components/site/logo";
import { NAV_LINKS } from "@/components/site/nav";
import { PROJECTS, projectHref } from "@/components/site/projects-data";
import { Reveal } from "@/components/site/reveal";
import { SERVICES } from "@/components/site/services-data";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  WhatsAppIcon,
} from "@/components/site/social-icons";
import { cn } from "@/lib/utils";

// Each icon lights up in its own accent on hover.
const SOCIALS = [
  {
    label: "Facebook",
    href: CONTACT.facebook,
    icon: FacebookIcon,
    hover:
      "hover:border-primary/60 hover:bg-primary/10 hover:text-primary hover:shadow-primary/30",
  },
  {
    label: "Instagram",
    href: CONTACT.instagram,
    icon: InstagramIcon,
    hover:
      "hover:border-neon-orange/60 hover:bg-neon-orange/10 hover:text-neon-orange hover:shadow-neon-orange/30",
  },
  {
    label: "WhatsApp",
    href: CONTACT.whatsapp,
    icon: WhatsAppIcon,
    hover:
      "hover:border-neon-yellow/60 hover:bg-neon-yellow/10 hover:text-neon-yellow hover:shadow-neon-yellow/30",
  },
  {
    label: "LinkedIn",
    href: CONTACT.linkedin,
    icon: LinkedInIcon,
    hover:
      "hover:border-neon-red/60 hover:bg-neon-red/10 hover:text-neon-red hover:shadow-neon-red/30",
  },
];

const socialTile =
  "grid size-11 place-items-center rounded-md border border-border bg-card/40 text-muted-foreground";

const COLUMNS = [
  {
    title: "Explore",
    links: [...NAV_LINKS, { label: "FAQ", href: "/#faq" }],
  },
  {
    title: "Services",
    links: SERVICES.map((service) => ({
      label: service.title,
      href: "/#services",
    })),
  },
  {
    title: "Projects",
    links: PROJECTS.map((project) => ({
      label: project.name,
      href: projectHref(project),
    })),
  },
];

const heading = "font-mono text-xs tracking-widest text-neon-yellow uppercase";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-8 gap-y-10 px-6 py-14 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1.2fr_1.3fr] lg:gap-x-10">
        <Reveal className="col-span-full space-y-5 lg:col-span-1" margin="0px">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Web development, software, SEO and AEO from Lusaka, Zambia. Built by{" "}
            <Link
              href="/about"
              className="text-foreground/85 underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              Alexander Shamil Mondoka
            </Link>
            .
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/#contact"
              className="inline-flex items-center rounded-md border border-primary/50 px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Start a project
            </Link>
            <a
              href={`mailto:${CONTACT.email}`}
              className="tap text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              Email
            </a>
          </div>
          <ul className="flex gap-3">
            {SOCIALS.map(({ label, href, icon: Icon, hover }) => (
              <li key={label}>
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className={cn(
                      socialTile,
                      "transition-[color,background-color,border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:shadow-[0_0_24px]",
                      hover,
                    )}
                  >
                    <Icon className="size-[18px]" />
                  </a>
                ) : (
                  // No link yet, so it's there to see but not to click.
                  <span
                    role="img"
                    aria-label={`${label}, coming soon`}
                    title={`${label}, coming soon`}
                    className={cn(socialTile, "opacity-60")}
                  >
                    <Icon className="size-[18px]" />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Reveal>

        {COLUMNS.map((column, i) => (
          <Reveal
            key={column.title}
            delay={0.1 * (i + 1)}
            margin="0px"
            // On phones the longest list fills the left side by itself.
            className={i === 0 ? "max-sm:row-span-2" : undefined}
          >
            <nav aria-label={`Footer: ${column.title}`} className="space-y-4">
              <h2 className={heading}>{column.title}</h2>
              <ul className="space-y-0.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="block py-1.5 text-sm text-muted-foreground transition-colors hover:text-primary pointer-coarse:py-2"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>
            © <CopyrightYear /> CTRL+ALT SHAMIL. All rights reserved.
          </p>
          <p className="font-mono">
            <span className="text-primary">&gt;</span> built with Next.js &amp;
            Animate UI
          </p>
        </div>
      </div>
    </footer>
  );
}
