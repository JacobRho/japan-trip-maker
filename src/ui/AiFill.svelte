<script>
  import { aiRequest, applyAnswer, sortRequest, fixRequest, moreRequest, readAnswer } from "../lib/ai.js";
  import { clone } from "../lib/trip.js";
  import { copy, go, toast, ui } from "../lib/ui.svelte.js";

  let { trip, base, way = "", replace } = $props();
  const sort = way === "sort";
  let kind = $state(way === "paid" ? "paid" : "free"), wish = $state(""), bookings = $state(false), answer = $state(""), copied = $state(false), show = $state(false);
  let fill = $state(false), bad = $state(""), again = $state(""), done = $state(null);
  let text = $derived(sort ? sortRequest(trip, { plan: ui.paste, fill }) : aiRequest(trip, { search: kind === "paid", bookings: kind === "paid" && bookings, wish }));
  const SITES = [["ChatGPT", "https://chatgpt.com/"], ["Claude", "https://claude.ai/new"], ["Gemini", "https://gemini.google.com/app"]];

  async function grab(t, what) { if (await copy(t)) { copied = true; toast(what); } else { show = true; toast("Copy the text from the box."); } }
  function use() {
    const before = done; // the first part of an answer that comes in two
    bad = ""; again = ""; done = null;
    if (!answer.trim()) { bad = "The box is empty. Paste the AI's answer into it first."; return; }
    if (answer.includes("HOW TO ANSWER (important")) { bad = "That's your request, not the answer. Go back to the AI, wait for it to finish, and copy what it wrote."; return; }
    const got = readAnswer(answer), res = got && applyAnswer(clone($state.snapshot(trip)), got, sort);
    if (!res || !res.filled) { bad = "We couldn't read that answer. Send this message to the AI, then paste its new answer here."; again = fixRequest(trip.days.length); return; }
    replace(res.trip, !!before);
    answer = "";
    if (before) { const n = trip.days.length; res.missing = res.missing.filter((d) => before.missing.includes(d)); res.filled = n - res.missing.length; }
    done = res;
    if (res.missing.length) again = moreRequest(res.missing);
    else { toast("Your new plan is in."); go(base.slice(1) + "/home"); }
  }
</script>

<div class="stack all">
  <p><a href="{base}/home">Skip this and see my trip</a></p>
  <h1 tabindex="-1" data-h>{sort ? "Sort my plan with AI" : "Plan with AI"}</h1>
  <p>{sort ? "An AI chat can put your plan into days." : trip.own ? "An AI chat can plan your days for you. It replaces what's in them now." : "Your trip already has a plan. An AI chat can make it more personal."} You copy a message there, then copy its answer back.</p>

  <section class="card stack">
    {#if sort}
    <h2><span class="num">1</span> Your plan</h2>
    <label class="field"><span>Paste it here</span><textarea rows="8" bind:value={ui.paste} placeholder="In any order, as messy as you like"></textarea><small>If it's a photo or a PDF, leave this empty and attach the file in the AI chat with your message.</small></label>
    <p class="note">Take out booking numbers, door codes, passport and card details first.</p>
    <label class="check"><input type="checkbox" bind:checked={fill} />Suggest things for the empty days too</label>
    {:else}
    <h2><span class="num">1</span> Tell it what you want</h2>
    <div class="chips" role="group" aria-label="Which AI">
      <button class="chip" aria-pressed={kind === "free"} onclick={() => (kind = "free")}>I'll use a free one</button>
      <button class="chip" aria-pressed={kind === "paid"} onclick={() => (kind = "paid")}>I pay for one</button>
    </div>
    <label class="field"><span>Anything special?</span><textarea rows="3" bind:value={wish} maxlength="800" placeholder="e.g. We love jazz bars, one of us uses a wheelchair, it's a birthday on day 5"></textarea><small>You can leave this empty.</small></label>
    {#if kind === "paid"}
      <p>Your message will ask it to search the web for your dates. If you see a button for web search or research, turn it on.</p>
      <label class="check"><input type="checkbox" bind:checked={bookings} />I'll attach my flight and hotel bookings too</label>
      {#if bookings}<p class="note">Attach the emails or PDFs in the AI chat, not here. Cover up booking numbers, passport and card details first.</p>{/if}
    {/if}
    {/if}
  </section>

  <section class="card stack">
    <h2><span class="num">2</span> Copy your message</h2>
    <button class="btn main big fit" onclick={() => grab(text, "Copied. Now open an AI chat.")}>{copied ? "Copy it again" : "Copy my request"}</button>
    <button class="link fit" onclick={() => (show = !show)}>{show ? "Hide the message" : "See what it says"}</button>
    {#if show}<textarea rows="10" readonly value={text} aria-label="The message" onfocus={(e) => e.target.select()}></textarea>{/if}
  </section>

  <section class="card stack">
    <h2><span class="num">3</span> Paste it into an AI chat</h2>
    <div class="row">{#each SITES as [n, u] (n)}<a class="btn" href={u} target="_blank" rel="noopener">{n}</a>{/each}</div>
    <p>Pick any one. If it asks, make a free account. Click the box where you type, paste (<b>Ctrl+V</b>, <b>⌘V</b> on a Mac, or press and hold on a phone) and send.</p>
    <p>Wait until it stops writing. The answer looks like computer code, which is right. Press the copy button at the top corner of the answer.</p>
  </section>

  <section class="card stack">
    <h2><span class="num">4</span> Paste the answer here</h2>
    <textarea rows="5" bind:value={answer} aria-label="The AI's answer" placeholder="Paste here" spellcheck="false"></textarea>
    <button class="btn main big fit" onclick={use}>Use this plan</button>
    {#if bad}<p class="warn" role="alert">{bad}</p>{/if}
    {#if done?.missing.length}<p class="warn" role="alert">We have {done.filled} of {trip.days.length} days. {done.missing.length === 1 ? "Day" : "Days"} {done.missing.join(", ")} didn't come through and still {done.missing.length === 1 ? "has" : "have"} the old plan. To get the rest, send this message to the AI and paste its answer in the same box. Or leave it as it is.</p>{/if}
    {#if again}<div class="row"><button class="btn" onclick={() => grab(again, "Copied. Paste it into the same AI chat.")}>Copy the message</button>{#if done}<a class="btn" href="{base}/home">See my trip</a>{/if}</div>{/if}
  </section>
  <p class="muted small">AI chats sometimes invent places or get opening days wrong. Check anything you'd be sad to miss.</p>
</div>

<style>
  .all { gap: 18px; }
  h1:focus { outline: none; }
  h2 { display: flex; gap: 12px; align-items: center; }
  .fit { justify-self: start; }
</style>
