// The trip itself: its shape, dates, saving on this device, share links, and tidying
// anything that comes from outside (a link, a file, an AI answer).
import { buildTodo } from "./plan.js";
import { PLACE, KINDS, airport, thing, findThing, plain, km } from "./guide.js";

export const MASCOTS = [
  ["tanuki", "Tanuki", "raccoon dog"], ["kitsune", "Kitsune", "fox"], ["shika", "Shika", "deer"], ["neko", "Neko", "lucky cat"],
  ["tsuru", "Tsuru", "crane"], ["kaeru", "Kaeru", "frog"], ["shiba", "Shiba", "dog"], ["koi", "Koi", "carp"],
];

export const clone = (x) => JSON.parse(JSON.stringify(x));
export const newId = () => Math.random().toString(36).slice(2, 10);

export function blankTrip() {
  return {
    v: 1, id: newId(), name: "", people: [], start: null, nights: 10, arr: "", dep: "",
    route: [], places: [], prefs: { likes: [], pace: "normal", kids: false, easy: false, food: "" },
    days: [], stays: [], flights: [], todo: [],
  };
}

export const findPlace = (trip, id) => PLACE[id] || trip?.places?.find((p) => p.id === id) || null;
export const sceneOf = (trip, id) => PLACE[id]?.scene || "alps";
export const placeName = (trip, id) => findPlace(trip, id)?.name || "Japan";

// ---------- dates (plain calendar days, no time zones) ----------
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const okDate = (s) => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + "T00:00:00Z"));
export function addDays(iso, n) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const daysBetween = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export function dayDate(trip, i) {
  if (!trip.start) return null;
  const iso = addDays(trip.start, i), d = new Date(iso + "T00:00:00Z");
  return { iso, d: d.getUTCDate(), mon: MON[d.getUTCMonth()], dow: DOW[d.getUTCDay()], n: d.getUTCDay() };
}
export const dayLabel = (trip, i) => { const x = dayDate(trip, i); return x ? `${x.dow} ${x.d} ${x.mon}` : `Day ${i + 1}`; };

// ---------- tidy ----------
const str = (x, n = 200) => (typeof x === "string" || typeof x === "number" ? String(x).replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, n) : "");
export const safeUrl = (u) => {
  let s = str(u, 1500);
  if (!s) return "";
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s) && /^[^\s/]+\.[a-z]{2,}/i.test(s)) s = "https://" + s;
  return /^https?:\/\//i.test(s) ? s : "";
};
export const inJapan = (lat, lng) => lat > 23.5 && lat < 46 && lng > 122 && lng < 154.5;
const num = (x) => (x === "" || x === null || x === undefined ? NaN : Number(x));
export function cleanTime(x) {
  const m = /^(\d{1,2})[:.h](\d{2})\s*(am|pm)?/i.exec(str(x, 20));
  if (!m) {
    const h = /^(\d{1,2})\s*(am|pm)$/i.exec(str(x, 20));
    if (!h) return "";
    return cleanTime(`${h[1]}:00 ${h[2]}`);
  }
  let h = +m[1];
  if (/pm/i.test(m[3] || "") && h < 12) h += 12;
  if (/am/i.test(m[3] || "") && h === 12) h = 0;
  return h < 24 && +m[2] < 60 ? `${String(h).padStart(2, "0")}:${m[2]}` : "";
}
const list = (x, n) => (Array.isArray(x) ? x.slice(0, n).filter((y) => y !== null && y !== undefined) : []);

export function cleanStop(s, pid) {
  if (typeof s === "string") s = { t: s };
  const t = str(s.t ?? s.title ?? s.name, 120);
  if (!t) return null;
  const known = (pid && thing(pid, t)) || findThing(t);
  const out = { t, d: str(s.d ?? s.description ?? s.note, 500) || known?.d || "" };
  const w = cleanTime(s.w ?? s.time);
  if (w) out.w = w;
  const k = str(s.k ?? s.kind, 20).toLowerCase();
  out.k = KINDS[k] ? k : known?.k || "other";
  let lat = num(s.lat), lng = num(s.lng ?? s.lon);
  if (known) { lat = known.lat; lng = known.lng; }
  if (inJapan(lat, lng)) { out.lat = +lat.toFixed(4); out.lng = +lng.toFixed(4); }
  if (s.b || s.book || known?.b) out.b = 1;
  const u = safeUrl(s.u ?? s.link);
  if (u) out.u = u;
  return out;
}

const cleanTodo = (l) => list(l, 90).map((d) => ({ t: str(d.t ?? d, 140), d: str(d.d, 400), w: ["now", "month", "week"].includes(d.w) ? d.w : "now", u: safeUrl(d.u), ...(d.mine ? { mine: 1 } : {}) })).filter((d) => d.t);

export function cleanTrip(x) {
  if (!x || typeof x !== "object") return null;
  const t = blankTrip();
  t.id = str(x.id, 24).replace(/[^\w-]/g, "") || t.id;
  t.name = str(x.name, 60);
  if (x.own) t.own = 1; // they have their own plan, so days we add start empty
  t.people = list(x.people, 16).map((p, i) => ({ n: str(p.n ?? p, 24), m: MASCOTS.some((m) => m[0] === p.m) ? p.m : MASCOTS[i % 8][0] })).filter((p) => p.n);
  t.start = okDate(x.start) ? x.start : null;
  t.arr = airport(x.arr) ? x.arr : "";
  t.dep = airport(x.dep) ? x.dep : "";
  t.places = list(x.places, 40).map((p) => ({ id: str(p.id, 24), name: str(p.name, 60), ja: str(p.ja, 30), lat: num(p.lat), lng: num(p.lng) }))
    .filter((p) => p.id && p.name && !PLACE[p.id]).map((p) => (inJapan(p.lat, p.lng) ? p : { ...p, lat: 36.2, lng: 138.2, nowhere: true }));
  const okP = (id) => (findPlace(t, id) ? id : "");
  t.route = list(x.route, 40).map((r) => ({ p: okP(r.p), n: Math.max(1, Math.min(90, Math.round(+r.n) || 1)) })).filter((r) => r.p);
  t.days = list(x.days, 91).map((d) => {
    const p = okP(d.p), o = { p, title: str(d.title, 90), note: str(d.note, 1200), stops: list(d.stops, 30).map((s) => cleanStop(s, p)).filter(Boolean) };
    if (["land", "move", "full", "trip", "home"].includes(d.type)) o.type = d.type;
    if (okP(d.base)) o.base = d.base;
    if (d.go) o.go = { from: str(d.go.from, 60), to: str(d.go.to, 60), text: str(d.go.text, 400) };
    if (d.mine) o.mine = 1;
    return o;
  });
  t.nights = t.days.length ? t.days.length - 1 : Math.max(1, Math.min(90, +x.nights || 10));
  t.stays = list(x.stays, 40).map((s) => ({ p: okP(s.p), name: str(s.name, 100), addr: str(s.addr, 200), link: safeUrl(s.link), in: Math.max(0, Math.round(+s.in) || 0), n: Math.max(1, Math.round(+s.n) || 1), note: str(s.note, 600) }));
  t.flights = list(x.flights, 12).map((f) => ({ t: str(f.t, 80), date: okDate(f.date) ? f.date : "", time: cleanTime(f.time), note: str(f.note, 300) })).filter((f) => f.t || f.note);
  t.todo = cleanTodo(x.todo);
  const p = x.prefs || {};
  t.prefs = { likes: list(p.likes, 12).map((s) => str(s, 12)), pace: ["easy", "normal", "packed"].includes(p.pace) ? p.pace : "normal", kids: !!p.kids, easy: !!p.easy, food: str(p.food, 120) };
  return t;
}

// ---------- share links ----------
// A stop that is still word for word from the guidebook travels as its name only, so links stay short.
function slim(trip) {
  const o = clone(trip);
  for (const k of ["nights", "ts", "shared"]) delete o[k];
  o.days = trip.days.map((d) => {
    const n = { ...d };
    n.stops = d.stops.map((s) => {
      const g = (d.p && thing(d.p, s.t)) || findThing(s.t);
      if (!g || g.t !== s.t) return s;
      const m = { t: s.t };
      if (s.w) m.w = s.w;
      if (s.d !== g.d) m.d = s.d;
      if (s.k !== g.k) m.k = s.k;
      if (s.u) m.u = s.u;
      return m;
    });
    if (!n.note) delete n.note;
    return n;
  });
  // the standard to-do list is rebuilt at the other end, only added items travel
  if (JSON.stringify(clean(trip.todo.filter((x) => !x.mine))) === JSON.stringify(clean(buildTodo(trip)))) o.todo = { m: trip.todo.filter((x) => x.mine) };
  return o;
}
const clean = (l) => l.map((x) => [x.t, x.d, x.w, x.u || ""]);
const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const pipe = async (u8, stream) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer());

export async function encodeTrip(trip) {
  const raw = new TextEncoder().encode(JSON.stringify(slim(trip)));
  if (typeof CompressionStream === "undefined") return "0" + b64(raw);
  return "1" + b64(await pipe(raw, new CompressionStream("deflate-raw")));
}
export async function decodeTrip(code) {
  code = String(code).replace(/[^\w-]/g, "");
  let u8 = unb64(code.slice(1));
  if (code[0] === "1") {
    // refuse absurdly large contents rather than freezing someone's phone
    const rd = new Blob([u8]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
    const parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > 2e6) throw new Error("too big"); parts.push(value); }
    u8 = new Uint8Array(n); let o = 0;
    for (const p of parts) { u8.set(p, o); o += p.length; }
  }
  const raw = JSON.parse(new TextDecoder().decode(u8)), t = cleanTrip(raw);
  if (!t || !t.days.length) throw new Error("empty");
  if (raw.todo?.m) t.todo = [...buildTodo(t), ...cleanTodo(raw.todo.m).map((x) => ({ ...x, mine: 1 }))];
  return t;
}

// ---------- saving on this device ----------
const KEY = "jtm:";
export const store = {
  get(k, d = null) { try { const v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(KEY + k); } catch { /* private mode */ } },
};
const keyOf = (t) => (t.shared ? "shared-" : "trip-") + t.id;
export const saveTrip = (t) => store.set(keyOf(t), { ...t, ts: Date.now() });
export function loadTrip(key) {
  const raw = store.get(key), t = raw && cleanTrip(raw);
  if (t && key.startsWith("shared-")) t.shared = true;
  return t;
}
export const removeTrip = (key) => { store.del(key); store.del("ticks-" + key); };
export const tripKey = keyOf;
export function allTrips() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!/^jtm:(trip|shared)-/.test(k)) continue;
      const v = store.get(k.slice(4));
      if (v?.days?.length) out.push({ key: k.slice(4), name: v.name || "Japan trip", days: v.days.length, start: v.start, ts: v.ts || 0, shared: k.startsWith("jtm:shared-") });
    }
  } catch { /* storage blocked */ }
  return out.sort((a, b) => b.ts - a.ts);
}

// ---------- maps ----------
export const mapsSearch = (trip, day, s) => {
  if (s.u && /google\.[a-z.]+\/maps|maps\.app\.goo\.gl/.test(s.u)) return s.u;
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${s.t}, ${placeName(trip, day.p)}, Japan`);
};
export function mapsDay(trip, day) {
  const pts = day.stops.filter((s) => s.lat).slice(0, 9);
  if (pts.length < 2) return "";
  return "https://www.google.com/maps/dir/" + pts.map((s) => encodeURIComponent(`${s.t}, ${placeName(trip, day.p)}, Japan`)).join("/");
}
export const mapsRoute = (a, b) => `https://www.google.com/maps/dir/?api=1&travelmode=transit&origin=${encodeURIComponent(a + ", Japan")}&destination=${encodeURIComponent(b + ", Japan")}`;
export { plain, km };
