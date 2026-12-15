export type Item = { i: string; x: number; y: number; w: number; h: number };

const overlap = (a: Item, b: Item) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

// Packs items upwards. The pinned item (the one being dragged) keeps its place
// and everything else flows around it.
export function compact(items: Item[], pinned?: string): Item[] {
  const placed: Item[] = [];
  const fixed = items.find((it) => it.i === pinned);
  if (fixed) placed.push({ ...fixed });
  const rest = items
    .filter((it) => it.i !== pinned)
    .sort((a, b) => a.y - b.y || a.x - b.x);
  for (const it of rest) {
    const next = { ...it, y: 0 };
    for (let hit = placed.find((p) => overlap(p, next)); hit; hit = placed.find((p) => overlap(p, next)))
      next.y = hit.y + hit.h;
    placed.push(next);
  }
  return placed;
}

// Narrow screens: same order, small cards side by side, the rest full width.
export function toColumns(items: Item[], cols: number): Item[] {
  const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
  let x = 0, y = 0, rowH = 0;
  return sorted.map((it) => {
    const w = it.h <= 3 ? 1 : cols;
    if (x + w > cols) { x = 0; y += rowH; rowH = 0; }
    const out = { ...it, x, y, w };
    x += w;
    rowH = Math.max(rowH, it.h);
    return out;
  });
}
