import { tick } from "svelte";
import { encodeTrip } from "./trip.js";

export const ui = $state({ toast: "", paste: "" });
let timer;
export function toast(msg) { ui.toast = msg; clearTimeout(timer); timer = setTimeout(() => (ui.toast = ""), 3200); }

export const go = (hash) => { location.hash = hash; };

export async function toPhone(trip) { const t = JSON.parse(JSON.stringify(trip)); delete t.shared; go("app=" + (await encodeTrip(t))); }

export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* older browsers, or a file on disk */ }
  const a = document.createElement("textarea");
  a.value = text; a.style.cssText = "position:fixed;top:0;opacity:0";
  (document.querySelector("dialog[open]") || document.body).append(a);
  a.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { /* reported below */ }
  a.remove();
  return ok;
}

export function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export const fileName = (s) => (String(s || "").normalize("NFD").replace(/[^\w -]/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "japan-trip").slice(0, 50);

// The page's own source, kept from before anything was drawn. A finished trip is
// this same page with the trip written into it.
let page = "";
export const keepPage = () => { page = "<!doctype html>\n" + document.documentElement.outerHTML; };
export function pageWith(trip) {
  const data = trip ? JSON.stringify(trip).replace(/</g, "\\u003c") : "";
  return page.replace(/(<script type="application\/json" id="trip-data">)[\s\S]*?(<\/script>)/, (_, a, b) => a + data + b);
}
export const bakedData = () => { try { return JSON.parse(document.getElementById("trip-data").textContent); } catch { return null; } };

// opened from an icon on the Home Screen
export const IN_APP = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
export const IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent);
export const HOSTED = location.protocol.startsWith("http");
export const HOME_URL = HOSTED ? location.origin + location.pathname : "https://japan-trip-maker.pages.dev/";

export async function focusHeading() { await tick(); window.scrollTo(0, 0); document.querySelector("[data-h]")?.focus({ preventScroll: true }); }

export const LEG = ["#14793F", "#1D6DBB", "#A8432F", "#6B4FA0", "#0E7490", "#8A6100"];
export function colors(trip) {
  const out = {};
  for (const r of trip.route) if (!out[r.p]) out[r.p] = LEG[Object.keys(out).length % LEG.length];
  return (d) => out[d.base || d.p] || LEG[0];
}
