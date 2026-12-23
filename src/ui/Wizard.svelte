<script>
  import { AIRPORTS, GUIDE, IDEAS, INTERESTS, PLACE, POPULAR, REGIONS, REGION_LABEL, ideaRoute, order, plain, routeText } from "../lib/guide.js";
  import { MASCOTS, addDays, blankTrip, clone, daysBetween, findPlace, loadTrip, newId, okDate, saveTrip, sceneOf, store, tripKey } from "../lib/trip.js";
  import { buildStays, buildTrip, refreshTodo } from "../lib/plan.js";
  import { focusHeading, go } from "../lib/ui.svelte.js";
  import Buddy from "./Buddy.svelte";
  import Rule from "./Rule.svelte";
  import Scene from "../art/Scene.svelte";

  let { change = "" } = $props();
  const old = change ? loadTrip(change) : null;
  const saved = change ? null : store.get("draft");
  let t = $state(old ? clone(old) : { ...blankTrip(), ...(saved?.t || {}) });
  let step = $state(saved?.step || 0);
  let dated = $state(!!t.start || (!old && !saved));
  let who = $state(""), find = $state(""), msg = $state(""), open = $state(null), idea = $state(""), more = $state(false);
  let end = $state(t.start ? addDays(t.start, t.nights) : "");
  let hotels = $state(Object.fromEntries((t.stays || []).map((s) => [s.p, s.name])));
  let flight = $state(["arr", "dep"].map((_, i) => ({ t: "", date: "", time: "", note: "", ...(t.flights[i] || {}) })));
  const STEPS = ["Who's going?", "How long is the trip?", "Where do you want to go?", "What do you like?", "Anything booked already?", "How should we fill in your days?"];
  const maxDate = "2099-12-31";

  let done = false;
  $effect(() => { const s = { step, t: $state.snapshot(t) }; if (!change && !done) store.set("draft", s); });

  let sum = $derived(t.route.reduce((s, r) => s + r.n, 0));
  let left = $derived(t.nights - sum);
  let results = $derived(find.trim() ? GUIDE.filter((p) => plain(p.name + p.region + p.about + p.things.map((x) => x.t).join("")).includes(plain(find))) : []);
  const has = (id) => t.route.some((r) => r.p === id);

  // ---- people
  function addPerson(e) {
    e?.preventDefault();
    for (const n of who.split(/,| and /).map((s) => s.trim()).filter(Boolean)) if (t.people.length < 16) {
      const free = MASCOTS.find((m) => !t.people.some((p) => p.m === m[0])) || MASCOTS[t.people.length % 8];
      t.people.push({ n: n.slice(0, 24), m: free[0] });
    }
    who = "";
  }
  // ---- dates
  function dates() {
    if (!okDate(t.start || "") || !okDate(end)) return;
    const n = daysBetween(t.start, end);
    if (n >= 1 && n <= 90) t.nights = n;
  }
  // ---- route
  const typical = (id) => findPlace(t, id)?.nights || 1;
  function even() {
    if (!t.route.length || t.route.length > t.nights) return;
    const w = t.route.map((r) => typical(r.p)), tot = w.reduce((a, b) => a + b, 0), spare = t.nights - t.route.length;
    const raw = w.map((x) => (x / tot) * spare), n = raw.map((x) => 1 + Math.floor(x));
    let rest = t.nights - n.reduce((a, b) => a + b, 0);
    raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rest > 0) { n[i]++; rest--; } });
    t.route.forEach((r, i) => (r.n = n[i]));
  }
  function add(id) {
    if (has(id)) { drop(t.route.findIndex((r) => r.p === id)); return; }
    let n = Math.min(typical(id), Math.max(1, left));
    if (left <= 0) { const big = t.route.reduce((a, r) => (!a || r.n > a.n ? r : a), null); if (big && big.n > 1) big.n--; n = 1; }
    t.route.push({ p: id, n });
    idea = ""; msg = "";
  }
  function drop(i) {
    const [r] = t.route.splice(i, 1);
    if (t.route.length) t.route[Math.min(i, t.route.length - 1)].n += r.n;
    idea = "";
  }
  const move = (i, d) => { const [r] = t.route.splice(i, 1); t.route.splice(i + d, 0, r); idea = ""; };
  function useIdea(x) { t.route = ideaRoute(x, t.nights, t.arr, t.dep, dated ? t.start : null); idea = x.id; msg = ""; }
  function own(e) {
    e.preventDefault();
    const f = new FormData(e.target), name = String(f.get("name")).trim(), near = PLACE[f.get("near")];
    if (!name) return;
    const id = "x" + newId();
    t.places.push({ id, name: name.slice(0, 60), ja: "", lat: near.lat, lng: near.lng, nowhere: true });
    e.target.reset(); more = false;
    add(id);
  }

  // ---- moving on
  function check() {
    if (step === 0 && who.trim()) addPerson();
    if (step === 1) {
      if (dated) {
        if (!okDate(t.start || "") || !okDate(end)) return "Pick both dates, or choose \"Not sure yet\".";
        const n = daysBetween(t.start, end);
        if (n < 1) return "The day you fly home has to be after the day you land.";
        if (n > 90) return "That's more than 90 nights. Check the years on both dates.";
        t.nights = n;
      } else t.start = null;
    }
    if (step === 2) {
      if (!t.route.length) return "Pick a ready-made route, or add at least one place.";
      if (t.route.length > t.nights) return `You have ${t.route.length} places but only ${t.nights} ${t.nights === 1 ? "night" : "nights"}. Remove a few places.`;
      if (left) return left > 0 ? `You still have ${left} ${left === 1 ? "night" : "nights"} to place. Add them with the + buttons, or press "Share out the nights".` : `That's ${-left} ${left === -1 ? "night" : "nights"} too many. Take some off, or press "Share out the nights".`;
    }
    return "";
  }
  function next() {
    msg = check();
    if (msg) return;
    if (step === 1 && t.route.length && sum !== t.nights) even();
    step++; focusHeading();
    // the flights are on the days they just gave us, so don't ask again
    if (step === 4 && t.start) [t.start, end].forEach((x, i) => { if (!flight[i].date) flight[i].date = x; });
  }
  const back = () => { msg = ""; if (step) { step--; focusHeading(); } else go(change ? "/trip/" + change : "/"); };

  function finish(how) {
    let x = clone($state.snapshot(t));
    if (how === "own" && !old) x.own = 1;
    x.name = x.name.trim() || (x.people.length ? `${x.people.slice(0, 2).map((p) => p.n).join(" and ")}${x.people.length > 2 ? " and friends" : ""} in Japan` : "My Japan trip");
    x.flights = [...flight.map((f, i) => ({ ...$state.snapshot(f), t: f.t.trim() || (f.time || f.note || (f.date && f.date !== [t.start, end][i]) ? ["Flight to Japan", "Flight home"][i] : "") })).filter((f) => f.t), ...x.flights.slice(2)];
    const sig = (q) => JSON.stringify([q.route, q.arr, q.dep, q.prefs]);
    if (old && old.days.length && sig(old) === sig(x)) { x.stays = buildStays(x, x.stays); }
    else x = buildTrip(x);
    for (const s of x.stays) if (hotels[s.p]?.trim()) s.name = hotels[s.p].trim();
    refreshTodo(x); // what's booked comes off the list
    saveTrip(x);
    done = true;
    if (!change) store.del("draft");
    go("/trip/" + tripKey(x) + (how === "own" ? "/own" : how ? "/ai/" + how : ""));
  }
</script>

{#snippet place(p)}
  <button type="button" class="chip" aria-pressed={has(p.id)} onclick={() => add(p.id)}>{has(p.id) ? "✓ " : ""}{p.name}</button>
{/snippet}

<main class="wrap">
  <div class="sign">
    <Rule />
    <div class="top">
      <div class="row spread"><span class="muted">{change ? "Change my answers" : "New trip"}, question {step + 1} of 6</span><a href={change ? "#/trip/" + change : "#/"} class="small">{change ? "Cancel" : "Save and close"}</a></div>
      <div class="bar" aria-hidden="true">{#each STEPS as s, i (s)}<i class:on={i <= step}></i>{/each}</div>
      <h1 tabindex="-1" data-h>{STEPS[step]}</h1>

      {#if step === 0}
        <form class="field" onsubmit={addPerson}>
          <label for="who"><b>Names</b></label>
          <div class="join"><input id="who" bind:value={who} placeholder="e.g. Alex" autocomplete="off" maxlength="80" /><button class="btn">Add</button></div>
          <small class="muted">First names are fine. Everyone gets a travel buddy.</small>
        </form>
        {#if t.people.length}
          <ul class="people">
            {#each t.people as p, i (i)}
              <li>
                <button type="button" class="who" onclick={() => (open = open === i ? null : i)} aria-expanded={open === i} aria-label="Change {p.n}'s buddy"><Buddy m={p.m} size={52} /><b>{p.n}</b></button>
                <button type="button" class="x" onclick={() => { t.people.splice(i, 1); open = null; }} aria-label="Remove {p.n}">✕</button>
              </li>
            {/each}
          </ul>
          {#if open !== null && t.people[open]}
            <div class="stack"><b>Pick a buddy for {t.people[open].n}</b>
              <div class="buddies">{#each MASCOTS as [m, n, what] (m)}<button type="button" class:on={t.people[open].m === m} onclick={() => { t.people[open].m = m; open = null; }}><Buddy {m} size={52} /><b>{n}</b><span class="small muted">{what}</span></button>{/each}</div>
            </div>
          {/if}
        {/if}
        <label class="field"><span>Name for the trip</span><input bind:value={t.name} placeholder="e.g. Japan with the girls" maxlength="60" /><small>You can leave this empty.</small></label>
        <p class="muted small">Your answers are saved in this browser and aren't sent to this website.</p>

      {:else if step === 1}
        <div class="chips" role="group" aria-label="Do you have dates?">
          <button type="button" class="chip" aria-pressed={dated} onclick={() => { dated = true; msg = ""; }}>I know the dates</button>
          <button type="button" class="chip" aria-pressed={!dated} onclick={() => { dated = false; msg = ""; }}>Not sure yet</button>
        </div>
        {#if dated}
          <div class="two">
            <label class="field"><span>Day you land in Japan</span><input type="date" bind:value={t.start} max={maxDate} onchange={dates} /></label>
            <label class="field"><span>Day you fly home</span><input type="date" bind:value={end} min={t.start || undefined} max={maxDate} onchange={dates} /></label>
          </div>
          <p class="muted small">Flying from America, you usually land the day after you leave.</p>
          {#if t.start && end && daysBetween(t.start, end) > 0}<p class="note"><b>{t.nights} {t.nights === 1 ? "night" : "nights"}</b> in Japan, {t.nights + 1} days in all.</p>{/if}
        {:else}
          <div class="field"><span>Roughly how many nights?</span>
            <div class="row">
              <div class="step"><button type="button" onclick={() => t.nights--} disabled={t.nights < 2} aria-label="One night fewer">−</button><output>{t.nights}</output><button type="button" onclick={() => t.nights++} disabled={t.nights >= 90} aria-label="One night more">+</button></div>
              {#each [[5, "5 nights"], [7, "1 week"], [10, "10 nights"], [14, "2 weeks"], [21, "3 weeks"]] as [n, l] (n)}<button type="button" class="chip" aria-pressed={t.nights === n} onclick={() => (t.nights = n)}>{l}</button>{/each}
            </div>
          </div>
          <p class="muted small">You can add real dates later.</p>
        {/if}
        <div class="two">
          <label class="field"><span>Airport you land at</span><select bind:value={t.arr}><option value="">Not booked yet</option>{#each AIRPORTS as a (a.id)}<option value={a.id}>{a.name}</option>{/each}</select></label>
          <label class="field"><span>Airport you fly home from</span><select bind:value={t.dep}><option value="">Not booked yet</option>{#each AIRPORTS as a (a.id)}<option value={a.id}>{a.name}</option>{/each}</select></label>
        </div>

      {:else if step === 2}
        <div class="stack">
          <h2>Not sure? Start with a route</h2>
          <div class="ideas">
            {#each IDEAS as x (x.id)}
              {@const r = ideaRoute(x, t.nights, t.arr, t.dep, dated ? t.start : null)}
              <button type="button" class="idea" class:on={idea === x.id} aria-pressed={idea === x.id} onclick={() => useIdea(x)}>
                <Scene name={x.scene || sceneOf(t, x.list[0][0] === "tokyo" ? x.list[1][0] : x.list[0][0])} />
                <span><b>{x.name}</b><span class="small muted">{r.map((q) => PLACE[q.p].name).join(", ")}</span></span>
              </button>
            {/each}
          </div>
        </div>
        {#if t.route.length}
          <div class="stack" id="route">
            <div class="row spread"><h2>Your route</h2><b class:bad={left !== 0} class="count">{sum} of {t.nights} nights placed</b></div>
            <ol class="route">
              {#each t.route as r, i (i)}
                <li>
                  <span class="num">{i + 1}</span>
                  <div class="nm"><b>{findPlace(t, r.p)?.name}</b>{#if i}<span class="small muted">{routeText(t.route[i - 1].p, r.p)}</span>{/if}</div>
                  <div class="step"><button type="button" onclick={() => r.n--} disabled={r.n < 2} aria-label="One night fewer in {findPlace(t, r.p)?.name}">−</button><output aria-label="{r.n} nights">{r.n}</output><button type="button" onclick={() => r.n++} aria-label="One night more in {findPlace(t, r.p)?.name}">+</button></div>
                  <div class="tools"><button type="button" class="x" disabled={!i} onclick={() => move(i, -1)} aria-label="Move {findPlace(t, r.p)?.name} earlier">↑</button><button type="button" class="x" disabled={i === t.route.length - 1} onclick={() => move(i, 1)} aria-label="Move {findPlace(t, r.p)?.name} later">↓</button><button type="button" class="x" onclick={() => drop(i)} aria-label="Remove {findPlace(t, r.p)?.name}">✕</button></div>
                </li>
              {/each}
            </ol>
            <div class="row">
              <button type="button" class="btn sm" onclick={even} disabled={t.route.length > t.nights}>Share out the nights</button>
              {#if t.route.length > 2}<button type="button" class="btn sm" onclick={() => (t.route = order($state.snapshot(t.route), t.arr, t.dep, (id) => findPlace(t, id)))}>Put in the best order</button>{/if}
              <button type="button" class="btn sm" onclick={() => { t.route = []; idea = ""; }}>Clear</button>
            </div>
          </div>
        {/if}
        <div class="stack">
          <h2>{t.route.length ? "Add or remove places" : "Or pick your own places"}</h2>
          <label class="field"><span class="sr">Search places</span><input type="search" bind:value={find} placeholder="Search, e.g. beach, Osaka or snow monkeys" /></label>
          {#if find.trim()}
            <div class="chips">{#each results as p (p.id)}{@render place(p)}{:else}<p>Nothing in the guidebook for that. You can add it yourself below.</p>{/each}</div>
          {:else}
            <div class="chips">{#each POPULAR as id (id)}{@render place(PLACE[id])}{/each}</div>
            {#each REGIONS as r (r)}
              <details><summary>{REGION_LABEL[r]}</summary>
                <ul class="places">{#each GUIDE.filter((p) => p.region === r) as p (p.id)}<li>{@render place(p)}<span class="small">{p.about}</span></li>{/each}</ul>
              </details>
            {/each}
          {/if}
          {#if more}
            <form class="card stack" onsubmit={own}>
              <label class="field"><span>Name of the town or place</span><input name="name" required maxlength="60" /></label>
              <label class="field"><span>Which of these is it nearest?</span><select name="near">{#each GUIDE as p (p.id)}<option value={p.id}>{p.name}</option>{/each}</select></label>
              <p class="small muted">The guidebook doesn't know this place, so its days start empty. You can fill them in yourself or with AI.</p>
              <button class="btn">Add this place</button>
            </form>
          {:else}<button type="button" class="link more" onclick={() => (more = true)}>Somewhere else?</button>{/if}
        </div>

      {:else if step === 3}
        <p class="muted">Got your own plan already? You can leave this page as it is.</p>
        <div class="stack"><h2>Tap everything you enjoy</h2>
          <div class="chips">{#each INTERESTS as [k, l] (k)}<button type="button" class="chip" aria-pressed={t.prefs.likes.includes(k)} onclick={() => (t.prefs.likes = t.prefs.likes.includes(k) ? t.prefs.likes.filter((x) => x !== k) : [...t.prefs.likes, k])}>{l}</button>{/each}</div>
        </div>
        <div class="stack"><h2>How full should each day be?</h2>
          <div class="pace">{#each [["easy", "Easy", "2 or 3 things a day"], ["normal", "Steady", "3 or 4 things a day"], ["packed", "Packed", "5 or 6 things a day"]] as [k, l, d] (k)}<label class="card check"><input type="radio" bind:group={t.prefs.pace} value={k} /><span><b>{l}</b><br /><span class="small muted">{d}</span></span></label>{/each}</div>
        </div>
        <div class="stack"><h2>Good to know</h2>
          <label class="check"><input type="checkbox" bind:checked={t.prefs.kids} />Children are coming</label>
          <label class="check"><input type="checkbox" bind:checked={t.prefs.easy} />Less walking and fewer stairs, please</label>
          <label class="field"><span>Food needs</span><input bind:value={t.prefs.food} placeholder="e.g. vegetarian, no shellfish" maxlength="120" /><small>Leave this empty if there aren't any.</small></label>
        </div>

      {:else if step === 4}
        <p>Skip this if nothing is booked. You can add it all later.</p>
        {#each flight as f, i (i)}
          <fieldset><legend>{["Flight to Japan", "Flight home"][i]}</legend>
            <div class="three"><label class="field"><span>Flight number</span><input bind:value={f.t} placeholder="e.g. JL 5" maxlength="80" autocomplete="off" /></label>
              <label class="field"><span>{i ? "Date you leave" : "Date you land"}</span><input type="date" bind:value={f.date} max={maxDate} /></label>
              <label class="field"><span>{i ? "Take-off time" : "Landing time"}</span><input type="time" bind:value={f.time} /></label></div>
          </fieldset>
        {/each}
        <fieldset><legend>Hotels</legend>
          <div class="stack">{#each [...new Set(t.route.map((r) => r.p))] as p (p)}<label class="field"><span>{findPlace(t, p)?.name}</span><input bind:value={hotels[p]} placeholder="Hotel name" maxlength="100" autocomplete="off" /></label>{/each}</div>
        </fieldset>
        <p class="muted small">Leave out booking numbers and door codes. Anyone you share the trip with can read what you type here.</p>

      {:else}
        {#if old}<p class="note">{`If you changed places or tastes, days you edited yourself are kept where they still fit. The others are ${t.own ? "left empty" : "planned again"}.`}</p>{/if}
        <div class="stack">
          <button type="button" class="pick main" onclick={() => finish("")}><b>{old ? "Update my trip" : "Plan it for me"}</b><span>{old ? "Keeps your trip and uses your new answers." : "The built-in guidebook does it now. No AI. Choose this if you aren't sure."}</span></button>
          <button type="button" class="pick" onclick={() => finish("own")}><b>I have my own plan</b><span>Paste it in or type it day by day. We set up the days and leave them for you to fill. No AI.</span></button>
          <button type="button" class="pick" onclick={() => finish("free")}><b>Get ideas from an AI chat</b><span>Optional. We write the request, you copy it into ChatGPT, Claude or Gemini and paste the answer back. About 10 minutes.</span></button>
        </div>
        <p class="muted">With AI you start from the built-in plan, so you'll have a full trip either way.</p>
      {/if}

      {#if msg}<p class="warn" role="alert">{msg}</p>{/if}
      <div class="nav"><button type="button" class="btn" onclick={back}>Back</button>{#if step < 5}<button type="button" class="btn main" onclick={next}>{step === 4 && !flight.some((f) => f.t || f.time) && !Object.values(hotels).some(Boolean) ? "Skip" : "Next"}</button>{/if}</div>
    </div>
  </div>
</main>

<style>
  .wrap { max-width: 760px; margin: 0 auto; padding: 16px 12px 40px; }
  .top { padding: 16px 16px 0; display: grid; gap: 22px; }
  .top > * { min-width: 0; }
  .top > .row:first-child { margin-bottom: -10px; }
  .bar { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; }
  .bar i { height: 6px; background: var(--line); border-radius: 3px; }
  .bar i.on { background: var(--green); }
  h1:focus { outline: none; }
  .nav { position: sticky; bottom: 0; margin: 0 -16px; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); display: flex; justify-content: space-between; gap: 12px; background: var(--surface); border-top: 1px solid var(--line); }
  .nav .main { min-width: 140px; }
  .join { display: flex; gap: 8px; }
  .two, .three { display: grid; gap: 14px; }
  .people { display: flex; flex-wrap: wrap; gap: 10px; }
  .people li { display: flex; align-items: center; border: 1px solid var(--line); border-radius: var(--r); }
  .who { display: flex; align-items: center; gap: 10px; border: 0; background: none; padding: 6px 4px 6px 8px; }
  .buddies { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 8px; }
  .buddies button { display: grid; justify-items: center; gap: 2px; padding: 10px 4px; border: 1.5px solid var(--line); border-radius: var(--r); background: none; }
  .buddies button.on { border-color: var(--green); background: var(--soft); }
  .ideas { display: grid; gap: 10px; }
  .idea { display: grid; grid-template-columns: 112px 1fr; text-align: left; border: 1.5px solid var(--line); border-radius: var(--r); background: var(--surface); padding: 0; overflow: hidden; min-height: 76px; }
  .idea > span { display: grid; align-content: center; padding: 10px 14px; line-height: 1.3; gap: 2px; }
  .idea.on { border-color: var(--green); background: var(--soft); }
  .idea :global(.illus) { height: 100%; }
  .route { display: grid; }
  .route li { display: grid; grid-template-columns: 28px 1fr auto; gap: 6px 12px; align-items: center; padding: 10px 0; border-top: 1px solid var(--line); }
  .route .nm { display: grid; line-height: 1.3; }
  .route .tools { grid-column: 2 / -1; display: flex; justify-content: flex-end; margin: -2px 0 -4px; }
  .route .x:disabled { opacity: 0.25; }
  .count { color: var(--green); }
  .count.bad { color: var(--red); }
  details { border-top: 1px solid var(--line); }
  summary { padding: 12px 0; font-weight: 700; cursor: pointer; min-height: 44px; }
  .places { display: grid; gap: 14px; padding: 4px 0 16px; }
  .places li { display: grid; gap: 4px; justify-items: start; }
  .more { justify-self: start; }
  .pace { display: grid; gap: 10px; }
  .pace .card { padding: 12px 14px; }
  .pace .card:has(:checked) { border-color: var(--green); background: var(--soft); }
  fieldset { border: 0; border-top: 1px solid var(--line); padding: 14px 0 0; margin: 0; min-width: 0; display: grid; gap: 12px; }
  legend { font-weight: 900; font-size: 20px; padding: 0 10px 0 0; }
  .pick { display: grid; gap: 4px; text-align: left; padding: 18px; border-radius: var(--r); border: 1.5px solid var(--line); background: var(--surface); }
  .pick b { font-size: 20px; }
  .pick:hover { border-color: var(--muted); }
  .pick.main { background: var(--green); border-color: var(--green); color: var(--on-green); }
  @media (min-width: 640px) {
    .top { padding: 20px 28px 0; }
    .nav { margin: 0 -28px; padding-inline: 28px; }
    .two, .ideas { grid-template-columns: 1fr 1fr; }
    .three, .pace { grid-template-columns: repeat(3, 1fr); }
    .route li { grid-template-columns: 28px 1fr auto auto; }
    .route .tools { grid-column: auto; margin: 0; }
  }
</style>
