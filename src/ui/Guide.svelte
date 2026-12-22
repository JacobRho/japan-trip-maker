<script>
  import { download, pageWith, toast } from "../lib/ui.svelte.js";
</script>

<main class="wrap">
  <p><a href="#/">Back to the start</a></p>
  <h1 tabindex="-1" data-h>Step by step</h1>
  <p>You only need part 1. The rest is there when you want it.</p>

  <section class="card">
    <h2>1. Make your trip</h2>
    <p class="muted">About 5 minutes, on a phone or a computer.</p>
    <ol>
      <li>Press <a href="#/new">Start my trip</a> and answer the questions. You can go back and change any answer.</li>
      <li>For "Where?", press one of the ready-made routes if you don't know Japan. You can change it afterwards.</li>
      <li>At the last question, press "Plan it for me". Your trip opens with every day filled in. If you already have a plan, press "I have my own plan" instead.</li>
    </ol>
    <p>It's saved in the browser you used, and nobody else can see it until you share it. To see it on another device, send yourself the link from part 6. <a href="#/private">More about what's private</a></p>
  </section>

  <section class="card">
    <h2>2. Use a plan you already have</h2>
    <p class="muted">No AI needed.</p>
    <ol>
      <li>At the last question, press "I have my own plan". In a trip you've already made, press "Put in my own plan" at the bottom of Home.</li>
      <li>Copy your plan from wherever it is, such as an email, your notes or a spreadsheet, and paste it into the box.</li>
      <li>Make sure each day starts with its own line, like "Day 1" or "12 Feb". Put each thing on a line below it.</li>
      <li>Press "Put it in my days". If any lines didn't fit, the page shows you which ones.</li>
    </ol>
    <p>You can also open a day and press "Add something" to type things in one by one. If your plan is a photo or a PDF, press "Sort it with AI" and follow part 3.</p>
  </section>

  <section class="card">
    <h2>3. Use a free AI chat (optional)</h2>
    <p class="muted">About 10 minutes. This is easiest on a computer.</p>
    <p>An AI chat is a website where you type a request and it writes back. You'll copy one message there and copy one answer back. The words are written for you.</p>
    <ol>
      <li>In your trip, press "Plan with AI". On the questions, it's one of the choices at the end.</li>
      <li>Press "Copy my request".</li>
      <li>Press ChatGPT, Claude or Gemini. It opens in a new tab. If it asks, make a free account with your email.</li>
      <li>Click the box where you type. Paste with <kbd>Ctrl</kbd> + <kbd>V</kbd> (<kbd>⌘</kbd> + <kbd>V</kbd> on a Mac, or press and hold on a phone), then send it.</li>
      <li>Wait until it stops writing. The answer looks like computer code, which is what you want.</li>
      <li>Press the small copy button at the top corner of the answer.</li>
      <li>Come back to the trip tab, paste it into the box and press "Use this plan".</li>
    </ol>
    <p>If something goes wrong, the page tells you and gives you a message to paste back to the AI. Your old plan is kept, so you can always go back.</p>
  </section>

  <section class="card">
    <h2>4. If you already pay for AI</h2>
    <p>Follow part 3, but choose "I pay for one". The request then asks it to search the web for your dates, so turn on web search or research if you see a button for it.</p>
    <p>You can also attach your flight and hotel confirmations, and it will plan around them. Cover up booking numbers, passport details and card details first.</p>
  </section>

  <section class="card">
    <h2>5. Change things</h2>
    <ul>
      <li>Press "Edit" at the top of your trip. Every day then gets buttons to add, remove, move and rewrite things.</li>
      <li>Press "Add something" on a day for more ideas nearby, or to write your own.</li>
      <li>To change the dates, places or people, press "Change my answers" at the bottom of Home.</li>
    </ul>
  </section>

  <section class="card">
    <h2>6. Share it</h2>
    <ol>
      <li>Press "Share" at the top of your trip, then "Copy the link".</li>
      <li>Paste it into an email or a group chat.</li>
    </ol>
    <p>You don't have to put a website online. The whole trip is inside the link, so it's long. Anyone who has it can see the trip. If you change the trip later, send a new link.</p>
  </section>

  <section class="card">
    <h2>7. Put it on your phone</h2>
    <ul>
      <li><b>iPhone:</b> open your trip and press "Put it on my iPhone" at the bottom of Home. The page that opens shows you each step. Don't skip that button, because an iPhone app can't see trips saved in Safari.</li>
      <li><b>Android:</b> open the link in Chrome, press the three dots, then "Add to Home screen".</li>
    </ul>
    <p>Open it once while you're online. After that the plan still opens without signal, but the Google Maps buttons need internet.</p>
  </section>

  <section class="card">
    <h2>8. Keep a copy, or work offline</h2>
    <ul>
      <li>"Share" has a download of your finished trip as one file. Double-click it on any computer to open it. Phones often refuse to open files like this, so use the link there.</li>
      <li>"Print or save as PDF" is on the same page.</li>
      <li>You can also download this whole trip maker and use it without internet.</li>
    </ul>
    <button class="btn" onclick={() => { download("japan-trip-maker.html", pageWith(null), "text/html"); toast("Downloaded. Double-click the file to open it."); }}>Download the trip maker</button>
  </section>

  <section class="card">
    <h2>9. Your own web address (optional)</h2>
    <p>Most people can skip this, because the link already works. Do it if you want a short address, or a page that's yours and doesn't depend on this website:</p>
    <ol>
      <li>From "Share", download the finished trip.</li>
      <li>Make a new folder, put the file in it and rename the file to <b>index.html</b>.</li>
      <li>Make a free account with a web host that takes uploaded folders, such as Cloudflare Pages or Netlify, and upload the folder.</li>
    </ol>
    <p>Anyone who finds that address can read your trip, so leave out hotel door codes and booking numbers.</p>
  </section>
  <a class="btn main big" href="#/new">Start my trip</a>
</main>

<style>
  .wrap { max-width: 720px; margin: 0 auto; padding: 16px 16px 56px; display: grid; gap: 20px; }
  .card { display: grid; gap: 12px; }
  ol, ul { display: grid; gap: 8px; padding-left: 24px; }
  ol { list-style: decimal; }
  ul { list-style: disc; }
  kbd { font: 500 15px var(--mono); border: 1px solid var(--line); border-radius: 4px; padding: 1px 6px; }
  .btn { justify-self: start; }
</style>
