// Reads a plan someone already has (pasted from notes, an email or a spreadsheet) and lays it over the days. No AI.
import { pinFor } from "./guide.js";
import { cleanStop, cleanTime, clone, dayDate, findPlace, safeUrl } from "./trip.js";
import { refreshTodo } from "./plan.js";

const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" "), DOW = "sun mon tue wed thu fri sat".split(" ");
const M = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const W = "(?:(?:sun|mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?)(?:day)?\\.?,?\\s+)?";
const TO = "(?:\\s*(?:-|–|—|to|and|&)\\s*";
const RX = {
  day: new RegExp(`^day\\s*#?\\s*(\\d{1,2})\\b${TO}(?:day\\s*)?(\\d{1,2})\\b(?![:.]\\d))?`, "i"),
  iso: /^(\d{4})-(\d\d)-(\d\d)\b/,
  dm: new RegExp(`^${W}(\\d{1,2})(?:st|nd|rd|th)?(?:\\s*(?:-|–|to)\\s*\\d{1,2}(?:st|nd|rd|th)?)?\\s+(?:of\\s+)?${M}\\b\\.?(?:,?\\s+(\\d{4})\\b)?`, "i"),
  md: new RegExp(`^${W}${M}\\b\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?![:.]\\d)(?:\\s*(?:-|–|to)\\s*\\d{1,2}(?:st|nd|rd|th)?\\b)?(?:,?\\s+(\\d{4})\\b)?`, "i"),
  num: new RegExp(`^${W}(\\d{1,2})\\/(\\d{1,2})(?:\\/(\\d{2,4}))?(?=$|[\\s:,.)|–-])`, "i"),
  dow: /^(sun|mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?)(?:day)?\.?\s*(?=$|[:|\t–—-])/i,
};
const TIME = /^(?:at\s+)?(\d{1,2}[:.h]\d{2}\s*(?:am|pm)?|\d{1,2}\s*(?:am|pm))\b(?:\s*(?:-|–|—|to|until)\s*(\d{1,2}[:.h]\d{2}\s*(?:am|pm)?|\d{1,2}\s*(?:am|pm))\b)?\s*[-–—:,|]?\s*/i;
const GAP = /^[\s:;,.|)(\]–—-]+/;

// What day a line starts with, if any: { n } day number, { m, d } a date, { a, b } a date we can't order yet, { w } a weekday.
function head(s) {
  let m;
  if ((m = RX.day.exec(s))) return { n: +m[1], to: +m[2] || 0, len: m[0].length };
  if ((m = RX.iso.exec(s))) return { m: +m[2], d: +m[3], len: m[0].length };
  if ((m = RX.dm.exec(s))) return { d: +m[1], m: MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, len: m[0].length };
  if ((m = RX.md.exec(s))) return { d: +m[2], m: MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, len: m[0].length };
  if ((m = RX.num.exec(s))) return { a: +m[1], b: +m[2], len: m[0].length };
  if ((m = RX.dow.exec(s))) return { w: DOW.indexOf(m[1].slice(0, 3).toLowerCase()), len: m[0].length };
  return null;
}
const yday = (m, d) => (m >= 1 && m <= 12 && d >= 1 && d <= 31 ? Math.round((Date.UTC(2027, m - 1, d) - Date.UTC(2027, 0, 1)) / 864e5) : NaN);

export function readPlan(text, trip) {
  const n = trip.days.length, lost = [], days = {}, stays = {};
  const lines = String(text || "").replace(/\r/g, "").replace(/[ 　]/g, " ").replace(/[​﻿]/g, "").split("\n").map((raw) => {
    const pad = /^[ \t]*/.exec(raw)[0].replace(/\t/g, "    ").length;
    const s = raw.trim().replace(/^\|\s*/, "").replace(/\s*\|$/, "").replace(/^(?:#{1,6}\s+|[>•●○◦▪▫■□·*–—-]+\s+|\[[ x]?\]\s*|\d{1,2}[.)]\s+)+/i, "").replace(/\*\*|__|^"|"$/g, "").trim();
    return { pad, s, h: head(s) };
  }).filter((l) => /[\p{L}\p{N}]/u.test(l.s));

  // 3/4 can be April or March: use whichever way round puts more of the plan inside the trip
  const real = dayDate(trip, 0), at0 = real ? yday(+real.iso.slice(5, 7), +real.iso.slice(8)) : NaN;
  const off = (m, d, z) => { const x = yday(m, d) - z; return x < -180 ? x + 365 : x; };
  const nums = lines.filter((l) => l.h?.a), hits = (dm) => {
    const v = nums.map((l) => (dm ? yday(l.h.b, l.h.a) : yday(l.h.a, l.h.b))), z = real ? at0 : v[0];
    return v.filter((x) => { const y = x - z < -180 ? x - z + 365 : x - z; return y >= 0 && y < n; }).length;
  };
  const dm = hits(true) > hits(false);
  for (const l of nums) { l.h.d = dm ? l.h.a : l.h.b; l.h.m = dm ? l.h.b : l.h.a; }
  // no dates on the trip yet: the first date in the plan is day 1
  const f = lines.find((l) => l.h?.m && !isNaN(yday(l.h.m, l.h.d)))?.h, zero = real ? at0 : f ? yday(f.m, f.d) : NaN;

  let cur = -1, last = null, seen = false, outside = false;
  const where = (h) => {
    if (h.n !== undefined) return h.n - 1;
    if (h.m) return off(h.m, h.d, zero);
    for (let i = seen ? cur + 1 : 0; i < n; i++) if (dayDate(trip, i)?.n === h.w) return i;
    return -1;
  };
  const put = (s, pad) => {
    s = s.replace(/^"|"$/g, "").trim();
    if (!/[\p{L}\p{N}]/u.test(s)) return;
    const day = (days[cur] ||= { stops: [] }), pid = trip.days[cur].p;
    const link = /\bhttps?:\/\/\S+/i.exec(s), u = link ? safeUrl(link[0].replace(/[),.]+$/, "")) : "";
    if (link) s = s.replace(link[0], " ").replace(/\(\s*\)/, "").replace(/\s+/g, " ").replace(/[\s:–-]+$/, "").trim();
    if (!s) { if (last && u) last.u = u; return; }
    const hotel = /^(?:hotel|stay|staying(?: at)?|accommodation|lodging|sleep(?:ing)?(?: at)?)\s*[:–—-]\s*(.{2,100})$/i.exec(s);
    if (hotel) { stays[cur] ||= { name: hotel[1].trim(), link: u }; return; }
    // an indented line under a stop is a detail of that stop
    if (last && pad > last.pad) { last.d = (last.d ? last.d + " " : "") + s; if (u) last.u = u; return; }
    const t = TIME.exec(s), w = t ? cleanTime(t[1]) : "", rest = w ? s.slice(t[0].length).trim() : s;
    if (day.stops.length >= 30) { lost.push(s); return; }
    const title = rest || s, long = title.length > 110, cut = long ? title.slice(0, 110).replace(/\s+\S*$/, "") + "…" : title;
    last = { t: cut, d: [w && t[2] && cleanTime(t[2]) ? `Until ${cleanTime(t[2])}.` : "", long ? title : ""].filter(Boolean).join(" "), w, u, k: kindOf(title), pad, pid };
    day.stops.push(last);
  };

  for (const l of lines) {
    let h = l.h, rest = l.s;
    if (h) {
      const i = where(h);
      rest = rest.slice(h.len).replace(GAP, "");
      // "Day 1, Wed 10 Feb: Tokyo" says it twice
      for (let x; (x = head(rest)); ) rest = rest.slice(x.len).replace(GAP, "");
      seen = true; outside = !(i >= 0 && i < n);
      if (outside) { lost.push(l.s); last = null; continue; }
      const same = i === cur;
      cur = i; last = null;
      const day = (days[cur] ||= { stops: [] });
      const [first, ...more] = rest.split(/\t+|\s+\|\s+/).map((x) => x.trim()).filter(Boolean);
      if (first) {
        // the first words after the day are its title, unless they're clearly something to do
        if (same || day.title || TIME.test(first) || first.length > 90) put(first, l.pad);
        else { day.title = first; for (let j = i + 1; h.to && j < Math.min(h.to, n); j++) (days[j] ||= { stops: [] }).title ||= first; }
      }
      more.forEach((x) => put(x, l.pad));
      if (last) last.pad = l.pad;
      continue;
    }
    if (!seen || outside) { lost.push(l.s); continue; }
    const parts = rest.split(/\t+|\s+\|\s+/).map((x) => x.trim()).filter(Boolean);
    // a spreadsheet row such as "09:30 <tab> Senso-ji" is one thing
    if (parts.length > 1 && TIME.test(parts[0]) && !parts[0].replace(TIME, "")) put(parts[0] + " " + parts.slice(1).join(", "), l.pad);
    else parts.forEach((x) => put(x, l.pad));
  }
  for (const d of Object.values(days)) d.stops = d.stops.map(({ pad, pid, ...s }) => { const o = cleanStop(s, null); return o && pinFor(o, pid); }).filter(Boolean);
  return { days, stays, lost, seen, count: Object.values(days).reduce((a, d) => a + d.stops.length, 0) };
}

function kindOf(s) {
  if (/\b(breakfast|brunch|lunch|dinner)\b/i.test(s)) return "food";
  if (/\b(check.?in|check.?out|hotel|ryokan|hostel|airbnb)\b/i.test(s)) return "hotel";
  if (/\b(train|shinkansen|flight|fly|bus to|ferry|airport|narita|haneda|transfer)\b/i.test(s)) return "train";
  if (/\b(ramen|sushi|restaurant|izakaya|caf[eé]|coffee)\b/i.test(s)) return "food";
  return "other";
}

export function applyPlan(trip, got) {
  const t = clone(trip);
  let filled = 0;
  for (const [k, d] of Object.entries(got.days)) {
    const day = t.days[k];
    if (!day || (!d.stops.length && !d.title)) continue;
    filled++;
    if (d.stops.length) { day.stops = d.stops; day.note = ""; }
    const two = d.stops.slice(0, 2).map((s) => s.t).join(" and ");
    if (d.title) day.title = d.title.slice(0, 90);
    else if (day.type !== "move" && day.type !== "home" && two) day.title = two.length <= 60 ? two : d.stops[0].t.slice(0, 90);
    day.mine = 1;
  }
  for (const [k, s] of Object.entries(got.stays)) {
    const st = t.stays.find((x) => +k >= x.in && +k < x.in + x.n);
    if (st && !st.name && findPlace(t, st.p)) { st.name = s.name; if (s.link) st.link = s.link; }
  }
  refreshTodo(t);
  return { trip: t, filled };
}
