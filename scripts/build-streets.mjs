// Railways, rivers, parks, main roads, coast and station names around every guide place,
// from OpenStreetMap (© OpenStreetMap contributors, ODbL). Writes src/data/streets.json.
// Raw answers are kept in the temp folder, so running it again is quick:  npm run streets
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const guide = JSON.parse(readFileSync(new URL("../src/data/guide.json", import.meta.url), "utf8"));
const CACHE = join(tmpdir(), "trip-maker-osm"); mkdirSync(CACHE, { recursive: true });
const MIRRORS = ["https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass-api.de/api/interpreter"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function ask(key, q) {
  const f = join(CACHE, key + ".json");
  if (existsSync(f)) return JSON.parse(readFileSync(f, "utf8"));
  if (process.argv.includes("--cached")) return null;
  for (let round = 0; round < 3; round++) {
    const u = MIRRORS[round % MIRRORS.length];
    try {
      const r = await fetch(u, { method: "POST", headers: { "User-Agent": "trip-map-build/1.0", "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(q), signal: AbortSignal.timeout(200000) });
      if (r.ok) { const j = await r.json(); if (!/error/i.test(j.remark || "")) { writeFileSync(f, JSON.stringify(j)); await sleep(1500); return j; } }
      console.log("   ", key, r.status, u);
    } catch (e) { console.log("   ", key, e.message, u); }
    await sleep(5000 * (round + 1));
  }
  return null;
}

const KLAT = 111.2;
function boxes(p) {
  const kx = KLAT * Math.cos((p.lat * Math.PI) / 180), M = 5.5;
  let l = [p, ...p.things].filter((t) => t.lat).map((t) => [t.lng - M / kx, t.lat - M / KLAT, t.lng + M / kx, t.lat + M / KLAT]);
  for (let again = true; again;) {
    again = false;
    outer: for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j];
      if (a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]) { l[i] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; l.splice(j, 1); again = true; break outer; }
    }
  }
  return l.map((b) => b.map((n) => +n.toFixed(4)));
}
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
function join_(ways) {
  const left = ways.map((w) => [...w]), out = [];
  while (left.length) {
    let c = left.pop();
    for (let go = true; go && !same(c[0], c.at(-1));) {
      go = false;
      for (let i = 0; i < left.length; i++) {
        const w = left[i];
        if (same(c.at(-1), w[0])) c = c.concat(w.slice(1)); else if (same(w.at(-1), c[0])) c = w.concat(c.slice(1));
        else continue;
        left.splice(i, 1); go = true; break;
      }
    }
    out.push(c);
  }
  return out;
}
// the same, but ways may be drawn in either direction
function joinAny(ways) {
  const left = ways.map((w) => [...w]), out = [];
  while (left.length) {
    let c = left.pop();
    for (let go = true; go && !same(c[0], c.at(-1));) {
      go = false;
      for (let i = 0; i < left.length; i++) {
        let w = left[i];
        if (same(c.at(-1), w.at(-1)) || same(c[0], w[0])) w = [...w].reverse();
        if (same(c.at(-1), w[0])) c = c.concat(w.slice(1)); else if (same(w.at(-1), c[0])) c = w.concat(c.slice(1));
        else continue;
        left.splice(i, 1); go = true; break;
      }
    }
    out.push(c);
  }
  return out;
}
function run(p, b) {
  const kx = KLAT * Math.cos((p.lat * Math.PI) / 180);
  const toKm = ([x, y]) => [(x - b[0]) * kx, (y - b[1]) * KLAT], W = (b[2] - b[0]) * kx, H = (b[3] - b[1]) * KLAT;
  const len = (l) => l.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) : 0), 0);
  const area = (l) => Math.abs(l.reduce((s, q, i) => { const n = l[(i + 1) % l.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0) / 2);
  const slim = (pts, tol) => {
    if (pts.length < 3) return pts;
    const keep = new Uint8Array(pts.length), st = [[0, pts.length - 1]]; keep[0] = keep[pts.length - 1] = 1;
    while (st.length) {
      const [i, j] = st.pop(), [ax, ay] = pts[i], [bx, by] = pts[j], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; let m = -1, mi = 0;
      for (let k = i + 1; k < j; k++) { const [x, y] = pts[k], t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)) : 0, d = Math.hypot(x - ax - t * dx, y - ay - t * dy); if (d > m) { m = d; mi = k; } }
      if (m > tol) { keep[mi] = 1; st.push([i, mi], [mi, j]); }
    }
    return pts.filter((_, i) => keep[i]);
  };
  const inside = ([x, y]) => x >= 0 && y >= 0 && x <= W && y <= H;
  // cut one segment to the box
  const cut = ([ax, ay], [bx, by]) => {
    let t0 = 0, t1 = 1; const dx = bx - ax, dy = by - ay;
    for (const [pp, q] of [[-dx, ax], [dx, W - ax], [-dy, ay], [dy, H - ay]]) { if (!pp) { if (q < 0) return null; } else { const r = q / pp; if (pp < 0) { if (r > t1) return null; t0 = Math.max(t0, r); } else { if (r < t0) return null; t1 = Math.min(t1, r); } } }
    return t0 < t1 ? [t0 ? [ax + t0 * dx, ay + t0 * dy] : [ax, ay], t1 < 1 ? [ax + t1 * dx, ay + t1 * dy] : [bx, by]] : null;
  };
  const clipLine = (l) => {
    const out = []; let c = null;
    for (let i = 1; i < l.length; i++) { const s = cut(l[i - 1], l[i]); if (!s) { c = null; continue; } if (c && same(c.at(-1), s[0])) c.push(s[1]); else out.push(c = [s[0], s[1]]); }
    return out;
  };
  const clipPoly = (l) => {
    for (const [ax, lim, sg] of [[0, 0, 1], [0, W, -1], [1, 0, 1], [1, H, -1]]) {
      const o = [], inn = (q) => (q[ax] - lim) * sg >= 0;
      l.forEach((q, i) => { const pr = l[(i + l.length - 1) % l.length]; if (inn(q) !== inn(pr)) { const t = (lim - pr[ax]) / (q[ax] - pr[ax]); o.push([pr[0] + t * (q[0] - pr[0]), pr[1] + t * (q[1] - pr[1])]); } if (inn(q)) o.push(q); });
      l = o; if (!l.length) break;
    }
    return l;
  };
  // parallel tracks and carriageways become one line
  const thin = (lines, gap) => {
    const seen = new Set(), out = [], cell = (x, y) => Math.floor(x / gap) + "," + Math.floor(y / gap);
    for (const l of lines.sort((a, c) => len(c) - len(a))) {
      const pts = []; for (let i = 1; i < l.length; i++) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]), n = Math.max(1, Math.ceil(d / (gap / 2))); for (let k = 0; k < n; k++) pts.push([l[i - 1][0] + ((l[i][0] - l[i - 1][0]) * k) / n, l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * k) / n]); }
      let cur = null; const part = [];
      for (const q of pts) { let hit = false; for (let a = -1; a < 2 && !hit; a++) for (let c = -1; c < 2 && !hit; c++) hit = seen.has(cell(q[0] + a * gap, q[1] + c * gap)); if (hit) { if (cur) cur.gap = (cur.gap || 0) + 1; if (cur?.gap > 3) cur = null; else cur?.push(q); } else { if (!cur) part.push(cur = []); cur.gap = 0; cur.push(q); } }
      for (const s of part) if (len(s) > gap * 3) out.push(s);
      for (const q of pts) seen.add(cell(...q));
    }
    return out;
  };
  const num = (v) => { v = v < 0 ? ~(v << 1) : v << 1; let s = ""; while (v >= 32) { s += String.fromCharCode((32 | (v & 31)) + 63); v >>= 5; } return s + String.fromCharCode(v + 63); };
  const enc = (ls) => ls.map((l) => { let x = 0, y = 0, s = ""; for (const q of l) { const a = Math.round(q[0] * 100), c = Math.round(q[1] * 100); if (s && a === x && c === y) continue; s += num(a - x) + num(c - y); x = a; y = c; } return s; }).join(" ");
  return { toKm, W, H, kx, len, area, slim, inside, clipLine, clipPoly, thin, enc };
}

const out = {}, all = guide.filter((g) => g.things.length); let total = 0, missing = [];
const query = (bb) => `[out:json][timeout:180];(way[natural=coastline](${bb});way[railway~"^(rail|subway|light_rail|monorail|tram|narrow_gauge)$"][!service](${bb});way[highway~"^(motorway|trunk|primary)$"](${bb});way[waterway=river](${bb});way[natural=water](${bb});relation[natural=water](${bb});way[leisure~"^(park|garden)$"](${bb});relation[leisure=park](${bb});node[railway=station](${bb}););out geom;`;
const fetchBox = (p, n, b) => ask(`${p.id}-${n}-${b.join("_")}`, query(`${b[1]},${b[0]},${b[3]},${b[2]}`));
// the public servers are often busy, so go round again for the ones that failed
for (let pass = 0; pass < 8; pass++) {
  missing = [];
  for (const p of all) for (const [n, b] of boxes(p).entries()) if (!(await fetchBox(p, n, b))) missing.push(p.id);
  console.log("pass", pass + 1, "missing:", missing.join(" ") || "none");
  if (!missing.length || process.argv.includes("--cached")) break;
  await sleep(45000);
}
if (missing.length) console.log("STILL MISSING", missing.join(" "));
for (const p of all) {
  out[p.id] = [];
  for (const [n, b] of boxes(p).entries()) {
    if (missing.includes(p.id)) continue;
    const j = await fetchBox(p, n, b);
    const k = run(p, b), geo = (g) => g.filter(Boolean).map((q) => [q.lon, q.lat]), big = Math.max(k.W, k.H) > 26, tol = big ? 0.03 : 0.018;
    const L = { rail: [], road: [], river: [], coast: [], water: [], park: [] }, st = {};
    for (const e of j.elements) {
      const t = e.tags || {};
      if (e.type === "node") { const name = (t["name:en"] || "").replace(/ (Station|Sta\.?)$/i, "").replace(/\s*\(.*\)$/, ""); if (name && name.length < 24 && !t.disused) { const q = k.toKm([e.lon, e.lat]); const s = (st[name] ||= [0, q[0], q[1]]); s[0]++; } continue; }
      if (e.type === "way") {
        const g = geo(e.geometry);
        if (t.natural === "coastline") L.coast.push(g); else if (t.railway) L.rail.push(g); else if (t.highway) L.road.push(g); else if (t.waterway) L.river.push(g);
        else if (same(g[0], g.at(-1))) (t.natural ? L.water : L.park).push([g]);
      } else { const ways = e.members.filter((m) => m.geometry && m.type === "way").map((m) => geo(m.geometry)); const rings = joinAny(ways).filter((r) => r.length > 3 && same(r[0], r.at(-1))); if (rings.length) (t.natural ? L.water : L.park).push(rings); }
    }
    const lines = (l, gap, min) => k.enc(k.thin(joinAny(l).map((w) => w.map(k.toKm)).flatMap(k.clipLine), gap).filter((w) => k.len(w) > min).map((w) => k.slim(w, tol)));
    const polys = (l, min) => k.enc(l.flat().map((r) => k.clipPoly(r.slice(0, -1).map(k.toKm))).filter((r) => r.length > 2 && k.area(r) > min).map((r) => k.slim([...r, r[0]], tol)).filter((r) => r.length > 3));
    // sea: OSM draws coasts with the land on the left, so walk each cut coast and close it along the box edge
    const chains = join_(L.coast).map((c) => c.map(k.toKm)), sea = [], ends = [];
    const round = (q) => { const e = 1e-6; return q[1] <= e ? q[0] : q[0] >= k.W - e ? k.W + q[1] : q[1] >= k.H - e ? 2 * k.W + k.H - q[0] : 2 * k.W + 2 * k.H - q[1]; };
    const P = 2 * (k.W + k.H), corner = [[k.W, [k.W, 0]], [k.W + k.H, [k.W, k.H]], [2 * k.W + k.H, [0, k.H]], [P, [0, 0]]];
    let islands = [];
    for (const c of chains) {
      if (same(c[0], c.at(-1)) && c.every(k.inside)) { islands.push(c); continue; }
      const parts = k.clipLine(c); if (same(c[0], c.at(-1)) && parts.length > 1 && same(parts[0][0], parts.at(-1).at(-1))) parts[0] = parts.pop().concat(parts[0].slice(1));
      for (const s of parts) { const on = (q) => q[0] < 1e-6 || q[1] < 1e-6 || q[0] > k.W - 1e-6 || q[1] > k.H - 1e-6; if (on(s[0]) && on(s.at(-1))) ends.push({ s, a: round(s[0]), z: round(s.at(-1)) }); }
    }
    // land rings: from the end of a coast, go anticlockwise round the box to the next coast's start
    const land = [], todo = new Set(ends);
    while (todo.size) {
      const first = [...todo][0]; let cur = first, ring = [];
      for (let guard = 0; guard < 500; guard++) {
        ring.push(...cur.s); todo.delete(cur);
        const next = ends.map((e) => ({ e, d: (e.a - cur.z + P) % P })).sort((a, c) => a.d - c.d)[0];
        for (const [at, q] of corner.map(([at, q]) => [(at - cur.z + P) % P, q]).sort((a, c) => a[0] - c[0])) if (at < next.d) ring.push(q);
        if (next.e === first || !todo.has(next.e)) break;
        cur = next.e;
      }
      land.push(ring);
    }
    // islands wind anticlockwise; a lone clockwise ring would be a bay drawn as sea
    const ccw = (r) => r.reduce((s, q, i) => { const m = r[(i + 1) % r.length]; return s + q[0] * m[1] - m[0] * q[1]; }, 0) > 0;
    islands = islands.filter((r) => ccw(r) && k.area(r) > 0.01);
    if (land.length || islands.length) sea.push(...land, ...islands.map((r) => r.slice(0, -1)));
    const o = { b, k: +k.kx.toFixed(3) };
    if (sea.length) o.l = k.enc(sea.filter((r) => k.area(r) > 0.005).map((r) => k.slim([...r, r[0]], tol)));
    o.w = polys(L.water, big ? 0.12 : 0.04); o.g = polys(L.park, big ? 0.15 : 0.05);
    o.v = lines(L.river, 0.09, 1.2); o.h = lines(L.road, 0.09, 0.5); o.r = lines(L.rail, 0.08, 0.4);
    const S = Object.entries(st).sort((a, c) => c[1][0] - a[1][0]).slice(0, big ? 60 : 70).filter(([, s], i, all) => !all.slice(0, i).some(([, u]) => Math.hypot(u[1] - s[1], u[2] - s[2]) < 0.35));
    o.s = S.map(([name, s]) => [name, +s[1].toFixed(2), +s[2].toFixed(2)]);
    out[p.id].push(o);
    const size = JSON.stringify(o).length; total += size;
    console.log(p.id, n, `${k.W.toFixed(0)}x${k.H.toFixed(0)} km`, (size / 1024).toFixed(1) + " KB", "coast", chains.length, "land", o.l ? land.length + "+" + islands.length : "all", "r" + o.r.length, "h" + o.h.length, "w" + o.w.length, "g" + o.g.length, "s" + o.s.length);
  }
}
writeFileSync(new URL("../src/data/streets.json", import.meta.url), JSON.stringify(out));
console.log((total / 1024).toFixed(0), "KB in all");
