<svg class="pano" viewBox="0 0 522 200" preserveAspectRatio="xMidYMax slice" role="img"
     aria-label="Tokyo's towers, Mount Fuji with a bullet train, a pagoda, a shrine gate, a castle and a deer">
  <rect width="522" height="200" fill="url(#sc-sky)"/>
  <circle cx="372" cy="52" r="38" fill="url(#sc-glow)"/><circle cx="372" cy="52" r="13" fill="var(--glow)"/>
  <g fill="var(--snow)" opacity="0.7"><ellipse cx="112" cy="60" rx="30" ry="6.5"/><ellipse cx="130" cy="54" rx="16" ry="6.5"/><ellipse cx="462" cy="92" rx="26" ry="5.5"/></g>
  <path d="M0 164Q74 146 155 158T326 150T522 156V200H0Z" fill="var(--hill)"/>
  <use href="#lm-fuji" transform="translate(261,184) scale(1.5)"/>
  <path d="M0 176Q98 168 196 174T392 170T522 174V200H0Z" fill="var(--hill2)"/>
  <use href="#lm-towers" transform="translate(12,184) scale(0.44)"/>
  <use href="#lm-skytree" transform="translate(42,186) scale(0.7)"/>
  <use href="#lm-tokyotower" transform="translate(104,186) scale(0.72)"/>
  
  <g transform="translate(190,172)">
    <path d="M0 4Q0 0 4 0H120Q136 0 146 8L148 10H0Z" fill="var(--snow)"/>
    <rect x="0" y="6" width="142" height="1.6" fill="#1E5FB3"/>
    <g fill="var(--sil)">{#each Array(14) as _, i (i)}<rect x={6 + i * 8} y="2" width="4.6" height="2.6" rx="0.8"/>{/each}</g>
  </g>
  <rect y="184" width="522" height="16" fill="var(--ground)"/>
  <rect x="180" y="182" width="172" height="3" fill="var(--sil2)"/>
  <use href="#lm-pagoda" transform="translate(372,186) scale(1.04)"/>
  <use href="#lm-torii" transform="translate(410,186) scale(0.92)"/>
  <use href="#lm-castle" transform="translate(454,186) scale(0.76)"/>
  <use href="#lm-doe" transform="translate(496,188) scale(0.9)"/>
</svg>
