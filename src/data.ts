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
  visits: number;
  people: number;
  visitsTrend: number[];
  online: number;
  onlineTrend: number[];
  errors: number;
  errorNote: string;
  errorTrend: number[];
  week: { days: string[]; visits: number[]; people: number[]; logins: number[]; chat: number[] };
  pilots: { name: string; where: string; state: string; avatar?: string }[];
  events: { at?: number; t?: string; kind: string; text: string }[]; // at: Unix seconds (live), t: "HH:MM" (demo)
  services: { name: string; icon: string; pct: number; label: string; a: string; b: string; tone: string }[];
};

const LIVE_URL = "/api/ops";
const LIVE_SECONDS = 5;

const wave = (n: number, base: number, amp: number) =>
  Array.from({ length: n }, (_, k) => Math.round(base + amp * Math.sin(k / 2.3) + Math.random() * amp * 0.6));

const pulse = () => (Math.random() < 0.12 ? 55 + Math.random() * 30 : 10 + Math.random() * 8);

function demo(): Ops {
  return {
    live: false, user: "Dawid", version: "1.20.0",
    host: { name: "netcup VPS", os: "Debian GNU/Linux 13 (trixie)", uptime: 33 * 86400 + 4 * 3600, load: 0.41 },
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
      { name: "JobScout", icon: "💼", pct: 100, label: "OK", a: "active", b: "0 restarts", tone: "ok" },
      { name: "HTTPS certificate", icon: "📜", pct: 64, label: "58d", a: "valid for", b: "58 days", tone: "warn" },
    ],
  };
}

const step = (o: Ops): Ops => ({
  ...o,
  cpu: [...o.cpu.slice(1), pulse()],
  resp: [...o.resp.slice(1), Math.round(150 + Math.random() * 40)],
  online: Math.max(20, o.online + Math.round(Math.random() * 4 - 2)),
});

/** null until the first answer says whether this is the live panel or the demo. */
export function useOps(): Ops | null {
  const [d, setD] = useState<Ops | null>(null);
  useEffect(() => {
    let timer = 0;
    let live = false;
    let gone = false;
    const read = async () => {
      try {
        const r = await fetch(LIVE_URL, { credentials: "same-origin", cache: "no-store" });
        if (r.ok && (r.headers.get("content-type") ?? "").includes("json")) {
          const next = (await r.json()) as Ops;
          if (!gone) setD(next);
          live = true;
        } else if (live && (r.status === 401 || r.status === 403)) {
          location.href = "/"; // logged out: back to the panel's login
        }
      } catch {
        // no answer for a moment: keep the last numbers
      }
    };
    void read().then(() => {
      if (gone) return;
      if (live) {
        const loop = () => void read().then(() => { if (!gone) timer = window.setTimeout(loop, LIVE_SECONDS * 1000); });
        timer = window.setTimeout(loop, LIVE_SECONDS * 1000);
      } else {
        setD(demo());
        timer = window.setInterval(() => setD((o) => (o ? step(o) : o)), 1500);
      }
    });
    return () => { gone = true; clearTimeout(timer); clearInterval(timer); };
  }, []);
  return d;
}
