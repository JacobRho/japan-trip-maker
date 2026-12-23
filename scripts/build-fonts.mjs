// Cuts the fonts down to the characters this app uses and writes src/fonts/fonts.css
// with them inlined. Run after adding new Japanese text: npm run fonts
import { readFileSync, writeFileSync } from "node:fs";
import subsetFont from "subset-font";
import { isCJK, scanChars, rangeString } from "./font-chars.mjs";

const used = scanChars(process.cwd());
const latin = new Set();
for (let c = 0x20; c <= 0x7e; c++) latin.add(c);
for (let c = 0xa0; c <= 0xff; c++) latin.add(c);
for (const c of [...used].filter((c) => c > 0xff && !isCJK(c))) latin.add(c);
for (const c of "āēīōūĀĒĪŌŪ–—‘’“”…•€£¥→←↑↓✓✕") latin.add(c.codePointAt(0));
const jp = new Set([...used].filter(isCJK));
// kana in full, so place names people type in look right too
for (let c = 0x3041; c <= 0x30ff; c++) jp.add(c);

const face = async (family, file, weight, set) => {
  const cps = [...set].sort((a, b) => a - b);
  const buf = await subsetFont(readFileSync(`.font-cache/${file}`), String.fromCodePoint(...cps), { targetFormat: "woff2" });
  console.log(`${family} ${weight} ${(buf.length / 1024).toFixed(1)} KB, ${cps.length} characters`);
  return `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;unicode-range:${rangeString(cps)};src:url(data:font/woff2;base64,${buf.toString("base64")}) format("woff2")}\n`;
};
let css = "/* Zen Kaku Gothic New and IBM Plex Mono, SIL Open Font Licence 1.1. Built by scripts/build-fonts.mjs */\n";
for (const [file, w] of [["Regular", 400], ["Bold", 700], ["Black", 900]]) css += await face("Zen Kaku", `ZenKakuGothicNew-${file}.ttf`, w, latin);
// a family of its own: in "Zen Kaku" its weight range would hide the 700 and 900 above
css += await face("Zen Kaku JP", "ZenKakuGothicNew-Bold.ttf", "400 900", jp);
const mono = new Set([..."0123456789:.,-+/¥ –abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((c) => c.codePointAt(0)));
css += await face("Plex Mono", "IBMPlexMono-Medium.ttf", 500, mono);
writeFileSync("src/fonts/fonts.css", css);
