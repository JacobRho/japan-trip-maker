<script>
  import { encodeTrip, clone } from "../lib/trip.js";
  import { HOME_URL, IN_APP, toPhone, copy, download, fileName, pageWith, toast } from "../lib/ui.svelte.js";

  let { trip, base, mode } = $props();
  let link = $state(""), shown = $state(false), private_ = $state(false);
  let hasPrivate = $derived(trip.stays.some((s) => s.name || s.addr || s.note) || trip.flights.length > 0);
  const out = () => {
    const t = clone($state.snapshot(trip));
    delete t.shared;
    if (private_) { t.flights = []; for (const s of t.stays) s.name = s.addr = s.note = s.link = ""; }
    return t;
  };
  $effect(() => { const t = out(); let live = true; encodeTrip(t).then((c) => { if (live) link = HOME_URL + "#t=" + c; }); return () => (live = false); });
  async function copyLink() { if (await copy(link)) toast("Link copied. Paste it into a message."); else { shown = true; toast("Copy it from the box below."); } }
  async function send() { try { await navigator.share({ title: trip.name, url: link }); } catch { /* they closed it */ } }
</script>

<div class="stack all">
  <p><a href="{base}/home">Back to the trip</a></p>
  <h1 tabindex="-1" data-h>Share this trip</h1>

  <section class="card stack">
    <h2>Send a link</h2>
    <p>Best for phones and group chats. Anyone who has the link can read everything in the trip, but only you can change yours. <a href="#/private">What's private?</a></p>
    {#if hasPrivate}<label class="check"><input type="checkbox" bind:checked={private_} />Leave out hotels and flights</label>{/if}
    <div class="row"><button class="btn main big" disabled={!link} onclick={copyLink}>Copy the link</button>{#if navigator.share}<button class="btn big" disabled={!link} onclick={send}>Send it</button>{/if}</div>
    {#if shown}<textarea rows="4" readonly value={link} aria-label="Link" onfocus={(e) => e.target.select()}></textarea>{/if}
    <p class="muted small">The whole trip is inside the link, so it's very long. If an app cuts it short or refuses it, use email or send the file below. {mode === "own" ? "If you change the trip later, send a new link." : ""}</p>
  </section>

  <section class="card stack">
    <h2>Save it as a file</h2>
    <p>One file with the whole trip in it, for a computer. Double-click to open it, even without internet. It's also your backup.</p>
    <button class="btn fit" onclick={() => { download(fileName(trip.name) + ".html", pageWith(out()), "text/html"); toast("Saved. Look in your Downloads folder."); }}>Download the trip</button>
  </section>

  <section class="card stack">
    <h2>Print it</h2>
    <p>Every day, stay and to-do on paper. In the print window you can also pick "Save as PDF".</p>
    <button class="btn fit" onclick={() => window.print()}>Print or save as PDF</button>
  </section>

  {#if !IN_APP}
    <section class="card stack">
      <h2>Put it on your phone</h2>
      <p>It opens from an icon like an app, and works without signal once you've opened it online.</p>
      <button class="btn fit" onclick={() => toPhone($state.snapshot(trip))}>Put it on my iPhone</button>
      <p class="muted small"><b>Android:</b> open the link in Chrome, press the three dots, then "Add to Home screen".</p>
    </section>
  {/if}
</div>

<style>
  .all { gap: 18px; }
  h1:focus { outline: none; }
  .fit { justify-self: start; }
</style>
