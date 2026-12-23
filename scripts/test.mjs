// Drives the built site like a person would. Run "npm run build" first.
//   npm test                 local build, served with its real headers
//   npm test -- https://...  the live site
//   SHOTS=folder             also save screenshots
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const dist = new URL("../dist/", import.meta.url), SHOTS = process.env.SHOTS, tmp = mkdtempSync(join(tmpdir(), "jtm-"));
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
let url = process.argv[2], server;
if (!url) {
  const headers = Object.fromEntries(readFileSync(new URL("_headers", dist), "utf8").split("\n").slice(1).filter((l) => l.includes(":")).map((l) => { const i = l.indexOf(":"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  server = createServer((q, r) => {
    const sw = q.url === "/sw.js";
    r.writeHead(200, { ...headers, "content-type": sw ? "text/javascript" : "text/html; charset=utf-8" });
    r.end(readFileSync(new URL(sw ? "sw.js" : "index.html", dist)));
  });
  await new Promise((r) => server.listen(0, r));
  url = `http://localhost:${server.address().port}/`;
}
const browser = await chromium.launch(process.platform === "win32" ? { channel: "msedge" } : {});
let bad = 0, good = 0, asked = 0;
const ok = (c, what) => { if (c) good++; else { bad++; console.log("  FAIL", what); } };
async function page(opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce", acceptDownloads: true, ...opt });
  if (opt.clip !== false) await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(url).origin }).catch(() => {});
  ctx.on("request", (q) => {
    if (/^(data|blob|file|edge|chrome|devtools):/.test(q.url())) return; // inside the browser
    const u = new URL(q.url()); asked++;
    ok(u.origin === new URL(url).origin && ["/", "/sw.js", "/favicon.ico", "/apple-touch-icon.png"].includes(u.pathname) && !u.search && q.method() === "GET" && !q.postData(), "sent something out: " + q.method() + " " + u.origin + u.pathname);
  });
  const p = await ctx.newPage();
  p.on("console", (m) => { if (["error", "warning"].includes(m.type())) ok(false, "console: " + m.text().slice(0, 300)); });
  p.on("pageerror", (e) => ok(false, "page error: " + e.message));
  return p;
}
const shot = async (p, name, full = true) => { if (SHOTS) { await p.waitForTimeout(150); await p.screenshot({ path: join(SHOTS, name + ".png"), fullPage: full }); } };
async function fits(p, name) {
  const r = await p.evaluate(() => {
    const W = document.documentElement.clientWidth, over = [], small = [];
    for (const e of document.querySelectorAll(".app *")) {
      if (e.closest("svg") || e.closest(".map") || e.closest(".sr")) continue;
      const b = e.getBoundingClientRect();
      if (b.width && (b.right > W + 1 || b.left < -1)) over.push(e.tagName + "." + e.className);
      if (b.width && e.matches("button,.btn,select") && b.height < 36) small.push(e.textContent.trim().slice(0, 20) + " " + Math.round(b.height));
    }
    return { over: over.slice(0, 4), small: small.slice(0, 4), scroll: document.documentElement.scrollWidth > W };
  });
  ok(!r.over.length && !r.scroll, `${name}: wider than the screen ${r.over}`);
  ok(!r.small.length, `${name}: small buttons ${r.small}`);
}
const at = async (p, hash) => { await p.evaluate((h) => { location.hash = h; }, hash); await p.waitForTimeout(120); };
const trip = (p) => p.evaluate(() => { const k = Object.keys(localStorage).filter((x) => x.startsWith("jtm:")).map((x) => [x, JSON.parse(localStorage[x])]).filter(([, v]) => v?.days && v?.route); return k.at(-1)?.[1]; });
const step = (p, name) => p.getByRole("button", { name, exact: true }).click();
const next = (p) => p.locator(".nav .main").click();

console.log("start page and guide");
for (const [n, o] of [["phone", {}], ["small", { viewport: { width: 320, height: 640 } }], ["wide", { viewport: { width: 1280, height: 860 } }], ["dark", { colorScheme: "dark" }]]) {
  const p = await page(o);
  await p.goto(url); await p.waitForSelector("h1");
  ok(await p.evaluate(async () => { await document.fonts.ready; return ["700", "900"].every((w) => [...document.fonts].some((f) => /Zen Kaku"?$/.test(f.family) && f.weight === w && f.status === "loaded")); }), "headings use the built-in font");
  await fits(p, "start " + n); await shot(p, "start-" + n);
  await at(p, "#/guide"); await fits(p, "guide " + n); if (n !== "small") await shot(p, "guide-" + n);
  await at(p, "#/private"); ok(await p.getByRole("heading", { name: "Is my trip private?" }).isVisible(), "privacy page opens"); await fits(p, "private " + n); if (n !== "small") await shot(p, "private-" + n);
  for (const r of ["home", "day/2", "day/4", "stays", "todo", "know", "share"]) { await at(p, "#/example/" + r); await p.waitForSelector("main h1"); await fits(p, `example ${r} ${n}`); await shot(p, `ex-${r.replace("/", "")}-${n}`, n !== "wide"); }
  await p.context().close();
}

console.log("a trip saved by the first version still opens");
{
  const old = JSON.parse(readFileSync(new URL("saved-v1.json", import.meta.url), "utf8")), key = Object.keys(old).find((k) => k.startsWith("jtm:trip-"));
  const p = await page(); await p.goto(url); await p.evaluate((o) => { for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); }, old);
  await p.goto(url + "#/trip/" + key.slice(4) + "/day/2"); await p.reload(); await p.waitForSelector(".stops"); ok(await p.getByRole("heading", { name: "My edited stop" }).isVisible(), "old edit shows");
  await at(p, "#/trip/" + key.slice(4) + "/todo"); ok(await p.locator("main input[type=checkbox]").first().isChecked(), "old tick shows");
  const now = await p.evaluate(() => ({ ...localStorage })), bare = (s) => { const x = JSON.parse(s); delete x.ts; x.todo?.forEach((d) => { d.u ??= ""; }); /* every version adds the empty link field on opening */ const sort = (v) => (Array.isArray(v) ? v.map(sort) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort(v[k])])) : v); return JSON.stringify(sort(x)); };
  for (const k of Object.keys(old)) ok(now[k] && bare(now[k]) === bare(old[k]), "unchanged after the update: " + k.replace(/-.*/, ""));
  await p.context().close();
}

console.log("on an iPhone's Home Screen");
{
  const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1";
  const p = await page({ userAgent: UA }); await p.goto(url + "#/example"); await step(p, "Copy it as my starting point"); await p.waitForSelector("button:has-text('Edit')"); await fits(p, "home with iPhone button");
  const mine = await trip(p); await step(p, "Put it on my iPhone"); await p.waitForSelector("h1:has-text('on your iPhone')"); await fits(p, "iphone page"); await shot(p, "iphone");
  const icon = p.url(); ok(icon.includes("#app="), "the address holds the trip"); console.log("  icon address length", icon.length);
  await step(p, "Back to the trip"); await p.waitForSelector(".leg"); ok((await trip(p)).id === mine.id, "back goes to the same trip");
  // the app starts with nothing saved
  const a = await page({ userAgent: UA }); await a.context().addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
  await a.goto(icon); await a.waitForSelector(".leg"); let t = await trip(a); ok(t.id === mine.id && JSON.stringify(t.days.map((d) => d.stops.map((s) => s.t))) === JSON.stringify(mine.days.map((d) => d.stops.map((s) => s.t))), "icon brings the whole trip"); ok(!(await a.getByRole("button", { name: "Put it on my iPhone" }).count()), "no iPhone button inside the app");
  await step(a, "Edit"); await a.getByLabel("Trip name").fill("Changed in the app"); await step(a, "Done"); await a.waitForTimeout(150);
  await a.goto("about:blank"); await a.goto(icon); await a.waitForSelector(".leg"); t = await trip(a); ok(t.name === "Changed in the app", "opening the icon again keeps changes, got " + t.name); await a.context().close();
  // if the icon loses the trip, paste the link
  const b = await page({ userAgent: UA }); await b.context().addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
  await b.goto(url); await fits(b, "empty app"); await shot(b, "app-empty"); await b.getByLabel("Your trip's link").fill("hello"); await step(b, "Open my trip"); ok(await b.getByRole("alert").isVisible(), "wrong link explained");
  await b.getByLabel("Your trip's link").fill("Look: " + icon.replace("#app=", "#t=")); await step(b, "Open my trip"); await b.waitForSelector(".leg"); ok(await b.getByRole("button", { name: "Edit" }).isVisible(), "pasted link opens for editing"); await b.context().close();
  await p.goto(url + "#app=broken"); await p.reload(); ok(await p.locator(".app").getByText("That link is incomplete").isVisible(), "broken icon address explained"); await p.context().close();
  const w = await page({ viewport: { width: 1280, height: 860 } }); await w.goto(icon); await w.waitForSelector("h1:has-text('on your iPhone')"); await fits(w, "iphone page wide"); await shot(w, "iphone-wide"); await step(w, "Copy the link"); ok((await w.evaluate(() => navigator.clipboard.readText())) === icon, "computer gives a link for the iPhone"); await w.context().close();
}

console.log("whole journey on a phone");
{
  const p = await page();
  await p.goto(url); await p.getByRole("link", { name: "Start my trip" }).click();
  await p.fill("#who", "Alex, Sam and Jo"); await next(p);
  ok(await p.locator(".app").getByText("How long is the trip?").isVisible(), "names step moves on");
  await next(p); ok(await p.getByRole("alert").isVisible(), "asks for dates");
  await p.getByLabel("Day you land in Japan").fill("2027-02-10"); await p.getByLabel("Day you fly home").fill("2027-02-21");
  ok(await p.locator(".app").getByText("11 nights").isVisible(), "counts nights"); await shot(p, "w2");
  await p.getByLabel("Airport you land at").selectOption({ index: 1 }); await next(p);
  await next(p); ok(await p.getByRole("alert").isVisible(), "asks for places");
  await fits(p, "wizard places"); await shot(p, "w3");
  await p.locator(".idea").nth(1).click(); ok((await p.locator(".count").textContent()).startsWith("11 of 11"), "idea fills all nights");
  await p.getByRole("button", { name: "Somewhere else?" }).click(); await p.getByLabel("Name of the town or place").fill("Tiny Village"); await step(p, "Add this place");
  ok(await p.locator(".route").getByText("Tiny Village").isVisible(), "own place added"); await fits(p, "route"); await shot(p, "w3b");
  if (!(await p.locator(".count").textContent()).startsWith("11 of")) await step(p, "Share out the nights");
  await next(p); await fits(p, "likes"); await shot(p, "w4"); await next(p); await fits(p, "booked"); await shot(p, "w5");
  await p.getByPlaceholder("Hotel name").first().fill("Hotel Test"); await next(p); await shot(p, "w6");
  await p.getByRole("button", { name: /Plan it for me/ }).click(); await p.waitForSelector(".leg");
  let t = await trip(p);
  ok(t.days.length === 12, "12 days, got " + t.days.length); ok(t.stays[0].name === "Hotel Test", "hotel kept"); ok(t.people.length === 3, "3 people");
  await fits(p, "home"); await shot(p, "own-home");
  await at(p, "#/"); ok(await p.getByRole("link", { name: "Start my trip" }).isVisible(), "draft cleared"); await p.goBack(); await p.waitForSelector(".leg");
  const base = (await p.evaluate(() => location.hash)).replace(/\/home$/, "");

  // edit a day
  await at(p, base + "/day/3"); await step(p, "Edit"); await fits(p, "edit"); await shot(p, "edit-day");
  const n0 = (await trip(p)).days[2].stops.length;
  await p.getByLabel("What", { exact: true }).first().fill("Changed stop"); await step(p, "Done");
  ok(await p.getByRole("heading", { name: "Changed stop" }).isVisible(), "stop renamed");
  await step(p, "+ Add something"); await fits(p, "add sheet"); await shot(p, "add-sheet", false);
  await p.locator(".ideas .btn").first().click(); ok((await trip(p)).days[2].stops.length === n0 + 1, "idea added");
  await step(p, "+ Add something"); await p.locator("summary").first().click(); await p.locator("form [name=t]").fill("<img src=x onerror=alert(1)>"); await p.locator("form [name=u]").fill("javascript:alert(1)"); await step(p, "Add it");
  t = await trip(p); ok(t.days[2].stops.length === n0 + 2 && !t.days[2].stops.some((s) => /javascript/.test(s.u || "")), "own stop added, unsafe link dropped");
  ok(!(await p.locator("main img").count()), "typed HTML stays text");
  // to do
  await at(p, base + "/todo"); await p.locator("main input[type=checkbox]").first().check(); await p.getByLabel("Add your own").fill("Buy slippers"); await step(p, "Add");
  await p.reload(); await p.waitForSelector("main h1"); ok(await p.locator("main input[type=checkbox]").first().isChecked(), "tick survives reload"); ok(await p.locator(".app").getByText("Buy slippers").isVisible(), "own to-do kept");
  // change answers
  await at(p, base + "/home"); await p.getByRole("link", { name: "Change my answers" }).click(); for (let i = 0; i < 5; i++) await next(p);
  await p.getByRole("button", { name: /Update my trip/ }).click(); await p.waitForSelector(".leg"); t = await trip(p);
  ok(t.days[2].stops[0].t === "Changed stop" && t.todo.some((x) => x.t === "Buy slippers") && t.stays[0].name === "Hotel Test", "changing nothing keeps everything");
  await p.getByRole("link", { name: "Change my answers" }).click(); await next(p); await p.getByLabel("Day you fly home").fill("2027-02-24"); await next(p); ok((await p.locator(".count").textContent()).startsWith("14 of 14"), "longer trip shares out nights"); await next(p); await next(p); await next(p);
  await p.getByRole("button", { name: /Update my trip/ }).click(); await p.waitForSelector(".leg"); t = await trip(p); ok(t.days.length === 15 && t.todo.some((x) => x.t === "Buy slippers"), "longer trip, 15 days");

  // AI
  await p.getByRole("link", { name: "Plan with AI" }).click(); await fits(p, "ai"); await shot(p, "ai");
  await step(p, "Copy my request");
  const req = await p.evaluate(() => navigator.clipboard.readText()).catch(() => ""); ok(req.includes("Day 15") && req.includes("Tiny Village"), "request copied"); if (SHOTS) console.log(req.slice(0, 1700));
  const box = p.getByLabel("The AI's answer"), use = () => step(p, "Use this plan");
  await use(); ok(await p.getByRole("alert").isVisible(), "empty answer explained");
  await box.fill(req); await use(); ok(await p.locator(".app").getByText("That's your request").isVisible(), "pasting the request back is explained");
  await box.fill("Sorry, I can't do that."); await use(); ok(await p.getByRole("button", { name: "Copy the message" }).isVisible(), "unreadable answer gives a message to send"); await shot(p, "ai-bad");
  const day = (i) => ({ day: i, title: `AI day ${i}`, note: "", stops: [{ time: "9:30", title: `Place "${i}"`, description: "Nice, isn't it? {really}", kind: "temple", lat: 35.7, lng: 139.79 }, { time: "13:00", title: "Lunch", description: "Eat.", kind: "food", lat: null, lng: "" }] });
  const full = JSON.stringify({ days: Array.from({ length: 15 }, (_, i) => day(i + 1)), todo: [{ title: "Book AI thing", description: "soon" }] }, null, 2);
  await box.fill("Here is your plan!\n```json\n" + full.slice(0, full.indexOf('"title": "AI day 9"')) + "\n"); await use();
  ok(await p.locator(".app").getByText("We have 8 of 15 days").isVisible(), "cut-off answer keeps 8 days"); await shot(p, "ai-part");
  await box.fill("Sure:\n```json\n" + JSON.stringify({ days: [9, 10, 11, 12, 13, 14, 15].map(day) }).replace("]}", "],}") + "\n```\nEnjoy!"); await use(); await p.waitForTimeout(200);
  t = await trip(p); ok(t.days[0].title === "AI day 1" && t.days[14].title === "AI day 15", "the rest joins the first part, got " + t.days[14].title + " / " + (await p.getByRole("alert").allTextContents()));
  ok(await p.getByRole("button", { name: "Go back to the old plan" }).isVisible(), "undo offered"); await step(p, "Go back to the old plan");
  t = await trip(p); ok(!t.days.some((d) => d.title.startsWith("AI day")), "undo brings back the plan from before the AI");

  // share
  await at(p, base + "/share"); await p.waitForTimeout(200); await shot(p, "share"); await step(p, "Copy the link");
  const link = await p.evaluate(() => navigator.clipboard.readText()); ok(link.includes("#t="), "link copied"); console.log("  link length", link.length);
  const [d] = await Promise.all([p.waitForEvent("download"), step(p, "Download the trip")]); const file = join(tmp, "trip.html"); await d.saveAs(file);
  await p.getByLabel("Leave out hotels and flights").check(); await p.waitForTimeout(200); await step(p, "Copy the link"); const bare = await p.evaluate(() => navigator.clipboard.readText());
  await p.emulateMedia({ media: "print" }); ok(await p.locator(".print").isVisible() && !(await p.locator(".app").isVisible()), "print view"); if (SHOTS) await p.pdf({ path: join(SHOTS, "print.pdf") }).catch(() => {}); await p.emulateMedia({ media: null });

  const q = await page(); await q.goto(link); await q.waitForSelector(".leg"); const days = await q.locator(".leg li").count(); ok(days === 15, "friend sees 15 days, got " + days);
  ok(!(await q.getByRole("button", { name: "Edit" }).count()), "friend can't edit"); await q.locator(".leg li a").nth(2).click(); await q.waitForSelector(".stops"); ok(await q.locator(".stops li").count() >= 2, "friend opens a day");
  await q.reload(); await q.waitForSelector(".stops"); ok(true, "reload stays on the day");
  await q.locator(".tabs a").nth(2).click(); ok(await q.locator(".app").getByText("Hotel Test").isVisible(), "hotel in link");
  await q.goto(url); ok(await q.locator(".app").getByText("shared with you").isVisible(), "shared trip listed"); await q.locator(".trip a").click(); await q.waitForSelector(".leg"); await step(q, "Make my own copy to change"); await q.waitForSelector("button:has-text('Edit')"); ok(true, "own copy");
  await q.goto(url + "#t=broken"); await q.reload(); ok(await q.locator(".app").getByText("That link is incomplete").isVisible(), "broken link explained");
  await q.goto(bare); await q.reload(); await q.waitForSelector(".leg"); await q.locator(".tabs a").nth(2).click(); ok(!(await q.locator(".app").getByText("Hotel Test").count()), "hotel left out when asked");
  await q.context().close();

  // the saved file, from disk with no internet
  const f = await page({ clip: false, offline: true, viewport: { width: 1200, height: 800 } }); await f.goto(pathToFileURL(file).href); await f.waitForSelector(".leg"); ok(await f.locator(".leg li").count() === 15, "file opens on its own"); await f.locator(".leg li a").first().click(); await f.waitForSelector(".stops"); await shot(f, "file", false);
  await f.context().close();
  const o = await page(); await o.goto(url); await o.setInputFiles("input[type=file]", file); await o.waitForSelector(".leg"); ok(await o.getByRole("button", { name: "Edit" }).isVisible(), "saved file opens for editing on another computer"); await o.context().close();

  // no signal
  if (url.startsWith("https") || url.includes("localhost")) { const c = p.context(); await p.goto(url); await p.evaluate(() => navigator.serviceWorker?.register("/sw.js").then(() => navigator.serviceWorker.ready)); await p.waitForTimeout(500); await c.setOffline(true); await p.reload(); ok(await p.locator("h1").isVisible(), "opens with no signal"); await c.setOffline(false); }
  await p.context().close();
}

console.log("other trips, no dates, wide screen and dark");
for (const [i, nights, name] of [[0, 3, "short"], [2, 21, "long"], [3, 14, "third"], [4, 7, "fourth"], [5, 10, "fifth"]]) {
  const p = await page({ viewport: i % 2 ? { width: 1366, height: 768 } : { width: 390, height: 844 }, colorScheme: i > 2 ? "dark" : "light" });
  await p.goto(url + "#/new"); await next(p); await step(p, "Not sure yet"); let t = +(await p.locator("output").textContent());
  while (t !== nights) { await p.getByRole("button", { name: nights > t ? "One night more" : "One night fewer" }).click(); t += nights > t ? 1 : -1; }
  await next(p); if (!(await p.locator(".idea").nth(i).count())) { await p.context().close(); continue; }
  await p.locator(".idea").nth(i).click(); await next(p); await next(p); await next(p); await p.getByRole("button", { name: /Plan it for me/ }).click(); await p.waitForSelector(".leg");
  ok((await trip(p)).days.length === nights + 1, name + " length"); await fits(p, name + " home"); await shot(p, name + "-home", i % 2 === 0);
  const base = (await p.evaluate(() => location.hash)).replace(/\/home$/, "");
  for (const d of [2, 3, nights]) { await at(p, `${base}/day/${d}`); await fits(p, `${name} day ${d}`); await shot(p, `${name}-day${d}`, i % 2 === 0); }
  await p.context().close();
}
console.log("someone with their own plan");
for (const [n, opt, plan] of [
  ["phone", {}, `Our Japan plan!!
Day 1 - Wed 10 Feb: Arrive
15:20 Land at Haneda
Hotel: Park Test Hotel
• Dinner near the hotel

Day 2 (11 Feb) Old Tokyo
• 9.30am – 11:00 Morning at Sensoji temple
    buy the lucky paper
• Lunch with Sam https://example.com/lunch
• <b>Skytree</b>

12 Feb
Shibuya crossing
Day 40: Moon`],
  ["wide", { viewport: { width: 1280, height: 860 } }, "10/2\tArrive\t15:20 Land at Haneda\t19:00 Dinner near the hotel\n11/2\tOld Tokyo\t9:30 Morning at Sensoji temple\tLunch with Sam\t<b>Skytree</b>\n12/2\t10:00 Shibuya crossing"],
]) {
  const p = await page(opt);
  await p.goto(url + "#/new"); await next(p); await p.getByLabel("Day you land in Japan").fill("2027-02-10"); await p.getByLabel("Day you fly home").fill("2027-02-18"); await next(p);
  await p.locator(".idea").first().click(); await next(p); await next(p); await next(p); await shot(p, "own-pick-" + n);
  await p.getByRole("button", { name: /I have my own plan/ }).click(); await p.waitForSelector("h1:has-text('own plan')"); await fits(p, "own " + n); await shot(p, "own-page-" + n);
  let t = await trip(p); ok(t.days.length === 9 && t.days.every((d) => !d.stops.length), "own plan starts empty"); const base = (await p.evaluate(() => location.hash)).replace(/\/own$/, "");
  const box = p.getByLabel("Your plan"), use = () => step(p, "Put it in my days");
  await use(); ok(await p.getByRole("alert").isVisible(), "empty box explained"); await box.fill("Senso-ji\nLunch"); await use(); ok(await p.locator(".app").getByText("We couldn't tell which day").isVisible(), "no days explained");
  await box.fill(plan); await use(); await p.waitForTimeout(200); t = await trip(p); await shot(p, "own-done-" + n);
  const [a, b, c] = t.days; if (SHOTS) console.log(JSON.stringify([a, b, c]));
  ok(a.stops.length === 2 && a.stops[0].w === "15:20" && a.title === "Arrive", n + " day 1"); ok(b.stops.length === 3 && b.stops[0].w === "09:30" && b.stops[0].lat && b.title === "Old Tokyo", n + " day 2"); ok(b.stops[2].t === "<b>Skytree</b>", n + " typed HTML kept as text"); ok(c.stops.length === 1 && c.stops[0].lat, n + " day 3");
  if (n === "phone") {
    ok(b.stops[0].d === "Until 11:00. buy the lucky paper" && b.stops[1].u === "https://example.com/lunch", "details and link kept"); ok(t.stays[0].name === "Park Test Hotel" && !t.todo.some((x) => /stay in Tokyo/.test(x.t)), "hotel picked up and off the to-do list");
    ok(await p.locator(".app").getByText("Our Japan plan!!").isVisible() && await p.locator(".app").getByText("Day 40: Moon").isVisible(), "says which lines were left out");
    // longer trip keeps it all
    await at(p, base + "/home"); await p.getByRole("link", { name: "Change my answers" }).click(); await next(p); await p.getByLabel("Day you fly home").fill("2027-02-20"); for (let i = 0; i < 4; i++) await next(p); await p.getByRole("button", { name: /Update my trip/ }).click(); await p.waitForSelector(".leg");
    t = await trip(p); ok(t.days.length === 11 && t.days[1].title === "Old Tokyo" && t.days[2].stops.length === 1 && !t.days[4].stops.length && t.own, "longer trip keeps your plan and adds empty days");
    // AI only sorts
    await at(p, base + "/own"); await p.getByRole("link", { name: "Sort it with AI" }).click(); await p.waitForSelector("h1:has-text('Sort my plan')"); await fits(p, "sort"); await shot(p, "own-sort"); await step(p, "Copy my request");
    const q = await p.evaluate(() => navigator.clipboard.readText()); ok(q.includes("Our Japan plan!!") && q.includes("Don't add places of your own") && q.includes('"stays"') && !q.includes("choose for us"), "sort request carries the plan");
    await p.getByLabel("The AI's answer").fill(JSON.stringify({ days: Array.from({ length: 11 }, (_, i) => ({ day: i + 1, title: "Sorted " + (i + 1), stops: i === 5 ? [{ title: "Only thing" }] : [] })), todo: [] })); await step(p, "Use this plan"); await p.waitForSelector(".leg");
    t = await trip(p); ok(t.days[5].title === "Sorted 6" && t.days[1].title === "Old Tokyo", "sorted answer goes in, empty days accepted");
  } else {
    ok(await p.locator(".leg").first().isVisible(), "goes straight to the trip"); await at(p, base + "/day/2"); await fits(p, "own day"); await shot(p, "own-day-" + n, false); await at(p, base + "/day/5"); await shot(p, "own-empty-day", false);
    await at(p, base + "/own"); await step(p, "Empty all the days and start fresh"); ok((await trip(p)).days.every((d) => !d.stops.length), "days emptied"); await step(p, "Go back to the old plan"); ok((await trip(p)).days[1].stops.length === 3, "undo brings them back");
  }
  await p.context().close();
}
ok(asked > 0, "requests were watched");
await browser.close(); server?.close();
console.log(`${asked} requests watched`);
console.log(`${good} checks passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
