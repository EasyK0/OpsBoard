# OpsBoard

[![Tests](https://github.com/EasyK0/OpsBoard/actions/workflows/test.yml/badge.svg)](https://github.com/EasyK0/OpsBoard/actions/workflows/test.yml)

OpsBoard is a dashboard that shows the state of a small server and of the website running on it on one page. Otherwise
these numbers sit in log files and system commands on the server. I built it for
[WaBotEve](https://github.com/EasyK0/WaBotEve), a Discord bot with a web panel for groups of players of the online game
EVE Online.

Live demo: https://easyk0.github.io/OpsBoard/ (made-up demo data, no server behind it)

![Dashboard in the light theme, with demo data](docs/dashboard-light.png)

| Dark theme | Phone |
| --- | --- |
| <img src="docs/dashboard-dark.png" alt="Dashboard in the dark theme, with demo data" width="640"> | <img src="docs/phone.png" alt="Dashboard on a phone, with demo data" width="185"> |

Game words in the pictures: *pilots* are players, *ESI* is the public web API of EVE Online, a *fight ping* calls
players to a fight, and names like Kino are places in the game.

## What it shows

The server card draws CPU and response time as lines and has tiles for CPU, RAM, disk, response time, load and panel
version. Other cards show visits today, people online, errors in the last 24 hours, a week of site traffic, the latest
events, and the state of the bot, the web panel, the web server (Caddy) and the HTTPS certificate. There is also a card
for notes, which are kept in the browser only.

## Editing the board

Click "Edit layout" to drag cards, resize them at the corner, rename them by their title, remove them with ✕ and bring
them back with "Add widget". The notes card is not on the board at first, so add it there. "Reset" goes back to the
default layout and titles. The layout, the titles and the theme are saved in the browser.

Moving and resizing need a wide window. On a narrow screen cards can only be added, removed and renamed. The welcome card
and the three number cards have no title to rename. The sidebar is the menu of the
WaBotEve panel. In the demo its other pages are greyed out, because there is no panel behind it.

## Install and run

You need Node.js 22.18 or newer.

```bash
npm ci
npm run dev      # http://localhost:5173, with demo data
npm run build    # type check and production build in dist/
npm test
```

The tests cover the card layout, the check of the server's answer with missing and wrong fields, and the status line.
GitHub Actions builds the page and runs them on every push and pull request.

## How it works

It is built with React 19, TypeScript, Vite and Tailwind CSS 4. React is the only library that runs in the browser: the
charts are plain SVG and HTML, and the drag-and-drop grid uses no library ([`src/Grid.tsx`](src/Grid.tsx), with the
placing of the cards in [`src/layout.ts`](src/layout.ts)).

The address of the page decides where the numbers come from ([`src/data.ts`](src/data.ts)). Under `/ops/`, where the
WaBotEve panel serves the page to its admins, it reads `/api/ops` every 5 seconds and checks the answer field by field.
Until the first good answer the board says "No data yet", and when the server stops answering it says "Status unknown"
and shows the problem in the header. Anywhere else it makes up numbers and says "Demo data" in the header.

The server side of `/api/ops` is
[`panel_ops.py`](https://github.com/EasyK0/WaBotEve/blob/main/src/wabot/panel_ops.py) in WaBotEve. It reads `/proc`,
systemd, the bot's log, the panel's audit log and the HTTPS certificate.

## Licence

[MIT](LICENSE)
