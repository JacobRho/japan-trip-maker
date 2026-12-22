// A small Mercator map of Japan as SVG paths. Units are arbitrary; labels are sized by the caller.
import japan from "../data/japan.json";
import neighbors from "../data/neighbors.json";
import STREETS from "../data/streets.json"; // © OpenStreetMap contributors, made by scripts/build-streets.mjs

const R = 1000 / (2 * Math.PI) * 10; // map units
export const px = (lng) => R * (lng - 122) * (Math.PI / 180);
export const py = (lat) => R * (1.0 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)));
export const xy = (p) => ({ x: px(p.lng), y: py(p.lat) });

const path = (geom) => {
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
  return polys.map((poly) => poly.map((ring) => "M" + ring.map(([a, b]) => `${px(a).toFixed(2)} ${py(b).toFixed(2)}`).join("L") + "Z").join("")).join("");
};
export const JAPAN = path(japan.geometry || japan.features[0].geometry);
export const NEAR = neighbors.features.map((f) => path(f.geometry)).join("");
// map units per kilometre at a latitude
export const perKm = (lat) => (R * Math.PI) / 180 / (111.32 * Math.cos((lat * Math.PI) / 180));

// A box around some points, at least minKm wide, in the shape of the frame.
export function fit(points, w, h, minKm, pad = 0.18) {
  const p = points.map(xy);
  const x0 = Math.min(...p.map((q) => q.x)), x1 = Math.max(...p.map((q) => q.x)), y0 = Math.min(...p.map((q) => q.y)), y1 = Math.max(...p.map((q) => q.y));
  const lat = points.reduce((s, q) => s + q.lat, 0) / points.length;
  const ar = w / h;
  let bw = Math.max(x1 - x0, minKm * perKm(lat)) * (1 + 2 * pad), bh = (y1 - y0) * (1 + 2 * pad);
  if (bw / ar < bh) bw = bh * ar;
  bh = bw / ar;
  return { x: (x0 + x1) / 2 - bw / 2, y: (y0 + y1) / 2 - bh / 2, w: bw, h: bh };
}

// Rail lines, rivers, parks and so on around one place, as SVG paths. Built the first time a day there is opened.
const made = {};
export function streets(id) {
  if (made[id]) return made[id];
  const out = { land: [], stations: [] }, add = {};
  for (const b of STREETS[id] || []) {
    const lng = (km) => b.b[0] + km / b.k, lat = (km) => b.b[1] + km / 111.2;
    const read = (s, end) => (s ? s.split(" ") : []).map((l) => {
      let i = 0, x = 0, y = 0, d = "M";
      const n = () => { let v = 0, sh = 0, c; do { c = l.charCodeAt(i++) - 63; v |= (c & 31) << sh; sh += 5; } while (c >= 32); return v & 1 ? ~(v >> 1) : v >> 1; };
      while (i < l.length) { x += n(); y += n(); d += (d.length > 1 ? "L" : "") + px(lng(x / 100)).toFixed(3) + " " + py(lat(y / 100)).toFixed(3); }
      return d + end;
    }).join("");
    const x = px(b.b[0]), y = py(b.b[3]);
    out.land.push({ x, y, w: px(b.b[2]) - x, h: py(b.b[1]) - y, d: read(b.l, "Z") });
    for (const k of "wg") add[k] = (add[k] || "") + read(b[k], "Z");
    for (const k of "vhr") add[k] = (add[k] || "") + read(b[k], "");
    for (const [name, sx, sy] of b.s) out.stations.push({ name, lat: lat(sy), lng: lng(sx) });
  }
  return (made[id] = Object.assign(out, add));
}
