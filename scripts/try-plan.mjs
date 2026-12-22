// Prints a few planned trips as text: node scripts/try-plan.mjs
import { register } from "node:module";
register("data:text/javascript," + encodeURIComponent(`
export async function load(u, c, n) { if (u.endsWith(".json")) { const fs = await import("node:fs"); return { format: "module", shortCircuit: true, source: "export default " + fs.readFileSync(new URL(u), "utf8") }; } return n(u, c); }`));
const { IDEAS, ideaRoute, GUIDE } = await import("../src/lib/guide.js");
const { blankTrip, encodeTrip, decodeTrip, dayLabel, placeName } = await import("../src/lib/trip.js");
const { buildTrip, exampleTrip } = await import("../src/lib/plan.js");

const show = (t) => {
  console.log(`\n=== ${t.name} | ${t.route.map((r) => r.p + r.n).join(" ")}`);
  t.days.forEach((d, i) => {
    console.log(`${dayLabel(t, i)} [${d.type}] ${d.title}${d.go ? `  (${d.go.text})` : ""}${d.note ? "  !" + d.note : ""}`);
    for (const s of d.stops) console.log(`    ${s.w || "  -  "} ${s.t}`);
  });
};
const ex = exampleTrip();
show(ex);
for (const [idea, n] of [["classic", 7], ["south", 9], ["north", 6], ["beach", 5]]) {
  const t = { ...blankTrip(), name: idea, arr: "nrt", dep: "nrt", start: "2027-04-02" };
  t.route = ideaRoute(IDEAS.find((i) => i.id === idea), n, t.arr, t.dep);
  show(buildTrip(t));
}
// every idea at every length, and every single place on its own, must give a full valid trip
const canon = (x) => JSON.stringify(x, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
let bad = 0, empty = 0, count = 0, longest = 0;
for (const idea of IDEAS) for (let n = 2; n <= 24; n++) {
  const t = buildTrip({ ...blankTrip(), route: ideaRoute(idea, n, "hnd", "kix"), arr: "hnd", dep: "kix", start: "2027-03-01" });
  if (t.days.length !== n + 1) { bad++; console.log("LENGTH", idea.id, n, t.days.length); }
  const names = t.days.flatMap((d) => d.stops.filter((s) => s.lat && !/Airport|Land,/.test(s.t)).map((s) => d.p + s.t));
  if (new Set(names).size !== names.length) { bad++; console.log("REPEAT", idea.id, n, names.filter((x, i) => names.indexOf(x) !== i)); }
  empty += t.days.filter((d) => !d.stops.length).length; count += t.days.length;
  const code = await encodeTrip(t); longest = Math.max(longest, code.length);
  const back = await decodeTrip(code);
  if (canon(back.days) !== canon(t.days)) { bad++; const i = back.days.findIndex((d, j) => canon(d) !== canon(t.days[j])); console.log("ROUNDTRIP", idea.id, n, i, JSON.stringify(t.days[i]).slice(0, 400), "\n->", JSON.stringify(back.days[i]).slice(0, 400)); if (bad > 3) process.exit(1); }
}
for (const p of GUIDE) for (const n of [1, 4]) { const t = buildTrip({ ...blankTrip(), route: [{ p: p.id, n }] }); if (t.days.length !== n + 1) bad++; }
console.log(`\nbad ${bad}, free days ${empty} of ${count}, longest link ${longest}, example link ${(await encodeTrip(ex)).length}`);
void placeName;
