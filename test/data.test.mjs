import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.location = { pathname: "/" }; // data.ts reads the address when it is loaded
const { normalize, status } = await import("../src/data.ts");

test("normalize: an answer that is no object gives an empty board", () => {
  const empty = normalize({});
  for (const raw of [null, undefined, "text", 5, [1, 2]]) assert.deepEqual(normalize(raw), empty);
  assert.equal(empty.live, true);
  assert.deepEqual(empty.host, { name: "", os: "", uptime: null, load: null });
  assert.deepEqual(empty.week, { days: [], visits: [], people: [], logins: [], chat: [] });
  for (const key of ["cpu", "resp", "pilots", "events", "services"]) assert.deepEqual(empty[key], []);
});

test("normalize: a field of the wrong type is dropped, the others stay", () => {
  const d = normalize({
    user: 5, version: "1.0", ram: "61", disk: 38, host: { name: "web", os: null, uptime: "long", load: 0.4 },
    pilots: {}, services: "none", events: [{ kind: "ok", text: "hello" }], week: null,
  });
  assert.deepEqual([d.user, d.version, d.ram, d.disk], ["", "1.0", null, 38]);
  assert.deepEqual(d.host, { name: "web", os: "", uptime: null, load: 0.4 });
  assert.deepEqual([d.pilots, d.services], [[], []]);
  assert.deepEqual(d.events, [{ kind: "ok", text: "hello" }]);
  assert.deepEqual(d.week.visits, []);
});

test("normalize: lists of numbers keep only real numbers", () => {
  const d = normalize({ cpu: [1, null, "2", NaN, Infinity, 3.5], errorTrend: { 0: 1 }, week: { days: ["Mon", 2], visits: [7, "x"], chat: 3 } });
  assert.deepEqual(d.cpu, [1, 3.5]);
  assert.deepEqual(d.errorTrend, []);
  assert.deepEqual([d.week.days, d.week.visits, d.week.chat], [["Mon", "2"], [7], []]);
});

test("normalize: unknown fields do not get in, and an answer is always live", () => {
  const d = normalize({ live: false, secret: "x" });
  assert.equal(d.live, true);
  assert.ok(!("secret" in d));
});

const service = (tone) => ({ name: "Web", icon: "", pct: 100, label: "OK", a: "", b: "", tone });
const board = (tones, errors) => normalize({ services: tones.map(service), errors });

test("status: counts the services that are down and the errors", () => {
  assert.equal(status(board(["ok", "warn"], 0)), "All systems running · 0 errors in 24 h");
  assert.equal(status(board(["ok", "bad"], 1)), "1 service needs attention · 1 error in 24 h");
  assert.equal(status(board(["bad", "bad"], 4)), "2 services need attention · 4 errors in 24 h");
});

test("status: a state that is not known is never called good", () => {
  const lost = "The panel answered HTTP 404 · trying again";
  assert.equal(status({ ...normalize({}), stale: lost }), "No data yet"); // the first answer failed
  assert.equal(status(normalize({ user: "Admin", errors: 0 })), "No data yet"); // an answer without services
  assert.equal(status({ ...board(["ok"], 0), stale: lost }), "Status unknown"); // it answered before, now it does not
  assert.equal(status({ ...board(["bad"], 3), stale: lost }), "Status unknown");
  assert.equal(status(board(["ok"], undefined)), "All systems running"); // no error count in the answer
});

test("normalize: a missing counter is unknown, not zero", () => {
  const d = normalize({ visits: 0, online: "3" });
  assert.deepEqual([d.visits, d.people, d.online, d.errors], [0, null, null, null]);
});
