// guide.txt -> guide.json. Map pins come from Wikipedia (by article title), cached in
// .coords.json, so a normal rebuild needs no internet. Lines may give lat,lng instead.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const UA = { "User-Agent": "japan-trip-maker-build/1.0" };
const cacheFile = join(root, ".coords.json");
const cache = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : {};

// {rules} at the end of a sentence -> what the planner needs to know
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function rule(t, r, line) {
  const no = () => { throw new Error(`can't read {${r}} in: ${line}`); };
  const day = (x) => { const m = /^(\d{1,2}) (\w{3})$/.exec(x), n = m ? MONTHS.indexOf(m[2]) : -1; return n < 0 ? no() : `${String(n + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`; };
  let m;
  if ((m = /^(\d{4}-\d\d-\d\d)\.\.(\d{4}-\d\d-\d\d)$/.exec(r)) && m[1] <= m[2]) (t.x ||= []).push([m[1], m[2]]);
  else if (r === "open daily") t.c = [];
  else if ((m = /^closed (.+)$/.exec(r))) t.c = m[1].split(" ").map((d) => (DAYS.includes(d) ? DAYS.indexOf(d) : no()));
  else if ((m = /^open (.+)\.\.(.+)$/.exec(r))) t.o = [day(m[1]), day(m[2])];
  else if ((m = /^by (\d\d):(\d\d)$/.exec(r))) t.l = +m[1] * 60 + +m[2];
  else if (r === "early") t.f = 1;
  else if ((m = /^must for (.+)$/.exec(r))) t.h = m[1].split(" ");
  else no();
}

const places = [];
for (const raw of readFileSync(join(root, "src/data/guide.txt"), "utf8").split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith("#")) continue;
  const c = line.replace(/^@/, "").split("|").map((s) => s.trim());
  if (line.startsWith("@")) {
    if (c.length !== 9) throw new Error("bad place line: " + line);
    const [lat, lng] = c[3].split(",").map(Number);
    places.push({ id: c[0], name: c[1], ja: c[2], lat, lng, region: c[4], scene: c[5], nights: +c[6], trips: c[7].split(" ").map((x) => x.replace("+", "")), top: c[7].split(" ").filter((x) => x.endsWith("+")).map((x) => x.slice(0, -1)), about: c[8], things: [] });
  } else {
    if (c.length !== 7) throw new Error("bad thing line: " + line);
    const flags = /\s([!*+\s]+)$/.exec(c[0])?.[1] || "";
    const t = { t: c[0].replace(/\s[!*+\s]+$/, ""), k: c[1], m: +c[2], a: c[3], g: c[4].split(" "), d: c[5] };
    for (let r; (r = /\s*\{([^{}]*)\}$/.exec(t.d)); t.d = t.d.slice(0, r.index)) rule(t, r[1], line);
    if (/[{}]/.test(t.d)) throw new Error("rules go at the end of the sentence: " + line);
    if (flags.includes("+")) t.s = 1;
    if (flags.includes("!")) t.b = 1;
    if (flags.includes("*")) t.e = 1;
    if (/^-?[\d.]+,\s*[\d.]+$/.test(c[6])) [t.lat, t.lng] = c[6].split(",").map(Number); else t.w = c[6];
    places.at(-1).things.push(t);
  }
}
const ids = new Set(places.map((p) => p.id));
for (const p of places) { p.trips = p.trips.filter((x) => ids.has(x)); if (p.top.some((x) => !ids.has(x))) throw new Error("unknown day trip from " + p.id); if (!p.top.length) delete p.top; }

const need = [...new Set(places.flatMap((p) => p.things.map((t) => t.w)).filter((w) => w && !cache[w]))];
for (let i = 0; i < need.length; i += 40) {
  const batch = need.slice(i, i + 40);
  let cont = {};
  do {
    const q = new URLSearchParams({ action: "query", prop: "coordinates", titles: batch.join("|"), redirects: 1, format: "json", formatversion: 2, colimit: "max", ...cont });
    const j = await (await fetch("https://en.wikipedia.org/w/api.php?" + q, { headers: UA })).json();
    const back = {};
    for (const n of [...(j.query.normalized || []), ...(j.query.redirects || [])]) back[n.to] = [...(back[n.to] || []), n.from, ...(back[n.from] || [])];
    for (const pg of j.query.pages) {
      const co = pg.coordinates?.[0];
      if (co) for (const n of [pg.title, ...(back[pg.title] || [])]) if (batch.includes(n)) cache[n] = [+co.lat.toFixed(4), +co.lon.toFixed(4)];
    }
    cont = j.continue || null;
  } while (cont);
}
writeFileSync(cacheFile, JSON.stringify(cache, null, 1));

const km = (a, b) => Math.hypot((a.lat - b.lat) * 111, (a.lng - b.lng) * 111 * Math.cos(a.lat * Math.PI / 180));
let bad = 0;
for (const p of places) for (const t of p.things) {
  if (t.w) {
    const co = cache[t.w];
    if (!co) { console.log("NO PIN  ", p.id, "|", t.t, "|", t.w); bad++; }
    else [t.lat, t.lng] = co;
    delete t.w;
  }
  if (t.lat && km(p, t) > 30) console.log("FAR     ", p.id, "|", t.t, "|", km(p, t).toFixed(0) + " km");
}
writeFileSync(join(root, "src/data/guide.json"), JSON.stringify(places));
console.log(`${places.length} places, ${places.reduce((n, p) => n + p.things.length, 0)} things, ${bad} without a pin`);
