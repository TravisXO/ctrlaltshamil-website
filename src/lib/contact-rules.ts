// Shared by the form (src/components/site/contact-form.tsx) and the
// Cloudflare function that sends it (functions/api/contact.ts).
// Relative imports only, so Cloudflare can bundle it too.
import { SERVICE_OPTIONS } from "../components/site/contact-data";

export type ContactField = "name" | "email" | "message";

export interface ContactState {
  status: "idle" | "success" | "error";
  /** Shown above the form when sending fails. */
  message?: string;
  fieldErrors?: Partial<Record<ContactField, string>>;
}

export interface ContactMessage {
  name: string;
  email: string;
  service: string;
  message: string;
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** What's wrong with a message, field by field. Empty when it's fine. */
export function checkContact(values: Omit<ContactMessage, "service">) {
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();
  const errors: Partial<Record<ContactField, string>> = {};
  if (name.length < 2) errors.name = "Please tell me your name.";
  else if (name.length > 100) errors.name = "That name is a bit long.";
  if (!EMAIL.test(email) || email.length > 200)
    errors.email = "Please enter a valid email address.";
  if (message.length < 10)
    errors.message = "Tell me a little more (at least 10 characters).";
  else if (message.length > 5000)
    errors.message = "Please keep it under 5,000 characters.";
  return errors;
}

/** One of the form's services, or "Not specified". */
export function knownService(value: string) {
  return (SERVICE_OPTIONS as readonly string[]).includes(value)
    ? value
    : "Not specified";
}
