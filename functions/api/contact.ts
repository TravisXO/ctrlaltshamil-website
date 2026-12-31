// Cloudflare Pages Function: receives the contact form at /api/contact and
// emails it to you through Resend (https://resend.com).
//
// Set these in Cloudflare (your Pages project → Settings → Variables and
// Secrets), or in .dev.vars to try it on your computer:
//   RESEND_API_KEY      as a secret
//   CONTACT_TO_EMAIL    the inbox that receives messages
//   CONTACT_FROM_EMAIL  the sender, on a domain verified in Resend
import {
  checkContact,
  knownService,
  type ContactState,
} from "../../src/lib/contact-rules";

interface Env {
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}

const reply = (state: ContactState, status = 200) =>
  Response.json(state, { status });

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export async function onRequestPost({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(
      { status: "error", message: "Your message couldn't be sent." },
      400,
    );
  }
  const field = (key: string) => String(form.get(key) ?? "").trim();
  const name = field("name");
  const email = field("email");
  const message = field("message");
  const service = knownService(field("service"));

  // Spam bots fill in every field, including this one people never see.
  // Pretend it worked so they don't try again.
  if (field("company")) return reply({ status: "success" });

  const fieldErrors = checkContact({ name, email, message });
  if (Object.keys(fieldErrors).length)
    return reply({ status: "error", fieldErrors }, 422);

  const {
    RESEND_API_KEY: apiKey,
    CONTACT_TO_EMAIL: to,
    CONTACT_FROM_EMAIL: from,
  } = env;
  if (!apiKey || !to || !from) {
    console.error(
      "Contact form: set RESEND_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL to send messages.",
    );
    return reply(
      { status: "error", message: "The form can't send messages right now." },
      503,
    );
  }

  // No line breaks in the subject line.
  const subjectName = name.replace(/[\r\n]+/g, " ");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `CTRL+ALT SHAMIL <${from}>`,
        to: [to],
        reply_to: email,
        subject: `New project enquiry from ${subjectName}`,
        text: `Name: ${name}\nEmail: ${email}\nService: ${service}\n\n${message}`,
        html: `
          <h2 style="margin:0 0 16px">New project enquiry</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Service:</strong> ${escapeHtml(service)}</p>
          <p><strong>Message:</strong><br>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
        `,
      }),
    });
    if (!response.ok) {
      console.error(
        "Contact form: Resend replied",
        response.status,
        await response.text(),
      );
      return reply(
        { status: "error", message: "Your message couldn't be sent." },
        502,
      );
    }
  } catch (error) {
    console.error("Contact form: couldn't reach Resend", error);
    return reply(
      { status: "error", message: "Your message couldn't be sent." },
      502,
    );
  }

  return reply({ status: "success" });
}
