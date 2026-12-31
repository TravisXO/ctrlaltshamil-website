# CTRL+ALT SHAMIL

Portfolio and freelance website for Alexander Shamil Mondoka, web developer and SEO specialist in Lusaka, Zambia. Live at [www.ctrlaltshamil.com](https://www.ctrlaltshamil.com).

Built with Next.js, Tailwind CSS and Motion. Every page is built ahead of time and hosted free on Cloudflare Workers.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Work on the site at http://localhost:3000 |
| `npm run build` | Build the finished site into `out/` |
| `npm run preview` | Run the built site the way Cloudflare does, at http://localhost:3100 |
| `npm run deploy` | Build and upload to Cloudflare from this computer (normally Cloudflare builds from GitHub by itself) |

## Cloudflare settings

The Worker builds from the `main` branch on GitHub.

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy` (reads `wrangler.toml`)
- **Variables and Secrets:** `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`. See `.env.example`.

Cloudflare serves the built pages in `out/` directly. The Worker in `worker/` only handles the contact form (`/api/contact`) and unknown addresses.
