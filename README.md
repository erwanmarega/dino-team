# DinoTeam

Website for DinoTeam, a personal sports coaching business (Seine-et-Marne, 77): coaching offers, clothing collection, partner network, FAQ and contact.

Built with Vue 3 (`<script setup>`), Vue Router and Vite. Deployed on Railway as a small dependency-free Node server (`server.js`) that serves `dist/`, applies the SPA fallback and the security headers, and mounts `/api/contact`.

## Getting started

Requires Node.js 22.12+.

```bash
npm install
npm run dev        # dev server (the /api/contact endpoint is not served)
```

To test the full app locally (including the contact form), build and start the production server with your env variables loaded:

```bash
npm run build
node --env-file=.env server.js
```

| Command              | What it does                         |
| -------------------- | ------------------------------------ |
| `npm run dev`        | Start the Vite dev server            |
| `npm run build`      | Production build into `dist/`        |
| `npm run preview`    | Serve the production build locally   |
| `npm start`          | Run the production server (`server.js`) |
| `npm run lint`       | ESLint (JS + Vue)                    |
| `npm test`           | Run the Vitest suite once            |
| `npm run test:watch` | Vitest in watch mode                 |

## Project structure

```
server.js              Production server: static files, SPA fallback, security headers, /api/contact
seo-html.js            Per-route meta tags and JSON-LD injected by the server
api/contact.js         Contact form handler -> e-mail via Resend
tests/                 Vitest suites
railway.json           Railway build and deploy settings
src/config/seo.js      Domain, route paths, titles and descriptions (keep public/sitemap.xml in sync)
src/config/site.js     Central settings: coach name, booking/shop URLs, socials, Google reviews, rubrics
src/data/              Editable content: offers, FAQ, testimonials, partners, products, legal pages
src/views/             One view per route (Coaching, Boutique, Collaborations, FAQ, legal, 404)
src/components/        Header, menu, footer, page transition and page sections
src/composables/       Page meta tags and the route transition state
src/directives/        v-reveal (scroll-in animations)
src/style.css          Design tokens and global styles
```

Most content changes only touch `src/config/site.js` or a file in `src/data/`. Values in `[BRACKETS]` are placeholders waiting for the client's content.

## Contact form

`api/contact.js` validates the request (size, fields, honeypot, fill time) and sends the message with [Resend](https://resend.com). Copy `.env.example` and set the variables in the Railway service's Variables tab:

| Variable             | Purpose                                                      |
| -------------------- | ------------------------------------------------------------ |
| `RESEND_API_KEY`     | Resend API key (secret)                                      |
| `CONTACT_TO_EMAIL`   | Inbox that receives the messages                             |
| `CONTACT_FROM_EMAIL` | Sender; needs a domain verified in Resend to reach any inbox |

### Rate limiting

`api/rateLimit.js` limits `POST /api/contact`; over a limit the answer is `429` `rate_limited` with a `Retry-After` header.

- Per client: 5 JSON requests per 15 minutes, invalid ones included. Clients are identified by Railway's `x-real-ip` header (socket address as fallback); IPv6 addresses are grouped by /64.
- All clients: 50 e-mail send attempts per 24 hours, to protect the Resend quota. Sends refused by Resend are not counted.

Counters are kept in memory: they reset on restart or redeploy, and are not shared between instances.

## Security headers

`server.js` (`SECURITY_HEADERS`) sets a strict Content Security Policy: everything is self-hosted (fonts, images, scripts) and the only network call is `/api/contact`. Embedding a third-party widget (Calendly inline, Google Maps, analytics...) requires adding its domains to the CSP.

## Deployment (Railway)

1. Create a Railway project and deploy from the GitHub repository.
2. Set `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` in the service's Variables tab.
3. Railpack runs `npm ci`, `npm run build` and `npm start`. The settings live in `railway.json` (healthcheck on `/`).
4. Attach the custom domain in Settings → Networking.
