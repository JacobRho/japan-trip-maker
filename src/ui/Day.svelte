<script>
  import { cleanStop, dayLabel, findPlace, mapsDay, mapsRoute, mapsSearch, placeName, safeUrl, sceneOf } from "../lib/trip.js";
  import { KINDS, pinFor } from "../lib/guide.js";
  import { ideasFor, refreshTodo } from "../lib/plan.js";
  import { toast } from "../lib/ui.svelte.js";
  import Scene from "../art/Scene.svelte";
  import Sheet from "./Sheet.svelte";

  let { trip = $bindable(), i, base, color, mine, edit = $bindable(), now } = $props();
  let adding = $state(false), find = $state("");
  let d = $derived(trip.days[i]), p = $derived(findPlace(trip, d.p));
  let stay = $derived(trip.stays.find((s) => i >= s.in && i < s.in + s.n));
  let ideas = $derived(adding ? ideasFor(trip, d.p, i).filter((t) => !find.trim() || (t.t + t.d + KINDS[t.k]).toLowerCase().includes(find.trim().toLowerCase())) : []);
  let whole = $derived(mapsDay(trip, d));

  const touch = () => { trip.days[i].mine = 1; };
  const swap = (a, b) => { const s = d.stops, x = s[a].w, y = s[b].w; [s[a], s[b]] = [s[b], s[a]]; if (x && y) { s[a].w = x; s[b].w = y; } touch(); };
  function drop(n) { const [s] = d.stops.splice(n, 1); touch(); refreshTodo(trip); toast(`Removed ${s.t}`); }
  function moveTo(n, to) { const [s] = d.stops.splice(n, 1); touch(); trip.days[to].stops.push(s); trip.days[to].mine = 1; refreshTodo(trip); toast(`Moved to ${dayLabel(trip, to)}`); }
  function add(t) {
    let s = cleanStop({ t: t.t, d: t.d, k: t.k, w: t.w, u: t.u }, d.p);
    if (!s) return;
    s = pinFor(s, d.p);
    let at = d.stops.length;
    if (d.type === "home") at = Math.max(0, at - 1);
    if (s.w) { const n = d.stops.findIndex((x) => x.w && x.w > s.w); if (n >= 0) at = n; }
    d.stops.splice(at, 0, s); touch(); refreshTodo(trip); adding = false; find = "";
    toast(`Added ${s.t}`);
  }
  function write(e) { e.preventDefault(); const f = new FormData(e.target); add({ t: f.get("t"), d: f.get("d"), w: f.get("w"), u: f.get("u"), k: "other" }); }
</script>

<article class="stack" style="--c:{color(d)}">
  <div class="sign">
    <div class="pic"><Scene name={sceneOf(trip, d.p)} /></div>
    <div class="in">
      <p class="muted">Day {i + 1}{trip.start ? `, ${dayLabel(trip, i)}` : ""}{i === now ? ", today" : ""}. {p?.name}{#if p?.ja}&nbsp;<span lang="ja">{p.ja}</span>{/if}</p>
      {#if edit}
        <label class="field"><span>Title</span><input value={d.title} maxlength="90" oninput={(e) => { d.title = e.target.value; touch(); }} data-h /></label>
        <label class="field"><span>Note for the day</span><textarea rows="2" value={d.note} maxlength="1200" oninput={(e) => { d.note = e.target.value; touch(); }}></textarea></label>
      {:else}<h1 tabindex="-1" data-h>{d.title}</h1>{#if d.note}<p class="pre">{d.note}</p>{/if}{/if}
    </div>
  </div>

  {#if d.go}<div class="go"><b>{d.go.from} to {d.go.to}</b><span>{d.go.text}</span><a href={mapsRoute(d.go.from, d.go.to)} target="_blank" rel="noopener">Check times in Google Maps</a></div>{/if}

  <ol class="stops">
    {#each d.stops as s, n (s)}
      <li id="stop-{n}" tabindex="-1">
        <span class="num" class:off={!s.lat}>{n + 1}</span>
        <div class="stack one">
          {#if edit}
            <div class="two"><label class="field"><span>What</span><input value={s.t} maxlength="120" oninput={(e) => { s.t = e.target.value; touch(); }} /></label>
              <label class="field"><span>Time</span><input type="time" value={s.w || ""} oninput={(e) => { s.w = e.target.value; touch(); }} /></label></div>
            <label class="field"><span>About it</span><textarea rows="2" value={s.d} maxlength="500" oninput={(e) => { s.d = e.target.value; touch(); }}></textarea></label>
            <label class="field"><span>Web link</span><input type="text" inputmode="url" value={s.u || ""} placeholder="Optional" onchange={(e) => { const u = safeUrl(e.target.value); s.u = u; e.target.value = u; touch(); }} /></label>
            <div class="row"><button class="btn sm" disabled={!n} onclick={() => swap(n, n - 1)}>Earlier</button><button class="btn sm" disabled={n === d.stops.length - 1} onclick={() => swap(n, n + 1)}>Later</button>
              <select class="to" aria-label="Move {s.t} to another day" onchange={(e) => e.target.value && moveTo(n, +e.target.value)}><option value="">Move to…</option>{#each trip.days as x, j (j)}{#if j !== i}<option value={j}>{dayLabel(trip, j)}, {placeName(trip, x.p)}</option>{/if}{/each}</select>
              <button class="btn sm" onclick={() => drop(n)}>Remove</button></div>
          {:else}
            <p class="meta">{#if s.w}<span class="time">{s.w}</span>{/if}{#if s.k !== "other"}<span class="muted">{KINDS[s.k]}</span>{/if}{#if s.b}<span class="book">Book ahead</span>{/if}</p>
            <h2>{s.t}</h2>
            {#if s.d}<p>{s.d}</p>{/if}
            {#if s.lat || s.u}<p class="links">{#if s.lat || (s.k !== "hotel" && s.k !== "train")}<a href={mapsSearch(trip, d, s)} target="_blank" rel="noopener">Open in Google Maps</a>{/if}{#if s.u}<a href={s.u} target="_blank" rel="noopener noreferrer">Website</a>{/if}</p>{/if}
          {/if}
        </div>
      </li>
    {:else}<li class="none">Nothing planned yet.</li>{/each}
  </ol>

  {#if mine}<button class="btn" onclick={() => (adding = true)}>+ Add something</button>{/if}
  {#if whole && !edit}<a class="btn" href={whole} target="_blank" rel="noopener">Open the whole day in Google Maps</a>{/if}
  {#if stay && !edit}<p class="note">Tonight: <b>{stay.name || `your hotel in ${placeName(trip, stay.p)}`}</b>. <a href="{base}/stays">See stays</a></p>{/if}
  <nav class="row spread" aria-label="Other days">
    {#if i > 0}<a class="btn sm" href="{base}/day/{i}">← {dayLabel(trip, i - 1)}</a>{:else}<span></span>{/if}
    {#if i < trip.days.length - 1}<a class="btn sm" href="{base}/day/{i + 2}">{dayLabel(trip, i + 1)} →</a>{/if}
  </nav>
</article>

{#if adding}
  <Sheet title="Add to this day" close={() => { adding = false; find = ""; }}>
    <details open={!ideas.length && !find}><summary>Write your own</summary>
      <form class="stack" onsubmit={write}>
        <label class="field"><span>What</span><input name="t" required maxlength="120" placeholder="e.g. Dinner with Sam" /></label>
        <label class="field"><span>Time</span><input name="w" type="time" /></label>
        <label class="field"><span>About it</span><textarea name="d" rows="2" maxlength="500"></textarea></label>
        <label class="field"><span>Web link</span><input name="u" inputmode="url" placeholder="Optional" /></label>
        <button class="btn main">Add it</button>
      </form>
    </details>
    {#if ideas.length || find}
      <h3>Ideas in {p.name}</h3>
      <label><span class="sr">Search ideas</span><input type="search" bind:value={find} placeholder="Search these ideas" /></label>
      <ul class="ideas">{#each ideas as t (t.t)}<li><div><b>{t.t}</b><p class="small">{t.d}</p><span class="small muted">{t.a}</span>{#if t.no}<p class="small"><b>{t.no}</b></p>{/if}</div><button class="btn sm" onclick={() => add(t)} aria-label="Add {t.t}">Add</button></li>{:else}<li>No match. Write your own above.</li>{/each}</ul>
    {/if}
  </Sheet>
{/if}

<style>
  .pic { height: 130px; border-bottom: 6px solid var(--c); }
  .pic :global(.illus) { height: 100%; }
  .in { padding: 14px 18px 18px; display: grid; gap: 10px; }
  h1 { font-size: 28px; }
  h1:focus { outline: none; }
  .pre { white-space: pre-line; }
  .go { background: var(--travel); color: var(--on-travel); border-radius: var(--r); padding: 12px 16px; display: grid; gap: 2px; }
  .go a { color: inherit; font-weight: 700; padding: 6px 0; justify-self: start; }
  .stops { display: grid; }
  .stops li { display: grid; grid-template-columns: 30px minmax(0, 1fr); gap: 14px; padding: 16px 0; border-top: 1px solid var(--line); scroll-margin: 90px; }
  .stops li:first-child { border-top: 0; }
  .stops li.none { display: block; color: var(--muted); }
  .stops li:focus { outline: none; }
  .stops li:focus .num { outline: 3px solid var(--blue); outline-offset: 2px; }
  .num.off { background: var(--muted); color: var(--surface); }
  .one { gap: 4px; }
  .one:has(input) { gap: 12px; }
  .one h2 { font-size: 20px; }
  .meta { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: center; font-size: 15px; min-height: 28px; }
  .time { font: 500 17px/1 var(--mono); }
  .book { background: var(--travel); color: var(--on-travel); font-weight: 700; padding: 1px 8px; border-radius: 4px; }
  .links { display: flex; flex-wrap: wrap; gap: 0 20px; }
  .links a { padding: 8px 0; font-weight: 700; }
  .two { display: grid; grid-template-columns: minmax(0, 1fr) 128px; gap: 10px; }
  .to { width: auto; min-height: 44px; max-width: 170px; font-size: 15px; font-weight: 700; padding: 6px 10px; }
  summary { font-weight: 700; padding: 10px 0; cursor: pointer; }
  .ideas li { display: flex; justify-content: space-between; align-items: center; gap: 14px; padding: 12px 0; border-top: 1px solid var(--line); }
</style>
