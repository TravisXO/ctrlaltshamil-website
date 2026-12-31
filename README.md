# CTRL+ALT SHAMIL

Portfolio and freelance website for Alexander Shamil Mondoka, web developer and SEO specialist in Lusaka, Zambia. Live at [www.ctrlaltshamil.com](https://www.ctrlaltshamil.com).

Built with Next.js, Tailwind CSS and Motion. Every page is built ahead of time and hosted free on Cloudflare Pages.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Work on the site at http://localhost:3000 |
| `npm run build` | Build the finished site into `out/` |
| `npm run preview` | Run the built site the way Cloudflare does, at http://localhost:3100 |
| `npm run deploy` | Build and upload to Cloudflare from this computer |

## Cloudflare Pages settings

- **Build command:** `npm run build`
- **Build output directory:** `out`
- **Variables and Secrets:** `RESEND_API_KEY` (secret), `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`. See `.env.example`.

The contact form is sent by a Cloudflare function in `functions/api/contact.ts`.
