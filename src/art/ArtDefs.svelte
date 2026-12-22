<!-- Shapes and gradients used by every picture. Rendered once, at the top of the app. -->
<script>
  import Motifs from "./Motifs.svelte";
</script>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <Motifs />
  <defs>
    <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky3)" /><stop offset="1" style="stop-color:var(--sky)" /></linearGradient>
    <linearGradient id="sc-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070D20" /><stop offset="1" style="stop-color:var(--night)" /></linearGradient>
    <radialGradient id="sc-glow"><stop offset="0" style="stop-color:var(--glow);stop-opacity:.6" /><stop offset="1" style="stop-color:var(--glow);stop-opacity:0" /></radialGradient>
    <linearGradient id="sc-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--water-ill)" /><stop offset="1" style="stop-color:var(--sky2)" /></linearGradient>
  </defs>
</svg>
