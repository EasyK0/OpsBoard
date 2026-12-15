import { useEffect, useState } from "react";
import Grid from "./Grid";
import { compact, type Item } from "./layout";
import { useOps } from "./data";
import { DEFAULT, WIDGETS } from "./widgets";

type Saved = { items: Item[]; titles: Record<string, string>; dark: boolean };

// Sidebar: the panel's own pages (the panel opens the tab named after "#"). The demo has no panel to open.
const LINKS = [["🏠", "Home", "home"], ["📡", "Live", "live"], ["🗺️", "Map", "map"], ["💀", "Killboard", "kills"], ["📋", "7.62 list", "list762"], ["⚙️", "Settings", "settings"]];

const KEY = "opsboard.v1";
// Inside the WaBotEve panel the board starts dark, like the panel.
const fresh = (): Saved => ({ items: DEFAULT, titles: {}, dark: location.pathname.startsWith("/ops") });

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "") as Saved;
    return { ...s, items: s.items.filter((it) => WIDGETS[it.i]) };
  } catch {
    return fresh();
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
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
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
      <nav className="sticky top-4 hidden h-[calc(100vh-2rem)] w-16 shrink-0 flex-col items-center gap-3 rounded-3xl bg-side py-4 text-lg text-[#aab] md:flex">
        <i className="grid h-10 w-10 place-items-center rounded-xl bg-white font-extrabold text-acc not-italic">O</i>
        <i title="Ops" className="grid h-10 w-10 place-items-center rounded-xl bg-acc text-white not-italic">▦</i>
        {LINKS.map(([icon, name, tab]) => (
          <a key={tab} title={ops?.live ? name : name + " (in the WaBotEve panel)"} href={ops?.live ? (tab === "home" ? "/" : "/#" + tab) : undefined}
            className="grid h-10 w-10 place-items-center rounded-xl grayscale hover:bg-white/10 hover:grayscale-0">{icon}</a>
        ))}
        <span className="flex-1" />
        <button title="Light / dark" onClick={() => update({ dark: !dark })} className="grid h-10 w-10 place-items-center">{dark ? "☀" : "☾"}</button>
      </nav>

      <main className="min-w-0 flex-1">
        <header className="mb-4 flex flex-wrap items-center gap-3">
          {ops?.live ? <a href="/" className={pill + " text-mute"}>← WaBotEve › <b className="text-ink">Ops</b></a>
            : <div className={pill + " text-mute"}>WaBotEve › <b className="text-ink">Control center</b></div>}
          <div className="flex items-center gap-2 text-xs text-mute">
            <span className="h-2 w-2 rounded-full bg-ok shadow-[0_0_0_3px] shadow-ok/25" />
            {ops?.live ? "Live" : "Demo data"} · {now.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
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
                    {w.dark && !editing && <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] text-green-400">● ONLINE</span>}
                  </div>
                )}
                <div className="min-h-0 flex-1">{ops ? w.body(ops) : <span className="text-xs text-mute">Loading…</span>}</div>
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
