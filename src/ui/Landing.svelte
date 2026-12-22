<script>
  import Pano from "../art/Pano.svelte";
  import Rule from "./Rule.svelte";
  import { allTrips, removeTrip, store, cleanTrip, saveTrip, tripKey } from "../lib/trip.js";
  import { IN_APP, download, go, pageWith, toast } from "../lib/ui.svelte.js";

  let { error = "" } = $props();
  let trips = $state(allTrips());
  const saved = store.get("draft"), draft = saved?.step || saved?.t?.people?.length;
  let problem = $state("");

  function remove(t) {
    if (!confirm(`Delete "${t.name}" from this device? This can't be undone.`)) return;
    removeTrip(t.key); trips = allTrips();
  }
  let pasted = $state(""), badLink = $state(false);
  function openLink(e) {
    e.preventDefault();
    const m = /#(?:t|app)=([\w-]{20,})/.exec(pasted);
    badLink = !m;
    if (m) go("app=" + m[1]);
  }
  async function openFile(e) {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    problem = "";
    try {
      let s = await f.text();
      const m = /<script type="application\/json" id="trip-data">([\s\S]*?)<\/script>/.exec(s);
      if (m) s = m[1];
      const t = cleanTrip(JSON.parse(s));
      if (!t?.days.length) throw new Error("empty");
      saveTrip(t); go("/trip/" + tripKey(t));
    } catch { problem = "That file doesn't have a trip in it. Pick the file you saved from the Share page of your trip."; }
  }
</script>

<main class="wrap">
  {#if error}<p class="warn" role="alert">{error}</p>{/if}
  <div class="sign">
    <Rule />
    <Pano />
    <div class="in">
      <h1 tabindex="-1" data-h>Make your own Japan trip site</h1>
      <p class="lead">Answer six short questions and get a plan for every day, with a map, a to-do list and a link to share. Already have a plan? Put yours in instead. It's free, with nothing to install and no account.</p>
      <div class="row">
        <a class="btn main big" href="#/new">{draft ? "Carry on with my trip" : "Start my trip"}</a>
        <a class="btn big" href="#/example">See an example</a>
      </div>
    </div>
  </div>

  {#if IN_APP && !trips.length}
    <form class="card stack" onsubmit={openLink}>
      <h2>Already made your trip in Safari?</h2>
      <p>In Safari, open your trip, press "Share", then "Copy the link". Come back here and paste it in.</p>
      <label class="field"><span>Your trip's link</span><input bind:value={pasted} autocomplete="off" /></label>
      <button class="btn main">Open my trip</button>
      {#if badLink}<p class="warn" role="alert">That isn't a trip link. It should have #t= in it.</p>{/if}
    </form>
  {/if}

  {#if trips.length}
    <section class="stack">
      <h2>Your trips on this device</h2>
      <ul class="stack">
        {#each trips as t (t.key)}
          <li class="card row spread trip">
            <a href={t.shared ? store.get(t.key)?.link : "#/trip/" + t.key}><b>{t.name}</b><span class="muted small">{t.days} days{t.shared ? ", shared with you" : ""}</span></a>
            <button class="link" onclick={() => remove(t)} aria-label="Delete {t.name}">Delete</button>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  <section class="stack">
    <h2>How it works</h2>
    <ol class="how">
      <li><span class="num">1</span><div><h3>Answer the questions</h3><p>Who's going, how long for, where, and what you enjoy. If you don't know Japan yet, it will suggest a route.</p></div></li>
      <li><span class="num">2</span><div><h3>Get a full plan, or use your own</h3><p>The built-in guidebook fills every day with real places that are close together. Or paste in the plan you already have.</p></div></li>
      <li><span class="num">3</span><div><h3>Make it yours</h3><p>Swap things, add your hotels and flights, and tick off the to-do list.</p></div></li>
      <li><span class="num">4</span><div><h3>Send everyone the link</h3><p>It opens your trip on any phone or computer. The whole trip is inside the link, so there's no website for you to set up.</p></div></li>
    </ol>
  </section>

  {#if !IN_APP}
    <section class="card stack">
      <h2>Quick tip: use it like an app on your iPhone</h2>
      <p>Once you've made your trip, you can put it on your Home Screen. It opens full screen, and your plan works without signal.</p>
      <ol class="tip">
        <li>Open your trip and press <b>Put it on my iPhone</b> at the bottom of Home.</li>
        <li>On the page that opens, press Safari's <b>Share</b> button, the square with an arrow.</li>
        <li>Press <b>Add to Home Screen</b>, then <b>Add</b>.</li>
      </ol>
      <p class="muted small">Start from that button. It puts your trip inside the icon, because an iPhone app can't see trips saved in Safari.</p>
    </section>
  {/if}

  <section class="stack">
    <h2>Is my trip private?</h2>
    <p>Yes, until you share it. What you type is saved in your own browser and isn't sent to this website, so the person who runs it can't see your trip. If you clear your browser's data, your trip goes too, so keep a copy.</p>
    <p><a href="#/private">What's saved, and who can see it</a></p>
  </section>

  <section class="card stack">
    <h2>Guides and downloads</h2>
    <p>Each step written out in full, including sharing and using your trip without internet.</p>
    <div class="row">
      <a class="btn main" href="#/guide">Read the step-by-step guide</a>
      <button class="btn" onclick={() => { download("japan-trip-maker.html", pageWith(null), "text/html"); toast("Downloaded. Double-click the file to open it."); }}>Download to use offline</button>
      <label class="btn file">Open a saved trip<input type="file" accept=".json,.html,application/json,text/html" onchange={openFile} /></label>
    </div>
    {#if problem}<p class="warn" role="alert">{problem}</p>{/if}
  </section>

  <footer class="muted small">
    <p>This website was built with a combination of local AI models running in Jacob's home, and Claude. They helped make the site, but they can't see your trip.</p>
    <p>AI can get things wrong, and opening hours and prices change. Check anything important before you go.</p>
  </footer>
</main>

<style>
  .wrap { max-width: 920px; margin: 0 auto; padding: 16px 16px 56px; display: grid; gap: 40px; }
  .wrap > * { min-width: 0; }
  .in { padding: 22px 22px 26px; display: grid; gap: 16px; }
  .lead { font-size: 19px; max-width: 38em; }
  .how { display: grid; gap: 18px; }
  .how li { display: flex; gap: 14px; }
  .how .num { margin-top: -1px; }
  .tip { display: grid; gap: 8px; padding-left: 24px; list-style: decimal; }
  form .btn { justify-self: start; }
  footer { display: grid; gap: 6px; border-top: 1px solid var(--line); padding-top: 18px; }
  .trip a { display: grid; color: inherit; text-decoration: none; flex: 1; min-height: 44px; align-content: center; }
  .trip a:hover b { text-decoration: underline; }
  .file { position: relative; overflow: hidden; }
  .file input { position: absolute; inset: 0; opacity: 0; min-height: 0; cursor: pointer; }
  .file:focus-within { outline: 3px solid var(--blue); outline-offset: 2px; }
  @media (min-width: 720px) { .how { grid-template-columns: 1fr 1fr; gap: 22px 32px; } .wrap { padding-top: 28px; } }
</style>
