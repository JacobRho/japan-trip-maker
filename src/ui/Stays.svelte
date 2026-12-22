<script>
  import { dayLabel, okDate, placeName, safeUrl } from "../lib/trip.js";

  let { trip = $bindable(), color, mine, edit = $bindable() } = $props();
  const nice = (iso) => (okDate(iso) ? new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) : "");
  const map = (s) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.addr || `${s.name}, ${placeName(trip, s.p)}, Japan`);
</script>

<div class="stack all">
  <h1 tabindex="-1" data-h>Stays and flights</h1>
  {#if edit}<p class="note">Leave out booking numbers and door codes. Anyone you share the trip with can read this page.</p>{/if}
  {#each trip.stays as s, i (i)}
    <section class="card stack" style="border-left:6px solid {color(s)}">
      <p class="muted">{placeName(trip, s.p)}, {dayLabel(trip, s.in)} to {dayLabel(trip, s.in + s.n)}, <span class="nw">{s.n} {s.n === 1 ? "night" : "nights"}</span></p>
      {#if edit}
        <label class="field"><span>Name</span><input bind:value={s.name} maxlength="100" /></label>
        <label class="field"><span>Address</span><input bind:value={s.addr} maxlength="200" /></label>
        <label class="field"><span>Web link</span><input inputmode="url" value={s.link} onchange={(e) => { s.link = safeUrl(e.target.value); e.target.value = s.link; }} /></label>
        <label class="field"><span>Notes</span><textarea rows="2" bind:value={s.note} maxlength="600" placeholder="e.g. Check-in from 3 pm"></textarea></label>
      {:else}
        <h2>{s.name || "Nothing booked yet"}</h2>
        {#if s.addr}<p>{s.addr}</p>{/if}{#if s.note}<p class="pre">{s.note}</p>{/if}
        {#if s.name}<p class="links"><a href={map(s)} target="_blank" rel="noopener">Open in Google Maps</a>{#if s.link}<a href={s.link} target="_blank" rel="noopener noreferrer">Website</a>{/if}</p>
        {:else if mine}<button class="btn sm fit" onclick={() => (edit = true)}>Add your hotel</button>{/if}
      {/if}
    </section>
  {/each}

  <h2>Flights and trains</h2>
  {#each trip.flights as f, i (i)}
    <section class="card stack">
      {#if edit}
        <label class="field"><span>What</span><input bind:value={f.t} maxlength="80" /></label>
        <div class="two"><label class="field"><span>Date</span><input type="date" bind:value={f.date} /></label><label class="field"><span>Time</span><input type="time" bind:value={f.time} /></label></div>
        <label class="field"><span>Notes</span><input bind:value={f.note} maxlength="300" /></label>
        <button class="btn sm fit" onclick={() => trip.flights.splice(i, 1)}>Remove</button>
      {:else}<h3>{f.t || "Flight"}</h3><p>{[nice(f.date), f.time].filter(Boolean).join(", ")}</p>{#if f.note}<p class="muted">{f.note}</p>{/if}{/if}
    </section>
  {:else}{#if !edit}<p class="muted">None added yet.</p>{/if}{/each}
  {#if mine && trip.flights.length < 12}<button class="btn fit" onclick={() => { trip.flights.push({ t: trip.flights.length ? "Flight home" : "Flight to Japan", date: "", time: "", note: "" }); edit = true; }}>Add a flight or train</button>{/if}
</div>

<style>
  .all { gap: 18px; }
  .card { gap: 10px; }
  h1:focus { outline: none; }
  .pre { white-space: pre-line; }
  .fit { justify-self: start; }
  .links { display: flex; flex-wrap: wrap; gap: 0 20px; }
  .links a { padding: 8px 0; font-weight: 700; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
</style>
