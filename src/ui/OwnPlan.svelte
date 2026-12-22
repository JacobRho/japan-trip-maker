<script>
  import { applyPlan, readPlan } from "../lib/own.js";
  import { buildTrip } from "../lib/plan.js";
  import { clone, dayLabel, placeName } from "../lib/trip.js";
  import { go, toast, ui } from "../lib/ui.svelte.js";

  let { trip, base, replace } = $props();
  let text = $state(ui.paste), bad = $state(""), done = $state(null);
  let full = $derived(trip.days.some((d) => d.stops.length));
  const EG = "Day 1: Arrive in Tokyo\n15:20 Land at Haneda\nHotel: Park Hotel\nDinner near the hotel\n\nDay 2: Asakusa\n9:30 Senso-ji\nLunch with Sam\nTokyo Skytree";

  function use() {
    bad = ""; done = null;
    if (!text.trim()) { bad = "The box is empty. Paste or type your plan into it first."; return; }
    const got = readPlan(text, trip);
    if (!got.seen) { bad = "We couldn't tell which day is which. Put a line like \"Day 1\" or \"12 Feb\" above each day's things, then try again."; return; }
    const res = applyPlan($state.snapshot(trip), got);
    if (!res.filled) { bad = `None of those days are in this trip, which has ${trip.days.length} days${trip.start ? `, from ${dayLabel(trip, 0)} to ${dayLabel(trip, trip.days.length - 1)}` : ""}. Check the day numbers or dates.`; return; }
    ui.paste = text;
    replace(res.trip);
    if (got.lost.length) done = { ...res, lost: got.lost, count: got.count };
    else { toast(`Your plan is in, on ${res.filled} ${res.filled === 1 ? "day" : "days"}.`); go(base.slice(1) + "/home"); }
  }
  function empty() {
    const t = clone($state.snapshot(trip));
    replace(buildTrip({ ...t, own: 1, days: [] }));
    toast("The days are empty now.");
  }
</script>

<div class="stack all">
  <p><a href="{base}/home">Skip this and see my trip</a></p>
  <h1 tabindex="-1" data-h>Put in your own plan</h1>
  <p>Paste it, type it, or do a bit of both. No AI needed.</p>

  <section class="card stack">
    <h2>Paste what you have</h2>
    <p>Copy your plan from an email, your notes, a document or a spreadsheet. Start each day with a line like <b>Day 1</b> or <b>12 Feb</b>, and put each thing on its own line below it.</p>
    <textarea rows="12" bind:value={text} aria-label="Your plan" placeholder={EG} spellcheck="false"></textarea>
    <p class="muted small">Times and "Hotel:" lines are picked up too. Leave out booking numbers and door codes. If a day already has things in it, what you paste replaces them.</p>
    <button class="btn main big fit" onclick={use}>Put it in my days</button>
    {#if bad}<p class="warn" role="alert">{bad}</p>{/if}
    {#if done}
      <div class="warn stack" role="alert">
        <p>We put {done.count} {done.count === 1 ? "thing" : "things"} on {done.filled} {done.filled === 1 ? "day" : "days"}. These lines were left out, because they don't belong to a day in this trip:</p>
        <ul>{#each done.lost.slice(0, 12) as l, i (i)}<li>{l}</li>{/each}</ul>
        {#if done.lost.length > 12}<p>And {done.lost.length - 12} more.</p>{/if}
        <a class="btn fit" href="{base}/home">See my trip</a>
      </div>
    {/if}
  </section>

  <section class="card stack">
    <h2>Or type it in day by day</h2>
    <p>Open a day and press "Add something". You can write your own or pick from ideas nearby.</p>
    <ul class="days">{#each trip.days as d, i (i)}<li><a href="{base}/day/{i + 1}"><span class="muted">{dayLabel(trip, i)}</span> <b>{placeName(trip, d.p)}</b> <span class="muted small">{d.stops.length ? `${d.stops.length} ${d.stops.length === 1 ? "thing" : "things"}` : "empty"}</span></a></li>{/each}</ul>
    {#if full}<button class="link fit" onclick={empty}>Empty all the days and start fresh</button>{/if}
  </section>

  <section class="card stack">
    <h2>Is it a photo, a PDF or a bit of a mess?</h2>
    <p>A free AI chat can sort it into days for you. It's asked to keep your plan as it is.</p>
    <a class="btn fit" href="{base}/ai/sort" onclick={() => (ui.paste = text)}>Sort it with AI</a>
  </section>
</div>

<style>
  .all { gap: 18px; }
  h1:focus { outline: none; }
  .fit { justify-self: start; }
  .warn ul { list-style: disc; padding-left: 22px; overflow-wrap: anywhere; }
  .days a { display: grid; grid-template-columns: 96px 1fr auto; gap: 10px; align-items: baseline; padding: 10px 0; border-top: 1px solid var(--line); color: inherit; text-decoration: none; }
  .days a:hover b { text-decoration: underline; }
</style>
