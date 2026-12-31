"use client";

import {
  motion,
  useScroll,
  useTransform,
  type HTMLMotionProps,
} from "motion/react";
import {
  ease,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion";
import { cn } from "@/lib/utils";

/*
  Shared "load and appear" motion, modelled on the Animate UI homepage:
  everything starts invisible, blurred and a little low, then eases in.
  Reduced motion falls back to a plain fade.
*/

type Tag = "div" | "span" | "p" | "h1" | "h2" | "h3" | "ul" | "li";

interface RevealProps extends Omit<
  HTMLMotionProps<"div">,
  "initial" | "animate" | "whileInView" | "transition" | "viewport"
> {
  as?: Tag;
  /** Seconds to wait before starting. */
  delay?: number;
  /** "view" plays when scrolled into view, "mount" plays on page load. */
  trigger?: "view" | "mount";
  /** How far from the edge of the screen before it plays (view only). */
  margin?: string;
  /** Starting offset in px (positive = starts lower). */
  y?: number;
  /** Starting blur in px. */
  blur?: number;
}

export function Reveal({ trigger = "view", margin, ...props }: RevealProps) {
  if (trigger === "mount") return <Arrive {...props} />;
  return <InView margin={margin} {...props} />;
}

/** On page load. */
function Arrive({
  as = "div",
  delay = 0,
  y = 20,
  blur = 10,
  className,
  style,
  children,
  ...props
}: Omit<RevealProps, "trigger" | "margin">) {
  const Component = as as React.ElementType;
  return (
    <Component
      className={cn("arrive", className)}
      style={{
        "--wait": `${delay}s`,
        "--rise": `${y}px`,
        "--blur": `${blur}px`,
        ...style,
      }}
      {...props}
    >
      {children}
    </Component>
  );
}

/** When it scrolls into view. */
function InView({
  as = "div",
  delay = 0,
  margin = "-80px",
  y = 20,
  blur = 10,
  children,
  ...props
}: Omit<RevealProps, "trigger">) {
  const reduce = useShouldReduceMotion();

  // Springs can overshoot, and a negative blur is invalid, so the blur and
  // opacity use an eased tween while only the movement uses a spring.
  const transition = useTempoTransition({
    delay,
    opacity: { duration: 0.8, ease: ease.out, delay },
    filter: { duration: 0.8, ease: ease.out, delay },
    y: { type: "spring", stiffness: 120, damping: 20, delay },
  } as const);

  const hidden = reduce
    ? { opacity: 0 }
    : { opacity: 0, filter: `blur(${blur}px)`, y };
  const shown = reduce
    ? { opacity: 1 }
    : { opacity: 1, filter: "blur(0px)", y: 0 };

  const Component = motion[as] as typeof motion.div;

  return (
    <Component
      initial={hidden}
      whileInView={shown}
      viewport={{ once: true, margin }}
      transition={transition}
      {...props}
    >
      {children}
    </Component>
  );
}

interface RevealWordsProps {
  text: string;
  className?: string;
  as?: Tag;
  delay?: number;
  /** Seconds between each word. */
  stagger?: number;
  trigger?: "view" | "mount";
}

/** Headline that blurs in word by word, like the Animate UI hero. */
export function RevealWords({
  text,
  className,
  as = "span",
  delay = 0,
  stagger = 0.07,
  trigger = "view",
}: RevealWordsProps) {
  const words = text.split(" ");
  const Wrapper = as;

  return (
    <Wrapper className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <Reveal
            key={`${word}-${i}`}
            as="span"
            trigger={trigger}
            delay={delay + i * stagger}
            blur={12}
            y={24}
            className="inline-block"
          >
            {word}
            {i < words.length - 1 ? " " : ""}
          </Reveal>
        ))}
      </span>
    </Wrapper>
  );
}

/**
 * Wraps content that should drift up, blur and fade away as you scroll past it,
 * so the next section feels like it takes over (the Animate UI scene hand-off).
 */
export function ScrollOut({
  children,
  className,
  distance = 520,
}: {
  children: React.ReactNode;
  className?: string;
  /** Scroll distance in px over which the content fades out. */
  distance?: number;
}) {
  const reduce = useShouldReduceMotion();
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, distance * 0.85], [1, 0]);
  const y = useTransform(scrollY, [0, distance], [0, -70]);
  const scale = useTransform(scrollY, [0, distance], [1, 0.96]);
  const filter = useTransform(
    scrollY,
    [0, distance],
    ["blur(0px)", "blur(10px)"],
  );

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div style={{ opacity, y, scale, filter }} className={cn(className)}>
      {children}
    </motion.div>
  );
}
