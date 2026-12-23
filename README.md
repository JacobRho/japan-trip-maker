# Japan Trip Maker

Answer six short questions and get your own Japan trip site: a plan for every day, a map, a to-do list and a link to share. You can also paste in a plan you already have.

**Use it here: https://japan-trip-maker.pages.dev/**

It's free, with no account and nothing to install. Most people only need that link. The rest of this page is for people who want to change the site or run their own.

## How it works

The whole site is one web page. There's no server program and no database behind it.

- **Trips are saved in the visitor's own browser.** The person running the site can't see them.
- **A share link holds the whole trip.** Anyone with the link can see the trip, so treat it like the plan itself.
- **The days come from a built-in guidebook**, a plain text file you can edit. No AI is needed. Visitors can choose to copy a request into their own AI chat and paste the answer back.

## Run it on your computer

You need [Node.js](https://nodejs.org) (the current LTS version is fine). Download this repository with the green **Code** button, then **Download ZIP**, and unzip it. Open a terminal in the folder and run:

```
npm install
npm run dev
```

Then open http://localhost:5210. The page updates as you change files.

## Put your own copy online

This uses a free [Cloudflare](https://www.cloudflare.com) account.

1. Pick a name for your site. In the steps below, use it instead of `my-trip-site`.
2. Put your name in place of `japan-trip-maker` in three files:
   - `package.json`, in the `deploy` line
   - `wrangler.jsonc`, in the `name` line
   - `src/lib/ui.svelte.js`, in the `HOME_URL` line
3. Change the credit at the bottom of `src/ui/Landing.svelte`, which says who made this copy.
4. Run these once:

   ```
   npx wrangler login
   npx wrangler pages project create my-trip-site --production-branch main --force
   ```

   Keep the `--force`. Without it, Cloudflare's tool may set up a different kind of project, with your account name in the address.
5. Publish:

   ```
   npm run deploy
   ```

Cloudflare shows you the address. If your name was already taken, it adds a few letters, so check that `HOME_URL` matches. A new address can take a few minutes to start working. To publish a change later, run `npm run deploy` again.

## Change things

If you don't write code, an AI coding tool can make changes for you. Open this folder in it, ask it to read this file first, and describe what you want.

| File | What it is |
| --- | --- |
| `src/data/guide.txt` | The guidebook: places, things to do, must-sees, seasons and closing days. How to edit it is explained at the top of the file. Run `npm run guide` after changing it. |
| `src/ui/` | The screens. `Landing.svelte` is the front page and `Guide.svelte` is the step-by-step guide. |
| `src/ui/Private.svelte` | Tells visitors what is saved where. Keep it true if you change how trips are saved or sent. |
| `src/ui/Phone.svelte` | Puts a trip on an iPhone. The trip travels in the address, because Home Screen apps can't see Safari's storage. |
| `src/lib/plan.js` | Fills in the days |
| `src/lib/own.js` | Reads a plan someone pastes in, without AI |
| `src/lib/ai.js` | Writes the request for an AI chat and reads its answer |
| `src/lib/trip.js` | The shape of a trip, saving, and share links |
| `src/art/` | The pictures and travel buddies |

- After changing any wording, run `npm run fonts`, so the built-in fonts have every letter they need.
- After adding places, run `npm run streets` to fetch their map detail.

### Check it still works

```
npm run build
npm test
```

The test first plans thousands of trips and checks that nothing is closed, out of season, too late in the day or missing a big sight. Then it clicks through the site like a visitor. On Windows it uses Microsoft Edge. On a Mac or Linux, run `npx playwright install chromium` once first. To test a published site, add its address: `npm test -- https://my-trip-site.pages.dev/`

### Don't lose people's trips

Once people use your copy, their trips are in their browsers and in links they've sent. Keep these the same:

- the site's address
- the names trips are saved under (`jtm:` in `src/lib/trip.js`)
- the short place names at the start of the `@` lines in `guide.txt`

`scripts/saved-v1.json` is a made-up trip saved by the first public version. `scripts/old-links.json` holds two links made by an early version. `npm test` checks that they all still open unchanged, so don't edit them. If you correct a name in `guide.txt`, add the old one to `OLD_NAMES` in `src/lib/guide.js`.

Never put a real trip, booking number or address in this repository.

## Licence and credits

The code is under the [MIT License](LICENSE): use it and change it as you like, and keep the copyright notice. The map data and fonts below keep their own licences.

- Built with a combination of local AI models and Claude. AI can get things wrong, so check anything important before you travel.
- Map detail is © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, under the Open Database License.
- Country outlines are from [Natural Earth](https://www.naturalearthdata.com), through [world-atlas](https://github.com/topojson/world-atlas).
- Map pins come from Wikipedia.
- Fonts are Zen Kaku Gothic New and IBM Plex Mono, under the SIL Open Font License. The licences are in `.font-cache`.
