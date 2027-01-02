# Changelog

## [Unreleased]

### Changed
- The browser tab and the path at the top of the demo both say "OpsBoard". Before, they used two other names.
- The sidebar has the same entries as the WaBotEve panel today: My characters, Activity, EVE apps and Account are new,
  Skill plans is gone.
- In the demo the entries of the sidebar that open nothing are greyed out, and a note says why.
- Inside the panel the page is called "Ops · Cartel Pochven" and all times are EVE time (UTC).
- The line with the state of the system is green, yellow or red, and grey while nothing is known. The errors card is red
  only when there are errors.

### Fixed
- The traffic line of a week that is not over yet ends at the current day. Before, it was stretched over all seven days.

## [0.4.2] - 2027-01-01

### Added
- MIT licence.
- Tests for the card layout (`src/layout.ts`) and for the check of the server's answer (`src/data.ts`), run with
  `npm test`. They use the test runner that is part of Node.
- A GitHub workflow builds the page and runs the tests on every push and pull request.

### Fixed
- Without an answer from the server the board said "All systems running · 0 errors in 24 h" and "ONLINE". It now
  says "No data yet" until the first good answer and "Status unknown" while the server does not answer. Numbers that
  are not known show a dash instead of 0, and the ONLINE badge is shown only with fresh data.

## [0.4.1] - 2026-12-22

### Fixed
- A drag that the browser interrupts (for example when a touch turns into scrolling) is dropped. Before, the widget
  stayed picked up and followed the pointer until the next click.

## [0.4.0] - 2026-12-16

### Fixed
- Inside the panel a failed first answer from the server no longer switches the board to made-up demo numbers
  ("all OK"). The header shows the problem in red and the board keeps trying every 5 seconds.
- The panel's answer is checked field by field: a missing or odd field leaves that widget empty instead of
  blanking the page, and a widget that still cannot draw shows a short note.
- A damaged saved layout falls back to the default layout instead of a blank page.

### Changed
- The demo shows neutral names and only the services of the panel.
- An entry that is no longer used is gone from the sidebar.
- The Pages workflow gives the publish rights to the deploy job only, pins its actions to commits and installs
  packages without running their scripts.

## [0.3.1] - 2026-12-16

### Changed
- Online now shows each person's profile picture when the server sends one; the letter circle stays as the fallback.

## [0.3.0] - 2026-12-15

### Changed
- The sidebar is the same menu as the WaBotEve panel: same entries, order and look, with Ops marked as the
  open page. The old "O" tile is gone.
- Inside the panel the light / dark choice is shared with the panel, so both switch together.

## [0.2.2] - 2026-12-15

### Fixed
- The sidebar icons were decoration only. Inside the WaBotEve panel they now open its pages (Home, Live, Map,
  Killboard, 7.62 list, Settings); in the demo they show what they stand for.

## [0.2.1] - 2026-12-15

### Fixed
- Live events from an earlier day show their date under the time.

## [0.2.0] - 2026-12-15

### Added
- Real data: inside the WaBotEve panel the page reads `/api/ops` every 5 seconds; elsewhere it falls back
  to demo data and the header says "Demo data".
- Server monitor shows host name, OS, uptime and load; tiles for CPU, RAM, disk, response time, load and
  panel version.
- Site traffic has a People tab, real day names and the value under each day.
- Event times are shown in the browser's time zone.

### Changed
- Starts in the dark theme when opened from the panel (`/ops/`).
- Empty states for "Online now" and "Live events".

## [0.1.0] - 2026-12-15

### Added
- Dashboard for the WaBotEve site and its VPS: welcome header, visits / pilots online / errors cards,
  live server monitor (CPU, response time, RAM, disk, ping, Discord bot, ESI errors), 7-day site traffic
  chart, online pilots, live events and a services overview.
- Edit mode without a grid library: drag cards, resize them from the corner, remove them,
  add hidden widgets back, rename card titles, reset to the default layout.
- Layout, titles and theme are saved in the browser (localStorage).
- Light and dark theme with a toggle at the bottom of the sidebar (floating button on phones).
- Phone layout: small cards in pairs, everything else full width.
- Notes widget that keeps its text.
- Demo data that updates live, and a GitHub Pages build.
