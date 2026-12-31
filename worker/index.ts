// The Cloudflare Worker behind www.ctrlaltshamil.com.
// Cloudflare serves the built pages in out/ by itself, for free; this code
// only runs for the contact form and for addresses that don't exist.
import { sendContact, type ContactEnv } from "./contact";

interface Env extends ContactEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

const worker = {
  async fetch(request: Request, env: Env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/contact") {
      if (request.method === "POST") return sendContact(request, env);
      return new Response("Method not allowed", {
        status: 405,
        headers: { Allow: "POST" },
      });
    }
    // Anything else: the page, or the "page not found" page.
    return env.ASSETS.fetch(request);
  },
};

export default worker;
