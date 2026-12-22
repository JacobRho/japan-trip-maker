<script>
  import { store } from "../lib/trip.js";

  const saved = store.get("money", {});
  let cur = $state(saved.cur || "USD"), rate = $state(saved.rate || ""), yen = $state(1000);
  $effect(() => { store.set("money", { cur, rate }); });
  let out = $derived(+rate > 0 && +yen >= 0 ? (+yen / +rate).toLocaleString("en-US", { style: "currency", currency: cur }) : "");
  const CUR = ["USD", "EUR", "GBP", "CAD", "AUD", "NZD", "CHF", "SEK", "INR", "SGD"];
  const SAY = [["Thank you", "Arigatou gozaimasu", "ありがとうございます"], ["Excuse me, or sorry", "Sumimasen", "すみません"], ["This one, please", "Kore, onegaishimasu", "これ、お願いします"], ["Do you speak English?", "Eigo ga hanasemasu ka?", "英語が話せますか？"], ["Where is the toilet?", "Toire wa doko desu ka?", "トイレはどこですか？"], ["The bill, please", "Okaikei, onegaishimasu", "お会計、お願いします"], ["It's delicious", "Oishii desu", "おいしいです"], ["Please help", "Tasukete kudasai", "助けてください"]];
  const canSpeak = "speechSynthesis" in window;
  function speak(t) { const u = new SpeechSynthesisUtterance(t); u.lang = "ja-JP"; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  const TOPICS = [
    ["Money", ["Cards work in most city shops, but carry some cash for small restaurants, shrines and country buses.", "7-Eleven and post office ATMs take most foreign cards and have English menus.", "Nobody tips. The price on the bill is what you pay.", "If a card machine offers to charge you in your own currency, choose yen. It's usually cheaper."]],
    ["Getting around", ["A Suica, PASMO or ICOCA card works on trains and buses in most of Japan. You can add Suica to an iPhone wallet.", "Google Maps gives platform numbers, fares and the best carriage to board.", "On the bullet train, very large suitcases need a seat with luggage space. Book that seat in advance.", "Hotels can send your suitcase to your next hotel, usually overnight. Ask the front desk for takkyubin.", "Most city trains stop around midnight."]],
    ["Eating", ["Many small places have a ticket machine by the door. Pay there first, then hand over the ticket.", "Slurping noodles is fine. Don't pass food from chopsticks to chopsticks or stand them upright in rice.", "Convenience stores have good, cheap breakfasts.", "Fish stock is in many dishes that look vegetarian, so show a translated note if it matters."]],
    ["Manners", ["Take your shoes off where the floor steps up, and in any fitting room or home that asks.", "Keep your voice down on trains and don't take phone calls.", "Bins are rare. Carry your rubbish back to the hotel or a convenience store.", "Ask before photographing people, and don't chase geiko or maiko in Kyoto."]],
    ["Hot spring baths", ["Wash and rinse sitting at the showers before you get in.", "No swimsuits, and keep your small towel out of the water.", "Some baths don't allow tattoos. Check first, or book a private bath."]],
    ["Phones and plugs", ["Buy an eSIM before you leave and switch it on when you land.", "Plugs are the flat two-pin American type, 100 volts. American three-pin plugs need an adapter.", "Download Japanese in Google Translate so the camera works offline."]],
    ["What to pack", ["Shoes that slip on and off easily, already worn in.", "A small towel, because many public toilets have no paper towels.", "Winter: a warm coat and layers, as rooms are warm but temples aren't. Summer: light clothes, a hat and a small umbrella.", "Medicine in its original packet, with the prescription."]],
  ];
</script>

<div class="stack all">
  <h1 tabindex="-1" data-h>Good to know</h1>
  <section class="card stack sos">
    <h2>In an emergency</h2>
    <ul class="stack">
      <li><a href="tel:119"><b>119</b></a><span>Ambulance and fire</span></li>
      <li><a href="tel:110"><b>110</b></a><span>Police</span></li>
      <li><a href="tel:+815038162787"><b>+81 50-3816-2787</b></a><span>Japan Visitor Hotline, in English, day and night</span></li>
    </ul>
    <p>In an earthquake, drop, get under something solid and hold on. Near the sea, go uphill straight afterwards. The free Safety tips app sends alerts in English.</p>
  </section>

  <section class="card stack">
    <h2>What does it cost in my money?</h2>
    <div class="two">
      <label class="field"><span>My money</span><select bind:value={cur}>{#each CUR as c (c)}<option>{c}</option>{/each}</select></label>
      <label class="field"><span>Yen for 1 {cur}</span><input type="number" inputmode="decimal" min="0" step="any" bind:value={rate} /></label>
    </div>
    <a href="https://www.google.com/search?q=1+{cur}+in+JPY" target="_blank" rel="noopener">Look up today's rate</a>
    <label class="field"><span>Price in yen</span><input type="number" inputmode="numeric" min="0" bind:value={yen} /></label>
    <p aria-live="polite">{#if out}About <b class="sum">{out}</b>{:else}Type today's rate to see the answer.{/if}</p>
  </section>

  <section class="card stack">
    <h2>Useful words</h2>
    <ul>{#each SAY as [en, say, ja] (en)}<li class="say"><div><b>{en}</b><br />{say}<br /><span class="ja" lang="ja">{ja}</span></div>{#if canSpeak}<button class="btn sm" onclick={() => speak(ja)} aria-label="Hear {en} in Japanese">Hear it</button>{/if}</li>{/each}</ul>
  </section>

  <section>{#each TOPICS as [t, l] (t)}<details><summary>{t}</summary><ul class="tips">{#each l as x (x)}<li>{x}</li>{/each}</ul></details>{/each}</section>
</div>

<style>
  .all { gap: 20px; }
  h1:focus { outline: none; }
  .sos li { display: flex; flex-wrap: wrap; gap: 0 14px; align-items: baseline; }
  .sos a { font-size: 20px; padding: 4px 0; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .sum { font: 500 24px var(--mono); }
  .say { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px solid var(--line); }
  .ja { font-size: 19px; }
  details { border-top: 1px solid var(--line); }
  summary { padding: 14px 0; font-size: 19px; font-weight: 900; cursor: pointer; }
  .tips { list-style: disc; padding: 0 0 18px 22px; display: grid; gap: 8px; }
</style>
