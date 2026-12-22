// Shared by scripts/build-fonts.mjs (builds the font subsets) and
// scripts/check.mjs (fails when src/ uses a character the subsets lack).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Kana, kanji, CJK punctuation/symbols, full-width forms: the "jp" subset.
export function isCJK(c) {
  return (c >= 0x2e80 && c <= 0x2fdf) || (c >= 0x3000 && c <= 0x33ff) || (c >= 0x3400 && c <= 0x4dbf) ||
    (c >= 0x4e00 && c <= 0x9fff) || (c >= 0xf900 && c <= 0xfaff) || (c >= 0xff00 && c <= 0xffef) ||
    (c >= 0x31f0 && c <= 0x31ff);
}

// Every code point in explorer/src (+ index.html), skipping the generated
// fonts folder itself.
export function scanChars(explorerDir) {
  const files = [join(explorerDir, "index.html")];
  const walk = (d) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) { if (n !== "fonts") walk(p); }
      else if (/\.(svelte|js|mjs|css|json|html)$/.test(n)) files.push(p);
    }
  };
  walk(join(explorerDir, "src"));
  const set = new Set();
  for (const f of files) for (const ch of readFileSync(f, "utf8")) set.add(ch.codePointAt(0));
  return set;
}

// [cp…] (sorted) → "U+20-7E,U+A0-FF,…" (consecutive code points merged)
export function rangeString(cps) {
  const out = [];
  for (let i = 0; i < cps.length; i++) {
    let j = i;
    while (j + 1 < cps.length && cps[j + 1] === cps[j] + 1) j++;
    const a = cps[i].toString(16).toUpperCase();
    out.push(j > i ? `U+${a}-${cps[j].toString(16).toUpperCase()}` : `U+${a}`);
    i = j;
  }
  return out.join(",");
}

// "U+20-7E,U+A0" → Set of code points
export function parseRanges(s) {
  const set = new Set();
  for (const part of (s || "").split(",")) {
    const m = /^U\+([0-9A-F]+)(?:-([0-9A-F]+))?$/i.exec(part.trim());
    if (!m) continue;
    const a = parseInt(m[1], 16), b = m[2] ? parseInt(m[2], 16) : a;
    for (let c = a; c <= b; c++) set.add(c);
  }
  return set;
}
