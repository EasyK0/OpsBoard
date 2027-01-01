# OpsBoard

[![Tests](https://github.com/EasyK0/OpsBoard/actions/workflows/test.yml/badge.svg)](https://github.com/EasyK0/OpsBoard/actions/workflows/test.yml)

OpsBoard is a dashboard that shows the state of a small server and of the website running on it on one page:
load, response time, visitors, errors, running services and the latest events. Otherwise these numbers sit in log files
and system commands on the server. Every card on the page can be moved, resized, removed and added back, and the
browser remembers the layout.

I built it for [WaBotEve](https://github.com/EasyK0/WaBotEve), a Discord bot with a web panel for groups of players of
the online game EVE Online.

**Live demo:** https://easyk0.github.io/OpsBoard/ (made-up demo data, no server behind it)

![Dashboard in the light theme, with demo data](docs/dashboard-light.png)

| Dark theme | Phone |
| --- | --- |
| <img src="docs/dashboard-dark.png" alt="Dashboard in the dark theme, with demo data" width="640"> | <img src="docs/phone.png" alt="Dashboard on a phone, with demo data" width="185"> |

Game words in the pictures: *pilots* are players, *ESI* is the public web API of EVE Online, a *fight ping* calls
players to a fight, and names like Kino are places in the game.

## What it shows

- **Server monitor**: lines for CPU and response time, and tiles for CPU, RAM, disk, response time, load and panel version
- **Number cards**: visits today, people online, errors in the last 24 hours
- **Site traffic**: visits, people, logins and chat messages per day for a week
- **Online now** and **Live events**
- **Services at a glance**: Discord bot, web panel, web server (Caddy) and the days left on the HTTPS certificate
- **Notes**: a text field that is kept in the browser (not on the board at first, see *Add widget* below)
- Light and dark theme, and a two-column layout for phones

## Technologies

React 19, TypeScript, Vite and Tailwind CSS 4. React is the only library that runs in the browser: the charts are plain SVG
and HTML, and the drag-and-drop grid is my own code.

## How it works

- [`src/layout.ts`](src/layout.ts) packs the cards. `compact()` puts every card at the first free place from the top,
  while the card that is being dragged stays where it is. `toColumns()` makes the two-column layout for narrow screens.
- [`src/Grid.tsx`](src/Grid.tsx) turns pointer events into moving and resizing. The new layout is a preview until the
  card is released.
- [`src/data.ts`](src/data.ts) gets the numbers. The address of the page decides where they come from:
  - Under `/ops/`, where the WaBotEve panel serves the page to its admins, it reads `/api/ops` every 5 seconds. The
    answer is checked field by field. Until the first good answer the board says "No data yet", and when the server
    stops answering it says "Status unknown" and shows the problem in the header.
  - Anywhere else, like in the live demo, it makes up numbers and says "Demo data" in the header. It does not ask a
    server.
- [`src/widgets.tsx`](src/widgets.tsx) holds the cards and the default layout, [`src/App.tsx`](src/App.tsx) the sidebar,
  the header and the saved layout. Layout, titles and theme are stored in `localStorage`.

The server side of `/api/ops` is
[`panel_ops.py`](https://github.com/EasyK0/WaBotEve/blob/main/src/wabot/panel_ops.py) in WaBotEve. It reads CPU, RAM and
uptime from `/proc`, the state of the services from systemd, errors from the bot's log and the panel's HTTP 500 answers,
logins from the audit log, and the days left from the HTTPS certificate itself.

## Install and run

You need Node.js 22.18 or newer.

```bash
npm ci
npm run dev      # http://localhost:5173, with demo data
npm run build    # type check and production build in dist/
```

## Editing the board

Click **Edit layout**, then:

- drag a card to move it, the other cards make room
- drag the corner of a card to resize it
- click ✕ to remove a card, and **Add widget** to bring it back
- click the title of a card to rename it (the welcome card and the three number cards have no title)
- **Reset** goes back to the default layout and titles

Moving and resizing need a wide window. On a narrow screen cards can only be added, removed and renamed.

The sidebar is the menu of the WaBotEve panel. In the demo its entries do not open anything.

## Tests

```bash
npm test
```

The tests use the test runner that is part of Node. They check the card layout (no overlaps, inside the columns, same
order), the check of the server's answer with missing and wrong fields, and the status line. GitHub Actions builds the
page and runs them on every push and pull request.

## Licence

[MIT](LICENSE)
