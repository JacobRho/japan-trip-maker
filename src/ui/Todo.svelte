<script>
  import { store, tripKey } from "../lib/trip.js";

  let { trip = $bindable(), mine, mode } = $props();
  const key = "ticks-" + tripKey(trip);
  let ticks = $state(mode === "example" ? {} : store.get(key, {}));
  const tick = (t, on) => { if (on) ticks[t] = 1; else delete ticks[t]; if (mode !== "example") store.set(key, $state.snapshot(ticks)); };
  const WHEN = [["now", "As soon as you can"], ["month", "A month or two before"], ["week", "The week before"]];
  let left = $derived(trip.todo.filter((x) => !ticks[x.t]).length);
  function add(e) {
    e.preventDefault();
    const f = new FormData(e.target), t = String(f.get("t")).trim();
    if (t) trip.todo.push({ t, d: "", w: f.get("w"), u: "", mine: 1 });
    e.target.reset();
  }
</script>

<div class="stack all">
  <div><h1 tabindex="-1" data-h>To do</h1><p class="muted">{left ? `${left} left. Ticks are saved on this device only.` : "All done. Have a wonderful trip!"}</p></div>
  {#each WHEN as [w, l] (w)}
    {@const items = trip.todo.filter((x) => x.w === w)}
    {#if items.length}
      <section><h2>{l}</h2>
        <ul>{#each items as x (x)}
          <li><label><input type="checkbox" checked={!!ticks[x.t]} onchange={(e) => tick(x.t, e.target.checked)} /><span class:done={ticks[x.t]}><b>{x.t}</b>{#if x.d}<br /><span class="muted">{x.d}</span>{/if}</span></label>
            {#if x.u}<a href={x.u} target="_blank" rel="noopener noreferrer">Open the website</a>{/if}
            {#if mine && x.mine}<button class="link" onclick={() => (trip.todo = trip.todo.filter((y) => y !== x))} aria-label="Remove {x.t}">Remove</button>{/if}</li>
        {/each}</ul>
      </section>
    {/if}
  {/each}
  {#if mine}
    <form class="card stack" onsubmit={add}>
      <label class="field"><span>Add your own</span><input name="t" maxlength="140" required /></label>
      <label class="field"><span>When</span><select name="w">{#each WHEN as [w, l] (w)}<option value={w}>{l}</option>{/each}</select></label>
      <button class="btn">Add</button>
    </form>
  {/if}
</div>

<style>
  .all { gap: 26px; }
  h1:focus { outline: none; }
  li { padding: 12px 0; border-top: 1px solid var(--line); }
  h2 { margin-bottom: 8px; }
  label:not(.field) { display: flex; gap: 14px; cursor: pointer; }
  label input[type="checkbox"] { margin-top: 2px; width: 24px; height: 24px; }
  .done b { text-decoration: line-through; color: var(--muted); }
  li > a, li > .link { display: inline-block; margin: 0 16px 0 38px; padding: 8px 0; font-weight: 700; }
</style>
