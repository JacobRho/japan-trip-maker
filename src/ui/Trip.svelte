<script>
  import { colors, go } from "../lib/ui.svelte.js";
  import { clone, daysBetween, today } from "../lib/trip.js";
  import MapView from "./MapView.svelte";
  import Home from "./Home.svelte";
  import Day from "./Day.svelte";
  import Stays from "./Stays.svelte";
  import Todo from "./Todo.svelte";
  import Know from "./Know.svelte";
  import Share from "./Share.svelte";
  import AiFill from "./AiFill.svelte";
  import OwnPlan from "./OwnPlan.svelte";
  import { refreshTodo } from "../lib/plan.js";
  import Print from "./Print.svelte";

  let { trip = $bindable(), base, room, arg, mode, own } = $props();
  let edit = $state(false), before = $state(null), top = $state(64);
  let color = $derived(colors(trip));
  let now = $derived(trip.start ? daysBetween(trip.start, today()) : -1);
  let isToday = $derived(now >= 0 && now < trip.days.length);
  let i = $derived(Math.min(trip.days.length, Math.max(1, parseInt(arg, 10) || (isToday ? now + 1 : 1))) - 1);
  let mine = $derived(mode === "own");
  const TABS = [["home", "Home"], ["day", "Days"], ["stays", "Stays"], ["todo", "To do"], ["know", "Good to know"]];
  const ICON = {
    home: "M4 11L12 4L20 11V20H14V14H10V20H4Z", day: "M4 6H20V20H4ZM4 10H20M8 3V7M16 3V7", stays: "M3 18V7M3 15H21V18M21 15V12A3 3 0 0 0 18 9H10V15M6.5 12A1.5 1.5 0 1 0 6.5 9A1.5 1.5 0 0 0 6.5 12",
    todo: "M4 6L6 8L9 4M12 6H20M4 13L6 15L9 11M12 13H20M12 19H20M4 19H8", know: "M12 21A9 9 0 1 0 12 3A9 9 0 0 0 12 21M12 11V16M12 7.5V8",
  };
  const showStop = (n) => { const el = document.getElementById("stop-" + n); el?.scrollIntoView({ block: "center", behavior: "smooth" }); el?.focus({ preventScroll: true }); };
  // a second half of the same answer keeps the first undo point
  function replace(t, more) { if (!more || !before) before = clone($state.snapshot(trip)); trip = t; }
</script>

<div class="app shell" style="--top:{top + 1}px">
  <header bind:clientHeight={top}>
    <div class="bar">
      <a class="name" href={base + "/home"}>{trip.name || "Japan trip"}</a>
      <nav class="top" aria-label="Trip">{#each TABS as [k, l] (k)}<a href="{base}/{k}" aria-current={room === k ? "page" : undefined}>{l}</a>{/each}</nav>
      <div class="acts">
        {#if mine}<button class="btn sm" aria-pressed={edit} onclick={() => { edit = !edit; if (!edit) refreshTodo(trip); }}>{edit ? "Done" : "Edit"}</button>{/if}
        {#if mode !== "example"}<a class="btn sm main" href="{base}/share">Share</a>{:else}<a class="btn sm main" href="#/new">Make mine</a>{/if}
      </div>
    </div>
    {#if mode === "example"}<p class="tell">This is an example, so look around. <button class="link" onclick={own}>Copy it as my starting point</button> <a href="#/">Back to the start</a></p>
    {:else if mode === "shared" && room === "home"}<p class="tell">This trip was shared with you. <button class="link" onclick={own}>Make my own copy to change</button></p>
    {:else if before}<p class="tell">Your new plan is in. <button class="link" onclick={() => { trip = before; before = null; if (room === "ai") go(base + "/home"); }}>Go back to the old plan</button> <button class="link" onclick={() => (before = null)}>Keep the new one</button></p>{/if}
  </header>

  <div class="body" class:nomap={room !== "home" && room !== "day"}>
    <div class="mapbox"><MapView {trip} day={room === "day" ? i : null} {color} {base} pick={showStop} /></div>
    <main>
      {#if room === "day"}{#key i}<Day bind:trip {i} {base} {color} {mine} bind:edit {now} />{/key}
      {:else if room === "stays"}<Stays bind:trip {color} {mine} bind:edit />
      {:else if room === "todo"}<Todo bind:trip {mine} {mode} />
      {:else if room === "know"}<Know {trip} />
      {:else if room === "share"}<Share {trip} {base} {mode} />
      {:else if room === "ai" && mine}<AiFill {trip} {base} way={arg} {replace} />
      {:else if room === "own" && mine}<OwnPlan {trip} {base} {replace} />
      {:else}<Home bind:trip {base} {color} {mine} {edit} {now} {isToday} {mode} />{/if}
    </main>
  </div>

  <nav class="tabs" aria-label="Trip">
    {#each TABS as [k, l] (k)}<a href="{base}/{k}" aria-current={room === k ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[k]} /></svg>{k === "know" ? "Know" : l}</a>{/each}
  </nav>
</div>
<Print {trip} />

<style>
  .shell { min-height: 100dvh; display: flex; flex-direction: column; padding-bottom: calc(64px + env(safe-area-inset-bottom)); }
  header { position: sticky; top: 0; z-index: 10; background: var(--surface); border-bottom: 1px solid var(--line); }
  .bar { display: flex; align-items: center; gap: 12px; padding: 8px 12px 8px 16px; }
  .name { font-weight: 900; font-size: 18px; line-height: 1.2; color: inherit; text-decoration: none; flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; }
  .acts { display: flex; gap: 8px; flex: none; }
  .acts [aria-pressed="true"] { background: var(--travel); border-color: var(--travel); color: var(--on-travel); }
  .top { display: none; }
  .tell { background: var(--soft); padding: 4px 16px; font-size: 15px; }
  .tell .link { padding: 6px 2px; min-height: 36px; margin-right: 8px; }
  .body { flex: 1; }
  .mapbox { height: 34dvh; min-height: 220px; }
  .nomap .mapbox { display: none; }
  main { padding: 18px 16px 32px; max-width: 760px; margin: 0 auto; width: 100%; }
  .tabs { position: fixed; z-index: 10; left: 0; right: 0; bottom: 0; display: grid; grid-template-columns: repeat(5, 1fr); background: var(--surface); border-top: 1px solid var(--line); padding-bottom: env(safe-area-inset-bottom); }
  .tabs a { display: grid; justify-items: center; align-content: center; gap: 2px; min-height: 60px; font-size: 13px; font-weight: 700; color: var(--muted); text-decoration: none; }
  .tabs svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .tabs a[aria-current] { color: var(--green); }
  @media (min-width: 900px) {
    .shell { padding-bottom: 0; }
    .tabs { display: none; }
    .bar { padding: 0 20px; min-height: 64px; gap: 24px; }
    .name { font-size: 20px; }
    .top { display: flex; align-self: stretch; }
    .top a { display: flex; align-items: center; padding: 0 14px; font-weight: 700; color: var(--muted); text-decoration: none; border-bottom: 4px solid transparent; border-top: 4px solid transparent; }
    .top a:hover { color: var(--ink); }
    .top a[aria-current] { color: var(--green); border-bottom-color: var(--green); }
    .acts { flex: 1; justify-content: flex-end; }
    .body { display: grid; grid-template-columns: minmax(0, 11fr) minmax(0, 9fr); align-items: start; }
    .mapbox, .nomap .mapbox { display: block; height: calc(100dvh - var(--top)); position: sticky; top: var(--top); }
    main { padding: 24px 28px 48px; }
  }
</style>
