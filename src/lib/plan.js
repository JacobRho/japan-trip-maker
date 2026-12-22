// The no-AI planner: fills every day from the guidebook, grouping things that are close together.
import { PLACE, GUIDE, airport, route, routeText, km } from "./guide.js";
import { clone, dayDate, findPlace, placeName } from "./trip.js";

const ROOM = { easy: 240, normal: 345, packed: 450 };
const START = { easy: 600, normal: 555, packed: 510 };
const clock = (m) => { const r = Math.round(m / 15) * 15; return `${String(Math.floor(r / 60)).padStart(2, "0")}:${String(r % 60).padStart(2, "0")}`; };
const centre = (l) => ({ lat: l.reduce((s, t) => s + t.lat, 0) / l.length, lng: l.reduce((s, t) => s + t.lng, 0) / l.length });
const asStop = (t, w) => ({ t: t.t, d: t.d, k: t.k, lat: t.lat, lng: t.lng, ...(t.b ? { b: 1 } : {}), ...(w ? { w } : {}) });

function scorer(trip) {
  const { likes, kids, easy } = trip.prefs;
  return (t, i, monday) => {
    let s = 10 - i * 0.3;
    for (const g of t.g) if (likes.includes(g)) s += 2.5;
    if (kids) s += t.g.includes("kids") ? 3 : 0;
    if (kids && t.e && t.g.includes("night")) s -= 3;
    if (!kids && t.k === "fun" && t.m >= 300 && !likes.includes("kids")) s -= 9;
    if (easy && t.m > 170 && (t.k === "nature" || t.k === "walk")) s -= 8;
    if (t.m >= 480 && t.k === "nature") s -= likes.includes("nature") ? 2 : 8;
    if (monday && (t.k === "museum" || t.k === "art")) s -= 5;
    return s;
  };
}

// Choose the best group of nearby things that fits one day.
const MORNING = /market|morning/i;
function pickDay(trip, place, used, i, room, maxStops, late = false) {
  const dt = dayDate(trip, i), monday = dt?.n === 1, shut = (t) => t.x && dt && dt.iso >= t.x[0] && dt.iso <= t.x[1];
  const score = scorer(trip);
  const pool = place.things.map((t, n) => ({ t, s: score(t, n, monday) })).filter((x) => !shut(x.t) && !used.has(place.id + x.t.t) && x.s > 0 && !(late && MORNING.test(x.t.t)));
  if (!pool.length) return null;
  const areas = {};
  for (const x of pool) (areas[x.t.a] ||= []).push(x);
  let best = null;
  for (const [a, l] of Object.entries(areas)) {
    l.sort((x, y) => y.s - x.s);
    const got = [], mid = centre(l.map((x) => x.t));
    let left = room, evening = 0;
    const near = pool.filter((x) => x.t.a !== a && km(mid, x.t) < 9).sort((x, y) => (y.s - km(mid, y.t)) - (x.s - km(mid, x.t)));
    for (const x of [...l, ...near]) {
      if (got.length >= maxStops) break;
      if (x.t.e) { if (!evening && got.length) { got.push(x); evening = 1; } continue; }
      if (x.t.m <= left || !got.length) { got.push(x); left -= x.t.m + 20; }
    }
    if (!got.length) got.push(l[0]);
    const val = got.reduce((s, x) => s + x.s, 0) + (got.length === 1 && got[0].t.m < 200 ? -4 : 0) + (got.length === 1 && got[0].t.m >= 200 ? 14 : 0);
    if (!best || val > best.val) best = { val, area: a, things: got.map((x) => x.t) };
  }
  return best;
}

// "Asakusa" when most of the day is there, otherwise the two main sights.
const VAGUE = /^(centre|city centre|central .*|town|village|city|north|south|islands?|port|shore|harbour|mountain|slopes|fields|forest|coast|hills|volcano|lakeside|shrines|canal|old (town|streets|road)|outside town|(north|south|east|west) side)$/i;
function dayTitle(place, things) {
  const day = things.filter((t) => !t.e), n = {};
  if (!day.length) return `A slow day in ${place.name}, with ${things[0].t} tonight`;
  for (const t of day) n[t.a] = (n[t.a] || 0) + 1;
  const [a, c] = Object.entries(n).sort((x, y) => y[1] - x[1])[0];
  if (day.length > 1 && c >= 2 && c >= day.length / 2 && !VAGUE.test(a) && a !== place.name) return a;
  return day.length === 1 ? day[0].t : `${day[0].t} and ${day[1].t}`;
}

function timed(things, from, hasTravel) {
  const day = things.filter((t) => !t.e), eve = things.filter((t) => t.e);
  // markets first thing, then a short path from there
  const out = [];
  let cur = day.find((t) => /market/i.test(t.t)) || day[0];
  const rest = day.filter((t) => t !== cur);
  while (cur) {
    out.push(cur);
    const c = cur;
    rest.sort((a, b) => km(c, a) - km(c, b));
    cur = rest.shift();
  }
  let t = from, lunch = hasTravel;
  const stops = out.map((x) => {
    if (!lunch && t >= 690) { t += 60; lunch = true; }
    const s = asStop(x, x.m >= 300 ? clock(Math.min(t, 540)) : clock(t));
    t += x.m + 30;
    return s;
  });
  for (const x of eve) { t = Math.max(t, 1110); stops.push(asStop(x, clock(t))); t += x.m + 20; }
  return stops;
}

const note = (monday, things) => (monday && things.some((t) => t.k === "museum" || t.k === "art") ? "It's a Monday, when many museums close. Check opening days first." : "");

// For someone with a plan of their own: the right days in the right places, and nothing filled in.
function emptyDays(trip) {
  const days = [], kept = {}, end = {};
  for (const d of trip.days || []) (kept[d.base || d.p] ||= []).push(d);
  const add = (d) => {
    const o = kept[d.p]?.shift(), here = d.p;
    if (o?.mine) { Object.assign(d, { title: o.title, note: o.note, stops: o.stops, mine: 1 }); if (o.type === "trip" && d.type === "full") Object.assign(d, { p: o.p, base: o.base, type: "trip", go: o.go }); }
    days.push(d); end[here] = d;
  };
  trip.route.forEach((leg, li) => {
    const name = placeName(trip, leg.p), prev = trip.route[li - 1]?.p;
    for (let n = 0; n < leg.n; n++) {
      if (n) add({ p: leg.p, type: "full", title: `A day in ${name}`, note: "", stops: [] });
      else if (!li) add({ p: leg.p, type: "land", title: `Land in Japan, settle into ${name}`, note: "", stops: [] });
      else add({ p: leg.p, type: "move", title: `${placeName(trip, prev)} to ${name}`, note: "", go: { from: placeName(trip, prev), to: name, text: routeText(prev, leg.p) || "Check the best way on Google Maps." }, stops: [] });
    }
  });
  add({ p: trip.route.at(-1).p, type: "home", title: "Fly home", note: "", stops: [] });
  // a stay got shorter: what was typed on the days that went moves to the last day there
  for (const [p, l] of Object.entries(kept)) for (const o of l) if (end[p] && o.stops.length) { end[p].stops = [...end[p].stops, ...o.stops]; end[p].mine = 1; }
  return days;
}

export function buildDays(trip) {
  if (trip.own) return emptyDays(trip);
  const used = new Set(), days = [], visited = new Set(trip.route.map((r) => r.p));
  const room = ROOM[trip.prefs.pace], max = { easy: 3, normal: 4, packed: 6 }[trip.prefs.pace], from = START[trip.prefs.pace];
  const take = (pid, things) => things.forEach((t) => used.add(pid + t.t));
  // days the person has edited by hand survive a rebuild, as long as we still sleep there
  const kept = {};
  for (const d of trip.days || []) if (d.mine && d.type === "full") (kept[d.p] ||= []).push(d);
  const isMon = (i) => dayDate(trip, i)?.n === 1;

  trip.route.forEach((leg, li) => {
    const p = findPlace(trip, leg.p), known = PLACE[leg.p], i0 = days.length;
    // ---- the day we arrive here
    if (li === 0) {
      const ap = airport(trip.arr);
      const stops = [
        { t: "Land, clear passport control and customs", d: "Have your passport and your Visit Japan Web QR code ready.", k: "train", ...(ap ? { lat: ap.lat, lng: ap.lng } : {}) },
        { t: "Get a train card and some cash", d: "A Suica, PASMO or ICOCA card works on trains and buses across most of Japan. Airport ATMs take foreign cards.", k: "other" },
        { t: `Travel to ${p.name} and check in`, d: "Most hotels open rooms from 3 pm and will hold your bags before that.", k: "hotel" },
      ];
      const eve = known?.things.find((t) => t.e && t.k === "food") || null;
      if (eve && !trip.prefs.kids) { stops.push({ ...asStop(eve), d: eve.d + " Only if you still have energy." }); take(leg.p, [eve]); }
      else stops.push({ t: "An easy dinner near your hotel", d: "Ramen, curry or a convenience-store picnic. Then an early night.", k: "food" });
      const far = ap && ap.near !== leg.p ? routeText(ap.near, leg.p) : "";
      days.push({ p: leg.p, type: "land", title: `Land in Japan, settle into ${p.name}`, note: far ? `From ${PLACE[ap.near].name}: ${far}.` : "", stops });
    } else {
      const prev = trip.route[li - 1].p, r = route(prev, leg.p), text = routeText(prev, leg.p);
      const free = Math.max(0, 600 - (r ? r.min : 240));
      let things = [];
      if (known && free > 200) {
        const got = pickDay(trip, known, used, days.length, Math.min(room, free - 150), Math.min(2, max), true);
        if (got && got.things.every((t) => t.m < 200)) { things = got.things; take(leg.p, things); }
      }
      const arrive = Math.max(690, from + (r ? r.min : 240) + 60);
      days.push({
        p: leg.p, type: "move", title: `${placeName(trip, prev)} to ${p.name}`, note: note(isMon(days.length), things),
        go: { from: placeName(trip, prev), to: p.name, text: text || "Check the best way on Google Maps." },
        stops: [{ t: "Drop your bags at the hotel", d: "They'll keep them until your room is ready.", k: "hotel" }, ...timed(things, arrive, true)],
      });
    }
    // ---- full days here
    for (let n = 1; n < leg.n; n++) {
      const i = i0 + n;
      const mine = kept[leg.p]?.shift();
      if (mine) { days.push(mine); for (const s of mine.stops) used.add(leg.p + s.t); continue; }
      const mon = isMon(i);
      const here = known ? pickDay(trip, known, used, i, room, max) : null;
      let away = null;
      if (known && (n >= 3 || !here || here.things.length < 2)) {
        for (const tid of known.trips) {
          if (visited.has(tid)) continue;
          const r = route(leg.p, tid);
          if (!r || r.min > 160) continue;
          const got = pickDay(trip, PLACE[tid], used, i, room - 60, max);
          if (!got) continue;
          const val = got.val - r.min / 20 + 4;
          if (!away || val > away.val) away = { ...got, val, tid };
        }
      }
      if (away && (!here || away.val > here.val || here.things.length < 2)) {
        take(away.tid, away.things); visited.add(away.tid);
        const q = PLACE[away.tid];
        days.push({ p: away.tid, base: leg.p, type: "trip", title: `Day trip to ${q.name}`, note: note(mon, away.things), go: { from: p.name, to: q.name, text: routeText(leg.p, away.tid) + ". Back the same way in the evening." }, stops: timed(away.things, from + route(leg.p, away.tid).min, true) });
      } else if (here) {
        take(leg.p, here.things);
        const stops = timed(here.things, from, false);
        const inOrder = stops.map((s) => here.things.find((t) => t.t === s.t));
        days.push({ p: leg.p, type: "full", title: dayTitle(p, inOrder), note: note(mon, here.things), stops });
      } else {
        days.push({ p: leg.p, type: "full", title: `A free day in ${p.name}`, note: "Nothing planned. Sleep in, go back to somewhere you loved, or press Edit to add your own ideas.", stops: [] });
      }
    }
  });
  // ---- the day we leave
  const last = trip.route.at(-1).p, ap = airport(trip.dep), far = ap && ap.near !== last;
  days.push({
    p: last, type: "home", title: "Fly home", note: far && route(last, ap.near)?.min > 100 ? `It's a long way to the airport on flying day. If your flight is before the evening, spend the last night in ${PLACE[ap.near].name} instead.` : "", ...(far ? { go: { from: placeName(trip, last), to: ap.name + " Airport", text: routeText(last, ap.near) ? routeText(last, ap.near) + ", then on to the airport." : "Check the best way on Google Maps." } } : {}),
    stops: [
      { t: "Last-minute snacks and presents", d: "Department store basements and station shops are the best places.", k: "shop" },
      { t: ap ? `Head to ${ap.name} Airport` : "Head to the airport", d: "Aim to be there three hours before an international flight.", k: "train", ...(ap ? { lat: ap.lat, lng: ap.lng } : {}) },
    ],
  });
  return days;
}

export function buildStays(trip, old = []) {
  let i = 0;
  return trip.route.map((r) => {
    const o = old.find((s) => s.p === r.p && s.name && !s._u);
    if (o) o._u = 1;
    const s = { p: r.p, name: o?.name || "", addr: o?.addr || "", link: o?.link || "", note: o?.note || "", in: i, n: r.n };
    i += r.n;
    return s;
  });
}

export function buildTodo(trip) {
  const out = [
    { w: "now", t: "Check every passport", d: "It should be valid for the whole trip. Check whether you need a visa for Japan too." },
    ...(trip.flights.length ? [] : [{ w: "now", t: "Book your flights", d: trip.arr || trip.dep ? `Into ${airport(trip.arr)?.name || "Japan"}, home from ${airport(trip.dep)?.name || "Japan"}.` : "Flying into one city and home from another can save a long train ride." }]),
  ];
  for (const r of trip.route) if (!trip.stays.some((s) => s.p === r.p && s.name)) out.push({ w: "now", t: `Book somewhere to stay in ${placeName(trip, r.p)}`, d: `${r.n} ${r.n === 1 ? "night" : "nights"}. Then add it under Stays.` });
  out.push({ w: "now", t: "Get travel insurance", d: "Medical care in Japan is excellent, but visitors pay in full." });
  const seen = new Set();
  trip.days.forEach((d, i) => d.stops.forEach((s) => {
    if (s.b && !seen.has(s.t)) { seen.add(s.t); out.push({ w: "month", t: `Book ${s.t}`, d: `It's on Day ${i + 1}. This one needs booking ahead.` }); }
  }));
  if (trip.days.some((d) => /shinkansen/i.test(d.go?.text || ""))) out.push({ w: "month", t: "Book bullet train seats", d: "The smartEX app covers Tokyo, Kyoto, Osaka, Hiroshima and Fukuoka. Other lines can be booked at any big station.", u: "https://smart-ex.jp/en/lp/app/" });
  out.push(
    { w: "month", t: "Check your medicines are allowed", d: "Some common cold and ADHD medicines are restricted in Japan. Check the rules before you pack.", u: "https://www.mhlw.go.jp/english/policy/health-medical/pharmaceuticals/01.html" },
    { w: "month", t: "Sort out phone data", d: "An eSIM is easiest. Buy it at home and switch it on when you land." },
    { w: "week", t: "Fill in Visit Japan Web", d: "The official immigration and customs form. Everyone gets a QR code to show on arrival.", u: "https://services.digital.go.jp/en/visit-japan-web/" },
    { w: "week", t: "Set up your phone", d: "Google Maps, Google Translate with Japanese downloaded, and the Safety tips app for earthquake alerts." },
    { w: "week", t: "Tell your bank you're travelling", d: "Take two different cards. 7-Eleven ATMs accept most foreign ones." },
    { w: "week", t: "Send this trip to someone at home", d: "Use the Share button." },
  );
  if (trip.prefs.food) out.push({ w: "week", t: "Save your food needs in Japanese", d: `Type "${trip.prefs.food}" into Google Translate and screenshot it to show in restaurants.` });
  return out;
}

// The standard list follows the plan; anything the person (or an AI) added stays.
export const refreshTodo = (t) => { t.todo = [...buildTodo(t), ...(t.todo || []).filter((x) => x.mine)]; };

export function buildTrip(trip) {
  const t = clone(trip), old = t.stays || [];
  t.days = buildDays(t);
  t.nights = t.days.length - 1;
  t.stays = buildStays(t, old);
  refreshTodo(t);
  return t;
}

// Ideas from the guidebook that aren't in the trip yet, for the "add" sheet.
export function ideasFor(trip, pid) {
  const p = PLACE[pid];
  if (!p) return [];
  const have = new Set(trip.days.flatMap((d) => d.stops.map((s) => s.t))), score = scorer(trip);
  return p.things.map((t, i) => ({ t, s: score(t, i) })).filter((x) => !have.has(x.t.t)).sort((a, b) => b.s - a.s).map((x) => x.t);
}

export function exampleTrip() {
  const d = new Date(); d.setDate(d.getDate() + 47);
  const t = {
    v: 1, id: "example", name: "Alex and friends in Japan", start: d.toISOString().slice(0, 10), nights: 11, arr: "hnd", dep: "kix",
    people: [{ n: "Alex", m: "shiba" }, { n: "Robin", m: "tsuru" }, { n: "Casey", m: "tanuki" }], places: [], flights: [], stays: [], todo: [], days: [],
    route: [{ p: "tokyo", n: 4 }, { p: "takayama", n: 2 }, { p: "kanazawa", n: 1 }, { p: "kyoto", n: 3 }, { p: "osaka", n: 1 }],
    prefs: { likes: ["food", "hist", "photo"], pace: "normal", kids: false, easy: false, food: "" },
  };
  const out = buildTrip(t);
  out.stays[0].name = "Example Hotel Asakusa";
  out.stays[0].addr = "Asakusa, Tokyo";
  out.stays[0].note = "Made up, to show where your own hotel goes.";
  out.flights = [{ t: "Flight to Tokyo Haneda", date: out.start, time: "15:20", note: "Made up, to show where your own flight goes." }];
  refreshTodo(out);
  return out;
}
export { GUIDE };
