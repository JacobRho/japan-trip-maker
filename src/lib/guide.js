// The built-in guidebook, plus how to get between places.
import GUIDE from "../data/guide.json";

export { GUIDE };
export const PLACE = Object.fromEntries(GUIDE.map((p) => [p.id, p]));
export const REGIONS = ["Kanto", "Kansai", "Chubu", "Chugoku", "Shikoku", "Kyushu", "Hokkaido", "Tohoku", "Okinawa"];
export const REGION_LABEL = {
  Kanto: "Tokyo and around", Kansai: "Kyoto, Osaka and around", Chubu: "Mountains and Mt Fuji",
  Chugoku: "Hiroshima and the west", Shikoku: "Shikoku and the art islands", Kyushu: "Kyushu, the south",
  Hokkaido: "Hokkaido, the far north", Tohoku: "Tohoku, the north", Okinawa: "Okinawa, the tropical islands",
};
export const POPULAR = ["tokyo", "kyoto", "osaka", "hakone", "hiroshima", "nara", "kanazawa", "sapporo", "takayama", "fukuoka", "naha", "kawaguchiko"];

export const AIRPORTS = [
  { id: "hnd", name: "Tokyo Haneda", near: "tokyo", lat: 35.5494, lng: 139.7798 },
  { id: "nrt", name: "Tokyo Narita", near: "tokyo", lat: 35.772, lng: 140.3929 },
  { id: "kix", name: "Osaka Kansai", near: "osaka", lat: 34.4347, lng: 135.244 },
  { id: "ngo", name: "Nagoya Chubu", near: "nagoya", lat: 34.8584, lng: 136.8054 },
  { id: "fuk", name: "Fukuoka", near: "fukuoka", lat: 33.5859, lng: 130.4507 },
  { id: "cts", name: "Sapporo New Chitose", near: "sapporo", lat: 42.7752, lng: 141.6923 },
  { id: "oka", name: "Okinawa Naha", near: "naha", lat: 26.1958, lng: 127.6458 },
];
export const airport = (id) => AIRPORTS.find((a) => a.id === id) || null;

export const INTERESTS = [
  ["food", "Food"], ["hist", "Temples and history"], ["nature", "Nature and walks"], ["photo", "Big views"],
  ["art", "Art and design"], ["shop", "Shopping"], ["anime", "Anime and games"], ["onsen", "Hot springs"],
  ["night", "Nights out"], ["kids", "Family fun"],
];

export const KINDS = {
  temple: "Temple", shrine: "Shrine", castle: "Castle", garden: "Garden", nature: "Outdoors", museum: "Museum",
  art: "Art", food: "Food", view: "View", onsen: "Hot spring", shop: "Shopping", fun: "Fun", walk: "Walk",
  hotel: "Stay", train: "Travel", other: "Plan",
};

// How long the usual way takes, station to station, in minutes. Deliberately rough.
const S = "Shinkansen", T = "Train", B = "Bus", F = "Flight", Y = "Ferry";
const EDGES = [
  ["tokyo", "yokohama", 30, T], ["tokyo", "kamakura", 60, T], ["yokohama", "kamakura", 25, T], ["tokyo", "nikko", 120, T],
  ["tokyo", "hakone", 95, T], ["tokyo", "kawaguchiko", 120, B], ["hakone", "kawaguchiko", 130, B], ["yokohama", "hakone", 75, T],
  ["tokyo", "sendai", 95, S], ["sendai", "aomori", 100, S], ["aomori", "hakodate", 70, S], ["tokyo", "aomori", 195, S], ["tokyo", "hakodate", 250, S],
  ["hakodate", "sapporo", 230, T], ["sapporo", "otaru", 40, T], ["sapporo", "niseko", 150, B], ["otaru", "niseko", 110, T], ["sapporo", "furano", 150, T],
  ["tokyo", "sapporo", 100, F], ["osaka", "sapporo", 115, F], ["nagoya", "sapporo", 105, F], ["fukuoka", "sapporo", 135, F],
  ["tokyo", "nagano", 90, S], ["nagano", "kanazawa", 70, S], ["tokyo", "kanazawa", 155, S], ["nagano", "matsumoto", 55, T], ["tokyo", "matsumoto", 160, T],
  ["matsumoto", "takayama", 145, B], ["matsumoto", "kiso", 75, T], ["kiso", "nagoya", 75, T], ["matsumoto", "nagoya", 125, T],
  ["takayama", "shirakawago", 50, B], ["shirakawago", "kanazawa", 80, B], ["takayama", "nagoya", 150, T], ["takayama", "kanazawa", 135, B],
  ["kanazawa", "kyoto", 130, T], ["kanazawa", "osaka", 150, T], ["kanazawa", "nagoya", 160, T],
  ["tokyo", "nagoya", 100, S], ["hakone", "nagoya", 95, S], ["hakone", "kyoto", 145, S], ["yokohama", "kyoto", 125, S], ["tokyo", "kyoto", 135, S], ["tokyo", "osaka", 150, S],
  ["kawaguchiko", "nagoya", 200, T], ["nagoya", "kyoto", 35, S], ["nagoya", "osaka", 50, S], ["nagoya", "ise", 90, T], ["ise", "osaka", 110, T], ["ise", "kyoto", 125, T],
  ["kyoto", "osaka", 30, T], ["kyoto", "nara", 45, T], ["osaka", "nara", 40, T], ["kyoto", "uji", 25, T], ["uji", "nara", 40, T],
  ["osaka", "kobe", 25, T], ["kobe", "himeji", 40, T], ["osaka", "himeji", 60, T], ["kyoto", "himeji", 50, S], ["kyoto", "kobe", 50, T],
  ["osaka", "koyasan", 110, T], ["osaka", "kinosaki", 165, T], ["kyoto", "kinosaki", 150, T], ["himeji", "kinosaki", 100, T],
  ["osaka", "kumano", 270, T], ["ise", "kumano", 240, T], ["koyasan", "kumano", 270, B],
  ["himeji", "okayama", 25, S], ["osaka", "okayama", 45, S], ["kyoto", "okayama", 65, S], ["okayama", "naoshima", 80, Y], ["naoshima", "takamatsu", 55, Y],
  ["okayama", "takamatsu", 60, T], ["okayama", "onomichi", 70, T], ["onomichi", "hiroshima", 75, T], ["okayama", "hiroshima", 40, S], ["osaka", "hiroshima", 85, S], ["kyoto", "hiroshima", 100, S],
  ["hiroshima", "miyajima", 45, Y], ["okayama", "matsue", 155, T], ["hiroshima", "matsue", 200, B], ["tokyo", "matsue", 85, F],
  ["takamatsu", "matsuyama", 150, T], ["okayama", "matsuyama", 165, T], ["hiroshima", "matsuyama", 80, Y], ["onomichi", "matsuyama", 150, B], ["tokyo", "matsuyama", 90, F], ["tokyo", "takamatsu", 80, F],
  ["hiroshima", "fukuoka", 65, S], ["osaka", "fukuoka", 150, S], ["tokyo", "fukuoka", 120, F], ["fukuoka", "nagasaki", 95, S], ["fukuoka", "kumamoto", 40, S], ["fukuoka", "beppu", 120, T],
  ["kumamoto", "beppu", 180, T], ["kumamoto", "kagoshima", 50, S], ["fukuoka", "kagoshima", 85, S], ["kumamoto", "takachiho", 180, B], ["tokyo", "nagasaki", 120, F],
  ["tokyo", "kagoshima", 115, F], ["osaka", "kagoshima", 75, F], ["kagoshima", "yakushima", 120, Y],
  ["tokyo", "naha", 165, F], ["osaka", "naha", 130, F], ["fukuoka", "naha", 105, F], ["nagoya", "naha", 145, F], ["naha", "ishigaki", 60, F], ["tokyo", "ishigaki", 200, F], ["osaka", "ishigaki", 165, F],
];
const HOP = { [S]: 25, [T]: 20, [B]: 20, [Y]: 25, [F]: 170 }; // what a change costs, incl. airport time
const graph = {};
for (const [a, b, m, how] of EDGES) {
  (graph[a] ||= []).push([b, m, how]);
  (graph[b] ||= []).push([a, m, how]);
}

const memo = {};
export function route(a, b) {
  if (a === b) return { min: 0, legs: [] };
  if (!graph[a] || !graph[b]) return null;
  const key = a + ">" + b;
  if (memo[key]) return memo[key];
  const dist = { [a]: 0 }, prev = {}, done = new Set();
  for (;;) {
    let u = null;
    for (const k in dist) if (!done.has(k) && (u === null || dist[k] < dist[u])) u = k;
    if (u === null || u === b) break;
    done.add(u);
    for (const [v, m, how] of graph[u]) {
      const d = dist[u] + m + HOP[how];
      if (!(v in dist) || d < dist[v]) { dist[v] = d; prev[v] = [u, m, how]; }
    }
  }
  if (!(b in dist)) return null;
  const legs = [];
  for (let v = b; v !== a; v = prev[v][0]) legs.unshift({ from: prev[v][0], to: v, m: prev[v][1], how: prev[v][2] });
  return (memo[key] = { min: dist[b], legs });
}

export function hm(m) {
  const r = Math.round(m / 5) * 5, h = Math.floor(r / 60), x = r % 60;
  return h ? `${h} h${x ? " " + x : ""}` : `${x} min`;
}
export function routeText(a, b) {
  const r = route(a, b);
  if (!r || !r.legs.length) return "";
  return r.legs.map((l, i) => `${i ? l.how.toLowerCase() : l.how} to ${PLACE[l.to].name}, about ${hm(l.m)}`).join(", then ");
}

export const km = (a, b) => Math.hypot((a.lat - b.lat) * 111, (a.lng - b.lng) * 111 * Math.cos((a.lat * Math.PI) / 180));

// Plain-letter matching, so "Kyoto", "kyōto" and "Sensoji" all find what they mean.
export const plain = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");
const byName = {};
for (const p of GUIDE) for (const t of p.things) byName[p.id + ":" + plain(t.t)] = t;
// Names we've since corrected, so links and trips made before still find the place.
const OLD_NAMES = { "Shribeshi River rafting": "Shiribetsu River rafting", "Shiribeshi River rafting": "Shiribetsu River rafting" };
const renamed = Object.fromEntries(Object.entries(OLD_NAMES).map(([a, b]) => [plain(a), plain(b)]));
const key = (name) => { const n = plain(name); return renamed[n] || n; };
export const thing = (pid, name) => byName[pid + ":" + key(name)] || null;
export function findThing(name) {
  const n = key(name);
  if (n.length < 5) return null;
  for (const p of GUIDE) for (const t of p.things) if (plain(t.t) === n) return { ...t, place: p.id };
  return null;
}

// "Morning at Sensoji temple" is Sensō-ji: put a pin on something typed by hand when it clearly names a place in the guidebook nearby.
const LAST = /\s+(taisha|shrine|temple|gardens?|outer market|market|bamboo grove|castle|museum)$/i, names = [];
const towns = new Set(GUIDE.map((p) => plain(p.name)));
for (const p of GUIDE) for (const t of p.things) for (const part of t.t.split(/ and | or /)) {
  if (part.includes(" ") && !/ \S*[A-Z]/.test(part)) continue; // "Tea ceremony" could be anywhere
  const short = part.startsWith(p.name + " ") ? plain(part.slice(p.name.length)) : ""; // people say Skytree, not Tokyo Skytree
  for (const k of new Set([plain(part), plain(part.replace(LAST, "")), short.length > 6 && short !== "station" ? short : ""])) if (k.length >= 4 && !towns.has(k)) names.push({ k, t, p });
}
export function pinFor(s, pid) {
  const here = PLACE[pid];
  if (s.lat || !here || s.k === "hotel" || s.k === "train") return s;
  const w = s.t.split(/[^\p{L}\p{N}\p{M}]+/u).map(plain).filter(Boolean), said = new Set();
  for (let i = 0; i < w.length; i++) for (let j = i, x = ""; j < Math.min(w.length, i + 6); j++) said.add((x += w[j]));
  let best = null, top = 0;
  for (const n of names) {
    if (!said.has(n.k) || (n.p !== here && km(n.p, here) > 130)) continue;
    const v = n.k.length + (n.p === here ? 100 : 0);
    if (v > top) { top = v; best = n.t; }
  }
  return best ? { ...s, lat: best.lat, lng: best.lng, k: s.k === "other" ? best.k : s.k } : s;
}

// Route ideas. Each place: [id, fewest nights worth it, most nights]. Earlier = more important.
export const IDEAS = [
  { id: "classic", name: "The classic first trip", line: "Tokyo, Kyoto and the big sights", list: [["tokyo", 3, 5], ["kyoto", 2, 4], ["osaka", 1, 3], ["hiroshima", 2, 2], ["hakone", 1, 1], ["kanazawa", 1, 2], ["takayama", 1, 2]] },
  { id: "food", name: "Cities and food", line: "Markets, ramen counters and late nights", list: [["osaka", 2, 3], ["tokyo", 3, 6], ["fukuoka", 2, 3], ["kanazawa", 1, 2], ["hiroshima", 1, 2], ["kyoto", 2, 3], ["kobe", 1, 1]] },
  { id: "alps", name: "Mountains and hot springs", line: "Old towns, snow and long baths", list: [["tokyo", 2, 4], ["takayama", 1, 2], ["hakone", 1, 2], ["kanazawa", 1, 2], ["matsumoto", 1, 2], ["nagano", 1, 2], ["shirakawago", 1, 1], ["kiso", 1, 1], ["kyoto", 2, 3]] },
  { id: "art", scene: "artisland", name: "Art islands and quiet towns", line: "The Inland Sea at an easy pace", list: [["kyoto", 2, 4], ["naoshima", 1, 2], ["hiroshima", 2, 2], ["okayama", 1, 1], ["takamatsu", 1, 1], ["onomichi", 1, 2], ["osaka", 1, 2], ["matsuyama", 1, 2]] },
  { id: "south", name: "The south: Kyushu", line: "Volcanoes, harbours and steam", list: [["fukuoka", 2, 3], ["nagasaki", 1, 2], ["beppu", 1, 2], ["kumamoto", 1, 2], ["kagoshima", 1, 2], ["takachiho", 1, 1], ["yakushima", 2, 3], ["hiroshima", 1, 2]] },
  { id: "north", name: "The north: Hokkaido", line: "Powder snow in winter, flowers in July", list: [["sapporo", 2, 3], ["otaru", 1, 1], ["hakodate", 1, 2], ["furano", 1, 2], ["niseko", 2, 3], ["aomori", 1, 2], ["sendai", 1, 2], ["tokyo", 2, 3]] },
  { id: "beach", name: "Sea and sunshine", line: "Okinawa and the coral islands", list: [["naha", 3, 5], ["ishigaki", 2, 4], ["tokyo", 2, 4], ["fukuoka", 1, 2]] },
];

export function inSeason(t, iso) {
  if (!t.o) return true;
  const d = iso.slice(5), [a, b] = t.o;
  return a <= b ? d >= a && d <= b : d >= a || d <= b;
}

export function ideaRoute(idea, nights, from, to, start = null) {
  const pick = [];
  let left = nights;
  // hours of daytime things to do in each place at that time of year
  const hours = (id) => PLACE[id].things.reduce((s, t) => s + (t.e || t.m >= 480 || (start && !inSeason(t, start)) ? 0 : t.m), 0) / 60;
  const list = idea.list.map(([id, lo, hi]) => { const n = Math.max(1, Math.min(hi, 1 + Math.floor(hours(id) / 4.5))); return [id, Math.min(lo, n), n]; });
  for (const [id, lo, hi] of list) {
    if (!pick.length) { const n = Math.min(lo, left); pick.push({ p: id, n, hi }); left -= n; continue; }
    if (left >= lo) { pick.push({ p: id, n: lo, hi }); left -= lo; }
    // fewer stops, longer stays: about one stop per 2-3 nights
    if (pick.length >= Math.max(1, Math.round(nights / 2.4))) break;
  }
  for (let guard = 0; left > 0 && guard < 200; guard++) {
    let given = false;
    for (const x of pick) if (left > 0 && x.n < x.hi) { x.n++; left--; given = true; }
    if (given) continue;
    // everywhere has as many nights as it can fill: go somewhere else too, and only then stay longer
    const more = list.find(([id, lo]) => lo <= left && !pick.some((x) => x.p === id));
    if (more) { pick.push({ p: more[0], n: more[1], hi: more[2] }); left -= more[1]; } else pick.reduce((a, x) => (hours(x.p) / x.n > hours(a.p) / a.n ? x : a)).hi++;
  }
  const out = order(pick.map(({ p, n }) => ({ p, n })), from, to);
  // sleep near the airport before flying home when it is far from the last stop
  const home = airport(to)?.near, last = out.at(-1), way = home && home !== last.p ? route(last.p, home) : null;
  if (way && way.min > 100 && nights >= 6) {
    const big = out.reduce((a, x) => (x.n > a.n ? x : a));
    if (big.n > 1) { big.n--; out.push({ p: home, n: 1 }); }
  }
  return out;
}

// Shortest sensible order. Tries every order for up to 7 stops, nearest-next above that.
export function order(list, from, to, find = (id) => PLACE[id]) {
  if (list.length < 2) return list.slice();
  const pt = (x) => find(x.p);
  const cost = (a, b) => {
    const r = a.id && b.id ? route(a.id, b.id) : null;
    return r ? r.min : km(a, b) * 0.9 + 30;
  };
  const A = from ? PLACE[airport(from)?.near] : null, Z = to ? PLACE[airport(to)?.near] : null;
  const total = (l) => {
    let c = A ? cost(A, pt(l[0])) : 0;
    for (let i = 1; i < l.length; i++) c += cost(pt(l[i - 1]), pt(l[i]));
    return c + (Z ? cost(pt(l.at(-1)), Z) : 0);
  };
  if (list.length > 7) {
    const rest = list.slice(), out = [];
    let cur = A || pt(rest[0]);
    while (rest.length) {
      rest.sort((a, b) => cost(cur, pt(a)) - cost(cur, pt(b)));
      out.push(rest.shift());
      cur = pt(out.at(-1));
    }
    return out;
  }
  let best = list.slice(), bc = total(best);
  const go = (head, rest) => {
    if (!rest.length) { const c = total(head); if (c < bc - 0.01) { bc = c; best = head.slice(); } return; }
    rest.forEach((x, i) => go([...head, x], [...rest.slice(0, i), ...rest.slice(i + 1)]));
  };
  go([], list);
  return best;
}
