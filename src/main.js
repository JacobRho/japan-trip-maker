import { keepPage } from "./lib/ui.svelte.js";
keepPage(); // before anything is drawn
import { mount } from "svelte";
import "./fonts/fonts.css";
import "./app.css";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app") });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(() => {});
