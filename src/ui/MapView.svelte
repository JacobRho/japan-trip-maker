<script>
  import { Tween, prefersReducedMotion } from "svelte/motion";
  import { cubicInOut } from "svelte/easing";
  import { JAPAN, NEAR, fit, perKm, streets, xy } from "../lib/geo.js";
  import { AIRPORTS, PLACE } from "../lib/guide.js";
  import { findPlace } from "../lib/trip.js";

  // day = index of the day to show, or null for the whole trip
  let { trip, day = null, color, base, pick = () => {} } = $props();
  let w = $state(0), h = $state(0);

  const same = (a, b) => Math.abs(a.lat - b.lat) < 0.0004 && Math.abs(a.lng - b.lng) < 0.0004;
  let d = $derived(day === null ? null : trip.days[day]);
  let marks = $derived.by(() => {
    if (d) {
      const all = d.stops.map((s, i) => ({ ...s, n: i + 1, i })).filter((s) => s.lat);
      // the airport is often an hour away, so leave it off when there's something in town to show
      const town = all.filter((s) => !AIRPORTS.some((a) => same(a, s)));
      return town.length ? town : all;
    }
    const seen = new Set(), out = [];
    trip.days.forEach((x, i) => { for (const id of [x.base, x.p]) if (id && !seen.has(id)) { seen.add(id); const p = findPlace(trip, id); if (p) out.push({ ...p, i, c: color(x), side: x.type === "trip" && id === x.p }); } });
    return out;
  });
  let pts = $derived(d && marks.length && PLACE[d.p] && marks.every((m) => AIRPORTS.some((a) => same(a, m))) ? [...marks, PLACE[d.p]] : marks.length ? marks : [findPlace(trip, d?.p || trip.route[0]?.p) || { lat: 36.2, lng: 138 }]);
  let goal = $derived(fit(pts, w || 600, h || 400, d ? 7 : 130, d ? 0.2 : 0.24));
  const box = new Tween({ x: 0, y: 0, w: 1, h: 1 }, { easing: cubicInOut });
  let first = true;
  $effect(() => { if (!w) return; box.set({ ...goal }, { duration: first || prefersReducedMotion.current ? 0 : 750 }); first = false; });
  let k = $derived(box.current.w / (w || 1));
  const at = (p) => { const q = xy(p); return { x: (q.x - box.current.x) / k, y: (q.y - box.current.y) / k }; };

  // where things end up, in screen pixels, so numbers and names can be nudged apart
  let final = $derived(marks.map((m) => { const q = xy(m), s = goal.w / (w || 1); return { x: (q.x - goal.x) / s, y: (q.y - goal.y) / s }; }));
  let shift = $derived.by(() => {
    const p = final.map((q, i) => ({ x: q.x + i * 0.01, y: q.y - i * 0.013 })), gap = 32;
    if (d) for (let r = 0; r < 90; r++) for (let a = 0; a < p.length; a++) for (let b = a + 1; b < p.length; b++) {
      const dx = p[b].x - p[a].x, dy = p[b].y - p[a].y, l = Math.hypot(dx, dy) || 0.01;
      if (l < gap) { const f = (gap - l) / 2 / l; p[a].x -= dx * f; p[a].y -= dy * f; p[b].x += dx * f; p[b].y += dy * f; }
    }
    return p.map((q, i) => ({ x: q.x - final[i].x, y: q.y - final[i].y }));
  });
  let labels = $derived.by(() => {
    if (d) return [];
    const taken = final.map((q) => [q.x - 9, q.y - 9, q.x + 9, q.y + 9]);
    const hit = (r) => r[0] < 4 || r[1] < 4 || r[2] > w - 4 || r[3] > h - 4 || taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]);
    return marks.map((m, i) => {
      const q = final[i], lw = m.name.length * 8.6 + 8, lh = 24;
      for (const [x, y] of [[12, -12], [-lw - 12, -12], [-lw / 2, -lh - 11], [-lw / 2, 11], [10, 8], [10, -30], [-lw - 10, 8], [-lw - 10, -30]]) {
        const r = [q.x + x, q.y + y, q.x + x + lw, q.y + y + lh];
        if (!hit(r)) { taken.push(r); return { x, y }; }
      }
      return null;
    });
  });
  let around = $derived(d ? streets(d.p) : null);
  // does the map show past the edge of the detail? then the edge is faded out
  let past = $derived(!!around?.land.length && !around.land.some((b) => goal.x >= b.x && goal.y >= b.y && goal.x + goal.w <= b.x + b.w && goal.y + goal.h <= b.y + b.h));
  // names on a day map: the stops first (when there's room), then areas, then stations
  let names = $derived.by(() => {
    const out = { stops: [], areas: [], stations: [] };
    if (!d || !w) return out;
    const s = goal.w / w, taken = final.map((q, i) => [q.x + shift[i].x - 17, q.y + shift[i].y - 17, q.x + shift[i].x + 17, q.y + shift[i].y + 17]);
    const free = (r) => !(r[0] < 6 || r[1] < 6 || r[2] > w - 6 || r[3] > h - 34 || taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]));
    const put = (p) => { const q = xy(p); return [(q.x - goal.x) / s, (q.y - goal.y) / s]; };
    if (w >= 560) out.stops = marks.map((m, i) => {
      const lw = m.t.length * 7.9 + 6, x = final[i].x + shift[i].x, y = final[i].y + shift[i].y;
      for (const [dx, dy] of [[19, -11], [-19 - lw, -11], [-lw / 2, 17], [-lw / 2, -39]]) { const r = [x + dx, y + dy, x + dx + lw, y + dy + 22]; if (free(r)) { taken.push(r); return { dx: dx + shift[i].x, dy: dy + shift[i].y }; } }
      return null;
    });
    const g = {}, seen = new Set();
    for (const t of PLACE[d.p]?.things || []) (g[t.a] ||= []).push(t);
    for (const [name, l] of Object.entries(g)) {
      const p = { name, lat: l.reduce((a, t) => a + t.lat, 0) / l.length, lng: l.reduce((a, t) => a + t.lng, 0) / l.length }, [x, y] = put(p), lw = name.length * 4.2, r = [x - lw, y - 11, x + lw, y + 11];
      if (free(r)) { taken.push(r); seen.add(name); out.areas.push(p); }
    }
    const most = Math.round((w * h) / 26000);
    for (const p of around.stations) {
      if (out.stations.length >= most) break;
      if (seen.has(p.name)) continue;
      const [x, y] = put(p), r = [x - 6, y - 9, x + 10 + p.name.length * 6.6, y + 9];
      if (free(r)) { taken.push([r[0] - 8, r[1] - 6, r[2] + 8, r[3] + 6]); out.stations.push(p); }
    }
    return out;
  });
  let lines = $derived.by(() => {
    if (d) return marks.length > 1 ? [{ pts: marks, c: color(d), dash: true }] : [];
    const out = [];
    trip.route.forEach((r, i) => { if (i) { const a = findPlace(trip, trip.route[i - 1].p), b = findPlace(trip, r.p); if (a && b) out.push({ pts: [a, b], c: "var(--ink)" }); } });
    for (const x of trip.days) if (x.type === "trip") { const a = findPlace(trip, x.base), b = findPlace(trip, x.p); if (a && b) out.push({ pts: [a, b], c: color(x), dash: true }); }
    return out;
  });
  const NICE = [1, 2, 5, 10, 20, 50, 100, 200, 500];
  let scale = $derived.by(() => { const per = perKm(pts[0].lat) / k; const n = NICE.findLast((x) => x * per <= Math.max(60, w * 0.22)) || 1; return { n, px: n * per }; });
</script>

<div class="map" bind:clientWidth={w} bind:clientHeight={h}>
  {#if w}
    <svg viewBox="{box.current.x} {box.current.y} {box.current.w} {box.current.h}" preserveAspectRatio="none" aria-hidden="true">
      <path d={NEAR} fill="var(--neighbor)" />
      <path d={JAPAN} fill="var(--land)" stroke="var(--edge)" stroke-width="1.2" vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      {#if around?.land.length}
        {#if past}
          {@const f = goal.w * 0.025}
          <defs>
            <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={f} /></filter>
            <mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="100000" height="100000"><g filter="url(#soft)">{#each around.land as b, i (i)}<rect x={b.x + 2 * f} y={b.y + 2 * f} width={Math.max(0, b.w - 4 * f)} height={Math.max(0, b.h - 4 * f)} fill="#fff" />{/each}</g></mask>
          </defs>
        {/if}
        <g mask={past ? "url(#fade)" : undefined} fill="none" stroke-linejoin="round" stroke-linecap="round">
          {#each around.land as b, i (i)}
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={b.d ? "var(--sea)" : "var(--land)"} />
            {#if b.d}<path d={b.d} fill="var(--land)" />{/if}
          {/each}
          <path d={around.g} fill="var(--park)" />
          <path d={around.v} stroke="var(--sea)" stroke-width="2.5" vector-effect="non-scaling-stroke" />
          <path d={around.w} fill="var(--sea)" />
          <path d={around.h} stroke="var(--road)" stroke-width="2" vector-effect="non-scaling-stroke" />
          <path d={around.r} stroke="var(--rail)" stroke-width="1.5" vector-effect="non-scaling-stroke" />
        </g>
      {/if}
      {#each lines as l, i (i)}
        <polyline points={l.pts.map((p) => { const q = xy(p); return `${q.x},${q.y}`; }).join(" ")} fill="none" stroke={l.c} stroke-width={d ? 2.5 : 3} stroke-dasharray={l.dash ? "2 7" : undefined} stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity={d ? 0.55 : 0.8} />
      {/each}
    </svg>
    {#if d}
      {#each names.stations as a (a.name)}{@const q = at(a)}<span class="station" style="left:{q.x}px;top:{q.y}px">{a.name}</span>{/each}
      {#each names.areas as a (a.name)}{@const q = at(a)}<span class="area" style="left:{q.x}px;top:{q.y}px">{a.name}</span>{/each}
      <svg class="over" aria-hidden="true">{#each marks as m, i (i)}{@const q = at(m)}{#if Math.hypot(shift[i].x, shift[i].y) > 6}<path d="M{q.x} {q.y}L{q.x + shift[i].x} {q.y + shift[i].y}" stroke={color(d)} stroke-width="2" /><circle cx={q.x} cy={q.y} r="3.5" fill={color(d)} />{/if}{/each}</svg>
      {#each marks as m, i (i)}{@const q = at(m)}
        <button class="pin" style="left:{q.x + shift[i].x}px;top:{q.y + shift[i].y}px;--c:{color(d)}" onclick={() => pick(m.i)} aria-label="Stop {m.n}, {m.t}"><span>{m.n}</span></button>
        {#if names.stops[i]}<span class="stop" aria-hidden="true" style="left:{q.x + names.stops[i].dx}px;top:{q.y + names.stops[i].dy}px">{m.t}</span>{/if}
      {/each}
      {#if !marks.length}<p class="empty">Nothing on the map for this day yet.</p>{/if}
    {:else}
      {#each marks as m, i (m.id)}{@const q = at(m)}
        <a class="city" href="{base}/day/{m.i + 1}" style="left:{q.x}px;top:{q.y}px" aria-label="{m.name}, day {m.i + 1}">
          <i class:side={m.side} style="--c:{m.c}"></i>{#if labels[i]}<span style="left:{labels[i].x}px;top:{labels[i].y}px">{m.name}</span>{/if}
        </a>
      {/each}
    {/if}
    <span class="scale" style="width:{scale.px}px">{scale.n} km</span>
    {#if around?.land.length}<a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>{/if}
  {/if}
</div>

<style>
  .map { position: relative; width: 100%; height: 100%; overflow: hidden; background: var(--sea); }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .over { pointer-events: none; }
  .pin { position: absolute; width: 44px; height: 44px; margin: -22px 0 0 -22px; padding: 0; border: 0; background: none; display: grid; place-items: center; }
  .pin span { width: 30px; height: 30px; border-radius: 15px; background: var(--c); color: #fff; border: 2px solid #fff; display: grid; place-items: center; font: 500 15px/1 var(--mono); }
  .pin:hover span { transform: scale(1.12); }
  .pin:focus-visible { outline: 0; }
  .pin:focus-visible span { outline: 3px solid var(--blue); outline-offset: 2px; }
  .city { position: absolute; width: 0; height: 0; color: var(--ink); font-weight: 700; font-size: 16px; }
  .city i { position: absolute; width: 16px; height: 16px; left: -8px; top: -8px; border-radius: 50%; background: var(--c); border: 2.5px solid #fff; }
  .city i::after { content: ""; position: absolute; inset: -16px; }
  .city i.side { width: 12px; height: 12px; left: -6px; top: -6px; }
  .city span, .area, .station, .stop { white-space: nowrap; text-shadow: 0 0 3px var(--land), 0 0 3px var(--land), 0 0 5px var(--land), 0 0 5px var(--land); }
  .city span { position: absolute; padding: 0 4px; line-height: 24px; }
  .city:hover span { text-decoration: underline; }
  .area { position: absolute; transform: translate(-50%, -50%); font-size: 15px; font-weight: 700; color: var(--muted); }
  .station { position: absolute; transform: translateY(-50%); padding-left: 7px; font-size: 13px; line-height: 18px; color: var(--muted); }
  .station::before { content: ""; position: absolute; left: -3px; top: 6px; width: 6px; height: 6px; border-radius: 50%; background: var(--surface); border: 1.5px solid var(--rail); }
  .stop { position: absolute; font-size: 14px; line-height: 22px; font-weight: 700; padding: 0 3px; pointer-events: none; }
  .osm { position: absolute; right: 0; bottom: 0; padding: 8px 10px 8px 24px; font-size: 13px; line-height: 1.2; color: var(--muted); text-shadow: 0 0 3px var(--land), 0 0 3px var(--land); }
  .empty { position: absolute; left: 50%; bottom: 40px; transform: translateX(-50%); background: var(--surface); padding: 8px 14px; border-radius: var(--r); white-space: nowrap; }
  .scale { position: absolute; left: 12px; bottom: 10px; border-bottom: 2px solid var(--muted); font-size: 13px; line-height: 1.4; color: var(--muted); }
</style>
