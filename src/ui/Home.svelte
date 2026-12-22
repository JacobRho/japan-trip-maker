<script>
  import { dayDate, findPlace, sceneOf, tripKey, dayLabel } from "../lib/trip.js";
  import { routeText } from "../lib/guide.js";
  import { IN_APP, toPhone } from "../lib/ui.svelte.js";
  import Buddy from "./Buddy.svelte";
  import Rule from "./Rule.svelte";
  import Scene from "../art/Scene.svelte";

  let { trip = $bindable(), base, color, mine, edit, now, isToday, mode } = $props();
  let first = $derived(dayDate(trip, 0)), last = $derived(dayDate(trip, trip.days.length - 1));
  let legs = $derived.by(() => { let i = 0; return trip.route.map((r, n) => { const o = { ...r, at: i, days: trip.days.slice(i, i + r.n + (n === trip.route.length - 1 ? 1 : 0)) }; i += r.n; return o; }); });
  let count = $derived(!trip.start ? "" : now < 0 ? `${-now}` : "");
</script>

<div class="stack home">
  <div class="sign">
    <Rule />
    <div class="in">
      {#if edit}<label class="field"><span>Trip name</span><input bind:value={trip.name} maxlength="60" /></label>{/if}
      <h1 tabindex="-1" data-h>
        {#if count}<span class="big">{count}</span> {count === "1" ? "day" : "days"} to go
        {:else if isToday}Today is day {now + 1}
        {:else if trip.start}Welcome home
        {:else}{trip.days.length - 1} {trip.days.length === 2 ? "night" : "nights"} in Japan{/if}
      </h1>
      {#if first}<p class="muted">{first.dow} {first.d} {first.mon} to {last.dow} {last.d} {last.mon} {last.iso.slice(0, 4)}, {trip.days.length - 1} nights</p>
      {:else if mine}<p>No dates yet. <a href="#/change/{tripKey(trip)}">Add your dates</a> to see a countdown.</p>{/if}
      {#if isToday}<a class="btn main" href="{base}/day/{now + 1}">See today's plan</a>{/if}
      {#if trip.people.length}<ul class="who">{#each trip.people as p, i (i)}<li><Buddy m={p.m} size={48} /><span>{p.n}</span></li>{/each}</ul>{/if}
    </div>
  </div>

  {#each legs as l, n (n)}
    {@const p = findPlace(trip, l.p)}
    <section class="leg" style="--c:{color(l)}">
      <div class="pic"><Scene name={sceneOf(trip, l.p)} /></div>
      <div class="hd"><h2>{p.name}{#if p.ja} <span class="ja" lang="ja">{p.ja}</span>{/if}</h2><span class="muted nw">{l.n} {l.n === 1 ? "night" : "nights"}</span></div>
      {#if n && routeText(trip.route[n - 1].p, l.p)}<p class="muted small way">{routeText(trip.route[n - 1].p, l.p)}</p>{/if}
      <ol>{#each l.days as d, j (j)}
        <li><a href="{base}/day/{l.at + j + 1}" class:now={isToday && now === l.at + j}><span class="when">{trip.start ? dayLabel(trip, l.at + j) : `Day ${l.at + j + 1}`}</span><b>{d.title}</b></a></li>
      {/each}</ol>
    </section>
  {/each}

  {#if mine}
    <section class="card stack">
      <h2>Make it better</h2>
      <div class="row">
        <a class="btn" href="{base}/own">Put in my own plan</a>
        <a class="btn" href="{base}/ai">Plan with AI</a>
        <a class="btn" href="#/change/{tripKey(trip)}">Change my answers</a>
        <a class="btn" href="#/">All my trips</a>
        {#if !IN_APP}<button class="btn" onclick={() => toPhone($state.snapshot(trip))}>Put it on my iPhone</button>{/if}
      </div>
      <p class="muted small">Press Edit at the top to change any day by hand. Everything saves by itself.</p>
    </section>
  {:else if mode === "shared"}<p><a href="#/">Make a trip of your own</a></p>{/if}
</div>

<style>
  .home { gap: 24px; }
  .in { padding: 18px; display: grid; gap: 12px; justify-items: start; }
  .in .field { justify-self: stretch; }
  .big { font: 500 1.5em/1 var(--mono); color: var(--green); }
  h1:focus { outline: none; }
  .who { display: flex; flex-wrap: wrap; gap: 14px; }
  .who li { display: grid; justify-items: center; font-weight: 700; font-size: 15px; }
  .leg { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r); overflow: hidden; }
  .pic { height: 104px; border-bottom: 5px solid var(--c); }
  .pic :global(.illus) { height: 100%; }
  .hd { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 14px 16px 4px; }
  .ja { font-size: 16px; color: var(--muted); font-weight: 700; margin-left: 4px; }
  .way { padding: 0 16px; }
  ol { padding: 6px 0; }
  li a { display: grid; grid-template-columns: 96px 1fr; gap: 10px; padding: 10px 16px; color: inherit; text-decoration: none; line-height: 1.35; align-items: baseline; }
  li a:hover b { text-decoration: underline; }
  li a.now { background: var(--soft); }
  .when { color: var(--muted); font-size: 15px; }
  .who li + li { margin: 0; }
</style>
