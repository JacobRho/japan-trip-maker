// The no-AI planner: fills every day from the guidebook, grouping things that are close together.
import { PLACE, GUIDE, airport, route, routeText, km, thing, inSeason } from "./guide.js";
import { clone, dayDate, findPlace, placeName } from "./trip.js";

const ROOM = { easy: 240, normal: 345, packed: 450 };
const START = { easy: 600, normal: 555, packed: 510 };
const clock = (m) => { const r = Math.round(m / 15) * 15; return `${String(Math.floor(r / 60)).padStart(2, "0")}:${String(r % 60).padStart(2, "0")}`; };
const asStop = (t, w) => ({ t: t.t, d: t.d, k: t.k, lat: t.lat, lng: t.lng, ...(t.b ? { b: 1 } : {}), ...(w ? { w } : {}) });

// Why something can't be done on a date ("" when it can). The rules come from the {...} in guide.txt.
function shut(t, dt) {
  if (!dt) return "";
  if (t.x?.some(([a, b]) => dt.iso >= a && dt.iso <= b)) return "Closed on this date";
  if (t.c?.includes(dt.n)) return "Usually closed on this day of the week";
  return inSeason(t, dt.iso) ? "" : "Out of season on this date";
}
// The latest it still makes sense to start, in minutes after midnight.
const LAST = { museum: 960, art: 960, castle: 960, garden: 960, temple: 960, shrine: 990, nature: 960 };
function lastStart(t) {
  if (t.e) return 1440;
  const l = t.l ?? (/market|morning/i.test(t.t) ? 780 : LAST[t.k] ?? 1080);
  return t.m >= 180 ? Math.min(l, 1110 - t.m) : l;
}

const must = (trip, t) => !!t.s || !!t.h?.some((x) => trip.prefs.likes.includes(x));
function scorer(trip) {
  const { likes, kids, easy } = trip.prefs;
  return (t, i, dt) => {
    let s = 10 - i * 0.1 + (must(trip, t) ? 9 : 0);
    const fits = t.g.some((g) => likes.includes(g));
    for (const g of t.g) if (likes.includes(g)) s += 3.5;
    if (kids) s += t.g.includes("kids") ? 3 : 0;
    if (kids && t.e && t.g.includes("night")) s -= t.s ? 3 : 30; // tiny bars are no place for children
    if (!kids && !fits && t.k === "fun" && t.m >= 300) s -= 9;
    if (easy && t.m > 170 && (t.k === "nature" || t.k === "walk")) s -= 8;
    if (t.m >= 480 && t.k === "nature") s -= likes.includes("nature") ? 2 : 8;
    if (dt?.n === 1 && !t.c && (t.k === "museum" || t.k === "art")) s -= 5;
    if (!dt && t.o) s -= 4; // no dates yet, so it may be out of season
    return s;
  };
}

// Lunch counters don't open for breakfast.
const opens = (t) => (t.k === "food" && !/market|morning/i.test(t.t) ? 660 : 0);
// Put a day in order: a short path, nothing after its last sensible start, early things first.
const gap = (a, b) => 20 + Math.min(100, km(a, b) * 2.5);
function schedule(things, from) {
  const day = things.filter((t) => !t.e), eve = things.filter((t) => t.e);
  if (day.some((t) => t.f)) from = Math.min(from, 510);
  let best = null;
  const go = (head, rest, t, cost, lunch) => {
    if (best && cost >= best.cost) return;
    if (!rest.length) { best = { cost, list: head, t }; return; }
    rest.forEach((x, i) => {
      const p = head.at(-1)?.x;
      let at = t + (p ? gap(p, x) : 0), c = cost + (p ? km(p, x) : 0), had = lunch;
      if (!had && at >= 690) { if (x.k !== "food") at += 60; had = true; }
      if (at < opens(x)) { c += (opens(x) - at) * 0.1; at = opens(x); }
      const late = Math.round(at / 15) * 15 > lastStart(x);
      if (late) c += 1000;
      if (p && x.f) c += 300;
      if (p && /market|morning/i.test(x.t)) c += 4;
      go([...head, { x, at, late }], [...rest.slice(0, i), ...rest.slice(i + 1)], at + x.m, c, had);
    });
  };
  go([], day, from, 0, from >= 690);
  let t = best.t;
  for (const x of eve) { t = Math.max(t + 20, 1110); best.list.push({ x, at: t }); t += x.m; }
  return best.list;
}
const timed = (things, from) => schedule(things, from).map(({ x, at }) => asStop(x, clock(at)));

// Choose the best group of nearby things that fits one day: start from each thing in turn and add good ones close by.
const HOLY = (t) => t.k === "temple" || t.k === "shrine";
function pickDay(trip, place, used, i, { room, max, from, later = [], move = false }) {
  const dt = dayDate(trip, i), score = scorer(trip);
  const pool = place.things.map((t, n) => {
    let s = score(t, n, dt);
    // a must-see that can't be done on the days still to come here goes first
    if (must(trip, t) && later.length && later.every((j) => shut(t, dayDate(trip, j)))) s += 5;
    if (move && t.f) s -= 8;
    return { t, s };
  }).filter(({ t, s }) => s > 0 && !used.has(place.id + t.t) && !shut(t, dt) && lastStart(t) >= from && !(move && !t.e && (t.m >= 200 || km(place, t) > 18)));
  const day = pool.filter((x) => !x.t.e), eve = pool.filter((x) => x.t.e).sort((a, b) => b.s - a.s);
  // longer things count for more, or a day would always be four small ones
  const worth = (x) => x.s * (move ? 1 : 1 + Math.max(0, x.t.m - 90) / 108);
  let best = null;
  for (const seed of day) {
    let got = [seed], left = room - seed.t.m, val = worth(seed), wide = false;
    while (got.length < max) {
      let next = null;
      for (const x of day) {
        if (got.includes(x)) continue;
        const d = got.map((g) => km(g.t, x.t)), near = Math.min(...d), same = got.some((g) => g.t.a === x.t.a);
        // a must-see, or something they'd love, is worth crossing town for
        if (near > (wide || same ? 20 : x.s >= 14 ? 12 : 9) || Math.max(...d) > (wide || same ? 20 : 14) || x.t.m + 20 + near * 2.5 > left) continue;
        const holy = HOLY(x.t) ? got.filter((g) => HOLY(g.t)).length : 0;
        if (holy >= 3) continue;
        const v = worth(x) - near * (x.t.s ? 0.3 : 0.6) - (holy === 2 ? 3 : 0);
        if (v > 0 && (!next || v > next.v)) next = { x, v, need: x.t.m + 20 + near * 2.5 };
      }
      if (!next) {
        // out in the country things are further apart: look wider before leaving half a day empty
        if (wide || left < room * 0.4) break;
        wide = true; continue;
      }
      got.push(next.x); left -= next.need; val += next.v;
    }
    if (best && val <= best.val) continue;
    // whatever would start too late stays for another day
    for (let bad; (bad = schedule(got.map((x) => x.t), from).filter((x) => x.late)).length;) {
      const out = got.filter((g) => bad.some((b) => b.x === g.t)).sort((a, b) => a.s - b.s)[0];
      got = got.filter((g) => g !== out); val -= worth(out);
      if (!got.length) break;
    }
    if (got.length && (!best || val > best.val)) best = { val, things: got.map((x) => x.t) };
  }
  const late = eve.find((x) => !best || best.things.some((t) => km(t, x.t) < 16));
  if (late) best = { val: (best?.val || 0) + (best ? late.s / 2 : late.s), things: [...(best?.things || []), late.t] };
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
  return day.length === 1 ? day[0].t : `${day[0].t}${/ and /.test(day[0].t + day[1].t) ? ", then" : " and"} ${day[1].t}`;
}

function note(dt, things) {
  if (!dt) return "";
  const d = dt.iso.slice(5);
  if ((d >= "12-29" || d <= "01-03") && things.some((t) => !HOLY(t))) return "Many places close around New Year. Check opening days first.";
  return dt.n === 1 && things.some((t) => !t.c && (t.k === "museum" || t.k === "art")) ? "It's a Monday, when many museums close. Check opening days first." : "";
}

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
  const later = (i, n) => Array.from({ length: Math.max(0, n) }, (_, k) => i + 1 + k);
  const take = (pid, things) => things.forEach((t) => used.add(pid + t.t));
  // days the person has edited by hand survive a rebuild, as long as we still sleep there
  const kept = {}, fulls = {};
  for (const r of trip.route) fulls[r.p] = (fulls[r.p] || 0) + r.n - 1;
  for (const d of trip.days || []) {
    const b = d.type === "trip" ? d.base : d.p;
    if (!d.mine || (d.type !== "full" && d.type !== "trip") || (kept[b]?.length || 0) >= (fulls[b] || 0)) continue;
    (kept[b] ||= []).push(d);
    if (d.type === "trip") visited.add(d.p);
    for (const s of d.stops) used.add(d.p + (thing(d.p, s.t)?.t || s.t));
  }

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
      const eve = known?.things.find((t) => t.e && t.k === "food" && !used.has(leg.p + t.t) && !shut(t, dayDate(trip, 0))) || null;
      if (eve && !trip.prefs.kids) { stops.push({ ...asStop(eve), d: eve.d + " Only if you still have energy." }); take(leg.p, [eve]); }
      else stops.push({ t: "An easy dinner near your hotel", d: "Ramen, curry or a convenience-store picnic. Then an early night.", k: "food" });
      const far = ap && ap.near !== leg.p ? routeText(ap.near, leg.p) : "";
      days.push({ p: leg.p, type: "land", title: `Land in Japan, settle into ${p.name}`, note: far ? `From ${PLACE[ap.near].name}: ${far}.` : "", stops });
    } else {
      const prev = trip.route[li - 1].p, r = route(prev, leg.p), text = routeText(prev, leg.p);
      const arrive = Math.max(690, from + (r ? r.min : 240) + 60), i = days.length, spare = Math.min(room, 1080 - arrive);
      const got = known && arrive <= 1140 ? pickDay(trip, known, used, i, { room: spare, max: spare >= 240 ? 3 : 2, from: arrive, later: later(i, leg.n - 1), move: true }) : null;
      const things = got?.things || [];
      take(leg.p, things);
      days.push({
        p: leg.p, type: "move", title: `${placeName(trip, prev)} to ${p.name}`, note: note(dayDate(trip, i), things),
        go: { from: placeName(trip, prev), to: p.name, text: text || "Check the best way on Google Maps." },
        stops: [{ t: "Drop your bags at the hotel", d: "They'll keep them until your room is ready.", k: "hotel" }, ...timed(things, arrive)],
      });
    }
    // ---- full days here
    for (let n = 1; n < leg.n; n++) {
      const i = i0 + n;
      const mine = kept[leg.p]?.shift();
      if (mine) { days.push(mine); continue; }
      const dt = dayDate(trip, i), rest = later(i, leg.n - 1 - n);
      const here = known ? pickDay(trip, known, used, i, { room, max, from, later: rest }) : null;
      // the sights people come here for come first; a day trip waits until there's time for both
      const todo = known ? known.things.filter((t) => must(trip, t) && !t.e && !used.has(leg.p + t.t) && [i, ...rest].some((j) => !shut(t, dayDate(trip, j)))) : [];
      const spare = rest.length + 1 > Math.ceil(todo.reduce((s, t) => s + t.m + 30, 0) / room);
      let away = null;
      for (const tid of known?.trips || []) {
        const top = known.top?.includes(tid);
        if (visited.has(tid) || !(top ? spare : (n >= 3 && spare) || !here || here.things.length < 2)) continue;
        const r = route(leg.p, tid);
        if (!r || r.min > 160) continue;
        const got = pickDay(trip, PLACE[tid], used, i, { room: room - 60, max, from: from + r.min });
        if (!got || got.things.every((t) => t.e)) continue;
        const val = got.val - r.min / 20 + (top ? 25 : 0); // Nara and Miyajima before any ordinary outing
        if (!away || val > away.val) away = { ...got, val, tid };
      }
      if (away && (!here || away.val > here.val)) {
        take(away.tid, away.things); visited.add(away.tid);
        const q = PLACE[away.tid];
        days.push({ p: away.tid, base: leg.p, type: "trip", title: `Day trip to ${q.name}`, note: note(dt, away.things), go: { from: p.name, to: q.name, text: routeText(leg.p, away.tid) + ". Back the same way in the evening." }, stops: timed(away.things, from + route(leg.p, away.tid).min) });
      } else if (here) {
        take(leg.p, here.things);
        const stops = timed(here.things, from);
        const inOrder = stops.map((s) => here.things.find((t) => t.t === s.t));
        days.push({ p: leg.p, type: "full", title: dayTitle(p, inOrder), note: note(dt, here.things), stops });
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

// Ideas from the guidebook that aren't in the trip yet, for the "add" sheet on day i. What's closed that day comes last, and says so.
export function ideasFor(trip, pid, i) {
  const p = PLACE[pid];
  if (!p) return [];
  const have = new Set(trip.days.flatMap((d) => d.stops.map((s) => thing(d.p, s.t)?.t || s.t))), score = scorer(trip), dt = dayDate(trip, i);
  return p.things.map((t, n) => ({ t, s: score(t, n), no: shut(t, dt) })).filter((x) => !have.has(x.t.t)).sort((a, b) => !!a.no - !!b.no || b.s - a.s).map((x) => ({ ...x.t, no: x.no }));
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
