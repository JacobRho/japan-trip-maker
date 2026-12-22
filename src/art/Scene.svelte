<!-- One picture for every kind of place. Shared shapes and gradients live in ArtDefs.svelte. -->
<script>
  let { name = "temple" } = $props();
  const TUNNEL = [[0.26, 71], [0.34, 73], [0.45, 76], [0.6, 80], [0.8, 86], [1.06, 94], [1.4, 106], [1.86, 122]];
</script>

<div class="illus" aria-hidden="true">
  <svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice">
    {#if name === "shinjuku"}
      <!-- Shin-Okubo: the towers of Shinjuku behind, the green-striped Yamanote line in front -->
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="262" cy="26" r="24" fill="url(#sc-glow)" /><circle cx="262" cy="26" r="9" fill="var(--glow)" />
      <path d="M0 88Q80 80 160 86T320 82V120H0Z" fill="var(--hill)" />
      <use href="#lm-towers" transform="translate(46,92) scale(0.86)" />
      <rect y="92" width="320" height="10" fill="var(--sil2)" />
      <g transform="translate(14,79)">
        <rect width="292" height="13" rx="3" fill="var(--snow)" /><rect y="8" width="292" height="3" fill="#5DB34A" />
        <g fill="var(--sil)">{#each Array(24) as _, i (i)}<rect x={6 + i * 12} y="2.5" width="7" height="4" rx="1" />{/each}</g>
        <path d="M96 0V13M194 0V13" stroke="var(--sil2)" stroke-width="1.2" />
      </g>
      <path d="M0 102H320V120H0Z" fill="var(--ground)" />
      <g fill="var(--snow)" opacity="0.9"><rect x="70" y="106" width="26" height="10" /><rect x="214" y="105" width="30" height="11" /></g>
      <g fill="var(--sil2)"><path d="M66 107L83 100L100 107Z" /><path d="M210 106L229 98L248 106Z" /></g>
    {:else if name === "namba"}
      <!-- Namba at night: neon over the Dotonbori canal, a bridge, reflections -->
      <rect width="320" height="120" fill="url(#sc-night)" />
      <g fill="#fff" opacity="0.6"><circle cx="30" cy="12" r="0.9" /><circle cx="132" cy="9" r="0.9" /><circle cx="292" cy="16" r="0.9" /></g>
      <g fill="#18264A"><rect x="8" y="30" width="44" height="62" /><rect x="262" y="24" width="52" height="68" /><rect x="108" y="40" width="40" height="52" /><rect x="200" y="36" width="56" height="56" /></g>
      <rect x="54" y="44" width="48" height="30" rx="2" fill="#FF4FA3" /><rect x="58" y="48" width="40" height="22" fill="#5E1640" />
      <text x="78" y="64" text-anchor="middle" font-family="Zen Kaku Gothic New, sans-serif" font-size="11" font-weight="900" fill="#FFD1E8">たこ焼</text>
      <rect x="150" y="26" width="46" height="40" rx="2" fill="#FFD54A" /><rect x="154" y="30" width="38" height="32" fill="#7A5A08" />
      <circle cx="173" cy="46" r="10" fill="#FFD54A" opacity="0.8" />
      <rect x="206" y="44" width="44" height="28" rx="2" fill="#4FC3FF" /><rect x="210" y="48" width="36" height="20" fill="#0F4D70" />
      <rect x="20" y="40" width="10" height="44" rx="2" fill="#7CFF8A" opacity="0.9" />
      <rect y="92" width="320" height="28" fill="#0A1224" />
      <g opacity="0.4"><rect x="62" y="96" width="32" height="3" fill="#FF4FA3" /><rect x="66" y="103" width="24" height="3" fill="#FF4FA3" /><rect x="156" y="97" width="34" height="3" fill="#FFD54A" /><rect x="162" y="104" width="22" height="3" fill="#FFD54A" /><rect x="212" y="98" width="30" height="3" fill="#4FC3FF" /></g>
      <path d="M96 92 Q160 74 224 92 L224 96 Q160 80 96 96 Z" fill="#3A3F5C" />
      <path d="M100 86 Q160 70 220 86" stroke="#6A7096" stroke-width="1.4" fill="none" />
    {:else if name === "tower"}
      <!-- Shiodome: glass towers, Tokyo Tower, and Hamarikyu's pond and pines -->
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="56" cy="28" r="22" fill="url(#sc-glow)" /><circle cx="56" cy="28" r="9" fill="var(--glow)" />
      <g fill="var(--sil2)" opacity="0.85"><rect x="196" y="22" width="22" height="80" /><rect x="222" y="34" width="18" height="68" /><rect x="244" y="14" width="26" height="88" /></g>
      <g fill="var(--sky2)" opacity="0.6"><rect x="200" y="26" width="3" height="74" /><rect x="248" y="18" width="3" height="82" /></g>
      <rect x="244" y="44" width="26" height="4" fill="var(--glow)" opacity="0.8" />
      <path d="M0 96Q90 88 170 94T320 92V120H0Z" fill="var(--hill)" />
      <use href="#lm-tokyotower" transform="translate(150,102) scale(0.86)" />
      <path d="M0 102H320V120H0Z" fill="var(--ground)" />
      <ellipse cx="96" cy="110" rx="44" ry="6" fill="var(--water-ill)" />
      <use href="#lm-pine" transform="translate(44,106) scale(1.1)" /><use href="#lm-pine" transform="translate(232,108) scale(1.3)" />
    {:else if name === "kyoto"}
      <!-- Fushimi Inari: the vermilion tunnel under the trees, light at the far end -->
      <rect width="320" height="120" fill="url(#sc-sky)" />
      <path d="M0 120V62Q80 48 160 64T320 60V120Z" fill="var(--hill2)" />
      <path d="M0 0H84Q52 50 62 120H0Z M320 0H236Q268 50 258 120H320Z" fill="var(--roof)" />
      <path d="M0 0H52Q30 44 36 120H0Z M320 0H268Q290 44 284 120H320Z" fill="var(--sil2)" opacity="0.6" />
      <ellipse cx="160" cy="70" rx="44" ry="24" fill="url(#sc-glow)" />
      <path d="M112 120L154 72H166L208 120Z" fill="var(--ground)" />
      {#each TUNNEL as [s, y] (s)}<use href="#lm-torii" transform="translate(160,{y}) scale({s})" />{/each}
    {:else if name === "nara"}
      <!-- Nara: Todai-ji's Great Buddha Hall below the hills, deer in the park -->
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="270" cy="24" r="22" fill="url(#sc-glow)" /><circle cx="270" cy="24" r="9" fill="var(--glow)" />
      <path d="M0 84Q70 52 150 72T320 62V120H0Z" fill="var(--hill)" />
      <path d="M150 90Q230 54 320 70V120H150Z" fill="var(--hill2)" opacity="0.8" />
      <use href="#lm-hall" transform="translate(120,98) scale(1.08)" />
      <path d="M0 98H320V120H0Z" fill="var(--ground)" />
      <path d="M44 100Q42 82 48 70M46 84Q36 76 30 77M47 78Q56 70 62 71" stroke="var(--sil)" stroke-width="1.8" fill="none" stroke-linecap="round" />
      <use href="#lm-doe" transform="translate(206,108) scale(-1.15,1.15)" /><use href="#lm-doe" transform="translate(250,111) scale(0.75)" />
    {:else if name === "miyajima"}
      <!-- Miyajima: the great torii in the sea below forested Mt Misen -->
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="236" cy="38" r="24" fill="url(#sc-glow)" /><circle cx="236" cy="38" r="10" fill="var(--glow)" />
      <path d="M0 74L46 50L80 60L124 34Q150 24 174 46L214 60L250 54L320 72Z" fill="var(--hill2)" />
      <path d="M124 34Q150 24 174 46L160 62Z" fill="var(--hill)" opacity="0.5" />
      <rect y="70" width="320" height="50" fill="url(#sc-water)" />
      <g transform="translate(160,100)">
        <g opacity="0.28" transform="scale(1,-0.5)"><rect x="-17" y="-52" width="5" height="52" fill="var(--verm)" /><rect x="12" y="-52" width="5" height="52" fill="var(--verm)" /></g>
        <g fill="var(--verm)"><rect x="-24" y="-18" width="3" height="18" /><rect x="-11" y="-18" width="3" height="18" /><rect x="8" y="-18" width="3" height="18" /><rect x="21" y="-18" width="3" height="18" />
          <rect x="-24" y="-20" width="16" height="2.4" /><rect x="8" y="-20" width="16" height="2.4" />
          <rect x="-17" y="-52" width="5" height="52" /><rect x="12" y="-52" width="5" height="52" /><rect x="-21" y="-42" width="42" height="4" /><rect x="-23" y="-49" width="46" height="4" /></g>
        <path d="M-28-53Q0-49 28-53L27-48Q0-46-27-48Z" fill="var(--sil)" />
      </g>
      <path d="M26 86H70M98 108H138M196 112H262M234 90H290" stroke="var(--snow)" stroke-width="1.2" opacity="0.5" stroke-linecap="round" />
    {:else if name === "osaka"}
      <!-- Osaka: the castle on its stone walls, the city beyond -->
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="60" cy="30" r="22" fill="url(#sc-glow)" /><circle cx="60" cy="30" r="9" fill="var(--glow)" />
      <g fill="var(--hill)"><rect x="214" y="58" width="16" height="44" /><rect x="234" y="46" width="14" height="56" /><rect x="252" y="64" width="20" height="38" /></g>
      <path d="M0 92Q80 84 160 90T320 88V120H0Z" fill="var(--hill2)" />
      <path d="M116 100L124 88H206L214 100Z" fill="var(--stone)" />
      <use href="#lm-castle" transform="translate(165,90) scale(0.92)" />
      <path d="M0 100H320V120H0Z" fill="var(--ground)" />
      <rect x="96" y="102" width="138" height="5" fill="var(--water-ill)" />
      <use href="#lm-tree" transform="translate(76,104) scale(1.1)" /><use href="#lm-tree" transform="translate(254,104) scale(1.25)" />
    {:else if name === "disney"}
      <!-- an evening harbour: fireworks, a tall ship, a lighthouse -->
      <rect width="320" height="120" fill="url(#sc-night)" />
      <g fill="#fff" opacity="0.8"><circle cx="20" cy="14" r="0.9" /><circle cx="120" cy="10" r="0.9" /><circle cx="296" cy="12" r="0.9" /></g>
      <use href="#lm-burst" transform="translate(96,40) scale(0.9)" color="#FFD54A" /><use href="#lm-burst" transform="translate(180,28) scale(0.65)" color="#FF6FB1" /><use href="#lm-burst" transform="translate(238,48) scale(0.8)" color="#6FD3FF" />
      <g fill="#F1D59A"><rect x="64" y="78" width="14" height="18" /><rect x="80" y="72" width="12" height="24" /><rect x="94" y="80" width="16" height="16" /></g>
      <g fill="#B0573A"><path d="M62 78L71 72L80 78Z" /><path d="M78 72L86 66L94 72Z" /><path d="M92 80L102 74L112 80Z" /></g>
      <path d="M150 96H204L198 102H156Z" fill="#3A2830" /><path d="M166 96V70M182 96V66M196 96V74" stroke="#8A7A6A" stroke-width="1.4" />
      <path d="M244 96Q252 84 262 84Q272 84 278 96Z" fill="#2C2744" /><rect x="258" y="64" width="6" height="20" fill="#F2EEE6" /><rect x="258" y="70" width="6" height="4" fill="#C93A2B" /><rect x="257" y="60" width="8" height="5" fill="#FFE9A8" />
      <rect y="96" width="320" height="24" fill="#0A1224" />
      <g fill="#FFD98A" opacity="0.4"><rect x="70" y="99" width="3" height="12" /><rect x="96" y="100" width="3" height="9" /><rect x="260" y="99" width="3" height="14" /></g>
    {:else if name === "teamlab"}
      <!-- teamLab: drifting orbs of light in a dark room, mirrored on the floor -->
      <rect width="320" height="120" fill="url(#sc-night)" />
      {#each [[88, 44, 22, "#FF4FA3"], [132, 56, 18, "#4FC3FF"], [178, 38, 16, "#7CFF8A"], [222, 58, 20, "#FFD54A"], [262, 36, 13, "#B58CFF"], [58, 26, 10, "#4FC3FF"]] as [x, y, r, c] (x)}
        <circle cx={x} cy={y} r={r * 1.7} fill={c} opacity="0.16" /><circle cx={x} cy={y} r={r} fill={c} opacity="0.55" /><circle cx={x} cy={y} r={r * 0.4} fill="#fff" opacity="0.7" />
        <ellipse cx={x} cy={94 + (94 - y) * 0.36} rx={r * 0.9} ry={r * 0.4} fill={c} opacity="0.2" />
      {/each}
      <rect y="94" width="320" height="2" fill="#fff" opacity="0.15" />
      <g fill="#0A1224"><circle cx="150" cy="88" r="4" /><rect x="146" y="91" width="8" height="12" rx="3" /><circle cx="196" cy="86" r="4.4" /><rect x="191.6" y="89" width="8.8" height="14" rx="3" /></g>
    {:else if name === "skytree"}
      <!-- Asakusa: the pagoda, the gate's great red lantern, Skytree beyond -->
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="270" cy="30" r="22" fill="url(#sc-glow)" /><circle cx="270" cy="30" r="9" fill="var(--glow)" />
      <use href="#lm-skytree" transform="translate(234,102) scale(0.78)" />
      <path d="M0 96Q100 90 200 94T320 92V120H0Z" fill="var(--hill)" />
      <use href="#lm-pagoda" transform="translate(84,102) scale(1.18)" />
      <g transform="translate(160,0)">
        <path d="M-38 70Q0 64 38 70L28 60H-28Z" fill="var(--sil)" />
        <rect x="-32" y="70" width="5" height="32" fill="var(--verm)" /><rect x="27" y="70" width="5" height="32" fill="var(--verm)" /><rect x="-32" y="70" width="64" height="4" fill="var(--verm)" />
        <use href="#lm-lantern" transform="translate(0,104) scale(1.05)" />
      </g>
      <path d="M0 102H320V120H0Z" fill="var(--ground)" />
    {:else if name === "tsukiji"}
      <!-- Tsukiji: a stall's striped awning, lanterns, fish on ice -->
      <rect width="320" height="120" fill="url(#sc-sky)" />
      <rect x="0" y="30" width="320" height="62" fill="var(--sil2)" opacity="0.35" />
      <rect x="92" y="34" width="52" height="18" rx="2" fill="var(--wood)" />
      <text x="118" y="48" text-anchor="middle" font-family="Zen Kaku Gothic New, sans-serif" font-size="13" font-weight="900" fill="var(--snow)">築地</text>
      <g fill="var(--sil)"><circle cx="112" cy="68" r="6" /><rect x="105" y="74" width="14" height="16" rx="5" /><circle cx="214" cy="66" r="6" /><rect x="207" y="72" width="14" height="18" rx="5" /></g>
      <path d="M106 66H118M208 64H220" stroke="var(--snow)" stroke-width="2" />
      <g>{#each Array(10) as _, i (i)}<rect x={i * 32} y="0" width="32" height="26" fill={i % 2 ? "var(--snow)" : "var(--verm)"} /><path d="M{i * 32} 26 Q{i * 32 + 16} 36 {i * 32 + 32} 26Z" fill={i % 2 ? "var(--snow)" : "var(--verm)"} />{/each}</g>
      <use href="#lm-lantern" transform="translate(64,76) scale(0.9)" /><use href="#lm-lantern" transform="translate(160,74)" /><use href="#lm-lantern" transform="translate(256,76) scale(0.9)" />
      <rect y="90" width="320" height="30" fill="var(--wood)" /><rect x="14" y="86" width="292" height="8" rx="2" fill="var(--snow)" />
      <use href="#lm-fish" transform="translate(70,90) scale(1.05)" /><use href="#lm-fish" transform="translate(124,88) scale(0.9)" /><use href="#lm-fish" transform="translate(188,90) scale(1.1)" /><use href="#lm-fish" transform="translate(244,88)" />
    {:else if name === "gardens"}
      <!-- the East Gardens: the moat, the stone walls, a white turret, pines -->
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="272" cy="28" r="22" fill="url(#sc-glow)" /><circle cx="272" cy="28" r="9" fill="var(--glow)" />
      <rect y="78" width="320" height="20" fill="url(#sc-water)" />
      <path d="M40 82Q60 70 64 50H220Q224 70 244 82Z" fill="var(--stone)" />
      <g stroke="var(--sil2)" stroke-width="0.8" opacity="0.55" fill="none">
        <path d="M62 58H222M60 66H226M55 74H232" />
        <path d="M80 50V58M108 50V58M136 50V58M164 50V58M192 50V58M94 58V66M122 58V66M150 58V66M178 58V66M206 58V66M80 66V74M108 66V74M136 66V74M164 66V74M192 66V74M220 66V74" />
      </g>
      <g transform="translate(144,50)">
        <rect x="-24" y="-12" width="48" height="12" fill="var(--snow)" /><path d="M-30-11H30L24-17H-24Z" fill="var(--sil)" />
        <rect x="-17" y="-25" width="34" height="9" fill="var(--snow)" /><path d="M-22-24H22L16-30H-16Z" fill="var(--sil)" />
        <rect x="-11" y="-36" width="22" height="8" fill="var(--snow)" /><path d="M-15-35H15L0-44Z" fill="var(--sil)" />
      </g>
      <path d="M0 96Q160 90 320 96V120H0Z" fill="var(--ground)" />
      <use href="#lm-pine" transform="translate(250,100) scale(1.35)" /><use href="#lm-pine" transform="translate(70,102) scale(1.05)" />
    {:else if name === "temple"}
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="258" cy="28" r="22" fill="url(#sc-glow)" /><circle cx="258" cy="28" r="9" fill="var(--glow)" />
      <path d="M0 80Q60 40 130 66T320 56V120H0Z" fill="var(--hill)" /><path d="M0 92Q90 66 170 84T320 78V120H0Z" fill="var(--hill2)" />
      <use href="#lm-pagoda" transform="translate(206,104) scale(1.5)" /><use href="#lm-torii" transform="translate(110,106) scale(1.25)" />
      <path d="M0 102H320V120H0Z" fill="var(--ground)" /><path d="M96 120L105 102H115L124 120Z" fill="var(--stone)" />
      <use href="#lm-pine" transform="translate(48,106) scale(1.5)" /><use href="#lm-pine" transform="translate(270,107) scale(1.3)" /><use href="#lm-tree" transform="translate(158,106) scale(1)" />
    {:else if name === "harbour"}
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="64" cy="28" r="22" fill="url(#sc-glow)" /><circle cx="64" cy="28" r="9" fill="var(--glow)" />
      <path d="M0 76Q70 44 150 64T320 50V120H0Z" fill="var(--hill)" />
      <g fill="var(--sil2)"><rect x="196" y="44" width="14" height="40" /><rect x="214" y="34" width="18" height="50" /><rect x="236" y="50" width="16" height="34" /><rect x="256" y="40" width="12" height="44" /></g>
      <g fill="var(--verm)"><rect x="84" y="66" width="38" height="18" /><rect x="128" y="66" width="38" height="18" /></g><g fill="var(--sil)"><path d="M80 66L103 56L126 66Z" /><path d="M124 66L147 56L170 66Z" /></g>
      <g fill="var(--glow)"><rect x="90" y="72" width="5" height="6" /><rect x="100" y="72" width="5" height="6" /><rect x="110" y="72" width="5" height="6" /><rect x="134" y="72" width="5" height="6" /><rect x="144" y="72" width="5" height="6" /><rect x="154" y="72" width="5" height="6" /></g>
      <rect y="84" width="320" height="36" fill="url(#sc-water)" />
      <path d="M176 98H226L218 108H184Z" fill="var(--sil)" /><rect x="190" y="90" width="20" height="8" fill="var(--snow)" /><path d="M200 90V72L214 88Z" fill="var(--snow)" />
      <path d="M40 98H84M112 110H150M244 100H290" stroke="var(--snow)" stroke-width="1.4" opacity="0.6" stroke-linecap="round" />
    {:else if name === "fuji"}
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="262" cy="28" r="22" fill="url(#sc-glow)" /><circle cx="262" cy="28" r="9" fill="var(--glow)" />
      <path d="M62 88L132 26Q144 18 156 18H164Q176 18 188 26L258 88Z" fill="var(--fuji)" /><path d="M114 42L132 26Q144 18 156 18H164Q176 18 188 26L206 42L192 50L180 42L168 54L156 43L142 52L130 44Z" fill="var(--snow)" />
      <path d="M0 84Q60 70 130 82T320 76V96H0Z" fill="var(--hill2)" /><rect y="88" width="320" height="32" fill="url(#sc-water)" />
      <path d="M96 92L160 112L224 92Z" fill="var(--fuji)" opacity="0.25" />
      <use href="#lm-torii" transform="translate(96,108) scale(1)" /><path d="M0 110Q60 102 120 112T320 108V120H0Z" fill="var(--ground)" />
      <use href="#lm-pine" transform="translate(284,112) scale(1.6)" /><use href="#lm-pine" transform="translate(36,113) scale(1.3)" />
    {:else if name === "snowcity"}
      <rect width="320" height="120" fill="url(#sc-night)" />
      <path d="M0 82L60 46L96 66L150 34L210 68L256 48L320 78V120H0Z" fill="#2A3C5E" /><path d="M60 46L78 56L62 60L50 54Z M150 34L176 49L156 54L134 44Z M256 48L276 58L258 62L242 55Z" fill="#E9EFF3" />
      <g fill="#16233F"><rect x="54" y="62" width="24" height="40" /><rect x="84" y="50" width="20" height="52" /><rect x="198" y="56" width="26" height="46" /><rect x="230" y="66" width="30" height="36" /></g>
      <g fill="#FFD54A" opacity="0.9"><rect x="59" y="68" width="4" height="5" /><rect x="68" y="78" width="4" height="5" /><rect x="89" y="58" width="4" height="5" /><rect x="96" y="72" width="4" height="5" /><rect x="204" y="64" width="4" height="5" /><rect x="214" y="78" width="4" height="5" /><rect x="238" y="74" width="4" height="5" /><rect x="250" y="84" width="4" height="5" /></g>
      <path d="M150 102V44L156 36L162 44V102Z" fill="#B0573A" /><rect x="146" y="62" width="20" height="6" fill="#E9EFF3" /><circle cx="156" cy="52" r="3.4" fill="#FFE9A8" />
      <path d="M0 100Q80 92 160 99T320 96V120H0Z" fill="#E9EFF3" />
      <g fill="#fff">{#each Array(26) as _, i (i)}<circle cx={(i * 73) % 320} cy={(i * 41) % 92} r={i % 3 ? 1.1 : 1.7} opacity="0.85" />{/each}</g>
    {:else if name === "alps"}
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="56" cy="26" r="22" fill="url(#sc-glow)" /><circle cx="56" cy="26" r="9" fill="var(--glow)" />
      <path d="M0 84L52 40L84 64L134 20L176 58L214 30L264 66L320 44V120H0Z" fill="var(--fuji)" /><path d="M134 20L153 37L140 42L128 36L117 35Z M214 30L232 43L218 48L200 40Z M52 40L68 52L54 54L38 52Z" fill="var(--snow)" />
      <path d="M0 92Q80 74 170 88T320 80V120H0Z" fill="var(--hill2)" /><path d="M0 102H320V120H0Z" fill="var(--ground)" />
      {#each [[98, 1], [160, 1.25], [224, 0.95]] as [x, k] (x)}<g transform="translate({x},106) scale({k})"><path d="M-14 0V-12L0-26L14-12V0Z" fill="var(--wood)" /><path d="M-20-8L0-36L20-8L15-7L0-27L-15-7Z" fill="var(--sil)" /><rect x="-4" y="-8" width="8" height="8" fill="var(--glow)" /></g>{/each}
      <use href="#lm-pine" transform="translate(48,108) scale(1.5)" /><use href="#lm-pine" transform="translate(274,108) scale(1.5)" />
    {:else if name === "beachfield"}
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="258" cy="26" r="22" fill="url(#sc-glow)" /><circle cx="258" cy="26" r="9" fill="var(--glow)" />
      <path d="M0 62L60 38L110 58L170 30L240 60L320 46V120H0Z" fill="var(--fuji)" opacity="0.7" /><path d="M0 74Q90 58 180 70T320 66V120H0Z" fill="var(--hill2)" />
      {#each ["#8E6BBF", "#E9709A", "#F4C542", "#F3F0E8", "#8E6BBF", "#D2452F"] as c, i (i)}<path d="M0 {78 + i * 7}Q160 {68 + i * 7} 320 {78 + i * 7}V120H0Z" fill={c} opacity="0.9" />{/each}
      <use href="#lm-tree" transform="translate(74,80) scale(1.2)" /><use href="#lm-tree" transform="translate(226,79) scale(0.9)" />
    {:else if name === "island"}
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="60" cy="28" r="22" fill="url(#sc-glow)" /><circle cx="60" cy="28" r="9" fill="var(--glow)" />
      <rect y="62" width="320" height="58" fill="url(#sc-water)" /><path d="M0 64Q40 52 84 64Z M250 64Q290 50 320 58V64Z" fill="var(--hill)" />
      <path d="M96 72Q112 40 134 46Q150 50 158 72Z M184 80Q196 52 214 56Q232 60 238 80Z" fill="var(--hill2)" /><path d="M96 72H158L154 78H100Z M184 80H238L234 86H188Z" fill="var(--stone)" />
      <use href="#lm-pine" transform="translate(118,50) scale(0.9)" /><use href="#lm-pine" transform="translate(138,51) scale(0.8)" /><use href="#lm-pine" transform="translate(212,61) scale(0.9)" />
      <path d="M36 100H84L77 109H43Z" fill="var(--verm)" /><path d="M58 100V80L74 98Z" fill="var(--snow)" /><path d="M112 98H158M204 104H262M20 82H56" stroke="var(--snow)" stroke-width="1.4" opacity="0.6" stroke-linecap="round" />
    {:else if name === "onsen"}
      <rect width="320" height="120" fill="url(#sc-night)" /><circle cx="256" cy="24" r="9" fill="#FFE9A8" /><circle cx="256" cy="24" r="20" fill="url(#sc-glow)" />
      <path d="M0 74Q70 34 150 58T320 46V120H0Z" fill="#22355A" />
      <g><rect x="70" y="54" width="86" height="36" fill="#3A2A28" /><path d="M60 56Q113 36 166 56L156 44H70Z" fill="#0A1224" /><rect x="84" y="34" width="58" height="12" fill="#4A3632" /><path d="M76 36Q113 20 150 36L142 27H84Z" fill="#0A1224" />
        <g fill="#FFD98A"><rect x="78" y="62" width="14" height="16" /><rect x="97" y="62" width="14" height="16" /><rect x="116" y="62" width="14" height="16" /><rect x="135" y="62" width="14" height="16" /></g></g>
      <ellipse cx="200" cy="104" rx="104" ry="15" fill="#5E6B72" /><ellipse cx="200" cy="102" rx="94" ry="11" fill="#6FB6C9" />
      <path d="M160 90Q152 80 160 70T160 50M200 88Q192 76 200 64T200 42M240 90Q232 80 240 70T240 52" stroke="#fff" stroke-width="3" opacity="0.5" fill="none" stroke-linecap="round" />
      <use href="#lm-lantern" transform="translate(36,98)" />
    {:else if name === "artisland"}
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="70" cy="26" r="22" fill="url(#sc-glow)" /><circle cx="70" cy="26" r="9" fill="var(--glow)" />
      <path d="M0 66Q60 48 120 64T320 56V80H0Z" fill="var(--hill)" /><rect y="68" width="320" height="52" fill="url(#sc-water)" />
      <path d="M96 104H224L212 112H108Z" fill="var(--stone)" /><path d="M118 104Q114 66 160 62Q206 66 202 104Q160 112 118 104Z" fill="#F2C230" /><path d="M160 62Q154 56 158 48" stroke="#3D5A4F" stroke-width="5" stroke-linecap="round" fill="none" />
      <g fill="#1B1B1B"><circle cx="160" cy="74" r="3.6" /><circle cx="160" cy="86" r="4.6" /><circle cx="160" cy="99" r="4" /><circle cx="140" cy="78" r="3" /><circle cx="136" cy="91" r="4" /><circle cx="180" cy="78" r="3" /><circle cx="184" cy="91" r="4" /><circle cx="124" cy="96" r="2.4" /><circle cx="196" cy="96" r="2.4" /></g>
      <path d="M30 88H72M244 92H296" stroke="var(--snow)" stroke-width="1.4" opacity="0.6" stroke-linecap="round" />
    {:else if name === "yatai"}
      <rect width="320" height="120" fill="url(#sc-night)" /><g fill="#18264A"><rect x="20" y="24" width="38" height="70" /><rect x="70" y="38" width="30" height="56" /><rect x="222" y="30" width="34" height="64" /><rect x="264" y="18" width="40" height="76" /></g>
      <g fill="#FFD54A" opacity="0.7"><rect x="28" y="34" width="5" height="5" /><rect x="42" y="50" width="5" height="5" /><rect x="78" y="48" width="5" height="5" /><rect x="230" y="42" width="5" height="5" /><rect x="272" y="30" width="5" height="5" /><rect x="288" y="48" width="5" height="5" /></g>
      <rect y="100" width="320" height="20" fill="#0A1224" />
      {#each [[108, "#D2452F"], [212, "#1D6DBB"]] as [x, c] (x)}<g transform="translate({x},100)"><ellipse cy="-20" rx="56" ry="34" fill="url(#sc-glow)" /><rect x="-38" y="-20" width="76" height="20" fill="#8A5A3A" /><rect x="-42" y="-24" width="84" height="5" fill="#C99A6A" /><path d="M-44-48H44L38-60H-38Z" fill={c} /><rect x="-42" y="-48" width="3" height="48" fill="#C99A6A" /><rect x="39" y="-48" width="3" height="48" fill="#C99A6A" /><g fill="#F3EEE2"><rect x="-36" y="-48" width="16" height="12" /><rect x="-18" y="-48" width="16" height="12" /><rect x="2" y="-48" width="16" height="12" /><rect x="20" y="-48" width="16" height="12" /></g><g fill="#0A1224"><circle cx="-18" cy="-29" r="5" /><rect x="-24" y="-24" width="12" height="17" rx="4" /><circle cx="14" cy="-28" r="5" /><rect x="8" y="-23" width="12" height="16" rx="4" /></g></g>{/each}
      <use href="#lm-lantern" transform="translate(160,74) scale(0.9)" />
    {:else if name === "beach"}
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="246" cy="26" r="22" fill="url(#sc-glow)" /><circle cx="246" cy="26" r="9" fill="var(--glow)" />
      <rect y="54" width="320" height="42" fill="#3FB3C4" /><rect y="54" width="320" height="12" fill="#2C8FB0" /><path d="M200 56Q236 40 280 56Z" fill="var(--hill2)" />
      <path d="M0 92Q90 80 180 92T320 88V120H0Z" fill="#F1E2BE" /><path d="M0 92Q90 80 180 92T320 88" stroke="#fff" stroke-width="3" fill="none" opacity="0.8" />
      <path d="M92 106Q100 74 88 44" stroke="#8A5A3A" stroke-width="5" fill="none" stroke-linecap="round" /><g stroke="#2F7D55" stroke-width="6" fill="none" stroke-linecap="round"><path d="M88 44Q66 32 48 46" /><path d="M88 44Q72 48 62 62" /><path d="M88 44Q108 30 126 42" /><path d="M88 44Q106 48 114 62" /><path d="M88 44Q86 30 74 24" /></g>
      <g transform="translate(196,106)"><rect x="-1.4" y="-34" width="2.8" height="34" fill="var(--wood)" /><path d="M-26-26Q0-52 26-26Z" fill="var(--verm)" /><path d="M-9-27Q0-52 9-27Z" fill="var(--snow)" /></g>
    {:else if name === "volcano"}
      <rect width="320" height="120" fill="url(#sc-sky)" />
      <path d="M160 34Q150 18 168 12Q176-2 196 6Q214 0 222 14Q240 20 226 30Q206 38 184 32Q172 40 160 34Z" fill="var(--stone)" opacity="0.75" />
      <path d="M66 84L138 36L150 40L162 36L172 40L256 84Z" fill="var(--sil2)" /><path d="M138 36L150 40L162 36L172 40L188 49L172 56L160 50L146 58L126 44Z" fill="var(--sil)" /><path d="M66 84Q160 70 256 84Z" fill="var(--hill2)" />
      <rect y="82" width="320" height="38" fill="url(#sc-water)" /><path d="M60 102H118L110 111H68Z" fill="var(--snow)" /><rect x="76" y="95" width="26" height="7" fill="var(--sil)" /><path d="M150 96H204M210 108H270M20 92H52" stroke="var(--snow)" stroke-width="1.4" opacity="0.6" stroke-linecap="round" />
    {:else if name === "forest"}
      <rect width="320" height="120" fill="var(--hill)" /><circle cx="176" cy="40" r="52" fill="url(#sc-glow)" />
      <g fill="var(--hill2)"><rect x="24" width="14" height="120" /><rect x="66" width="9" height="120" /><rect x="214" width="10" height="120" /><rect x="286" width="14" height="120" /></g>
      <path d="M122 120Q132 84 126 0H162Q158 78 176 120Z" fill="var(--wood)" /><path d="M126 60Q100 54 86 30M160 44Q190 42 206 18" stroke="var(--wood)" stroke-width="9" fill="none" stroke-linecap="round" />
      <path d="M104 120Q116 98 134 98Q152 106 170 98Q186 100 196 120Z" fill="var(--roof)" /><path d="M0 0H320V16Q290 30 262 18Q230 34 200 18Q160 32 128 16Q92 32 60 18Q30 30 0 18Z" fill="var(--roof)" />
      <path d="M0 108Q80 98 160 110T320 104V120H0Z" fill="var(--sil2)" /><use href="#lm-doe" transform="translate(236,110) scale(1.1)" />
    {:else}
      <rect width="320" height="120" fill="url(#sc-sky)" /><circle cx="270" cy="30" r="12" fill="var(--glow)" opacity="0.9" />
      <path d="M0 78H320V120H0Z" fill="var(--water-ill)" />
      <path d="M-10 78L8 44H190L212 78Z" fill="var(--sil2)" /><path d="M30 44V78M72 44V78M114 44V78M156 44V78M20 62H200" stroke="var(--sky2)" stroke-width="1" opacity="0.5" />
      <rect y="88" width="320" height="32" fill="var(--ground)" />
      <use href="#lm-pine" transform="translate(238,92) scale(1.5)" /><use href="#lm-pine" transform="translate(62,92) scale(1.1)" />
    {/if}
  </svg>
</div>
