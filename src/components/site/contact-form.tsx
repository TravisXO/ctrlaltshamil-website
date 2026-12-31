"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Check, Loader2, Send } from "lucide-react";
import { CONTACT, SERVICE_OPTIONS } from "@/components/site/contact-data";
import { PLAN_EVENT } from "@/components/site/pricing-data";
import {
  checkContact,
  type ContactField,
  type ContactState,
} from "@/lib/contact-rules";
import { cn } from "@/lib/utils";
const ease = [0.23, 1, 0.32, 1] as const;

const fieldBase =
  "w-full rounded-md border bg-background/50 px-4 text-[15px] text-foreground placeholder:text-muted-foreground/60 outline-none transition-[border-color,box-shadow] duration-200 focus:border-primary/60 focus:ring-2 focus:ring-primary/20";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase"
      >
        {label}
      </label>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease }}
            className="text-xs text-neon-red"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Small keycap, like the ones in the logo. */
function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[10px] text-foreground/80">
      {children}
    </kbd>
  );
}

/**
 * The contact form, styled as a message window. It checks itself before
 * sending, sends to /api/contact (functions/api/contact.ts) and swaps to a
 * thank-you once sent.
 */
export function ContactForm() {
  const [state, setState] = useState<ContactState>({ status: "idle" });
  const [pending, setPending] = useState(false);
  const [values, setValues] = useState({
    name: "",
    email: "",
    service: "",
    message: "",
  });
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>(
    {},
  );
  const [sent, setSent] = useState<{ name: string; email: string } | null>(
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  // A plan picked in Pricing starts the message off, unless the visitor has
  // already written their own.
  const planLine = useRef("");
  useEffect(() => {
    const onPlan = (e: Event) => {
      const line = (e as CustomEvent<string>).detail;
      const previous = planLine.current;
      planLine.current = line;
      setSent(null);
      setValues((v) =>
        v.message === "" || v.message === previous
          ? { ...v, message: line }
          : v,
      );
    };
    window.addEventListener(PLAN_EVENT, onPlan);
    return () => window.removeEventListener(PLAN_EVENT, onPlan);
  }, []);

  const set =
    (key: keyof typeof values) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      if (key in errors)
        setErrors((current) => ({ ...current, [key]: undefined }));
    };

  // Check the obvious mistakes here, then send.
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget;
    const next = checkContact(values);
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setPending(true);
    let answer: ContactState;
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        body: new FormData(form),
      });
      answer = await response.json();
    } catch {
      answer = { status: "error", message: "Your message couldn't be sent." };
    }
    setPending(false);
    setState(answer);
    if (answer.status === "success") {
      setSent({ name: values.name, email: values.email });
      setValues({ name: "", email: "", service: "", message: "" });
      setErrors({});
      setState({ status: "idle" });
    } else if (answer.fieldErrors) {
      setErrors(answer.fieldErrors);
    }
  };

  const describedBy = (field: ContactField) =>
    errors[field] ? `contact-${field}-error` : undefined;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card/60 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl">
      {/* Accent light */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-24 size-80 rounded-full bg-primary/20 blur-[100px]"
      />

      {/* Window bar */}
      <div className="relative flex items-center gap-3 border-b border-border px-5 py-3">
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-[3px] bg-neon-red/70" />
          <span className="size-2.5 rounded-[3px] bg-neon-yellow/70" />
          <span className="size-2.5 rounded-[3px] bg-primary/70" />
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          new-project.msg
        </span>
        <span className="ml-auto hidden items-center gap-1.5 font-mono text-[10px] tracking-widest text-muted-foreground uppercase sm:flex">
          <Key>Ctrl</Key>+<Key>Enter</Key> to send
        </span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div
            key="sent"
            ref={doneRef}
            tabIndex={-1}
            role="status"
            initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.45, ease }}
            className="relative flex min-h-[28rem] flex-col items-center justify-center gap-5 px-6 py-14 text-center outline-none"
          >
            <motion.span
              initial={{ scale: 0.4, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="grid size-16 place-items-center rounded-2xl border border-primary/50 bg-primary/15 text-primary shadow-[0_0_40px] shadow-primary/40"
            >
              <Check className="size-7" strokeWidth={2.5} />
            </motion.span>
            <h3 className="text-3xl font-extrabold tracking-tight">
              Message sent.
            </h3>
            <p className="max-w-sm text-balance text-muted-foreground">
              Thanks{sent.name ? `, ${sent.name.split(" ")[0]}` : ""}! I&apos;ll
              get back to you within {CONTACT.replyTime}
              {sent.email ? ` at ${sent.email}` : ""}.
            </p>
            <button
              type="button"
              onClick={() => setSent(null)}
              className="mt-2 rounded-md border border-border px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              Send another message
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            onSubmit={onSubmit}
            noValidate
            initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.4, ease }}
            className="relative grid grid-cols-1 gap-5 p-5 sm:p-8"
          >
            {/* A trap for spam bots: hidden from people and screen readers. */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px">
              <label>
                Company
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </label>
            </div>

            <AnimatePresence initial={false}>
              {state.status === "error" && state.message && (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="flex gap-3 rounded-md border border-neon-red/40 bg-neon-red/10 p-4 text-sm">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-neon-red" />
                    <p className="text-foreground/90">
                      {state.message} Please email me directly at{" "}
                      <a
                        href={`mailto:${CONTACT.email}`}
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        {CONTACT.email}
                      </a>{" "}
                      or{" "}
                      <a
                        href={CONTACT.whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        message me on WhatsApp
                      </a>
                      .
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field id="contact-name" label="Your name" error={errors.name}>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Banda"
                  value={values.name}
                  onChange={set("name")}
                  aria-invalid={!!errors.name}
                  aria-describedby={describedBy("name")}
                  className={cn(
                    fieldBase,
                    "h-12",
                    errors.name ? "border-neon-red/60" : "border-border",
                  )}
                />
              </Field>
              <Field id="contact-email" label="Email" error={errors.email}>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={values.email}
                  onChange={set("email")}
                  aria-invalid={!!errors.email}
                  aria-describedby={describedBy("email")}
                  className={cn(
                    fieldBase,
                    "h-12",
                    errors.email ? "border-neon-red/60" : "border-border",
                  )}
                />
              </Field>
            </div>

            <fieldset className="flex min-w-0 flex-col gap-2">
              <legend className="mb-2 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                What do you need?
              </legend>
              <div className="flex flex-wrap gap-2">
                {SERVICE_OPTIONS.map((option) => (
                  <label
                    key={option}
                    className="cursor-pointer rounded-md border border-border bg-background/40 px-3.5 py-2 text-sm text-muted-foreground transition-colors select-none pointer-coarse:py-2.5 hover:border-primary/40 hover:text-foreground has-checked:border-primary/60 has-checked:bg-primary/15 has-checked:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-primary/50"
                  >
                    <input
                      type="radio"
                      name="service"
                      value={option}
                      checked={values.service === option}
                      onChange={() =>
                        setValues((v) => ({ ...v, service: option }))
                      }
                      className="sr-only"
                    />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>

            <Field
              id="contact-message"
              label="About your project"
              error={errors.message}
            >
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                placeholder="What's the business, what should the site or app do, and is there a deadline?"
                value={values.message}
                onChange={set("message")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    formRef.current?.requestSubmit();
                  }
                }}
                aria-invalid={!!errors.message}
                aria-describedby={describedBy("message")}
                className={cn(
                  fieldBase,
                  "min-h-36 resize-y py-3 leading-relaxed",
                  errors.message ? "border-neon-red/60" : "border-border",
                )}
              />
            </Field>

            <div className="flex flex-col-reverse items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-center text-xs text-muted-foreground sm:text-left">
                I reply within {CONTACT.replyTime}. Your details are only used
                to answer you.
              </p>
              <button
                type="submit"
                disabled={pending}
                className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-7 py-3.5 whitespace-nowrap text-sm font-semibold text-primary-foreground shadow-[0_0_32px] shadow-primary/40 transition-shadow hover:shadow-[0_0_44px] hover:shadow-primary/60 disabled:cursor-wait disabled:opacity-80"
              >
                {pending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    Send message
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
