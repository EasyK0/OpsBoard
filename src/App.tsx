import { Component, useEffect, useState, type ReactNode } from "react";
import Grid from "./Grid";
import { compact, type Item } from "./layout";
import { IN_PANEL, useOps, ZONE } from "./data";
import { DEFAULT, WIDGETS } from "./widgets";

type Saved = { items: Item[]; titles: Record<string, string>; dark: boolean };

// Sidebar: the same menu as the WaBotEve panel (the panel opens the tab named after "#").
// The demo has no panel to open, so there the entries are greyed out, with a note below them.
const LINKS = [["🏠", "Home", ""], ["📡", "Live", "#live"], ["🗺️", "Map", "#map"], ["🔗", "My characters", "#esi"], ["📈", "Activity", "#activity"],
  ["💀", "Killboard", "#kills"], ["📋", "7.62 list", "#list762"], ["🏆", "Ranking", "#ranking"], ["📜", "History", "#history"],
  ["📊", "Statistics", "#intel"], ["💰", "Market", "#market"], ["🧩", "EVE apps", "#apps"], ["👤", "Account", "#account"],
  ["🤖", "Bot", "#bot"], ["⚙️", "Settings", "#settings"], ["🖥️", "Ops", "ops/"]];
const PANEL_THEME = "wabot.theme"; // the panel's own light / dark choice, shared with this page

const KEY = "opsboard.v1";
// Inside the WaBotEve panel the board starts dark, like the panel.
const panelDark = () => localStorage.getItem(PANEL_THEME) !== "light";
const fresh = (): Saved => ({ items: DEFAULT, titles: {}, dark: IN_PANEL && panelDark() });

// A saved layout is checked piece by piece: a damaged one gives the default layout back
// instead of a blank page.
const okItem = (it: unknown): it is Item => {
  const o = it as Record<string, unknown>;
  return !!o && typeof o.i === "string" && !!WIDGETS[o.i] && ["x", "y", "w", "h"].every((k) => Number.isFinite(o[k]));
};

function load(): Saved {
  const base = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "") as Partial<Saved>;
    const items = Array.isArray(s.items) ? s.items.filter(okItem) : [];
    const titles = s.titles && typeof s.titles === "object" ? Object.fromEntries(
      Object.entries(s.titles).filter(([, v]) => typeof v === "string")) : {};
    return {
      items: items.length ? items : base.items,
      titles,
      dark: IN_PANEL ? panelDark() : typeof s.dark === "boolean" ? s.dark : base.dark,
    };
  } catch {
    return base;
  }
}

// One widget that cannot draw its data shows a short note; the rest of the board stays.
class Safe extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    return this.state.broken ? <span className="text-xs text-mute">This widget could not show its data.</span> : this.props.children;
  }
}

export default function App() {
  const ops = useOps();
  const [state, setState] = useState(load);
  const [editing, setEditing] = useState(false);
  const [menu, setMenu] = useState(false);
  const [now, setNow] = useState(new Date());
  const { items, titles, dark } = state;

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(state)), [state]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    if (IN_PANEL) localStorage.setItem(PANEL_THEME, dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => { if (IN_PANEL) document.title = "Ops · Cartel Pochven"; }, []);
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  const update = (patch: Partial<Saved>) => setState((s) => ({ ...s, ...patch }));
  const hidden = Object.keys(WIDGETS).filter((id) => !items.some((it) => it.i === id));
  const add = (id: string) => {
    const bottom = Math.max(0, ...items.map((it) => it.y + it.h));
    update({ items: compact([...items, { i: id, x: 0, y: bottom, w: WIDGETS[id].w, h: WIDGETS[id].h }]) });
    setMenu(false);
  };
  const remove = (id: string) => update({ items: compact(items.filter((it) => it.i !== id)) });
  const rename = (id: string, title: string) => update({ titles: { ...titles, [id]: title } });

  const pill = "rounded-full border border-line bg-card px-4 py-1.5 text-xs backdrop-blur";

  return (
    <div className="flex min-h-screen gap-4 p-4">
      <nav className="sticky top-4 hidden h-[calc(100vh-2rem)] w-52 shrink-0 flex-col gap-0.5 overflow-y-auto rounded-3xl bg-side p-3 text-[13px] text-[#aab] md:flex">
        <div className="flex items-center gap-2.5 px-2 pt-1 pb-4 text-[15px] font-bold text-white">
          <i className="grid h-9 w-9 place-items-center rounded-xl bg-white text-acc not-italic">▲</i>Cartel Pochven
        </div>
        {LINKS.map(([icon, name, to]) => (
          <a key={name} href={ops?.live ? "/" + to : undefined}
            className={"flex items-center gap-2.5 rounded-xl px-2.5 py-2 " + (name === "Bot" ? "mt-3.5 " : "") + (name === "Ops" ? "bg-acc text-white" : IN_PANEL ? "hover:bg-white/10 hover:text-white" : "cursor-default opacity-45")}>
            <i className={"w-5 text-center text-[15px] not-italic " + (name === "Ops" ? "" : "grayscale")}>{icon}</i>{name}
          </a>
        ))}
        {!IN_PANEL && <p className="px-2.5 pt-3 text-xs">The grey entries are pages of the WaBotEve panel. They are not part of this demo.</p>}
        <span className="flex-1" />
        <button title="Light / dark" onClick={() => update({ dark: !dark })} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white">{dark ? "☀" : "☾"}</button>
      </nav>

      <main className="min-w-0 flex-1">
        <header className="mb-4 flex flex-wrap items-center gap-3">
          {ops?.live ? <a href="/" className={pill + " text-mute"}>← Cartel Pochven › <b className="text-ink">Ops</b></a>
            : <div className={pill + " text-mute"}>WaBotEve › <b className="text-ink">OpsBoard</b></div>}
          <div className="flex items-center gap-2 text-xs text-mute">
            <span className={"h-2 w-2 rounded-full shadow-[0_0_0_3px] " + (!ops ? "bg-mute shadow-mute/25" : ops.stale ? "bg-bad shadow-bad/25" : "bg-ok shadow-ok/25")} />
            {!ops ? "No data yet" : ops.stale ? <b className="text-bad">{ops.stale}</b> : ops.live ? "Live" : "Demo data"} · {IN_PANEL ? "EVE " : ""}{now.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: ZONE })}
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {editing && (
              <>
                <div className="relative">
                  <button className={pill} onClick={() => setMenu(!menu)} disabled={!hidden.length}>＋ Add widget</button>
                  {menu && hidden.length > 0 && (
                    <div className="absolute right-0 z-30 mt-2 w-48 rounded-2xl border border-line bg-bg p-1 shadow-xl">
                      {hidden.map((id) => (
                        <button key={id} onClick={() => add(id)} className="block w-full rounded-xl px-3 py-2 text-left text-xs hover:bg-acc/10">
                          {WIDGETS[id].name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button className={pill} onClick={() => setState((s) => ({ ...fresh(), dark: s.dark }))}>Reset</button>
              </>
            )}
            <button className={editing ? "rounded-full bg-acc px-4 py-1.5 text-xs text-white" : pill} onClick={() => { setEditing(!editing); setMenu(false); }}>
              {editing ? "✓ Done" : "✎ Edit layout"}
            </button>
          </div>
        </header>

        <Grid items={items} editing={editing} onChange={(next) => update({ items: next })}
          minSize={(id) => ({ w: WIDGETS[id].minW, h: WIDGETS[id].minH })}>
          {(id) => {
            const w = WIDGETS[id];
            const title = titles[id] ?? w.title;
            return (
              <section className={
                "card relative flex h-full flex-col overflow-hidden rounded-[20px] p-4 " +
                (w.dark ? "bg-gradient-to-br from-deep2 to-deep text-[#e8e8f5]"
                  : w.bare ? "" : "border border-line bg-card shadow-[0_10px_30px_rgb(20_20_60/.06)] backdrop-blur-md")
              }>
                {editing && (
                  <button title="Remove" onClick={() => remove(id)}
                    className="absolute top-3 right-3 z-10 grid h-6 w-6 place-items-center rounded-full bg-bad/15 text-xs text-bad">✕</button>
                )}
                {w.title && (
                  <div className="mb-2 flex items-center gap-2 pr-7 font-semibold">
                    {editing ? (
                      <input value={title} onChange={(e) => rename(id, e.target.value)} onPointerDown={(e) => e.stopPropagation()}
                        className="min-w-0 flex-1 rounded-md bg-transparent outline-none focus:bg-acc/10" />
                    ) : <span className="flex-1">{title}</span>}
                    {w.dark && !editing && ops && !ops.stale && <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] text-green-400">● ONLINE</span>}
                  </div>
                )}
                <div className="min-h-0 flex-1">{ops ? <Safe>{w.body(ops)}</Safe> : <span className="text-xs text-mute">Loading…</span>}</div>
              </section>
            );
          }}
        </Grid>
      </main>

      <button title="Light / dark" onClick={() => update({ dark: !dark })}
        className="fixed right-4 bottom-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-acc text-lg text-white shadow-xl md:hidden">
        {dark ? "☀" : "☾"}
      </button>
    </div>
  );
}
