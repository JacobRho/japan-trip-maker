<script>
  import ArtDefs from "./art/ArtDefs.svelte";
  import { MASCOT_SVG } from "./art/mascot-art.js";
  import { ui, IN_APP, bakedData, focusHeading, go } from "./lib/ui.svelte.js";
  import { cleanTrip, clone, decodeTrip, loadTrip, saveTrip, store, tripKey } from "./lib/trip.js";
  import { exampleTrip } from "./lib/plan.js";
  import Landing from "./ui/Landing.svelte";
  import Guide from "./ui/Guide.svelte";
  import Private from "./ui/Private.svelte";
  import Wizard from "./ui/Wizard.svelte";
  import Trip from "./ui/Trip.svelte";
  import Phone from "./ui/Phone.svelte";

  // Addresses:  #/  #/guide  #/private  #/new  #/change/KEY  #/example/ROOM/ARG  #/trip/KEY/ROOM/ARG  #/file/ROOM/ARG  #t=CODE/ROOM/ARG  #app=CODE (the iPhone icon)
  let view = $state("land"), base = $state(""), room = $state("home"), arg = $state(""), trip = $state(null), mode = $state("own"), error = $state("");
  let loaded = "", phone = $state(null);
  const baked = cleanTrip(bakedData());

  async function read() {
    let h = decodeURIComponent(location.hash.slice(1));
    if (!h && baked?.days.length) h = "/file";
    const before = view + base + room + arg;
    error = "";
    let rest = [];
    if (h.startsWith("t=")) { const [code, ...r] = h.split("/"); rest = r; await open("#" + code, "shared", () => decodeTrip(code.slice(2))); }
    else if (h.startsWith("app=")) {
      const code = h.slice(4).replace(/[^\w-]/g, "");
      loaded = ""; trip = null; base = ""; room = "home"; arg = code;
      try {
        const t = await decodeTrip(code);
        if (IN_APP) return adopt(t, code);
        phone = t; view = "phone";
      } catch { view = "land"; error = CUT; }
    }
    else {
      const [, a, b, ...r] = h.split("/");
      if (a === "example") { rest = [b, ...r]; await open("#/example", "example", exampleTrip); }
      else if (a === "file" && baked) { rest = [b, ...r]; await open("#/file", "shared", () => clone(baked)); }
      else if (a === "trip") { rest = r; await open("#/trip/" + b, "own", () => loadTrip(b)); }
      else { loaded = ""; trip = null; base = ""; view = { guide: "guide", private: "private", new: "wizard", change: "wizard" }[a] || "land"; arg = b || ""; }
    }
    if (trip) { view = "trip"; room = rest[0] || "home"; arg = rest[1] || ""; }
    document.title = trip || view === "phone" ? `${(trip || phone).name || "Japan trip"}` : "Japan Trip Maker";
    if (before !== view + base + room + arg) focusHeading();
  }
  const CUT = "That link is incomplete. Some apps cut long links short, so ask for it to be sent again, by email if you can.";
  // the trip inside the icon goes in once. After that the copy saved here, with any changes, wins
  function adopt(t, code) {
    delete t.shared;
    const key = tripKey(t);
    location.replace(loadTrip(key)?.days.length || saveTrip(t) ? "#/trip/" + key : "#t=" + code);
  }
  async function open(b, m, get) {
    if (loaded === b && trip) return;
    try {
      const t = await get();
      if (!t || !t.days.length) throw new Error("none");
      if (m === "shared") { t.shared = true; if (b !== "#/file") store.set(tripKey(t), { name: t.name, days: t.days, start: t.start, ts: Date.now(), link: b }); }
      trip = t; base = b; mode = m; loaded = b;
    } catch {
      trip = null; loaded = ""; base = ""; view = "land";
      error = m === "own" ? "That trip isn't saved in this browser. Trips stay on the device where you made them, so open it there, or use a shared link." : CUT;
    }
  }
  read();

  // every change is saved on this device straight away
  $effect(() => { if (trip && mode === "own") { const s = $state.snapshot(trip); if (!saveTrip(s)) ui.toast = "This browser won't save trips. Use Share to download yours."; } });

  function own() {
    const t = clone($state.snapshot(trip));
    delete t.shared;
    t.id = Math.random().toString(36).slice(2, 10);
    if (mode === "example") { t.name = "My Japan trip"; t.people = []; t.start = null; t.flights = []; t.stays.forEach((s) => { s.name = s.addr = s.note = ""; }); }
    saveTrip(t);
    go("/trip/" + tripKey(t));
  }
</script>

<svelte:window onhashchange={read} />
<div hidden>{@html MASCOT_SVG}</div>
<ArtDefs />
{#if view === "trip" && trip}
  <Trip bind:trip {base} {room} {arg} {mode} {own} />
{:else}
  <div class="app">
    {#if view === "wizard"}{#key arg}<Wizard change={arg} />{/key}
    {:else if view === "phone"}<Phone trip={phone} code={arg} openHere={() => adopt(clone($state.snapshot(phone)), arg)} />
    {:else if view === "guide"}<Guide />
    {:else if view === "private"}<Private />
    {:else if view === "land"}<Landing {error} />{/if}
  </div>
{/if}
<div role="status">{#if ui.toast}<p class="toast">{ui.toast}</p>{/if}</div>
