// The AI routes: a request to copy into any chat assistant, and a forgiving reader for its answer.
import { INTERESTS, KINDS, airport, pinFor } from "./guide.js";
import { clone, cleanStop, dayDate, findPlace, placeName, inJapan } from "./trip.js";
import { buildTodo } from "./plan.js";

const SHAPE = (n, more) => `HOW TO ANSWER (important, a website will read it)
Reply with ONE code block of JSON and nothing else, in exactly this shape:
\`\`\`json
{
  "days": [
    {
      "day": 1,
      "title": "Short title for the day",
      "note": "Optional extra tip, or an empty string",
      "stops": [
        { "time": "09:30", "title": "Name of place", "description": "What it is and a tip.", "kind": "temple", "lat": 35.7148, "lng": 139.7967, "book": false }
      ]
    }
  ],
  "todo": [ { "title": "Book something", "description": "When and why" } ]${more ? `,
  "stays": [ { "day": 1, "nights": 3, "name": "Hotel name", "address": "Address" } ],
  "flights": [ { "title": "Flight to Tokyo", "date": "2027-01-31", "time": "15:20" } ]` : ""}
}
\`\`\`
"kind" is one of: ${Object.keys(KINDS).filter((k) => !["hotel"].includes(k)).join(", ")}.
"time" is 24-hour. "book" is true if it must be booked ahead. If you don't know the exact "lat" and "lng", leave them out.
Give all ${n} days, from 1 to ${n}. Don't shorten the answer or skip days.`;

// They have a plan already: only sort it, don't rewrite it.
export function sortRequest(trip, { plan = "", fill = false } = {}) {
  const n = trip.days.length;
  const rows = trip.days.map((d, i) => { const dt = dayDate(trip, i); return `Day ${i + 1}${dt ? ` (${dt.dow} ${dt.d} ${dt.mon} ${dt.iso.slice(0, 4)})` : ""}: ${placeName(trip, d.base || d.p)}`; });
  return `We already have a plan for our trip to Japan. Please sort it into days for us, so we can put it on our trip website.

OUR DAYS
${rows.join("\n")}

OUR PLAN
${plan.trim() || "I'm attaching it to this message."}

WHAT TO DO
- Keep our plan as it is. Put each thing on the right day, in order, with its time if we gave one. Don't drop or swap anything.
- ${fill ? `Where a day is empty or has a big gap, add one to three real places close by. Start the description of anything you added with "Idea:".` : `Don't add places of your own. If a day has nothing planned, give it an empty "stops" list.`}
- Describe each stop in one plain, friendly sentence. Don't quote prices or opening hours unless they're in our plan.
- List our hotels under "stays" and our flights under "flights", if the plan has them. Leave out booking numbers, door codes, passport details and payment details.
- Only use "todo" for things the plan says we still need to do. Otherwise leave it as an empty list.

${SHAPE(n, true)}`;
}

export function aiRequest(trip, { search = false, bookings = false, wish = "" } = {}) {
  const p = trip.prefs, n = trip.days.length;
  const likes = INTERESTS.filter(([k]) => p.likes.includes(k)).map((x) => x[1].toLowerCase()).join(", ");
  const rows = trip.days.map((d, i) => {
    const dt = dayDate(trip, i), when = dt ? ` (${dt.dow} ${dt.d} ${dt.mon} ${dt.iso.slice(0, 4)})` : "";
    const what = { land: "land in Japan, keep it very light", move: `travel here from ${d.go?.from}, then a light half day`, home: "fly home, keep it light", trip: `sleeping in ${placeName(trip, d.base)}, day trip to ${placeName(trip, d.p)} (change it if you know a better one)` }[d.type] || "full day";
    return `Day ${i + 1}${when}: ${placeName(trip, d.type === "trip" ? d.base : d.p)}, ${what}`;
  });
  return `Please plan the days of our trip to Japan. We know nothing about Japan, so choose for us.

ABOUT US
- ${trip.people.length || 2} ${trip.people.length === 1 ? "person" : "people"}${p.kids ? ", including children" : ", all adults"}
- We like: ${likes || "a bit of everything"}
- Pace: ${{ easy: "slow, 2 to 3 things a day", normal: "steady, 3 to 4 things a day", packed: "full days, 5 to 6 things" }[p.pace]}${p.easy ? "\n- Please avoid long walks and lots of stairs" : ""}${p.food ? `\n- Food needs: ${p.food}` : ""}${trip.arr ? `\n- We land at ${airport(trip.arr).name}` : ""}${trip.dep ? `\n- We fly home from ${airport(trip.dep).name}` : ""}${wish.trim() ? `\n- Also: ${wish.trim()}` : ""}

OUR DAYS (the places and nights are fixed)
${rows.join("\n")}

WHAT TO DO
- Fill in all ${n} days. Group things that are close together, in a sensible order, with a good place to eat or a food area each day.
- Only suggest real places that exist. If you aren't sure a place is still open, choose another one.
- One or two plain, friendly sentences per stop: what it is and one useful tip.
${search ? "- Please search the web first. Check that each place is open on our dates, look for closing days, festivals and seasonal events, and put booking deadlines in the to-do list.\n" : "- Don't quote prices or opening hours unless you are sure of them.\n"}${bookings ? "- I'm attaching our bookings. Fit the days around them and list them under \"stays\" and \"flights\". Leave out booking numbers, passport details and payment details.\n" : ""}
${SHAPE(n, bookings)}`;
}

export const fixRequest = (n) => `Your last answer couldn't be read by my website. Please send the whole plan again as ONE code block of valid JSON, with nothing before or after it. It needs "days" with all ${n} days, using the same shape I gave you. Use straight quotes, no comments and no trailing commas.`;
export const moreRequest = (missing) => `Thanks. Some days are missing. Please send days ${missing.join(", ")} in the same JSON shape, as one code block and nothing else.`;

function tryParse(s) { try { return JSON.parse(s); } catch { return undefined; } }

// Walk the text once, outside strings, fixing the usual slips.
function repair(src) {
  let out = "", inStr = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (c === "\\") { out += c + (src[++i] ?? ""); continue; }
      if (c === "\n") { out += "\\n"; continue; }
      if (c === "\t" || c === "\r") { out += " "; continue; }
      if (c === '"') {
        // a quote inside a sentence: only close when what follows looks like JSON
        if (/^\s*([,:}\]]|$)/.test(src.slice(i + 1, i + 40))) { inStr = false; out += c; } else out += '\\"';
        continue;
      }
      out += c;
    } else if (c === '"') { inStr = true; out += c; }
    else if (c === "/" && src[i + 1] === "/") { while (i < src.length && src[i] !== "\n") i++; }
    else if (c === "/" && src[i + 1] === "*") { i = src.indexOf("*/", i + 2) + 1; if (i <= 0) break; }
    else out += c;
  }
  return out.replace(/,(\s*[}\]])/g, "$1");
}

// An answer that was cut off: keep everything up to the last complete item, then close the brackets.
function salvage(src) {
  const stack = []; let inStr = false, cut = -1, closers = "";
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inStr) { if (c === "\\") i++; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === "{" || c === "[") stack.push(c === "{" ? "}" : "]");
    else if (c === "}" || c === "]") { stack.pop(); if (stack.length) { cut = i + 1; closers = [...stack].reverse().join(""); } }
  }
  return cut > 0 ? tryParse(src.slice(0, cut) + closers) : undefined;
}

export function readAnswer(text) {
  const t = String(text || "").replace(/\u00a0/g, " ").replace(/[\u200b\ufeff]/g, "");
  const from = t.search(/[{[]/);
  if (from < 0) return null;
  const variants = (s) => [s, s.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'")];
  const bodies = [];
  // several code blocks (one per week, say) are joined below
  for (const m of t.matchAll(/```[a-z]*\s*([\s\S]*?)```/gi)) if (/[{[]/.test(m[1])) bodies.push(m[1].slice(m[1].search(/[{[]/)));
  const end = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
  const whole = end > from ? t.slice(from, end + 1) : t.slice(from);
  const parse = (b) => {
    for (const v of variants(b)) {
      const s = v.trim();
      const r = tryParse(s) ?? tryParse(repair(s));
      if (r !== undefined) return r;
    }
    for (const v of variants(b)) { const r = salvage(repair(v)); if (r !== undefined) return r; }
  };
  const got = bodies.map(parse).filter(Boolean);
  if (!got.length) { const r = parse(whole) ?? parse(t.slice(from)); if (r) got.push(r); }
  if (!got.length) return null;
  const all = { days: [], todo: [], stays: [], flights: [] };
  for (let g of got) {
    if (Array.isArray(g)) g = { days: g };
    g = g.trip || g.itinerary && !Array.isArray(g.itinerary) ? g.trip || g.itinerary : g;
    const days = g.days || g.itinerary || (g.stops ? [g] : []);
    if (Array.isArray(days)) all.days.push(...days.filter((d) => d && typeof d === "object"));
    for (const k of ["todo", "stays", "flights"]) if (Array.isArray(g[k])) all[k].push(...g[k].filter(Boolean));
  }
  return all.days.length ? all : null;
}

// Lay the answer over the trip. Days it didn't cover keep their built-in plan.
export function applyAnswer(trip, ans, sorted = false) {
  const t = clone(trip), done = new Set();
  ans.days.forEach((d, idx) => {
    const i = (parseInt(String(d.day ?? "").replace(/\D+/g, ""), 10) || idx + 1) - 1;
    const day = t.days[i];
    if (!day) return;
    const here = findPlace(t, day.p);
    const stops = (Array.isArray(d.stops) ? d.stops : d.activities || []).slice(0, 20).map((s) => cleanStop(s, day.p)).filter(Boolean);
    // a pin hundreds of km from the day's city is a wrong guess: drop the pin, keep the idea
    for (const s of stops) if (s.lat && here && inJapan(s.lat, s.lng) && Math.hypot(s.lat - here.lat, s.lng - here.lng) > 1.8) { delete s.lat; delete s.lng; }
    // sorting someone's own plan: a day with nothing on it is a fine answer
    if (!stops.length) { if (sorted) done.add(i); return; }
    day.stops = stops.map((s) => pinFor(s, day.p));
    if (typeof d.title === "string" && d.title.trim()) day.title = d.title.trim().slice(0, 90);
    day.note = typeof d.note === "string" ? d.note.trim().slice(0, 1200) : "";
    day.mine = 1;
    done.add(i);
  });
  for (const s of ans.stays) {
    const i = (parseInt(s.day, 10) || 0) - 1, st = t.stays.find((x) => i >= x.in && i < x.in + x.n);
    if (st && s.name) { st.name = String(s.name).slice(0, 100); st.addr = String(s.address || "").slice(0, 200); }
  }
  for (const f of ans.flights.slice(0, 6)) if (f.title) t.flights.push({ t: String(f.title).slice(0, 80), date: /^\d{4}-\d\d-\d\d$/.test(f.date) ? f.date : "", time: /^\d\d:\d\d$/.test(f.time) ? f.time : "", note: "" });
  const extra = ans.todo.map((x) => (typeof x === "string" ? { t: x } : { t: x.title ?? x.t, d: x.description ?? x.d ?? "" })).filter((x) => x.t).slice(0, 25)
    .map((x) => ({ w: "month", t: String(x.t).slice(0, 140), d: String(x.d || "").slice(0, 400), mine: 1 }));
  const base = [...buildTodo(t), ...t.todo.filter((x) => x.mine)], have = new Set(base.map((x) => x.t.toLowerCase()));
  t.todo = [...base, ...extra.filter((x) => !have.has(x.t.toLowerCase()))];
  const missing = t.days.map((_, i) => i).filter((i) => !done.has(i)).map((i) => i + 1);
  return { trip: t, filled: done.size, missing };
}
