import { useState, type ReactNode } from "react";
import { status, ZONE, type Ops } from "./data";

const tone: Record<string, string> = { ok: "var(--ok)", warn: "var(--warn)", bad: "var(--bad)", acc: "var(--acc)" };

// slots: how many x positions the line spans (the week shows all 7 days, the line ends at today).
const path = (v: number[], w: number, h: number, max = Math.max(...v, 1), slots = v.length) =>
  v.length < 2 ? "" : v.map((n, k) => `${k ? "L" : "M"}${(k / (slots - 1)) * w} ${h - (n / max) * h * 0.9}`).join(" ");

function Spark({ v, color = "var(--acc)" }: { v: number[]; color?: string }) {
  return (
    <svg viewBox="0 0 100 30" className="h-8 w-24" preserveAspectRatio="none">
      <path d={path(v, 100, 30)} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Bars({ v, color = "var(--acc)" }: { v: number[]; color?: string }) {
  const max = Math.max(...v, 1);
  return (
    <div className="flex h-8 items-end gap-1">
      {v.map((n, k) => (
        <span key={k} className="w-1.5 rounded-sm" style={{ height: `${Math.max(8, (n / max) * 100)}%`, background: color }} />
      ))}
    </div>
  );
}

function Ring({ pct, label, color }: { pct: number; label: string; color: string }) {
  return (
    <svg viewBox="0 0 36 36" className="h-14 w-14 shrink-0">
      <circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" strokeWidth="4" />
      <circle cx="18" cy="18" r="15" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={`${pct * 0.94} 100`} transform="rotate(-90 18 18)" />
      <text x="18" y="21" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--ink)">{label}</text>
    </svg>
  );
}

function Kpi({ icon, label, value, sub, chart, danger }: { icon: string; label: string; value: ReactNode; sub: ReactNode; chart: ReactNode; danger?: boolean }) {
  return (
    <>
      <div className="flex items-center gap-2 text-xs text-mute">
        <i className={"grid h-6 w-6 place-items-center rounded-lg not-italic " + (danger ? "bg-bad/15 text-bad" : "bg-acc/12 text-acc")}>{icon}</i>
        {label}
      </div>
      <div className="mt-2 flex items-end justify-between text-3xl font-bold">{value}{chart}</div>
      <div className="mt-1 text-[11px] text-mute">{sub}</div>
    </>
  );
}

type Series = Exclude<keyof Ops["week"], "days">;
const SERIES: Series[] = ["visits", "people", "logins", "chat"];

function Traffic({ d }: { d: Ops }) {
  const [tab, setTab] = useState<Series>("visits");
  const v = d.week[tab];
  const slots = Math.max(d.week.days.length, v.length);
  const line = path(v, 600, 160, Math.max(...v, 1) * 1.15, slots);
  const end = ((v.length - 1) / (slots - 1)) * 600;
  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex justify-end gap-1 text-[11px]">
        {SERIES.map((k) => (
          <button key={k} onClick={() => setTab(k)}
            className={"rounded-full px-3 py-0.5 capitalize " + (k === tab ? "bg-ink text-bg" : "text-mute")}>{k}</button>
        ))}
      </div>
      <svg viewBox="0 0 600 160" preserveAspectRatio="none" className="min-h-0 flex-1">
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--acc)" stopOpacity=".35" />
            <stop offset="1" stopColor="var(--acc)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[40, 80, 120].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="var(--line)" vectorEffect="non-scaling-stroke" />)}
        {line && <path d={`${line} L${end} 160 L0 160Z`} fill="url(#fill)" />}
        <path d={line} fill="none" stroke="var(--acc)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-1 flex justify-between text-[10px] text-mute">
        {d.week.days.map((x, k) => <span key={k} className="text-center">{x}<b className="block text-ink">{v[k] ?? "–"}</b></span>)}
      </div>
    </div>
  );
}

const pct = (n: number | null) => (n === null ? "–" : `${n}%`);

function uptime(s: number | null) {
  if (s === null) return "uptime –";
  const days = Math.floor(s / 86400), hours = Math.floor((s % 86400) / 3600);
  return days ? `uptime ${days} d ${hours} h` : `uptime ${hours} h ${Math.floor((s % 3600) / 60)} m`;
}

function Monitor({ d }: { d: Ops }) {
  const cpu = d.cpu.at(-1), resp = d.resp.at(-1);
  const tile = (label: string, value: string, color: string) => (
    <div className="rounded-xl bg-white/5 p-2.5">
      <small className="block text-[10px] text-[#8f91b5]">{label}</small>
      <b className="text-xl" style={{ color }}>{value}</b>
    </div>
  );
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-2.5 rounded-2xl bg-white/5 p-2.5">
        <i className="grid h-9 w-9 place-items-center rounded-xl bg-acc not-italic">⛁</i>
        <div><b className="block text-[13px]">{d.host.name} · {d.host.os.replace("GNU/Linux ", "")}</b><small className="text-[11px] text-[#8f91b5]">{uptime(d.host.uptime)} · load {d.host.load ?? "–"}</small></div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col rounded-2xl bg-black/25 p-2.5">
        <small className="text-[10px] tracking-widest text-[#8f91b5]">CPU % · LIVE</small>
        <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="min-h-0 flex-[2]">
          <path d={path(d.cpu, 300, 100, 90)} fill="none" stroke="#4ade80" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <small className="text-[10px] tracking-widest text-[#8f91b5]">RESPONSE TIME ms</small>
        <svg viewBox="0 0 300 60" preserveAspectRatio="none" className="min-h-0 flex-1">
          <path d={path(d.resp, 300, 60, 260)} fill="none" stroke="#67e8f9" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {tile("CPU", cpu === undefined ? "–" : `${Math.round(cpu)}%`, "#4ade80")}
        {tile("RAM", pct(d.ram), "#fbbf24")}
        {tile("Disk", pct(d.disk), "#67e8f9")}
        {tile("Response", resp === undefined ? "–" : `${resp} ms`, "#fb7185")}
        {tile("Load (1 min)", String(d.host.load ?? "–"), "#e8e8f5")}
        {tile("Panel", `v${d.version}`, "#e8e8f5")}
      </div>
    </div>
  );
}

function Notes() {
  const [text, setText] = useState(() => localStorage.getItem("wcc.notes") ?? "");
  return (
    <textarea value={text} placeholder="Notes for the next deploy (kept in this browser only, no passwords)…"
      onChange={(e) => { setText(e.target.value); localStorage.setItem("wcc.notes", e.target.value); }}
      onPointerDown={(e) => e.stopPropagation()}
      className="h-full w-full resize-none rounded-xl bg-black/5 p-2 text-sm outline-none dark:bg-white/5" />
  );
}

export type Widget = { name: string; title: string; w: number; h: number; minW: number; minH: number; dark?: boolean; bare?: boolean; body: (d: Ops) => ReactNode };

const dot = (kind: string) => <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: tone[kind] }} />;
const initials = (n: string) => n.split(" ").map((p) => p[0]).join("");
const avatar = ["#6366f1", "#ec4899", "#f59e0b", "#14b8a6", "#8b5cf6"];

// Older events also get their day, so "09:53" under "20:18" is clearly from another day.
const dayKey = (d: Date) => d.toLocaleDateString("en-GB", { timeZone: ZONE });
const day = (at: number) => {
  const d = new Date(at * 1000);
  return dayKey(d) === dayKey(new Date()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: ZONE });
};
const clock = (at: number) => new Date(at * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: ZONE });

// Full class names, so the CSS build keeps them.
const pill = (d: Ops) => !d.services.length || d.stale ? "bg-mute/12 text-mute"
  : d.services.some((s) => s.tone === "bad") ? "bg-bad/12 text-bad" : d.errors ? "bg-warn/12 text-warn" : "bg-ok/12 text-ok";

export const WIDGETS: Record<string, Widget> = {
  hello: {
    name: "Welcome", title: "", w: 9, h: 4, minW: 4, minH: 3, bare: true,
    body: (d) => (
      <div className="flex h-full flex-col justify-end">
        <span className={"mb-2 w-fit rounded-full px-3 py-0.5 text-[11px] " + pill(d)}>● {status(d)}</span>
        <h1 className="text-4xl leading-tight font-bold tracking-tight">Welcome back,<br /><em className="font-serif font-normal text-acc">{d.user}</em></h1>
      </div>
    ),
  },
  monitor: { name: "Server monitor", title: "Server monitor", w: 3, h: 12, minW: 3, minH: 8, dark: true, body: (d) => <Monitor d={d} /> },
  visits: {
    name: "Visits today", title: "", w: 3, h: 3, minW: 2, minH: 3,
    body: (d) => <Kpi icon="👁" label="Visits today" value={d.visits?.toLocaleString("en") ?? "–"} chart={<Spark v={d.visitsTrend} />}
      sub={<><b className="text-ok">{d.people ?? "–"}</b> logged-in people today</>} />,
  },
  online: {
    name: "Pilots online", title: "", w: 3, h: 3, minW: 2, minH: 3,
    body: (d) => <Kpi icon="👤" label="Pilots online" value={d.online ?? "–"} chart={<Bars v={d.onlineTrend.slice(-10)} />}
      sub={<>most <b className="text-ok">{d.online === null ? "–" : Math.max(d.online, ...d.onlineTrend)}</b> in the last 30 min</>} />,
  },
  errors: {
    name: "Errors (24 h)", title: "", w: 3, h: 3, minW: 2, minH: 3,
    body: (d) => <Kpi icon={d.errors === 0 ? "✓" : "!"} danger={!!d.errors} label="Errors (24 h)" value={d.errors ?? "–"}
      chart={<Bars v={d.errorTrend} color={d.errors === 0 ? "var(--ok)" : "var(--bad)"} />}
      sub={d.errorNote} />,
  },
  traffic: { name: "Site traffic", title: "Site traffic", w: 6, h: 6, minW: 4, minH: 4, body: (d) => <Traffic d={d} /> },
  pilots: {
    name: "Online now", title: "Online now", w: 3, h: 6, minW: 3, minH: 3,
    body: (d) => (
      <div className="h-full overflow-hidden">
        {!d.pilots.length && <p className="text-xs text-mute">{d.online === null ? "No data yet." : "Nobody on the site right now."}</p>}
        {d.pilots.map((p, k) => (
          <div key={k} className="flex items-center gap-2.5 border-t border-line py-2 text-xs first:border-0">
            {p.avatar
              ? <img src={p.avatar} alt="" className="h-7 w-7 shrink-0 rounded-full object-cover" />
              : <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: avatar[k % 5] }}>{initials(p.name)}</span>}
            <div className="flex-1">{p.name}<small className="block text-[11px] text-mute">{p.where}</small></div>
            <span className={p.state === "Active" ? "text-ok" : "text-warn"}>● {p.state}</span>
          </div>
        ))}
      </div>
    ),
  },
  events: {
    name: "Live events", title: "Live events", w: 3, h: 6, minW: 3, minH: 3,
    body: (d) => (
      <div className="h-full overflow-hidden">
        {!d.events.length && <p className="text-xs text-mute">Nothing yet.</p>}
        {d.events.map((e, k) => (
          <div key={k} className="flex gap-2.5 border-t border-line py-1.5 text-xs first:border-0">
            <time className="w-11 shrink-0 text-mute">{e.at ? clock(e.at) : e.t}{e.at && day(e.at) && <small className="block text-[10px]">{day(e.at)}</small>}</time>{dot(e.kind)}<span>{e.text}</span>
          </div>
        ))}
      </div>
    ),
  },
  services: {
    name: "Services", title: "Services at a glance", w: 9, h: 4, minW: 3, minH: 4,
    body: (d) => (
      <div className="grid h-full grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 overflow-auto">
        {d.services.map((s) => (
          <div key={s.name} className="rounded-2xl border border-line p-2.5">
            <div className="mb-1 flex items-center gap-2 text-[13px] font-semibold">
              <i className="grid h-6 w-6 place-items-center rounded-lg bg-acc text-xs not-italic">{s.icon}</i>{s.name}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-mute">
              <Ring pct={s.pct} label={s.label} color={tone[s.tone]} />
              <div>{s.a}<br /><b className="text-ink">{s.b}</b></div>
            </div>
          </div>
        ))}
      </div>
    ),
  },
  notes: { name: "Notes", title: "Notes", w: 3, h: 5, minW: 2, minH: 3, body: () => <Notes /> },
};

export const DEFAULT = [
  { i: "hello", x: 0, y: 0 }, { i: "monitor", x: 9, y: 0 },
  { i: "visits", x: 0, y: 4 }, { i: "online", x: 3, y: 4 }, { i: "errors", x: 6, y: 4 },
  { i: "traffic", x: 0, y: 7 }, { i: "pilots", x: 6, y: 7 },
  { i: "services", x: 0, y: 13 }, { i: "events", x: 9, y: 12 },
].map((p) => ({ ...p, w: WIDGETS[p.i].w, h: WIDGETS[p.i].h }));
