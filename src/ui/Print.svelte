<script>
  import { dayLabel, placeName } from "../lib/trip.js";
  let { trip } = $props();
</script>

<div class="print">
  <h1>{trip.name}</h1>
  <p>{trip.people.map((p) => p.n).join(", ")}</p>
  {#each trip.days as d, i (i)}
    <section>
      <h2>Day {i + 1}{trip.start ? `, ${dayLabel(trip, i)}` : ""}: {d.title}</h2>
      {#if d.go}<p><b>{d.go.from} to {d.go.to}.</b> {d.go.text}</p>{/if}
      {#if d.note}<p>{d.note}</p>{/if}
      <ul>{#each d.stops as s, n (n)}<li>{s.w ? s.w + " " : ""}<b>{s.t}</b>{s.b ? " (book ahead)" : ""}. {s.d}</li>{/each}</ul>
    </section>
  {/each}
  <section><h2>Stays</h2><ul>{#each trip.stays as s, i (i)}<li><b>{placeName(trip, s.p)}</b>, {dayLabel(trip, s.in)}, {s.n} {s.n === 1 ? "night" : "nights"}: {[s.name || "not booked yet", s.addr, s.note].filter(Boolean).join(", ")}</li>{/each}</ul></section>
  {#if trip.flights.length}<section><h2>Flights and trains</h2><ul>{#each trip.flights as f, i (i)}<li><b>{f.t}</b> {[f.date, f.time, f.note].filter(Boolean).join(", ")}</li>{/each}</ul></section>{/if}
  <section><h2>To do</h2><ul>{#each trip.todo as x, i (i)}<li>☐ {x.t}</li>{/each}</ul></section>
  <section><h2>Emergency numbers</h2><p>Ambulance and fire 119. Police 110. Japan Visitor Hotline, in English, +81 50-3816-2787.</p></section>
</div>
