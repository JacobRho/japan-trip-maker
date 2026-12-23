// Plans thousands of trips and checks that each one makes sense. Part of "npm test".
import { register } from "node:module";
import { readFileSync } from "node:fs";
register("data:text/javascript," + encodeURIComponent(`
export async function load(u, c, n) { if (u.endsWith(".json")) { const fs = await import("node:fs"); return { format: "module", shortCircuit: true, source: "export default " + fs.readFileSync(new URL(u), "utf8") }; } return n(u, c); }`));
const { IDEAS, INTERESTS, GUIDE, PLACE, ideaRoute, thing } = await import("../src/lib/guide.js");
const { blankTrip, dayDate, encodeTrip, decodeTrip } = await import("../src/lib/trip.js");
const { buildTrip } = await import("../src/lib/plan.js");

const fails = {}; let trips = 0;
const ok = (c, what, eg) => { if (!c) (fails[what] ||= []).push(eg); };
const mins = (w) => { const [h, m] = w.split(":").map(Number); return h * 60 + m; };
const plan = (idea, n, start, prefs = {}) => {
  const away = ["beach", "south", "north"].includes(idea.id), t = { ...blankTrip(), start, arr: "hnd", dep: away ? "hnd" : "kix" };
  t.prefs = { ...t.prefs, ...prefs }; t.route = ideaRoute(idea, n, t.arr, t.dep, start); trips++;
  return buildTrip(t);
};
const classic = IDEAS.find((i) => i.id === "classic");

// Written out here on purpose, so a slip in guide.txt can't hide itself.
const MONTHS = { "Ski or snowboard day": [12, 1, 2, 3, 4, 5], "Shiribetsu River rafting": [4, 5, 6, 7, 8, 9, 10], "Kamikōchi": [4, 5, 6, 7, 8, 9, 10, 11], "Snow crab dinner": [11, 12, 1, 2, 3], "Farm Tomita": [5, 6, 7, 8, 9, 10], "Jōmon Sugi hike": [3, 4, 5, 6, 7, 8, 9, 10, 11], "Yonehara Beach": [3, 4, 5, 6, 7, 8, 9, 10], "Kouri Island beach": [3, 4, 5, 6, 7, 8, 9, 10] };
const CLOSED = { "Ghibli Museum": [2], "Nintendo Museum": [2], "Kyoto International Manga Museum": [3], "Shinjuku Gyoen": [1], "Tsukiji Outer Market": [0], "Imperial Palace East Gardens": [1, 5] };
for (const name of [...Object.keys(MONTHS), ...Object.keys(CLOSED)]) ok(GUIDE.some((p) => thing(p.id, name)), "a place these checks look for is no longer in the guide", name);

console.log("every kind of trip, all year round");
const PREFS = [{}, { pace: "easy" }, { pace: "packed" }, { likes: ["food", "hist", "photo"] }, { likes: ["anime"], kids: true }, { likes: ["nature", "onsen"], easy: true }];
let days = 0, free = 0;
for (const idea of IDEAS) for (const n of [3, 5, 7, 10, 14]) for (let mo = 1; mo <= 12; mo++) for (const s of [3, 5, 8]) for (const prefs of PREFS) {
  const t = plan(idea, n, `2027-${String(mo).padStart(2, "0")}-${String(s).padStart(2, "0")}`, prefs), eg = `${idea.id}, ${n} nights from ${t.start}, ${JSON.stringify(prefs)}`, seen = new Set();
  ok(t.days.length === n + 1, "wrong number of days", eg);
  t.days.forEach((d, i) => {
    const dt = dayDate(t, i), month = +dt.iso.slice(5, 7); days++;
    if (!d.stops.length) free++;
    for (const s of d.stops) {
      const g = thing(d.p, s.t); if (!g) continue;
      const it = `${s.t} on ${dt.iso}: ${eg}`;
      ok(!seen.has(d.p + s.t), "the same thing twice", it); seen.add(d.p + s.t);
      ok(!CLOSED[s.t]?.includes(dt.n) && !g.c?.includes(dt.n), "closed that day of the week", it);
      ok(!MONTHS[s.t] || MONTHS[s.t].includes(month), "out of season", it);
      ok(!g.x?.some(([a, b]) => dt.iso >= a && dt.iso <= b), "closed on that date", it);
      if (s.w && !g.e && ["temple", "castle", "garden", "museum", "art"].includes(g.k)) ok(mins(s.w) <= Math.max(990, g.l || 0), "starts too late in the day", `${s.w} ${it}`);
    }
  });
}
ok(free / days < 0.01, "too many days with nothing on them", `${free} of ${days}`);

console.log("the big sights are in the classic trip");
const CITY = { tokyo: ["Sensō-ji", "Shibuya Crossing", "Akihabara", "teamLab Planets"], kyoto: ["Fushimi Inari Taisha", "Kiyomizu-dera", "Kinkaku-ji", "Arashiyama Bamboo Grove"] };
for (const n of [7, 10, 12, 14]) for (let mo = 1; mo <= 12; mo++) for (let s = 3; s < 10; s++) {
  const t = plan(classic, n, `2027-${String(mo).padStart(2, "0")}-${String(s).padStart(2, "0")}`), have = new Set(t.days.flatMap((d) => d.stops.map((x) => d.p + x.t)));
  for (const p in CITY) for (const x of CITY[p]) ok(have.has(p + x), "a big sight is missing", `${x}: ${n} nights from ${t.start}`);
  if (n >= 10) for (const p of ["nara", "miyajima"]) ok(t.days.some((d) => d.p === p), "a big sight is missing", `${PLACE[p].name}: ${n} nights from ${t.start}`);
}

console.log("no dates, every place on its own, and share links");
const canon = (x) => JSON.stringify(x, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
for (const idea of IDEAS) for (let n = 2; n <= 24; n++) {
  const t = plan(idea, n, null), back = await decodeTrip(await encodeTrip(t));
  ok(t.days.length === n + 1, "wrong number of days", `${idea.id} ${n}, no dates`);
  ok(canon(back.days) === canon(t.days), "a share link changes the trip", `${idea.id} ${n}`);
}
for (const p of GUIDE) for (const n of [1, 4]) { trips++; ok(buildTrip({ ...blankTrip(), route: [{ p: p.id, n }] }).days.length === n + 1, "wrong number of days", `only ${p.id}, ${n}`); }
ok(INTERESTS.every(([i]) => GUIDE.some((p) => p.things.some((t) => t.g.includes(i)))), "an interest with nothing in the guide", "");

console.log("links sent before the guide changed");
const same = (a, b) => a === b || (/rafting/.test(a) && /rafting/.test(b)); // one name was misspelled, and has been corrected
for (const old of JSON.parse(readFileSync(new URL("old-links.json", import.meta.url), "utf8"))) {
  const t = await decodeTrip(old.code);
  ok(t.days.length === old.days.length, "an old link lost days", old.days[0].title);
  old.days.forEach((d, i) => {
    const now = t.days[i];
    ok(now.p === d.p && now.title === d.title && now.stops.length === d.stops.length, "an old link changed", d.title);
    d.stops.forEach(([w, name, lat, lng], j) => { const s = now.stops[j] || {}; ok((s.w || "") === w && same(s.t, name) && (s.lat ?? null) === lat && (s.lng ?? null) === lng, "an old link changed", name); });
  });
}

const bad = Object.entries(fails);
for (const [what, l] of bad) { console.log(`  FAIL ${what} (${l.length} times), for example:`); for (const e of l.slice(0, 3)) console.log("    ", e); }
console.log(`${trips} trips planned, ${bad.length ? bad.length + " kinds of problem" : "no problems"}`);
process.exit(bad.length ? 1 : 0);
