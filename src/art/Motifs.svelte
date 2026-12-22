<!--
Shared landmark motifs for the place illustrations (copied from source/template.html's
`<defs>` — only the ones the place scenes use). Rendered inside each art component's
`<svg>`; the `<use href="#lm-…">` references resolve against these ids.
-->
<defs>
  <pattern id="win" width="7" height="9" patternUnits="userSpaceOnUse"><rect x="1.6" y="2" width="3" height="4" fill="var(--glow)" opacity="0.8"/></pattern>
  <g id="lm-towers-shape">
    <rect x="0" y="-46" width="24" height="46"/><rect x="28" y="-70" width="20" height="70"/>
    <path d="M52 0V-92L62-100L72-92V0Z"/><path d="M76 0V-92L86-100L96-92V0Z"/>
    <rect x="102" y="-58" width="26" height="58"/><rect x="132" y="-84" width="18" height="84"/>
    <rect x="154" y="-50" width="30" height="50"/><rect x="188" y="-66" width="22" height="66"/><rect x="214" y="-40" width="18" height="40"/>
  </g>
  <g id="lm-towers"><use href="#lm-towers-shape" fill="var(--sil)"/><use href="#lm-towers-shape" fill="url(#win)"/><rect x="141" y="-96" width="1.6" height="12" fill="var(--sil)"/></g>
  <g id="lm-tokyotower">
    <path d="M-15 0L-6-38L-4-62L-1.5-92L-0.8-108L0.8-108L1.5-92L4-62L6-38L15 0Z" fill="var(--verm)"/>
    <path d="M-12-8H12M-9.5-20H9.5M-7.5-30H7.5M-12-8L6.5-38M12-8L-6.5-38M-8-20L5-38M8-20L-5-38" stroke="var(--snow)" stroke-width="0.9" fill="none" opacity="0.8"/>
    <rect x="-10" y="-46" width="20" height="7" fill="var(--snow)"/><rect x="-5.5" y="-68" width="11" height="5" fill="var(--snow)"/>
  </g>
  <g id="lm-skytree">
    <path d="M-9 0L-3.2-48L-2.6-64H2.6L3.2-48L9 0Z" fill="var(--sil2)" />
    <ellipse cx="0" cy="-72" rx="7.5" ry="3.8" fill="var(--sil2)" />
    <ellipse cx="0" cy="-86" rx="4.2" ry="2.6" fill="var(--sil2)" />
    <rect x="-0.9" y="-125" width="1.8" height="40" fill="var(--sil2)" />
    <path d="M-3.4-64L0-72L3.4-64Z" fill="var(--sil2)" />
    <path d="M-5-30H5M-4-45H4" stroke="var(--snow)" stroke-width="0.8" opacity="0.7" />
  </g>
  <g id="lm-castle">
    <path d="M-40 0L-34-14H34L40 0Z" fill="var(--sil2)" />
    <rect x="-27" y="-26" width="54" height="12" fill="var(--snow)" /><path d="M-34-26L-26-34H26L34-26Z" fill="var(--roof)" />
    <rect x="-21" y="-44" width="42" height="10" fill="var(--snow)" /><path d="M-28-44L-20-52H20L28-44Z" fill="var(--roof)" />
    <rect x="-15" y="-60" width="30" height="8" fill="var(--snow)" /><path d="M-22-60L-14-68H14L22-60Z" fill="var(--roof)" />
    <rect x="-9" y="-76" width="18" height="8" fill="var(--snow)" /><path d="M-14-76L0-88L14-76Z" fill="var(--roof)" />
    <rect x="-17" y="-36" width="34" height="2" fill="var(--gold)" /><rect x="-11" y="-53" width="22" height="2" fill="var(--gold)" /><rect x="-6" y="-69" width="12" height="1.6" fill="var(--gold)" />
    <path d="M-2-88L0-94L2-88Z" fill="var(--gold)" />
  </g>
  <g id="lm-torii">
    <rect x="-20" y="-40" width="5" height="40" fill="var(--verm)" /><rect x="15" y="-40" width="5" height="40" fill="var(--verm)" />
    <path d="M-29-45Q0-40 29-45L26-38H-26Z" fill="var(--sil)" /><rect x="-24" y="-38" width="48" height="3" fill="var(--verm)" />
    <rect x="-22" y="-29" width="44" height="3.6" fill="var(--verm)" /><rect x="-2" y="-35" width="4" height="6" fill="var(--verm)" />
  </g>
  <!-- polish: Todai-ji's Great Buddha Hall — stone platform, two roofs, the
       curved gable over the front window, gold horns on the ridge -->
  <g id="lm-hall">
    <rect x="-46" y="-4" width="92" height="4" fill="var(--stone)" />
    <rect x="-36" y="-16" width="72" height="12" fill="var(--snow)" />
    <path d="M-36-16V-4M-24-16V-4M-12-16V-4M12-16V-4M24-16V-4M36-16V-4" stroke="var(--wood)" stroke-width="1.6" />
    <rect x="-6" y="-14" width="12" height="10" fill="var(--wood)" />
    <path d="M-46-14Q0-18 46-14L38-22H-38Z" fill="var(--sil)" />
    <rect x="-29" y="-32" width="58" height="10" fill="var(--snow)" />
    <path d="M-29-32V-22M-15-32V-22M15-32V-22M29-32V-22" stroke="var(--wood)" stroke-width="1.6" />
    <path d="M-9-22Q-4-22-2-26Q0-29 2-26Q4-22 9-22Z" fill="var(--sil)" />
    <path d="M-42-30Q0-35 42-30L24-45H-24Z" fill="var(--sil)" />
    <path d="M-24-45H24" stroke="var(--sil)" stroke-width="2.4" />
    <path d="M-24-45Q-26-51-30-52Q-25-53-21-48Z M24-45Q26-51 30-52Q25-53 21-48Z" fill="var(--gold)" />
  </g>
  <!-- polish: the vermilion storeys now show between the dark roofs (the old
       roofs covered them completely); same frame and size -->
  <g id="lm-pagoda">
    <rect x="-1" y="-66" width="2" height="10" fill="var(--gold)" /><path d="M-2.4-63H2.4M-2.4-60.5H2.4" stroke="var(--gold)" stroke-width="1.2" />
    <g fill="var(--verm)"><rect x="-11" y="-10" width="22" height="10" /><rect x="-9" y="-21" width="18" height="6" /><rect x="-8" y="-32" width="16" height="6" /><rect x="-7" y="-43" width="14" height="6" /><rect x="-6" y="-54" width="12" height="6" /></g>
    <rect x="-3" y="-7" width="6" height="7" fill="var(--sil)" />
    <g fill="var(--sil)"><path d="M-18-10Q0-13 18-10L12-15H-12Z" /><path d="M-16-21Q0-24 16-21L10.5-26H-10.5Z" /><path d="M-14.5-32Q0-35 14.5-32L9.5-37H-9.5Z" /><path d="M-13-43Q0-46 13-43L8.5-48H-8.5Z" /><path d="M-11.5-54Q0-57 11.5-54L7-58.5H-7Z" /></g>
  </g>
  <g id="lm-deer">
    <g fill="var(--deer)"><rect x="-12" y="-16" width="2.8" height="16" /><rect x="-7" y="-16" width="2.8" height="16" /><rect x="6" y="-16" width="2.8" height="16" /><rect x="11" y="-16" width="2.8" height="16" />
    <ellipse cx="0" cy="-19" rx="17" ry="7.5" /><path d="M10-22L18-38L24-35L15-17Z" /><ellipse cx="25" cy="-38" rx="6.5" ry="3.6" transform="rotate(22 25 -38)" /><path d="M-16-22L-20-24L-17-18Z" /></g>
    <path d="M24-42L23-52M23-48L19-51M23-52L27-56M26-42L28-50" stroke="var(--sil)" stroke-width="1.3" fill="none" stroke-linecap="round" />
    <g fill="var(--snow)" opacity="0.85"><circle cx="-6" cy="-22" r="1.3" /><circle cx="0" cy="-19" r="1.3" /><circle cx="6" cy="-23" r="1.3" /><circle cx="-2" cy="-25" r="1.1" /></g>
  </g>
  <!-- polish: a Nara deer in its plain winter coat (no spots, no antlers —
       the bucks' are cut in the autumn); same frame as lm-deer -->
  <g id="lm-doe">
    <g fill="var(--deer)"><rect x="-12" y="-16" width="2.6" height="16" /><rect x="-7" y="-16" width="2.6" height="16" /><rect x="6" y="-16" width="2.6" height="16" /><rect x="11" y="-16" width="2.6" height="16" />
    <ellipse cx="0" cy="-19" rx="16" ry="7" /><path d="M9-22L17-35L23-32L15-17Z" /><ellipse cx="23" cy="-35" rx="6.5" ry="3.4" transform="rotate(20 23 -35)" />
    <ellipse cx="17" cy="-40" rx="3.4" ry="1.6" transform="rotate(-35 17 -40)" /></g>
    <ellipse cx="-14" cy="-19" rx="3" ry="4" fill="var(--snow)" opacity="0.9" />
    <circle cx="23" cy="-36" r="0.9" fill="var(--sil)" />
  </g>
  <g id="lm-burst" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="currentColor">
    <path d="M0-8V-26M0 8V26M-8 0H-26M8 0H26M-6-6L-18-18M6-6L18-18M-6 6L-18 18M6 6L18 18" />
    <circle cx="0" cy="-30" r="2" /><circle cx="0" cy="30" r="2" /><circle cx="-30" cy="0" r="2" /><circle cx="30" cy="0" r="2" /><circle cx="-21" cy="-21" r="2" /><circle cx="21" cy="-21" r="2" /><circle cx="-21" cy="21" r="2" /><circle cx="21" cy="21" r="2" />
  </g>
  <g id="lm-lantern">
    <path d="M0-42V-26" stroke="var(--sil)" stroke-width="1.2" /><rect x="-6" y="-27" width="12" height="3" fill="var(--sil)" />
    <ellipse cx="0" cy="-14" rx="9" ry="12" fill="var(--verm)" /><rect x="-6" y="-4" width="12" height="3" fill="var(--sil)" />
    <path d="M-7-18H7M-8-13H8M-7-8H7" stroke="var(--snow)" stroke-width="0.8" opacity="0.5" />
  </g>
  <g id="lm-pine">
    <rect x="-2" y="-22" width="4" height="22" fill="var(--sil)" />
    <g fill="var(--roof)"><ellipse cx="0" cy="-26" rx="15" ry="6" /><ellipse cx="-9" cy="-17" rx="12" ry="4.5" /><ellipse cx="10" cy="-14" rx="12" ry="4.5" /></g>
  </g>
  <g id="lm-tree"><rect x="-1.5" y="-10" width="3" height="10" fill="var(--sil)" /><circle cx="0" cy="-18" r="11" fill="var(--roof)" /><circle cx="-7" cy="-13" r="7" fill="var(--roof)" /><circle cx="7" cy="-13" r="7" fill="var(--roof)" /></g>
  <g id="lm-fish"><ellipse cx="0" cy="0" rx="13" ry="5" fill="var(--sil2)" /><path d="M12 0L21-6V6Z" fill="var(--sil2)" /><circle cx="-8" cy="-1" r="1.2" fill="var(--snow)" /><path d="M-3-4Q0 0-3 4" stroke="var(--snow)" stroke-width="0.8" fill="none" opacity="0.6" /></g>
  <g id="lm-fuji">
    <path d="M-95 0Q-42-12-15-62Q-8-74 0-75Q8-74 15-62Q42-12 95 0Z" fill="var(--fuji)"/>
    <path d="M-15-62Q-8-74 0-75Q8-74 15-62L10-55L5.5-62L1-54L-3.5-62L-9-54Z" fill="var(--snow)"/>
  </g>
</defs>
