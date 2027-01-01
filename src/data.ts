import { useEffect, useState } from "react";

// Inside the WaBotEve panel (/ops/) the numbers come from /api/ops every 5 s.
// Anywhere else (the GitHub Pages demo) the same shape is filled with made-up data.
export type Ops = {
  live: boolean;
  user: string;
  version: string;
  host: { name: string; os: string; uptime: number | null; load: number | null };
  cpu: number[];
  resp: number[];
  ram: number | null;
  disk: number | null;
  visits: number | null; // null = not known, shown as a dash
  people: number | null;
  visitsTrend: number[];
  online: number | null;
  onlineTrend: number[];
  errors: number | null;
  errorNote: string;
  errorTrend: number[];
  week: { days: string[]; visits: number[]; people: number[]; logins: number[]; chat: number[] };
  pilots: { name: string; where: string; state: string; avatar?: string }[];
  events: { at?: number; t?: string; kind: string; text: string }[]; // at: Unix seconds (live), t: "HH:MM" (demo)
  services: { name: string; icon: string; pct: number; label: string; a: string; b: string; tone: string }[];
  stale?: string; // set when the live panel did not answer: shown instead of old or made-up numbers
};

// Inside the panel the page lives under /ops/; only outside it (the demo) are numbers made up.
export const IN_PANEL = location.pathname.startsWith("/ops");

const EMPTY: Ops = {
  live: true, user: "", version: "",
  host: { name: "", os: "", uptime: null, load: null },
  cpu: [], resp: [], ram: null, disk: null,
  visits: null, people: null, visitsTrend: [], online: null, onlineTrend: [],
  errors: null, errorNote: "", errorTrend: [],
  week: { days: [], visits: [], people: [], logins: [], chat: [] },
  pilots: [], events: [], services: [],
};

type Plain = Record<string, unknown>;
const isPlain = (v: unknown): v is Plain => typeof v === "object" && v !== null && !Array.isArray(v);

// Takes each field only when it has the expected type: a field missing from an older or
// newer panel leaves its default, so one widget shows nothing instead of the page going blank.
function fit<T>(model: T, raw: unknown): T {
  if (Array.isArray(model)) return (Array.isArray(raw) ? raw : model) as T;
  if (model === null) return (typeof raw === "number" ? raw : null) as T;
  if (isPlain(model)) {
    const src = isPlain(raw) ? raw : {};
    return Object.fromEntries(Object.entries(model).map(([k, v]) => [k, fit(v, src[k])])) as T;
  }
  return (typeof raw === typeof model ? raw : model) as T;
}

export const normalize = (raw: unknown): Ops => ({
  ...fit(EMPTY, raw),
  host: { ...fit(EMPTY.host, isPlain(raw) ? raw.host : undefined) },
  cpu: numbers(raw, "cpu"), resp: numbers(raw, "resp"),
  visitsTrend: numbers(raw, "visitsTrend"), onlineTrend: numbers(raw, "onlineTrend"), errorTrend: numbers(raw, "errorTrend"),
  week: {
    days: (isPlain(raw) && isPlain(raw.week) && Array.isArray(raw.week.days) ? raw.week.days : []).map(String),
    visits: numbers(isPlain(raw) ? raw.week : undefined, "visits"),
    people: numbers(isPlain(raw) ? raw.week : undefined, "people"),
    logins: numbers(isPlain(raw) ? raw.week : undefined, "logins"),
    chat: numbers(isPlain(raw) ? raw.week : undefined, "chat"),
  },
  live: true,
});

function numbers(raw: unknown, key: string): number[] {
  const v = isPlain(raw) ? raw[key] : undefined;
  return Array.isArray(v) ? v.filter((n): n is number => typeof n === "number" && Number.isFinite(n)) : [];
}

// The line at the top of the board. Only a fresh answer with services in it may say that all is well.
export function status(d: Ops) {
  if (!d.services.length) return "No data yet";
  if (d.stale) return "Status unknown";
  const down = d.services.filter((s) => s.tone === "bad").length;
  const head = !down ? "All systems running" : down === 1 ? "1 service needs attention" : `${down} services need attention`;
  return d.errors === null ? head : `${head} · ${d.errors} error${d.errors === 1 ? "" : "s"} in 24 h`;
}

const LIVE_URL = "/api/ops";
const LIVE_SECONDS = 5;

const wave = (n: number, base: number, amp: number) =>
  Array.from({ length: n }, (_, k) => Math.round(base + amp * Math.sin(k / 2.3) + Math.random() * amp * 0.6));

const pulse = () => (Math.random() < 0.12 ? 55 + Math.random() * 30 : 10 + Math.random() * 8);

function demo(): Ops {
  return {
    live: false, user: "Admin", version: "1.27.0",
    host: { name: "Demo server", os: "Linux", uptime: 33 * 86400 + 4 * 3600, load: 0.41 },
    cpu: Array.from({ length: 40 }, pulse),
    resp: wave(40, 160, 25),
    ram: 61, disk: 38,
    visits: 1240, people: 86, visitsTrend: wave(7, 40, 12),
    online: 37, onlineTrend: wave(10, 30, 8),
    errors: 4, errorNote: "2 × HTTP 502 · 2 × ESI timeout", errorTrend: [1, 2, 0, 6, 1, 0, 3, 1, 0, 0, 2, 1],
    week: {
      days: ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"],
      visits: [520, 760, 840, 700, 1312, 1060, 1240], people: [60, 71, 75, 69, 98, 90, 86],
      logins: [310, 360, 400, 380, 520, 480, 500], chat: [120, 180, 260, 210, 390, 300, 340],
    },
    pilots: [
      { name: "Kraken Rider", where: "Map · Kino", state: "Active" },
      { name: "Yeramell Citizen", where: "Live chat", state: "Active" },
      { name: "Black Sun", where: "Ranking", state: "Idle 6 m" },
      { name: "Niarja Vet", where: "7.62 table", state: "Active" },
      { name: "Archee Scout", where: "Intel", state: "Active" },
    ],
    events: [
      { t: "18:41", kind: "ok", text: "New sign-up Archee Pilot waits for approval" },
      { t: "18:33", kind: "warn", text: "RAM above 60 % for 10 min" },
      { t: "18:20", kind: "acc", text: "Fight ping in Kino, 9 answers" },
      { t: "17:58", kind: "bad", text: "HTTP 502 on /api/map (Caddy)" },
      { t: "17:40", kind: "ok", text: "Deploy 1.19.3 OK, 0 errors" },
    ],
    services: [
      { name: "Discord bot", icon: "🤖", pct: 100, label: "OK", a: "active", b: "0 restarts", tone: "ok" },
      { name: "Web panel", icon: "🌐", pct: 100, label: "OK", a: "active", b: "0 restarts", tone: "ok" },
      { name: "Caddy / HTTPS", icon: "🔒", pct: 100, label: "OK", a: "active", b: "1 restarts", tone: "ok" },
      { name: "HTTPS certificate", icon: "📜", pct: 64, label: "58d", a: "valid for", b: "58 days", tone: "warn" },
    ],
  };
}

const step = (o: Ops): Ops => ({
  ...o,
  cpu: [...o.cpu.slice(1), pulse()],
  resp: [...o.resp.slice(1), Math.round(150 + Math.random() * 40)],
  online: Math.max(20, (o.online ?? 0) + Math.round(Math.random() * 4 - 2)),
});

const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** null until the first answer. Inside the panel a failed answer is shown as such and
 * tried again every 5 s: it never turns into made-up "all OK" numbers (audit 2026-12-16). */
export function useOps(): Ops | null {
  const [d, setD] = useState<Ops | null>(null);
  useEffect(() => {
    let timer = 0;
    let gone = false;
    if (!IN_PANEL) {
      setD(demo());
      timer = window.setInterval(() => setD((o) => (o ? step(o) : o)), 1500);
      return () => { gone = true; clearInterval(timer); };
    }
    const fail = (why: string) =>
      setD((o) => ({ ...(o ?? EMPTY), stale: `${why} · ${o && !o.stale ? "numbers from " + clock() : "trying again"}` }));
    const read = async () => {
      try {
        const r = await fetch(LIVE_URL, { credentials: "same-origin", cache: "no-store" });
        if (r.status === 401 || r.status === 403) {
          location.href = "/"; // logged out: back to the panel's login
        } else if (r.ok && (r.headers.get("content-type") ?? "").includes("json")) {
          const next = normalize(await r.json());
          if (!gone) setD(next);
        } else if (!gone) {
          fail(`The panel answered HTTP ${r.status}`);
        }
      } catch {
        if (!gone) fail("No answer from the panel");
      }
    };
    const loop = () => void read().then(() => { if (!gone) timer = window.setTimeout(loop, LIVE_SECONDS * 1000); });
    loop();
    return () => { gone = true; clearTimeout(timer); };
  }, []);
  return d;
}
