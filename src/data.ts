import { useEffect, useState } from "react";

// Demo data. Later this comes from the panel API (/api/ops) and the VpsStatus checker.
const wave = (n: number, base: number, amp: number) =>
  Array.from({ length: n }, (_, k) => Math.round(base + amp * Math.sin(k / 2.3) + Math.random() * amp * 0.6));

const pulse = () => (Math.random() < 0.12 ? 55 + Math.random() * 30 : 10 + Math.random() * 8);

export type Ops = ReturnType<typeof initial>;

function initial() {
  return {
    cpu: Array.from({ length: 40 }, pulse),
    resp: wave(40, 160, 25),
    ram: 61, disk: 38, ping: 42, botMs: 88, esiErrors: 2,
    visits: 1240, visitsTrend: wave(12, 40, 12), online: 37, onlineTrend: wave(10, 30, 8),
    errors: 4, errorTrend: [1, 2, 0, 6, 1, 0, 3, 1, 0],
    week: { visits: [520, 760, 840, 700, 1312, 1060, 1240], logins: [310, 360, 400, 380, 520, 480, 500], chat: [120, 180, 260, 210, 390, 300, 340] },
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
      { name: "Discord bot", icon: "🤖", pct: 99.9, label: "99.9", a: "7 commands", b: "2 guilds", tone: "ok" },
      { name: "Web panel", icon: "🌐", pct: 99.7, label: "99.7", a: "182 ms p95", b: "v1.19.3", tone: "ok" },
      { name: "Caddy / HTTPS", icon: "🔒", pct: 64, label: "58d", a: "cert valid", b: "58 days", tone: "warn" },
      { name: "EVE ESI", icon: "🛰", pct: 82, label: "82%", a: "error budget", b: "82 / 100", tone: "acc" },
      { name: "JobScout", icon: "💼", pct: 100, label: "OK", a: "last scan", b: "12 min ago", tone: "ok" },
    ],
  };
}

export function useOps(): Ops {
  const [d, setD] = useState(initial);
  useEffect(() => {
    const t = setInterval(() => {
      setD((o) => ({
        ...o,
        cpu: [...o.cpu.slice(1), pulse()],
        resp: [...o.resp.slice(1), Math.round(150 + Math.random() * 40)],
        ping: 38 + Math.round(Math.random() * 9),
        botMs: 80 + Math.round(Math.random() * 15),
        online: Math.max(20, o.online + Math.round(Math.random() * 4 - 2)),
      }));
    }, 1500);
    return () => clearInterval(t);
  }, []);
  return d;
}
