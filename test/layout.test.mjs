import { test } from "node:test";
import assert from "node:assert/strict";
import { compact, toColumns } from "../src/layout.ts";

// 500 boards with 1 to 10 cards on 12 columns, overlapping and out of order, the same on every run.
let seed = 1;
const rnd = (n) => (seed = (seed * 16807) % 2147483647) % n;
const BOARDS = Array.from({ length: 500 }, () => Array.from({ length: 1 + rnd(10) }, (_, k) => {
  const w = 1 + rnd(12);
  return { i: `card${k}`, x: rnd(13 - w), y: rnd(20), w, h: 1 + rnd(12) };
}));

// Every grid cell may belong to one card only, and no card may leave the columns.
function assertFits(items, cols) {
  const used = new Map();
  for (const it of items) {
    assert.ok(it.x >= 0 && it.y >= 0 && it.x + it.w <= cols, `${it.i} is outside the ${cols} columns`);
    for (let x = it.x; x < it.x + it.w; x++)
      for (let y = it.y; y < it.y + it.h; y++) {
        assert.ok(!used.has(`${x},${y}`), `${it.i} overlaps ${used.get(`${x},${y}`)}`);
        used.set(`${x},${y}`, it.i);
      }
  }
}

const ids = (items) => items.map((it) => it.i);
const readingOrder = (items) => ids([...items].sort((a, b) => a.y - b.y || a.x - b.x));

test("compact: no overlaps, inside the columns, nothing lost", () => {
  for (const board of BOARDS) {
    const before = structuredClone(board);
    const out = compact(board);
    assertFits(out, 12);
    assert.deepEqual(ids(out), readingOrder(board));
    assert.deepEqual(board, before, "the saved layout must not change");
  }
});

test("compact: the dragged card keeps its place, the others make room", () => {
  for (const board of BOARDS) {
    const dragged = board.at(-1);
    const out = compact(board, dragged.i);
    assertFits(out, 12);
    assert.deepEqual(out.find((it) => it.i === dragged.i), dragged);
    assert.equal(out.length, board.length);
  }
});

test("compact: cards move up into the free space and keep their column", () => {
  const out = compact([{ i: "b", x: 0, y: 9, w: 6, h: 2 }, { i: "a", x: 0, y: 4, w: 6, h: 3 }, { i: "c", x: 6, y: 9, w: 6, h: 2 }]);
  assert.deepEqual(out, [{ i: "a", x: 0, y: 0, w: 6, h: 3 }, { i: "b", x: 0, y: 3, w: 6, h: 2 }, { i: "c", x: 6, y: 0, w: 6, h: 2 }]);
});

test("toColumns: no overlaps, inside two columns, same order", () => {
  for (const board of BOARDS) {
    const out = toColumns(board, 2);
    assertFits(out, 2);
    assert.deepEqual(ids(out), readingOrder(board));
    assert.deepEqual(readingOrder(out), ids(out));
  }
});

test("toColumns: small cards side by side, the rest full width", () => {
  const out = toColumns([{ i: "a", x: 0, y: 0, w: 3, h: 3 }, { i: "b", x: 3, y: 0, w: 3, h: 3 }, { i: "big", x: 0, y: 3, w: 6, h: 6 }], 2);
  assert.deepEqual(out.map(({ i, x, y, w }) => [i, x, y, w]), [["a", 0, 0, 1], ["b", 1, 0, 1], ["big", 0, 3, 2]]);
});
