# OpsBoard

A customizable operations dashboard for my [WaBotEve](https://github.com/EasyK0/WaBotEve) site
(EVE Online corp panel + Discord bot) and the VPS it runs on.
Every card can be moved, resized, removed, added back and renamed, and the layout is remembered.

**Live demo:** https://easyk0.github.io/OpsBoard/ (runs on demo data)

![Editing the layout](docs/demo.gif)

| Light | Dark |
| --- | --- |
| ![Light theme](docs/dashboard-light.png) | ![Dark theme](docs/dashboard-dark.png) |

<img src="docs/phone.png" alt="Phone layout" width="260">

## What it shows

- **Server monitor**: live CPU and response time lines, RAM, disk, ping, Discord bot latency, ESI errors
- **Site**: visits today, pilots online, errors in the last 24 h, 7-day traffic (visits, logins, chat)
- **Online now** and **Live events** (sign-ups, fight pings, HTTP errors, deploys)
- **Services at a glance**: Discord bot, web panel, HTTPS certificate, EVE ESI, and JobScout where it is installed
- **Notes** for the next deploy

## Editing

Click **Edit layout**, then:

- drag a card to move it, the other cards make room
- drag the corner to resize it
- click ✕ to remove a card, **Add widget** to bring it back
- click a title to rename it
- **Reset** goes back to the default layout

The drag, resize and packing logic is my own code (`src/Grid.tsx`, `src/layout.ts`), without a grid library.
The layout, titles and theme are stored in `localStorage`.

## Tech

React 19, TypeScript, Vite, Tailwind CSS 4. Charts are plain SVG. No other runtime dependencies.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type check + production build in dist/
```

## Data

In production the build runs inside the WaBotEve web panel at `/ops/` (admins only). On start the page asks
`/api/ops`; when that answers, it polls it every 5 seconds and shows real numbers: CPU, RAM, disk, load and
uptime from `/proc`, the site's response time, visits and logged-in people per day, logins from the audit
log, chat messages, who is online, errors from the bot log and HTTP 500 answers, systemd state of the bot,
panel and Caddy services (and JobScout where it is installed), and the days left on the HTTPS certificate. The panel side is
`src/wabot/panel_ops.py` in [WaBotEve](https://github.com/EasyK0/WaBotEve).

Anywhere else (like the GitHub Pages demo) `/api/ops` is not there, so the page fills the same shape with
generated data (`src/data.ts`) and says "Demo data" in the header.

## Licence

[MIT](LICENSE)
