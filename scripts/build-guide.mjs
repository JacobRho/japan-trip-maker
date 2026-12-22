// guide.txt -> guide.json. Map pins come from Wikipedia (by article title), cached in
// .coords.json, so a normal rebuild needs no internet. Lines may give lat,lng instead.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const UA = { "User-Agent": "japan-trip-maker-build/1.0" };
const cacheFile = join(root, ".coords.json");
const cache = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : {};

const places = [];
for (const raw of readFileSync(join(root, "src/data/guide.txt"), "utf8").split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith("#")) continue;
  const c = line.replace(/^@/, "").split("|").map((s) => s.trim());
  if (line.startsWith("@")) {
    if (c.length !== 9) throw new Error("bad place line: " + line);
    const [lat, lng] = c[3].split(",").map(Number);
    places.push({ id: c[0], name: c[1], ja: c[2], lat, lng, region: c[4], scene: c[5], nights: +c[6], trips: c[7].split(" "), about: c[8], things: [] });
  } else {
    if (c.length !== 7) throw new Error("bad thing line: " + line);
    const flags = /\s([!*\s]+)$/.exec(c[0])?.[1] || "";
    const t = { t: c[0].replace(/\s[!*\s]+$/, ""), k: c[1], m: +c[2], a: c[3], g: c[4].split(" "), d: c[5] };
    const shut = /\s*\{(\S+)\.\.(\S+)\}$/.exec(t.d);
    if (shut) { t.x = [shut[1], shut[2]]; t.d = t.d.slice(0, shut.index); }
    if (flags.includes("!")) t.b = 1;
    if (flags.includes("*")) t.e = 1;
    if (/^-?[\d.]+,\s*[\d.]+$/.test(c[6])) [t.lat, t.lng] = c[6].split(",").map(Number); else t.w = c[6];
    places.at(-1).things.push(t);
  }
}
const ids = new Set(places.map((p) => p.id));
for (const p of places) p.trips = p.trips.filter((x) => ids.has(x));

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
