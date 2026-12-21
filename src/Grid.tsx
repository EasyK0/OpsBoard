import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { compact, toColumns, type Item } from "./layout";

const COLS = 12;
const ROW = 30;
const GAP = 16;
const PHONE = 760;

type Drag = { id: string; mode: "move" | "resize"; px: number; py: number; start: Item; dx: number; dy: number };

type Props = {
  items: Item[];
  editing: boolean;
  minSize: (id: string) => { w: number; h: number };
  onChange: (items: Item[]) => void;
  children: (id: string) => ReactNode;
};

export default function Grid({ items, editing, minSize, onChange, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1200);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [preview, setPreview] = useState<Item[] | null>(null);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);

  const phone = width < PHONE;
  const cols = phone ? 2 : COLS;
  const colW = (width - GAP * (cols - 1)) / cols;
  const shown = preview ?? (phone ? toColumns(items, 2) : items);
  const px = (it: Item) => ({
    left: it.x * (colW + GAP),
    top: it.y * (ROW + GAP),
    width: it.w * colW + (it.w - 1) * GAP,
    height: it.h * ROW + (it.h - 1) * GAP,
  });

  const begin = (e: PointerEvent, id: string, mode: Drag["mode"]) => {
    if (!editing || phone || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ id, mode, px: e.clientX, py: e.clientY, start: items.find((it) => it.i === id)!, dx: 0, dy: 0 });
  };

  const move = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.px, dy = e.clientY - drag.py;
    const s = drag.start, cw = colW + GAP, rh = ROW + GAP;
    const next = { ...s };
    if (drag.mode === "move") {
      next.x = Math.min(Math.max(0, Math.round(s.x + dx / cw)), COLS - s.w);
      next.y = Math.max(0, Math.round(s.y + dy / rh));
    } else {
      const min = minSize(s.i);
      next.w = Math.min(Math.max(min.w, Math.round(s.w + dx / cw)), COLS - s.x);
      next.h = Math.max(min.h, Math.round(s.h + dy / rh));
    }
    setDrag({ ...drag, dx, dy });
    setPreview(compact(items.map((it) => (it.i === s.i ? next : it)), s.i));
  };

  const end = () => {
    if (preview) onChange(compact(preview));
    cancel();
  };

  // Also when the browser takes the pointer away (a touch turns into scrolling, a system dialog opens).
  const cancel = () => {
    setDrag(null);
    setPreview(null);
  };

  const height = Math.max(0, ...shown.map((it) => (it.y + it.h) * (ROW + GAP)));

  return (
    <div ref={box} className={"relative " + (editing ? "editing" : "")} style={{ height }}>
      {shown.map((it) => {
        const active = drag?.id === it.i;
        let pos = px(it);
        if (active) {
          const s = px(drag.start);
          pos = drag.mode === "move"
            ? { ...s, left: s.left + drag.dx, top: s.top + drag.dy }
            : { ...s, width: Math.max(colW, s.width + drag.dx), height: Math.max(ROW, s.height + drag.dy) };
        }
        return (
          <div key={it.i}>
            {active && (
              <div className="absolute rounded-[20px] bg-acc/15 transition-all duration-150" style={px(it)} />
            )}
            <div
              className={
                "absolute " +
                (active ? "z-20 cursor-grabbing opacity-90 shadow-2xl" : "transition-all duration-200") +
                (editing && !phone ? " cursor-grab" : "")
              }
              style={pos}
              onPointerDown={(e) => begin(e, it.i, "move")}
              onPointerMove={move}
              onPointerUp={end}
              onPointerCancel={cancel}
            >
              {children(it.i)}
              {editing && !phone && (
                <div
                  title="Resize"
                  className="absolute right-1 bottom-1 z-10 h-5 w-5 cursor-se-resize rounded-br-[16px] border-r-[3px] border-b-[3px] border-acc"
                  onPointerDown={(e) => begin(e, it.i, "resize")}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
