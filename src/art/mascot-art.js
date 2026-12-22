// tg2 — the eight travel buddies, drawn once as SVG <symbol>s (64×64, a
// tinted disc + a flat face in the illustration palette: --deer, --verm,
// --gold, --roof, --water-ill …). Original characters, no outlines, big
// shapes and one strong colour each so they still read at 16 px (the map
// badge) and look friendly at 160 px (the picker). Light + dark: only the
// disc tint changes (CSS vars below); the faces keep their colours.
// Lazy chunk — lib/mascots.js ensureArt() injects this into <body> once.
const I = "#2B2320"; // eye / nose ink (warm, not pure black)
const W = "#FFFDF7"; // cream white
const eye = (x, y, rx = 3, ry = 3.5) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${I}"/><circle cx="${x + 0.9}" cy="${y - 1.2}" r="1.05" fill="#fff"/>`;
const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2" fill="#F28B82" opacity=".6"/>`;
const disc = (id) => `<circle cx="32" cy="32" r="32" fill="var(--mcb-${id})"/>`;
const ln = (d, c = I, w = 1.8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const sym = (id, body) => `<symbol id="mc-${id}" viewBox="0 0 64 64">${disc(id)}${body}</symbol>`;

const TANUKI = sym("tanuki",
  // ears, leaf on the head (the folk-tale tanuki's disguise leaf)
  `<circle cx="16" cy="18" r="7.5" fill="#5A4636"/><circle cx="48" cy="18" r="7.5" fill="#5A4636"/>` +
  `<circle cx="16.5" cy="18.5" r="3.6" fill="#C9A27E"/><circle cx="47.5" cy="18.5" r="3.6" fill="#C9A27E"/>` +
  `<ellipse cx="32" cy="37" rx="22" ry="19" fill="#A07E5C"/>` +
  `<path d="M32 19c-1-5 1-10 7-12 1 6-2 10-7 12z" fill="#5FA36F"/>` + ln("M32 19c1.5-3 3.5-6 6.5-11", "#3F7F52", 1.2) +
  // the bandit mask — the read-at-16-px feature
  `<ellipse cx="22.5" cy="36" rx="7.6" ry="5.8" transform="rotate(28 22.5 36)" fill="#4A3A2E"/>` +
  `<ellipse cx="41.5" cy="36" rx="7.6" ry="5.8" transform="rotate(-28 41.5 36)" fill="#4A3A2E"/>` +
  `<circle cx="23" cy="35.5" r="2.7" fill="#fff"/><circle cx="41" cy="35.5" r="2.7" fill="#fff"/>` +
  `<circle cx="23.3" cy="35.9" r="1.7" fill="${I}"/><circle cx="40.7" cy="35.9" r="1.7" fill="${I}"/>` +
  `<ellipse cx="32" cy="46" rx="9.5" ry="7.5" fill="#F3E8D6"/>` +
  `<ellipse cx="32" cy="42.6" rx="2.8" ry="2" fill="${I}"/>` + ln("M28.8 46.2q1.6 1.7 3.2 0q1.6 1.7 3.2 0", I, 1.5) +
  blush(17.5, 44) + blush(46.5, 44));

const KITSUNE = sym("kitsune",
  `<path d="M13 31 11 5l19 15z" fill="#E8873A"/><path d="M51 31 53 5 34 20z" fill="#E8873A"/>` +
  `<path d="M15.5 25 14.6 11l9.6 8z" fill="#FFF4E6"/><path d="M48.5 25l.9-14-9.6 8z" fill="#FFF4E6"/>` +
  `<ellipse cx="32" cy="36" rx="21.5" ry="18.5" fill="#E8873A"/>` +
  // white cheeks meeting under the nose
  `<path d="M10.6 37c7-3.6 14.6-.6 21.4 9.4 6.8-10 14.4-13 21.4-9.4-1.4 11-9.6 17.6-21.4 17.6S12 48 10.6 37z" fill="#FFF6EA"/>` +
  // shrine-mask brow marks, happy closed eyes
  `<ellipse cx="23" cy="27.4" rx="2.4" ry="1.4" fill="#D2452F"/><ellipse cx="41" cy="27.4" rx="2.4" ry="1.4" fill="#D2452F"/>` +
  ln("M19.5 35.2q4-4.4 8 0", I, 2.6) + ln("M36.5 35.2q4-4.4 8 0", I, 2.6) +
  `<ellipse cx="32" cy="45.6" rx="2.6" ry="1.9" fill="${I}"/>` + ln("M29.4 48.8q2.6 2.2 5.2 0", I, 1.5) +
  blush(18.5, 42.5) + blush(45.5, 42.5));

const SHIKA = sym("shika",
  ln("M25 17 21 6.5M22.7 11.6l-5.6-2.2", "#8A5A3A", 3) + ln("M39 17l4-10.5M41.3 11.6l5.6-2.2", "#8A5A3A", 3) +
  `<ellipse cx="13" cy="29" rx="9.5" ry="4.6" transform="rotate(-22 13 29)" fill="#C9965E"/>` +
  `<ellipse cx="51" cy="29" rx="9.5" ry="4.6" transform="rotate(22 51 29)" fill="#C9965E"/>` +
  `<ellipse cx="13.6" cy="29.2" rx="5.6" ry="2.3" transform="rotate(-22 13.6 29.2)" fill="#F3D9C0"/>` +
  `<ellipse cx="50.4" cy="29.2" rx="5.6" ry="2.3" transform="rotate(22 50.4 29.2)" fill="#F3D9C0"/>` +
  `<ellipse cx="32" cy="36" rx="16.5" ry="19.5" fill="#C9965E"/>` +
  `<circle cx="27" cy="23" r="1.9" fill="#F6E7D3"/><circle cx="37" cy="23" r="1.9" fill="#F6E7D3"/><circle cx="32" cy="20" r="1.6" fill="#F6E7D3"/>` +
  `<ellipse cx="32" cy="48" rx="10" ry="7.4" fill="#F6E7D3"/>` +
  eye(25, 36.5, 3.1, 3.8) + eye(39, 36.5, 3.1, 3.8) +
  `<ellipse cx="32" cy="45.6" rx="3.2" ry="2.3" fill="${I}"/>` + ln("M29.8 49.6q2.2 1.8 4.4 0", I, 1.5) +
  blush(20.5, 43) + blush(43.5, 43));

const NEKO = sym("neko",
  `<path d="M12.5 29 14 8.5l14.5 9.5z" fill="#E8873A"/><path d="M49.5 29 48 8.5 33.5 18z" fill="#3A3330"/>` +
  `<path d="M15.8 23.4l.6-9.6 7.4 4.8z" fill="#F7B9A8"/><path d="M46.2 23.4l-.6-9.6-7.4 4.8z" fill="#F7B9A8"/>` +
  `<ellipse cx="31" cy="33.5" rx="20.5" ry="17.5" fill="${W}"/>` +
  `<ellipse cx="22" cy="24.5" rx="7" ry="5" fill="#E8873A"/><ellipse cx="40.5" cy="23.5" rx="5" ry="3.4" fill="#3A3330"/>` +
  eye(24, 33.5, 2.8, 3.4) + eye(38, 33.5, 2.8, 3.4) +
  `<path d="M29.4 38.6h3.2l-1.6 1.9z" fill="#E57373"/>` + ln("M28 41.2q1.5 1.6 3 0q1.5 1.6 3 0", I, 1.4) +
  ln("M12 37.5l6 .8M12.5 41l5.6-.6M50 37.5l-6 .8M49.5 41l-5.6-.6", "#C9B8A4", 1.1) +
  blush(18.5, 39.5) + blush(43.5, 39.5) +
  // red collar, gold bell, and the beckoning paw
  `<path d="M13 46.5Q31 55 49 46.5v4.4Q31 59.5 13 50.9z" fill="#D2452F"/>` +
  `<circle cx="31" cy="55" r="4.4" fill="#D9A621"/>` + ln("M28.4 55.6h5.2", "#8A6A12", 1.2) +
  `<ellipse cx="53" cy="39" rx="5.8" ry="7" fill="${W}" stroke="#D9C8B4" stroke-width="1.2"/>` +
  ln("M51 33.6v2.6M55 33.6v2.6", "#D9C8B4", 1.1));

const TSURU = sym("tsuru",
  // white body, black neck, white head with the red crown — a red-crowned crane
  `<path d="M23.5 31C22 40 23 45 24.5 50h12c-1.5-5-1-11 2-19z" fill="#2E3A40"/>` +
  `<path d="M4.4 48Q17 44.5 31 45.5T59.6 48A32 32 0 0 1 4.4 48z" fill="${W}"/>` +
  `<path d="M41 49q9.5-2.4 13.6 3.6-6.6-.6-10.6 3.4z" fill="#2E3A40"/>` +
  `<ellipse cx="31" cy="26" rx="12.5" ry="11" fill="${W}"/>` +
  `<ellipse cx="30" cy="16.6" rx="5.8" ry="3.7" fill="#D2452F"/>` +
  `<path d="M42 24.2 56.5 28 42 30.4z" fill="#C9B07A"/>` +
  eye(36, 25.6, 2.6, 3) + blush(30, 30.5) +
  ln("M17 54c3 1.6 6 2.2 9 2.2", "#D9DDE0", 1.3));

const KAERU = sym("kaeru",
  `<circle cx="19.5" cy="24" r="9.5" fill="#6BB36B"/><circle cx="44.5" cy="24" r="9.5" fill="#6BB36B"/>` +
  `<ellipse cx="32" cy="39" rx="24.5" ry="16.5" fill="#6BB36B"/>` +
  `<ellipse cx="32" cy="47" rx="15.5" ry="7.5" fill="#B9E08F"/>` +
  `<circle cx="19.5" cy="24" r="6.3" fill="#fff"/><circle cx="44.5" cy="24" r="6.3" fill="#fff"/>` +
  `<circle cx="20.6" cy="25" r="3.7" fill="${I}"/><circle cx="45.6" cy="25" r="3.7" fill="${I}"/>` +
  `<circle cx="21.8" cy="23.6" r="1.2" fill="#fff"/><circle cx="46.8" cy="23.6" r="1.2" fill="#fff"/>` +
  `<circle cx="29" cy="34.4" r="1" fill="#2F6B3A"/><circle cx="35" cy="34.4" r="1" fill="#2F6B3A"/>` +
  ln("M20.5 40.5Q32 50 43.5 40.5", I, 2.4) +
  blush(14.5, 41.5) + blush(49.5, 41.5));

const SHIBA = sym("shiba",
  `<path d="M14.5 27Q12 12 19.5 8.5 26 13.5 28.5 20z" fill="#D9893E"/><path d="M49.5 27Q52 12 44.5 8.5 38 13.5 35.5 20z" fill="#D9893E"/>` +
  `<path d="M17 22.5q-.4-7.6 3.2-9.6 3.2 3.6 4.4 7.4z" fill="#F6D9B8"/><path d="M47 22.5q.4-7.6-3.2-9.6-3.2 3.6-4.4 7.4z" fill="#F6D9B8"/>` +
  `<ellipse cx="32" cy="35.5" rx="21.5" ry="18.5" fill="#D9893E"/>` +
  // the white "urajiro" muzzle and the two little eyebrow dots
  `<path d="M12.6 40.5Q15.6 30 26 34.2q6 4 12 0 10.4-4.2 13.4 6.3-1 12.5-19.4 12.5T12.6 40.5z" fill="#FFF6EA"/>` +
  `<ellipse cx="24" cy="27.3" rx="2.5" ry="1.7" fill="#FFF6EA"/><ellipse cx="40" cy="27.3" rx="2.5" ry="1.7" fill="#FFF6EA"/>` +
  eye(24, 33.3, 3, 3.4) + eye(40, 33.3, 3, 3.4) +
  `<ellipse cx="32" cy="40.4" rx="3.3" ry="2.4" fill="${I}"/>` +
  `<path d="M30 45.4q2 6 4 0z" fill="#E86A6A"/>` + ln("M27 43.4q2.5 3 5 0 2.5 3 5 0", I, 1.5) +
  blush(17.5, 42.5) + blush(46.5, 42.5));

const KOI = sym("koi",
  `<circle cx="54.5" cy="17.5" r="2.4" fill="none" stroke="#fff" stroke-width="1.3" opacity=".9"/>` +
  `<circle cx="58.5" cy="11" r="1.5" fill="none" stroke="#fff" stroke-width="1.1" opacity=".9"/>` +
  `<path d="M15 35Q7 22 3 21.5q5 13.5 0 27Q7 48 15 35z" fill="#E2553A"/>` +
  `<path d="M21.5 24.5Q30 14 41 23z" fill="#E2553A"/>` +
  `<ellipse cx="32" cy="35.5" rx="21" ry="13.5" fill="${W}"/>` +
  `<path d="M17 31.5q4-8.6 14-8.4 3 3.6 1.4 7.6-6 3.8-15.4.8z" fill="#E2553A"/>` +
  `<ellipse cx="41.5" cy="26.8" rx="4.4" ry="2.8" fill="#E2553A"/>` +
  `<path d="M31 43q-2.4 8.4-9 8.6 2.4-6.4 9-8.6z" fill="#F4A08A"/>` +
  eye(44, 33.5, 2.8, 3.1) + blush(46, 39) +
  ln("M50.6 38.6q1.6 1.3 2.8 0", I, 1.4) + ln("M50.4 40.4q2 4.6 5.6 4.4", "#C9B8A4", 1.1));

const ALL = [TANUKI, KITSUNE, SHIKA, NEKO, TSURU, KAERU, SHIBA, KOI].join("");

// disc tints: [light, dark]
const TINT = {
  tanuki: ["#D6E7C6", "#2C4330"], kitsune: ["#CFE2F3", "#1F3A55"], shika: ["#E3DAF0", "#372F4E"],
  neko: ["#F7D9E0", "#4A2A36"], tsuru: ["#FAD6C2", "#4C2F22"], kaeru: ["#FBEBA8", "#463E16"],
  shiba: ["#CBE9E4", "#1C3F3A"], koi: ["#9FCDE4", "#1D4560"],
};
const vars = (k) => Object.entries(TINT).map(([id, c]) => `--mcb-${id}:${c[k]}`).join(";");
const CSS =
  `:root{${vars(0)}}` +
  `@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${vars(1)}}}` +
  `:root[data-theme="dark"]{${vars(1)}}`;

// One buddy as a standalone light-tint SVG document (for canvas drawing —
// the postcard; an <img>/Image can't see the page's <symbol>s or CSS vars).
const BY_ID = { tanuki: TANUKI, kitsune: KITSUNE, shika: SHIKA, neko: NEKO, tsuru: TSURU, kaeru: KAERU, shiba: SHIBA, koi: KOI };
export function standaloneSVG(id, size = 144) {
  const s = BY_ID[id];
  if (!s) return null;
  const inner = s.replace(/^<symbol[^>]*>/, "").replace(/<\/symbol>$/, "").split(`var(--mcb-${id})`).join(TINT[id][0]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">${inner}</svg>`;
}

export const MASCOT_SVG =
  `<svg id="mc-defs" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" ` +
  `style="position:absolute;width:0;height:0;overflow:hidden"><style>${CSS}</style>${ALL}</svg>`;
