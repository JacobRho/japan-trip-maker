<script>
  // The address of this page holds the whole trip (#app=CODE), because an iPhone app made
  // from it can't see what Safari saved. Opened from the icon, App.svelte puts the trip in.
  import { HOME_URL, IPHONE, copy, toast } from "../lib/ui.svelte.js";
  let { trip, code, openHere } = $props();
  let link = $derived(HOME_URL + "#app=" + code), shown = $state(false);
  async function copyLink() { if (await copy(link)) toast("Link copied. Send it to yourself."); else shown = true; }
</script>

<main class="wrap">
  <p><button class="link" onclick={openHere}>Back to the trip</button></p>
  <h1 tabindex="-1" data-h>Put this trip on your iPhone</h1>
  <p class="lead">You'll get an icon on your Home Screen that opens "{trip.name || "Japan trip"}" like an app.</p>

  {#if !IPHONE}
    <section class="card">
      <h2>First, open this page on your iPhone</h2>
      <p>Copy this link, send it to yourself in a message or email, and open it on the iPhone.</p>
      <button class="btn main big" onclick={copyLink}>Copy the link</button>
      {#if shown}<textarea rows="4" readonly value={link} aria-label="Link" onfocus={(e) => e.target.select()}></textarea>{/if}
    </section>
  {/if}

  <section class="card">
    <h2>{IPHONE ? "Stay on this page and do this" : "Then, on the iPhone"}</h2>
    <ol>
      <li>Make sure this page is open in <b>Safari</b>.</li>
      <li>Press the <b>Share</b> button, the square with an arrow pointing up. If you don't see it, press the <b>…</b> button next to the web address, then Share.</li>
      <li>Scroll down the list and press <b>Add to Home Screen</b>.</li>
      <li>If you see <b>Open as Web App</b>, leave it on. Press <b>Add</b>.</li>
      <li>Open the new icon once while you're online. After that, your plan also opens without signal.</li>
    </ol>
  </section>

  <section class="card">
    <h2>From then on, use the app</h2>
    <p>The app has its own copy of the trip. What you change in the app doesn't show in Safari, and what you change in Safari doesn't show in the app.</p>
  </section>
</main>

<style>
  .wrap { max-width: 720px; margin: 0 auto; padding: 16px 16px 56px; display: grid; gap: 20px; }
  .wrap > * { min-width: 0; }
  .lead { font-size: 19px; overflow-wrap: anywhere; }
  .card { display: grid; gap: 12px; }
  ol { display: grid; gap: 10px; padding-left: 24px; list-style: decimal; }
  .btn { justify-self: start; }
  h1:focus { outline: none; }
</style>
