/* ==========================================================================
   PIP-BOY 3000 Mk IV — prototype data
   All characters, items, quests, broadcasts and map art are original fan-made
   demo content. No Bethesda Softworks assets are bundled.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Square icons (64 × 64) for SPECIAL + perks ---------- */
  const SPECIAL_ICONS = {
    strength: `<g transform="rotate(-42 32 32)" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 32 H54"/><rect x="5" y="21" width="10" height="22" rx="3"/><rect x="15" y="25" width="7" height="14" rx="2"/>
      <rect x="49" y="21" width="10" height="22" rx="3"/><rect x="42" y="25" width="7" height="14" rx="2"/></g>`,
    perception: `<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 32 Q32 8 59 32 Q32 56 5 32 Z"/><circle cx="32" cy="32" r="9.5"/><circle cx="32" cy="32" r="4" fill="currentColor"/></g>`,
    endurance: `<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M32 55 C9 39 7 23 18 16 C25 11 31 15 32 21 C33 15 39 11 46 16 C57 23 55 39 32 55 Z"/>
      <path d="M24 31 H40 M32 23 V39"/></g>`,
    charisma: `<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 10 H55 Q58 10 58 13 V42 Q58 45 55 45 H31 L19 55 V45 H9 Q6 45 6 42 V13 Q6 10 9 10 Z"/>
      <circle cx="22" cy="28" r="2.2" fill="currentColor"/><circle cx="32" cy="28" r="2.2" fill="currentColor"/><circle cx="42" cy="28" r="2.2" fill="currentColor"/></g>`,
    intelligence: `<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">
      <ellipse cx="32" cy="32" rx="27" ry="10.5"/><ellipse cx="32" cy="32" rx="27" ry="10.5" transform="rotate(60 32 32)"/>
      <ellipse cx="32" cy="32" rx="27" ry="10.5" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="3.6" fill="currentColor"/></g>`,
    agility: `<g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M37 5 L14 35 H29 L25 59 L50 26 H35 Z"/><path d="M8 18 H18 M6 28 H14 M44 50 H56 M48 58 H58" opacity=".6" stroke-width="2.6"/></g>`,
    luck: `<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M32 32 C23 24 23 11 32 8 C41 11 41 24 32 32 Z"/><path d="M32 32 C23 24 23 11 32 8 C41 11 41 24 32 32 Z" transform="rotate(90 32 32)"/>
      <path d="M32 32 C23 24 23 11 32 8 C41 11 41 24 32 32 Z" transform="rotate(180 32 32)"/><path d="M32 32 C23 24 23 11 32 8 C41 11 41 24 32 32 Z" transform="rotate(270 32 32)"/>
      <path d="M32 34 Q39 47 30 58" stroke-width="3.4"/><circle cx="32" cy="32" r="2.2" fill="currentColor"/></g>`,
    revolver: `<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 24 H44 V32 H34 L40 54 H28 L22 36 H8 Z"/><circle cx="30" cy="28" r="6"/><path d="M44 25 H58 M48 25 V20 H54 V25 M20 36 Q22 46 32 46"/></g>`,
    key: `<g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="20" cy="22" r="10"/><path d="M27 30 L56 54 M44 45 L50 39 M50 50 L56 44"/><circle cx="20" cy="22" r="2.4" fill="currentColor"/></g>`,
    medcross: `<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="8" y="8" width="48" height="48" rx="9"/><path d="M32 19 V45 M19 32 H45" stroke-width="5"/></g>`,
    fork: `<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 7 V26 Q22 33 29 33 Q36 33 36 26 V7 M29 33 V57 M29 7 V20 M46 7 Q56 16 52 32 V42 H46 V57 M46 32 V7"/></g>`,
    compass: `<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="32" cy="32" r="24"/><path d="M42 22 L36 36 L22 42 L28 28 Z"/><circle cx="32" cy="32" r="2.6" fill="currentColor"/><path d="M32 4 V9 M32 55 V60 M4 32 H9 M55 32 H60"/></g>`
  };

  /* ---------- Map marker icons (24 × 24, currentColor) ---------- */
  const MARKER_ICONS = {
    vault: `<circle cx="12" cy="12" r="4.4"/><path d="M12 2.5 V5.5 M12 18.5 V21.5 M2.5 12 H5.5 M18.5 12 H21.5 M5.3 5.3 L7.4 7.4 M16.6 16.6 L18.7 18.7 M18.7 5.3 L16.6 7.4 M7.4 16.6 L5.3 18.7"/><circle cx="12" cy="12" r="1" fill="currentColor"/>`,
    house: `<path d="M3 11.2 L12 4 L21 11.2 M5.6 9.6 V20 H18.4 V9.6 M9.8 20 V14 H14.2 V20"/>`,
    diamond: `<path d="M12 3 L21 12 L12 21 L3 12 Z"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/>`,
    building: `<path d="M4 21 V9 H10 V21 M10 21 V4 H16 V21 M16 21 V11 H20 V21 M2 21 H22 M6.4 12 H7.8 M6.4 15 H7.8 M12.4 8 H14 M12.4 12 H14 M12.4 16 H14 M17.8 14 H18.6 M17.8 17 H18.6"/>`,
    factory: `<path d="M3 20 V11 L9 14 V11 L15 14 V7 H20 V20 Z M6 17 H8 M11 17 H13 M16 16 H18"/>`,
    relay: `<path d="M12 21 L8.5 6 H15.5 Z M10 14 H14 M9.2 10 H14.8 M5 6 Q2.4 10 5 14 M19 6 Q21.6 10 19 14 M12 3 V6"/>`,
    shield: `<path d="M12 3 L20 6 V11 C20 16 16.4 19.8 12 22 C7.6 19.8 4 16 4 11 V6 Z M8.4 12 L11 14.6 L15.8 9.4"/>`,
    plane: `<path d="M2.5 13.2 L9 11 L13 3.2 H15 L13 11 L20 10 L22 7.8 H23.2 L22.2 12 L23.2 16.2 H22 L20 14 L13 13 L15 20.8 H13 L9 13 L2.5 14.8 Z"/>`,
    fort: `<path d="M4 21 V10 H8 V13 H10.5 V10 H13.5 V13 H16 V10 H20 V21 Z M2 21 H22 M10 21 V16.5 H14 V21 M7 15.5 V17 M17 15.5 V17"/>`,
    train: `<path d="M7 3 H17 Q19.5 3 19.5 5.5 V15 Q19.5 18 16.5 18 H7.5 Q4.5 18 4.5 15 V5.5 Q4.5 3 7 3 Z M4.5 10.5 H19.5 M8 22 L10 18 M16 22 L14 18 M12 6 V10 M8 14.2 H8.8 M15.2 14.2 H16"/>`
  };

  /* ---------- Original Vault Kid mascot (240 × 300) ---------- */
  const MASCOT_SVG = `<svg class="mascot-svg" viewBox="0 0 240 300" role="img" aria-label="Vault Kid mascot giving a thumbs up">
    <ellipse cx="120" cy="288" rx="58" ry="6" class="m-solid-dark" opacity=".45"/>
    <path d="M154 138 C174 138 188 150 188 134 C188 122 186 112 186 104" class="m-arm-outline"/>
    <path d="M154 138 C174 138 188 150 188 134 C188 122 186 112 186 104" class="m-arm-fill"/>
    <path d="M86 138 C62 146 48 166 56 186 C62 198 78 198 92 190" class="m-arm-outline"/>
    <path d="M86 138 C62 146 48 166 56 186 C62 198 78 198 92 190" class="m-arm-fill"/>
    <rect x="111" y="106" width="18" height="32" class="m-light m-dark"/>
    <path d="M94 194 L114 194 L108 264 L88 264 Z" class="m-light m-dark"/>
    <path d="M126 194 L146 194 L152 264 L132 264 Z" class="m-light m-dark"/>
    <path d="M84 260 L112 260 L114 278 Q98 286 78 278 L80 268 Z" class="m-mid m-dark"/>
    <path d="M128 260 L156 260 L160 268 L162 278 Q142 286 126 278 Z" class="m-mid m-dark"/>
    <path d="M82 270 H113 M127 270 H159" class="m-outline" stroke-width="3"/>
    <path d="M84 132 Q120 120 156 132 L146 200 L94 200 Z" class="m-light m-dark"/>
    <path d="M105 129 L120 147 L135 129" class="m-outline"/>
    <path d="M109 131 L120 143 L131 131 Z" class="m-mid"/>
    <path d="M120 148 V189" class="m-outline" stroke-width="2.8"/>
    <text x="140" y="160" text-anchor="middle" class="m-text" transform="rotate(-7 140 160)">111</text>
    <rect x="93" y="188" width="54" height="10" class="m-solid-dark" rx="1.5"/>
    <rect x="113" y="186" width="15" height="14" rx="2.5" class="m-light m-dark" stroke-width="3.2"/>
    <circle cx="94" cy="190" r="10" class="m-light m-dark"/>
    <rect x="176" y="62" width="11" height="28" rx="5.5" class="m-light m-dark"/>
    <circle cx="186" cy="93" r="14.5" class="m-light m-dark"/>
    <path d="M190 89 H199 M190 96 H198 M188 83 Q191 86 191 90" class="m-outline" stroke-width="2.8"/>
    <circle cx="78" cy="80" r="8.5" class="m-light m-dark"/>
    <circle cx="162" cy="80" r="8.5" class="m-light m-dark"/>
    <ellipse cx="120" cy="74" rx="42" ry="44" class="m-light m-dark"/>
    <path d="M82 61 Q76 42 93 36 Q96 21 113 24 Q127 10 143 22 Q161 20 164 39 Q174 48 166 62 Q155 48 141 51 Q127 38 113 48 Q98 43 82 61 Z" class="m-mid m-dark"/>
    <path d="M104 29 Q116 20 128 27" class="m-outline" stroke-width="3"/>
    <path d="M98 63 Q106 58 114 63 M128 63 Q136 58 144 62" class="m-outline" stroke-width="4"/>
    <ellipse cx="106" cy="77" rx="4.2" ry="6.4" class="m-solid-dark"/>
    <circle cx="104.8" cy="74.8" r="1.6" fill="#c9ffdd"/>
    <path d="M131 77 Q138 70 146 77" class="m-outline"/>
    <path d="M121 78 Q125 85 119 88" class="m-outline" stroke-width="3.2"/>
    <path d="M97 92 Q120 112 143 92" class="m-outline"/>
    <path d="M95 90 Q92 95 94 99 M145 90 Q148 95 146 99" class="m-outline" stroke-width="3.4"/>
  </svg>`;

  /* ---------- Item art (160 × 110 line icons) ---------- */
  const ITEM_ICONS = {
    pistol: `<path d="M34 34 H128 V48 H90 V54 H74 L66 86 H42 L50 56 H34 Z" fill="currentColor" fill-opacity=".12"/>
      <rect x="34" y="32" width="94" height="16" rx="2.5"/>
      <path d="M50 56 L66 50 H86 L76 88 H44 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M54 62 L63 58 H81 M50 72 L60 68 M64 58 Q66 74 82 72" stroke-width="2.5"/>
      <path d="M45 36 H54 V44 H45 Z" stroke-width="2.2"/><circle cx="70" cy="42" r="2" fill="currentColor"/>`,
    rifle: `<path d="M8 64 L40 50 H74 V64 H52 L30 78 H10 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M8 64 L40 50 H112 V62 H52 L30 78 H10 Z"/>
      <path d="M112 54 H152 V60 H112" stroke-width="4"/>
      <rect x="68" y="19" width="48" height="11" rx="3"/>
      <path d="M82 30 V42 M102 30 V42 M54 62 Q56 78 74 76" stroke-width="2.6"/><path d="M58 46 H100" stroke-width="2.4"/>`,
    knife: `<path d="M34 62 L116 22 L142 24 L128 44 L46 74 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M34 62 L116 22 L142 24 L128 44 L46 74 Z"/><path d="M44 64 L122 30" stroke-width="2.2"/>
      <path d="M16 70 L42 58 L48 72 L24 86 Z" fill="currentColor" fill-opacity=".2"/><path d="M30 66 L40 74 M34 64 L44 72" stroke-width="2.2"/>`,
    bat: `<path d="M34 82 L112 22 Q130 18 136 34 Q140 50 124 56 L46 96 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M34 82 L112 22 Q130 18 136 34 Q140 50 124 56 L46 96 Z"/>
      <path d="M22 88 L36 78 L48 94 L34 104 Z" fill="currentColor" fill-opacity=".2"/>
      <path d="M112 29 L132 46 M106 35 L126 52 M52 84 L62 96" stroke-width="2.2"/>`,
    molotov: `<path d="M66 46 H94 V76 Q94 92 80 92 Q66 92 66 76 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M66 46 H94 V76 Q94 92 80 92 Q66 92 66 76 Z"/><path d="M72 30 H88 V46 H72 Z"/>
      <path d="M74 30 Q80 16 95 22 Q98 10 110 10 Q110 24 98 30" />
      <path d="M72 66 H88" stroke-width="2.4"/><path d="M74 24 L72 16 M82 22 L82 13 M90 24 L96 15" stroke-width="2.4"/>`,
    mine: `<path d="M42 84 H118 L110 58 H50 Z" fill="currentColor" fill-opacity=".12"/><path d="M42 84 H118 L110 58 H50 Z"/>
      <circle cx="80" cy="70" r="9"/><circle cx="80" cy="70" r="2.5" fill="currentColor"/>
      <path d="M58 58 L50 40 M80 58 V36 M102 58 L110 40 M44 40 L54 46 M80 36 L80 44 M116 40 L106 46" stroke-width="2.8"/>`,
    suit: `<path d="M62 16 L44 28 L24 52 L38 64 L52 48 V94 H72 V64 H88 V94 H108 V48 L122 64 L136 52 L116 28 L98 16 Q80 30 62 16 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M62 16 L44 28 L24 52 L38 64 L52 48 V94 H72 V64 H88 V94 H108 V48 L122 64 L136 52 L116 28 L98 16 Q80 30 62 16 Z"/>
      <path d="M66 20 Q80 32 94 20 M80 32 V58" stroke-width="2.6"/><path d="M54 58 H106 M56 64 H64 M96 64 H104" stroke-width="2.6"/>`,
    armor: `<path d="M52 22 L68 16 Q80 28 92 16 L108 22 L128 42 L114 62 L104 54 V92 H56 V54 L46 62 L32 42 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M52 22 L68 16 Q80 28 92 16 L108 22 L128 42 L114 62 L104 54 V92 H56 V54 L46 62 L32 42 Z"/>
      <path d="M80 28 V90 M56 48 Q80 58 104 48 M64 70 H96" stroke-width="2.4"/>`,
    helmet: `<path d="M46 62 Q46 22 80 22 Q114 22 114 62 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M46 62 Q46 22 80 22 Q114 22 114 62 Z"/>
      <path d="M38 62 H122 V74 H38 Z" fill="currentColor" fill-opacity=".14"/><path d="M38 62 H122 V74 H38 Z"/>
      <path d="M60 42 H100 M80 22 V34" stroke-width="2.6"/>`,
    glasses: `<rect x="28" y="42" width="40" height="26" rx="9" fill="currentColor" fill-opacity=".15"/>
      <rect x="92" y="42" width="40" height="26" rx="9" fill="currentColor" fill-opacity=".15"/>
      <rect x="28" y="42" width="40" height="26" rx="9"/><rect x="92" y="42" width="40" height="26" rx="9"/>
      <path d="M68 50 Q80 42 92 50 M28 48 L10 40 M132 48 L150 40"/>`,
    stimpak: `<g transform="rotate(-32 80 55)">
      <rect x="44" y="44" width="66" height="22" rx="4" fill="currentColor" fill-opacity=".12"/>
      <rect x="44" y="44" width="66" height="22" rx="4"/>
      <path d="M110 50 H134 V60 H110 M134 55 H152 M44 55 H24 M24 45 V65" stroke-width="3"/>
      <path d="M62 44 V50 M74 44 V52 M86 44 V50 M98 44 V52" stroke-width="2.2"/></g>`,
    ivbag: `<path d="M56 32 H104 V76 Q104 94 86 94 H74 Q56 94 56 76 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M56 32 H104 V76 Q104 94 86 94 H74 Q56 94 56 76 Z"/>
      <path d="M80 32 V20 M66 20 H94 M80 46 V72 M67 59 H93" stroke-width="3.2"/>
      <path d="M80 94 V102 Q80 108 68 106" stroke-width="2.6"/>`,
    bottle: `<path d="M68 18 H92 V30 L100 42 V92 Q100 98 94 98 H66 Q60 98 60 92 V42 L68 30 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M68 18 H92 V30 L100 42 V92 Q100 98 94 98 H66 Q60 98 60 92 V42 L68 30 Z"/>
      <rect x="66" y="12" width="28" height="10" rx="2"/><path d="M60 58 H100 M68 72 Q74 68 80 72 Q86 76 92 72" stroke-width="2.6"/>`,
    nuka: `<path d="M70 16 H90 V28 Q104 46 92 60 Q102 78 92 100 H68 Q58 78 68 60 Q56 46 70 28 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M70 16 H90 V28 Q104 46 92 60 Q102 78 92 100 H68 Q58 78 68 60 Q56 46 70 28 Z"/>
      <path d="M68 56 Q80 52 92 56 V72 Q80 68 68 72 Z" fill="currentColor" fill-opacity=".2"/>
      <path d="M68 56 Q80 52 92 56 V72 Q80 68 68 72 Z M70 16 H90 M72 8 H88" stroke-width="2.8"/>`,
    pillbottle: `<rect x="54" y="34" width="52" height="62" rx="6" fill="currentColor" fill-opacity=".12"/>
      <rect x="54" y="34" width="52" height="62" rx="6"/><rect x="50" y="20" width="60" height="14" rx="4"/>
      <path d="M66 56 H94 M66 66 H94 M66 76 H84" stroke-width="2.6"/>`,
    cereal: `<path d="M46 22 L106 16 L114 92 L54 98 Z" fill="currentColor" fill-opacity=".12"/><path d="M46 22 L106 16 L114 92 L54 98 Z"/>
      <path d="M106 16 L118 22 L126 96 L114 92" fill="currentColor" fill-opacity=".08"/><path d="M106 16 L118 22 L126 96 L114 92"/>
      <path d="M60 48 Q80 38 98 48 M60 58 Q80 48 98 58 M64 70 H94" stroke-width="2.6"/><circle cx="74" cy="34" r="4"/>`,
    holotape: `<rect x="42" y="30" width="76" height="50" rx="6" fill="currentColor" fill-opacity=".12"/>
      <rect x="42" y="30" width="76" height="50" rx="6"/>
      <circle cx="62" cy="50" r="9"/><circle cx="98" cy="50" r="9"/>
      <circle cx="62" cy="50" r="2.5" fill="currentColor"/><circle cx="98" cy="50" r="2.5" fill="currentColor"/>
      <path d="M62 66 H98 M66 72 H94" stroke-width="2.6"/>`,
    book: `<path d="M20 34 Q50 24 80 36 Q110 24 140 34 V86 Q110 76 80 88 Q50 76 20 86 Z" fill="currentColor" fill-opacity=".1"/>
      <path d="M20 34 Q50 24 80 36 Q110 24 140 34 V86 Q110 76 80 88 Q50 76 20 86 Z"/>
      <path d="M80 36 V88 M32 46 Q52 40 70 46 M32 58 Q52 52 70 58 M32 70 Q52 64 70 70 M90 46 Q108 40 128 46 M90 58 Q108 52 128 58 M90 70 Q108 64 128 70" stroke-width="2.2"/>`,
    pin: `<path d="M58 24 Q48 24 48 36 V72 Q48 84 60 86 Q72 88 74 76 V40 Q74 30 64 30 Q56 30 56 40 V72 Q56 80 64 80 Q70 80 70 72 V34" stroke-width="4"/>
      <path d="M84 24 Q94 24 94 36 V72 Q94 84 82 86 Q70 88 68 76" stroke-width="2.2" opacity=".55"/>`,
    cash: `<rect x="22" y="36" width="96" height="42" rx="4" transform="rotate(-6 70 57)" fill="currentColor" fill-opacity=".1"/>
      <rect x="22" y="36" width="96" height="42" rx="4" transform="rotate(-6 70 57)"/>
      <rect x="42" y="30" width="96" height="42" rx="4" transform="rotate(5 90 51)" fill="currentColor" fill-opacity=".12"/>
      <rect x="42" y="30" width="96" height="42" rx="4" transform="rotate(5 90 51)"/>
      <circle cx="90" cy="52" r="11" transform="rotate(5 90 51)"/><path d="M52 46 H64 M116 62 H128" stroke-width="2.4"/>`,
    magazine: `<rect x="48" y="14" width="64" height="86" rx="2" fill="currentColor" fill-opacity=".12"/><rect x="48" y="14" width="64" height="86" rx="2"/>
      <path d="M56 24 H104 M56 34 H92 M56 78 H104 M56 86 H88" stroke-width="2.4"/><path d="M58 46 L68 66 L78 52 L88 70 L100 42" stroke-width="3.2"/>`,
    flag: `<path d="M44 14 V98 M44 22 Q74 12 100 26 Q118 34 130 26 V66 Q112 74 96 66 Q72 52 44 62" fill="currentColor" fill-opacity=".12"/>
      <path d="M44 14 V98 M44 22 Q74 12 100 26 Q118 34 130 26 V66 Q112 74 96 66 Q72 52 44 62"/>
      <path d="M56 36 L64 32 L72 40 L80 36 L88 44" stroke-width="2.4"/>`,
    ball: `<circle cx="80" cy="55" r="36" fill="currentColor" fill-opacity=".12"/><circle cx="80" cy="55" r="36"/>
      <path d="M54 34 Q84 54 58 80 M106 34 Q76 54 102 80 M62 26 Q80 44 98 26 M50 62 Q80 58 110 62" stroke-width="2.6"/>
      <path d="M74 30 l6 5 M70 42 l6 5 M70 66 l6 5 M74 78 l6 4 M88 36 l6 4 M88 74 l6 4" stroke-width="2.2"/>`,
    fan: `<circle cx="80" cy="48" r="30" fill="currentColor" fill-opacity=".08"/><circle cx="80" cy="48" r="30"/><circle cx="80" cy="48" r="22" stroke-width="2"/>
      <path d="M80 48 Q74 28 88 26 Q98 30 86 46 M80 48 Q100 46 98 60 Q92 68 82 54 M80 48 Q76 68 64 62 Q58 54 74 50" fill="currentColor" fill-opacity=".16"/>
      <circle cx="80" cy="48" r="5" fill="currentColor"/>
      <path d="M80 78 V90 M58 92 H102 L94 84 H66 Z" fill="currentColor" fill-opacity=".14"/><path d="M80 78 V90 M58 92 H102 L94 84 H66 Z"/>`,
    ducttape: `<circle cx="76" cy="52" r="30" fill="currentColor" fill-opacity=".12"/><circle cx="76" cy="52" r="30"/><circle cx="76" cy="52" r="13"/>
      <path d="M102 66 L136 80 L124 92 L96 78" fill="currentColor" fill-opacity=".14"/><path d="M102 66 L136 80 L124 92 L96 78"/>
      <path d="M110 74 L116 82 M120 78 L126 86 M60 52 H92 M66 40 H86" stroke-width="2.2"/>`,
    brush: `<path d="M30 78 L96 22 Q108 14 118 24 Q126 34 116 44 L42 92 Q28 96 22 88 Q18 84 30 78 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M30 78 L96 22 Q108 14 118 24 Q126 34 116 44 L42 92 Q28 96 22 88 Q18 84 30 78 Z"/>
      <path d="M92 22 L116 46 M84 30 L108 54" stroke-width="2.4"/>
      <path d="M20 60 l-8 8 M30 52 l-8 8 M40 46 l-8 8 M50 40 l-8 8 M60 34 l-8 8 M70 28 l-8 8" stroke-width="2.6"/>`,
    ladle: `<path d="M36 18 L92 64" stroke-width="5"/>
      <path d="M88 60 Q84 46 98 42 Q116 38 126 54 Q134 72 114 80 Q94 86 84 72 Q80 66 90 64" fill="currentColor" fill-opacity=".12"/>
      <path d="M88 60 Q84 46 98 42 Q116 38 126 54 Q134 72 114 80 Q94 86 84 72 Q80 66 90 64"/><circle cx="34" cy="16" r="4"/>`,
    mitt: `<path d="M52 88 V46 Q52 30 66 30 Q74 30 76 38 Q82 22 96 24 Q110 26 110 42 V88 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M52 88 V46 Q52 30 66 30 Q74 30 76 38 Q82 22 96 24 Q110 26 110 42 V88 Z"/>
      <path d="M76 38 V56 M100 28 Q116 36 114 56 M48 74 H114" stroke-width="2.6"/><path d="M56 88 Q80 98 108 88" stroke-width="2.6"/>`,
    paintcan: `<path d="M50 38 H110 V88 Q110 96 102 96 H58 Q50 96 50 88 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M50 38 H110 V88 Q110 96 102 96 H58 Q50 96 50 88 Z"/>
      <ellipse cx="80" cy="38" rx="30" ry="8"/><path d="M66 28 Q56 12 80 10 Q104 12 94 28"/>
      <path d="M50 56 H110 M62 68 H76" stroke-width="2.2"/><path d="M86 18 Q94 26 88 34" stroke-width="4"/>`,
    modsight: `<path d="M48 66 H112 V82 H48 Z" fill="currentColor" fill-opacity=".12"/><path d="M48 66 H112 V82 H48 Z M58 82 V90 M102 82 V90"/>
      <path d="M54 66 V44 Q80 28 106 44 V66" fill="currentColor" fill-opacity=".08"/><path d="M54 66 V44 Q80 28 106 44 V66"/>
      <circle cx="80" cy="50" r="7"/><path d="M62 60 H72 V66 H62 Z" stroke-width="2.2"/>`,
    suppressor: `<rect x="36" y="42" width="84" height="28" rx="14" fill="currentColor" fill-opacity=".12"/>
      <rect x="36" y="42" width="84" height="28" rx="14"/>
      <path d="M120 49 H146 V63 H120 M146 56 H154" stroke-width="3.4"/>
      <path d="M56 42 V70 M70 42 V70 M84 42 V70 M98 42 V70 M112 42 V70" stroke-width="2.2"/>`,
    stock: `<path d="M20 52 L52 34 H82 V50 H60 L36 72 H18 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M20 52 L52 34 H82 V50 H60 L36 72 H18 Z"/>
      <path d="M82 42 H116 V58 H82" stroke-width="3"/><path d="M48 43 L34 54 M56 48 L42 59 M64 42 L50 54" stroke-width="2.2"/>`,
    pocket: `<path d="M52 26 H102 V72 L88 84 L76 76 L64 84 L52 72 Z" fill="currentColor" fill-opacity=".12"/>
      <path d="M52 26 H102 V72 L88 84 L76 76 L64 84 L52 72 Z" stroke-dasharray="4 4"/>
      <path d="M54 34 H100" stroke-width="2.4"/><path d="M66 48 H88 M66 58 H82" stroke-width="2.2"/>`,
    bullet: `<g transform="rotate(-30 80 55)">
      <path d="M56 40 H96 V72 H56 Z" fill="currentColor" fill-opacity=".12"/><path d="M56 40 H96 V72 H56 Z"/>
      <path d="M96 44 Q124 44 124 56 Q124 68 96 68 Z" fill="currentColor" fill-opacity=".14"/><path d="M96 44 Q124 44 124 56 Q124 68 96 68 Z"/>
      <path d="M56 40 V72" stroke-width="3.4"/><path d="M66 46 V66 M76 46 V66" stroke-width="2.2"/></g>`
  };

  /* ---------- Synthesised Commonwealth map (1000 × 560) ---------- */
  const MAP_SVG = `<svg class="map-svg" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="mapGrid" width="62.5" height="56" patternUnits="userSpaceOnUse">
        <path d="M62.5 0 H0 V56" fill="none" stroke="#5dff9a" stroke-opacity=".075" stroke-width="1"/>
      </pattern>
      <filter id="mapRough" x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="4.2" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="mapRoughFine" x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="1" seed="3" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs>

    <rect width="1000" height="560" fill="#020b06"/>
    <rect width="1000" height="560" fill="url(#mapGrid)"/>

    <!-- harbour chop -->
    <g class="m-wave">
      <path d="M828 210 h18 M864 226 h24 M842 250 h16 M886 274 h22 M826 292 h20 M900 316 h18 M862 340 h26 M916 382 h20 M876 400 h22 M934 434 h18 M896 462 h20 M948 498 h22 M900 520 h18 M804 80 h20 M842 104 h16 M872 132 h22 M948 176 h18 M814 42 h16"/>
    </g>

    <!-- land mass -->
    <g filter="url(#mapRough)">
      <path class="m-land" d="M-10 -10 H640 L660 22 L686 38 L678 62 L706 82 L730 104 L722 132 L748 156 L736 180 L764 196 L744 220 L772 244 L790 236 L796 258 L778 276 L810 296 L796 316 L820 334 L812 358 L838 378 L854 402 L850 428 L880 448 L900 486 L924 516 L934 570 L-10 570 Z"/>
      <path class="m-island" d="M852 214 Q872 198 888 216 Q896 236 874 246 Q852 238 852 214 Z"/>
      <path class="m-island" d="M896 286 Q922 274 934 296 Q930 316 906 314 Q890 302 896 286 Z"/>
      <path class="m-island" d="M836 452 Q860 442 870 464 Q862 488 840 480 Q828 466 836 452 Z"/>
      <path class="m-island" d="M946 388 Q968 380 978 398 Q972 420 950 414 Q938 400 946 388 Z"/>
      <path class="m-island" d="M880 122 Q902 112 914 132 Q906 152 884 146 Q872 134 880 122 Z"/>
    </g>
    <path class="m-coast-detail" d="M652 30 L678 46 L672 70 L698 90 L722 112 L714 140 L740 164 L728 188 L756 204 L738 228 L764 252 L782 246 L788 266 L772 284 L802 304 L790 324 L812 342 L806 366 L830 386 L846 410 L844 436 L872 456 L892 492 L916 522 L926 558" filter="url(#mapRough)"/>

    <!-- rivers -->
    <g filter="url(#mapRoughFine)">
      <path class="m-river-bank" d="M-10 322 C80 300 152 332 224 334 C304 336 360 300 438 316 C506 330 548 346 604 346 C658 346 696 330 742 346 C778 358 798 362 820 356"/>
      <path class="m-river" d="M-10 322 C80 300 152 332 224 334 C304 336 360 300 438 316 C506 330 548 346 604 346 C658 346 696 330 742 346 C778 358 798 362 820 356"/>
      <path class="m-river-thin-bank" d="M548 274 C592 254 634 268 674 280 C710 290 738 276 772 286 C790 292 802 296 816 292"/>
      <path class="m-river-thin" d="M548 274 C592 254 634 268 674 280 C710 290 738 276 772 286 C790 292 802 296 816 292"/>
      <ellipse class="m-lake" cx="720" cy="351" rx="34" ry="18"/>
    </g>
    <ellipse class="m-lake" cx="388" cy="262" rx="20" ry="8" transform="rotate(-14 388 262)"/>
    <ellipse class="m-lake" cx="140" cy="416" rx="26" ry="11" transform="rotate(22 140 416)"/>
    <ellipse class="m-lake" cx="604" cy="452" rx="16" ry="7" transform="rotate(-18 604 452)"/>

    <!-- contour lines -->
    <g class="m-contour">
      <path d="M60 190 C110 150 180 160 200 198 C222 240 186 276 140 270 C92 264 40 236 60 190 Z"/>
      <path d="M84 198 C120 172 168 180 178 204 C190 232 166 252 138 248 C106 244 74 226 84 198 Z"/>
      <path d="M270 392 C310 362 382 370 400 408 C414 442 380 474 326 470 C278 466 242 428 270 392 Z"/>
      <path d="M298 402 C326 382 370 388 380 412 C388 434 366 452 332 448 C300 444 280 424 298 402 Z"/>
      <path d="M506 72 C548 50 606 58 618 92 C628 124 590 144 548 136 C508 128 478 100 506 72 Z"/>
      <path d="M528 80 C556 66 594 72 602 94 C608 114 584 128 556 122 C530 116 510 98 528 80 Z"/>
      <path d="M80 480 C128 456 186 470 194 500 C198 524 166 540 118 532 C76 524 48 500 80 480 Z"/>
      <path d="M526 438 C560 418 612 426 626 454 C636 480 606 502 566 496 C530 490 502 462 526 438 Z"/>
      <path d="M188 250 C214 228 254 232 270 254 C280 274 258 292 224 288 C196 284 172 268 188 250 Z"/>
      <path d="M126 510 C156 494 196 500 206 522 C210 540 186 552 154 544 C126 536 104 524 126 510 Z"/>
    </g>

    <!-- city blocks -->
    <g class="m-city">
      <path d="M636 304 H780 M632 316 H786 M630 328 H784 M636 340 H778 M642 352 H772 M652 364 H764"/>
      <path d="M654 294 V370 M670 294 V374 M686 290 V376 M702 290 V378 M718 292 V376 M734 294 V372 M750 296 V370 M766 300 V362"/>
      <path d="M618 226 H680 M614 238 H684 M616 250 H680 M622 262 H674 M628 274 H666"/>
      <path d="M632 220 V280 M646 218 V282 M660 218 V282 M674 222 V278"/>
      <path d="M474 184 H528 M472 196 H532 M474 208 H530 M480 220 H522"/>
      <path d="M488 176 V226 M502 174 V230 M516 178 V226 M530 184 V220"/>
      <path d="M444 270 H504 M440 282 H508 M444 294 H504 M450 306 H498"/>
      <path d="M458 262 V314 M474 258 V316 M490 262 V314"/>
    </g>

    <!-- woodland hatches -->
    <g class="m-hatch">
      <path d="M92 128 l6 10 M102 126 l6 10 M112 128 l6 10 M122 126 l6 10 M132 128 l6 10 M142 126 l6 10 M152 128 l6 10 M162 126 l6 10"/>
      <path d="M208 308 l6 10 M218 306 l6 10 M228 308 l6 10 M238 306 l6 10 M248 308 l6 10 M258 306 l6 10 M268 308 l6 10"/>
      <path d="M546 318 l6 10 M556 316 l6 10 M566 318 l6 10 M576 316 l6 10 M586 318 l6 10 M596 316 l6 10"/>
      <path d="M346 454 l6 10 M356 452 l6 10 M366 454 l6 10 M376 452 l6 10 M386 454 l6 10 M396 452 l6 10 M406 454 l6 10"/>
      <path d="M642 436 l6 10 M652 434 l6 10 M662 436 l6 10 M672 434 l6 10 M682 436 l6 10"/>
      <path d="M220 40 l6 10 M230 38 l6 10 M240 40 l6 10 M250 38 l6 10 M260 40 l6 10"/>
      <path d="M792 392 l6 10 M802 390 l6 10 M812 392 l6 10"/>
    </g>

    <!-- roads -->
    <g class="m-road">
      <path d="M350 155 C382 165 398 176 414 188 S468 196 500 206"/>
      <path d="M500 206 C560 210 618 230 652 254 C670 282 680 300 690 322 C712 328 732 332 752 332"/>
      <path d="M690 322 C700 350 760 390 838 438"/>
      <path d="M652 254 C720 280 800 324 862 364"/>
      <path d="M752 332 C800 336 832 348 862 364"/>
      <path d="M500 206 C542 168 584 138 620 120"/>
      <path d="M500 206 C476 236 470 264 470 292 C466 326 448 352 420 378"/>
      <path d="M470 292 C520 320 580 344 640 352"/>
      <path d="M470 292 C540 308 626 308 690 322"/>
      <path d="M350 155 C330 146 308 134 286 120"/>
      <path d="M350 155 C306 146 260 126 215 100"/>
      <path d="M350 155 C324 188 314 218 310 242"/>
      <path d="M310 242 C330 300 370 348 420 378"/>
      <path d="M414 188 C438 220 456 260 470 292"/>
      <path d="M620 120 C640 166 636 214 652 254"/>
      <path d="M420 378 C480 420 570 400 640 352"/>
      <path d="M640 352 C680 360 716 348 752 332"/>
    </g>
    <g class="m-road m-road--major">
      <path d="M350 155 C382 165 398 176 414 188 S468 196 500 206 C560 210 618 230 652 254 C670 282 680 300 690 322 C712 328 732 332 752 332"/>
      <path d="M690 322 C700 350 760 390 838 438"/>
      <path d="M470 292 C520 320 580 344 640 352 C680 360 716 348 752 332"/>
    </g>

    <!-- map labels -->
    <text x="198" y="58" class="m-label m-label--big">COMMONWEALTH</text>
    <text x="470" y="170" class="m-label">CONCORD</text>
    <text x="616" y="210" class="m-label">CAMBRIDGE</text>
    <text x="696" y="296" class="m-label">BOSTON</text>
    <text x="232" y="362" class="m-label">CHARLES RIVER</text>
    <text x="384" y="286" class="m-label" style="font-size:9px;letter-spacing:1.4px">WALDEN POND</text>
    <text x="662" y="270" class="m-label" style="font-size:9px;letter-spacing:1.4px">MYSTIC R.</text>
    <text x="856" y="196" class="m-label m-label--water" transform="rotate(72 856 196)">BOSTON HARBOR</text>
    <text x="148" y="342" class="m-label" style="font-size:10px">NATICK HILLS</text>
    <text x="286" y="524" class="m-label" style="font-size:10px">SOUTH COMMONWEALTH</text>
    <text x="108" y="168" class="m-label" style="font-size:8px;letter-spacing:1px">EL. 132</text>
    <text x="318" y="462" class="m-label" style="font-size:8px;letter-spacing:1px">EL. 86</text>
    <text x="568" y="116" class="m-label" style="font-size:8px;letter-spacing:1px">EL. 61</text>

    <!-- compass + scale -->
    <g transform="translate(48 68)">
      <circle r="22" class="m-compass"/>
      <path d="M0 -31 V-13 M0 13 V31 M-31 0 H-13 M13 0 H31" class="m-compass"/>
      <path d="M0 -18 L5 0 L0 18 L-5 0 Z" fill="#5dff9a" opacity=".8"/>
      <text x="0" y="-36" text-anchor="middle" class="m-compass-text">N</text>
    </g>
    <g transform="translate(92 34)">
      <path d="M0 0 H78 M0 -4 V4 M39 -3 V3 M78 -4 V4" class="m-compass"/>
      <text x="0" y="17" class="m-label" style="font-size:9px;letter-spacing:1px">0</text>
      <text x="78" y="17" text-anchor="end" class="m-label" style="font-size:9px;letter-spacing:1px">10 KM</text>
    </g>

    <g id="mapWaypoints"></g>
  </svg>`;

  /* ---------- Character / inventory state ---------- */
  const PLAYER = {
    name: 'Albert',
    level: 6,
    xp: 210,
    xpMax: 500,
    hp: 115,
    hpMax: 115,
    ap: 90,
    apMax: 90,
    rads: 12,
    caps: 576,
    carryMax: 120
  };

  const SPECIAL = [
    { key: 'strength', name: 'Strength', value: 4,
      desc: 'Raw physical power. Governs melee damage and how much you can carry before your knees file a complaint.',
      mini: [['MELEE DMG', '+20%'], ['CARRY WT', '+40']] },
    { key: 'perception', name: 'Perception', value: 8,
      desc: 'Situational awareness and a steady aim. Sharpens your accuracy in V.A.T.S. and helps you spot trouble first.',
      mini: [['V.A.T.S. ACC', '+8'], ['NOTICE', '+2']] },
    { key: 'endurance', name: 'Endurance', value: 3,
      desc: 'Stamina and resilience. Raises maximum Hit Points and helps you shrug off radiation and fatigue.',
      mini: [['MAX HP', '+18'], ['RAD RES', '+4']] },
    { key: 'charisma', name: 'Charisma', value: 5,
      desc: 'Charm, nerve and a good clean smile. Improves prices and your odds of talking your way past trouble.',
      mini: [['BUY PRICE', '−8%'], ['SELL PRICE', '+8%']] },
    { key: 'intelligence', name: 'Intelligence', value: 2,
      desc: 'Book smarts and mechanical intuition. Increases XP from clever solutions and unlocks advanced crafting.',
      mini: [['XP GAIN', '+12%'], ['CRAFTING', '+2']] },
    { key: 'agility', name: 'Agility', value: 3,
      desc: 'Quick hands and quicker feet. Adds Action Points and improves your stealth and reload speed.',
      mini: [['ACTION PTS', '+18'], ['STEALTH', '+6']] },
    { key: 'luck', name: 'Luck', value: 3,
      desc: "Fate's favor. Boosts critical hits and improves the odds of finding something useful in the rubble.",
      mini: [['CRIT CHANCE', '+8%'], ['RARE FIND', '+3']] }
  ];

  const PERKS = [
    { id: 'gunslinger', name: 'Gunslinger', icon: 'revolver', rank: 2, max: 5, category: 'COMBAT',
      desc: 'Your knack for one-handed sidearms has turned into a reflex. Pistols draw faster, hit harder and keep their cool in a scrape.',
      effect: 'PISTOL DAMAGE +20% · HIP-FIRE SPREAD −15%', next: 'NEXT RANK: LEVEL 7 · AGILITY 3' },
    { id: 'locksmith', name: 'Locksmith', icon: 'key', rank: 1, max: 4, category: 'UTILITY',
      desc: "You've spent enough time with a bobby pin to hear a lock give up. Novice locks are no obstacle, and safes open a little easier.",
      effect: 'OPEN NOVICE LOCKS · BOBBY PINS LAST 25% LONGER', next: 'NEXT RANK: LEVEL 9 · PERCEPTION 4' },
    { id: 'medic', name: 'Medic', icon: 'medcross', rank: 2, max: 4, category: 'SURVIVAL',
      desc: 'Stimpaks go further in your hands. You get more out of every dose and patch yourself up with practiced calm.',
      effect: 'STIMPAK HEALS +20 HP · RAD AWAY +10%', next: 'NEXT RANK: LEVEL 8 · INTELLIGENCE 2' },
    { id: 'lead-belly', name: 'Lead Belly', icon: 'fork', rank: 1, max: 3, category: 'SURVIVAL',
      desc: 'A cast-iron stomach is a wasteland survival trait. Irradiated food and strange brews bother you less than they should.',
      effect: 'RADIATION FROM FOOD & WATER −25%', next: 'NEXT RANK: LEVEL 11 · ENDURANCE 3' },
    { id: 'lone-wanderer', name: 'Lone Wanderer', icon: 'compass', rank: 1, max: 3, category: 'EXPLORATION',
      desc: 'You work better without an audience. When travelling alone you carry more, shrug off more and line up cleaner shots.',
      effect: 'CARRY WEIGHT +50 · DAMAGE RESISTANCE +15', next: 'NEXT RANK: LEVEL 12 · CHARISMA 3' }
  ];

  /* ---------- Inventory ---------- */
  // slot: weapon | outfit | armor. Effects apply when equipped or used.
  const INVENTORY = [
    // WEAPONS
    { id: 'pistol10', name: '10mm Pistol', cat: 'WEAPONS', icon: 'pistol', qty: 1, weight: 3.5, value: 225, slot: 'weapon', equipped: true,
      condition: 78, dmg: 18, firerate: 46, range: 82, accuracy: 66, ammoId: 'ammo10mm', ammoName: '10mm Round',
      components: [['Gears', 2], ['Screw', 3], ['Steel', 4]],
      tagline: 'Reliable pre-War sidearm' },
    { id: 'piperifle', name: 'Pipe Rifle', cat: 'WEAPONS', icon: 'rifle', qty: 1, weight: 3.0, value: 75, slot: 'weapon', equipped: false,
      condition: 62, dmg: 22, firerate: 24, range: 68, accuracy: 55, ammoId: 'ammo308', ammoName: '.308 Round',
      components: [['Wood', 2], ['Steel', 3], ['Screw', 2]],
      tagline: 'A rifle built from plumbing and optimism' },
    { id: 'combatknife', name: 'Combat Knife', cat: 'WEAPONS', icon: 'knife', qty: 1, weight: 1.0, value: 50, slot: 'weapon', equipped: false,
      condition: 71, dmg: 12, firerate: 75, range: 12, accuracy: 88, ammoId: null, ammoName: 'Melee',
      components: [['Steel', 2], ['Leather', 1]],
      tagline: 'Quiet, dependable, never needs reloading' },
    { id: 'baseballbat', name: 'Baseball Bat', cat: 'WEAPONS', icon: 'bat', qty: 1, weight: 2.5, value: 25, slot: 'weapon', equipped: false,
      condition: 58, dmg: 14, firerate: 38, range: 10, accuracy: 84, ammoId: null, ammoName: 'Melee',
      components: [['Wood', 3], ['Leather', 2]],
      tagline: 'Signed by a player nobody remembers' },
    { id: 'molotov', name: 'Molotov Cocktail', cat: 'WEAPONS', icon: 'molotov', qty: 2, weight: 0.5, value: 20, slot: null, equipped: false,
      condition: 100, dmg: 50, firerate: 20, range: 25, accuracy: 45, ammoId: null, ammoName: 'Thrown',
      components: [['Adhesive', 1], ['Cloth', 1], ['Oil', 1]],
      tagline: 'Handle with enthusiasm' },
    { id: 'fragmine', name: 'Fragmentation Mine', cat: 'WEAPONS', icon: 'mine', qty: 1, weight: 0.5, value: 50, slot: null, equipped: false,
      condition: 100, dmg: 100, firerate: 5, range: 8, accuracy: 70, ammoId: null, ammoName: 'Placed',
      components: [['Gears', 1], ['Steel', 2], ['Oil', 2]],
      tagline: 'A firm step is not recommended' },

    // APPAREL
    { id: 'vaultsuit', name: 'Vault 111 Jumpsuit', cat: 'APPAREL', icon: 'suit', qty: 1, weight: 1.0, value: 60, slot: 'outfit', equipped: true,
      condition: 84, res: { dmg: 2, energy: 2, rad: 10 }, components: [['Leather', 2], ['Cloth', 3]],
      tagline: 'Issued on the day everything froze' },
    { id: 'leatherchest', name: 'Leather Chest Piece', cat: 'APPAREL', icon: 'armor', qty: 1, weight: 4.2, value: 45, slot: 'armor', equipped: true,
      condition: 68, res: { dmg: 12, energy: 4, rad: 0 }, components: [['Leather', 4], ['Steel', 1]],
      tagline: 'Scuffed, stitched and still holding' },
    { id: 'metalhelmet', name: 'Metal Helmet', cat: 'APPAREL', icon: 'helmet', qty: 1, weight: 3.1, value: 60, slot: 'armor', equipped: false,
      condition: 55, res: { dmg: 16, energy: 5, rad: 0 }, components: [['Steel', 5], ['Leather', 1]],
      tagline: 'Heavy, loud and reassuring' },
    { id: 'roadleathers', name: 'Road Leathers', cat: 'APPAREL', icon: 'suit', qty: 1, weight: 2.0, value: 18, slot: 'outfit', equipped: false,
      condition: 64, res: { dmg: 6, energy: 2, rad: 2 }, components: [['Leather', 3], ['Cloth', 2]],
      tagline: 'Broken in by somebody with stories' },
    { id: 'sunglasses', name: 'Patrolman Sunglasses', cat: 'APPAREL', icon: 'glasses', qty: 1, weight: 0.2, value: 12, slot: null, equipped: false,
      condition: 88, res: { dmg: 0, energy: 0, rad: 1 }, components: [['Plastic', 2], ['Glass', 1]],
      tagline: 'Cooler than they are useful' },

    // AID
    { id: 'stimpak', name: 'Stimpak', cat: 'AID', icon: 'stimpak', qty: 3, weight: 0, value: 48, slot: null, equipped: false,
      condition: 100, effect: { hp: 35 }, components: [['Adhesive', 1], ['Steel', 1]],
      tagline: 'Auto-injector. Press firmly.' },
    { id: 'radaway', name: 'RadAway', cat: 'AID', icon: 'ivbag', qty: 2, weight: 0, value: 32, slot: null, equipped: false,
      condition: 100, effect: { rads: -8 }, components: [['Plastic', 1], ['Chemicals', 2]],
      tagline: 'Flushes radiation, leaves you queasy' },
    { id: 'radx', name: 'Rad-X', cat: 'AID', icon: 'pillbottle', qty: 1, weight: 0, value: 40, slot: null, equipped: false,
      condition: 100, effect: { rads: -4 }, components: [['Chemicals', 2]],
      tagline: 'Temporary radiation resistance in a tablet' },
    { id: 'water', name: 'Purified Water', cat: 'AID', icon: 'bottle', qty: 2, weight: 1.0, value: 20, slot: null, equipped: false,
      condition: 100, effect: { hp: 10 }, components: [],
      tagline: 'Clean, cold and worth every cap' },
    { id: 'nukacola', name: 'Nuka-Cola', cat: 'AID', icon: 'nuka', qty: 2, weight: 1.0, value: 20, slot: null, equipped: false,
      condition: 100, effect: { ap: 15 }, components: [],
      tagline: 'The taste that refreshes the wasteland' },
    { id: 'sugarbombs', name: 'Sugar Bombs', cat: 'AID', icon: 'cereal', qty: 1, weight: 0.5, value: 8, slot: null, equipped: false,
      condition: 100, effect: { hp: 5, ap: 10 }, components: [],
      tagline: 'Part of a complete radioactive breakfast' },

    // MISC
    { id: 'holotape', name: 'Vault 111 Holotape', cat: 'MISC', icon: 'holotape', qty: 1, weight: 0, value: 0, slot: null, equipped: false,
      condition: 100, note: 'Overseer’s last log. The playback is mostly silence and a door alarm.', components: [],
      tagline: 'Playback available in the Data tab' },
    { id: 'overduebook', name: 'Overdue Book', cat: 'MISC', icon: 'book', qty: 1, weight: 1.0, value: 0, slot: null, equipped: false,
      condition: 100, note: '“Modern Plumbing for the Post-War Home.” 213 years overdue.', components: [],
      tagline: 'Return to any public library. Good luck.' },
    { id: 'bobbypin', name: 'Bobby Pin', cat: 'MISC', icon: 'pin', qty: 8, weight: 0, value: 1, slot: null, equipped: false,
      condition: 100, note: 'A small loop of spring steel. It opens doors, if you are patient.', components: [],
      tagline: 'The wasteland’s universal key' },
    { id: 'prewarmoney', name: 'Pre-War Money', cat: 'MISC', icon: 'cash', qty: 12, weight: 0, value: 5, slot: null, equipped: false,
      condition: 100, note: 'Crisp, useless and strangely reassuring.', components: [],
      tagline: 'Worth more as kindling, probably' },
    { id: 'hotrodder', name: 'Hot Rodder Magazine', cat: 'MISC', icon: 'magazine', qty: 1, weight: 0, value: 100, slot: null, equipped: false,
      condition: 100, note: 'Issue #3. Unlocks a new paint scheme for power armor at any workbench.', components: [],
      tagline: 'Cover story: “Ten Tonnes of Chrome”' },
    { id: 'trifoldflag', name: 'Trifold Flag', cat: 'MISC', icon: 'flag', qty: 1, weight: 0.2, value: 0, slot: null, equipped: false,
      condition: 100, note: 'Thirteen stripes and a circle of stars. The creases have gone soft with age.', components: [],
      tagline: 'Folded with care, long ago' },

    // JUNK
    { id: 'baseball', name: 'Baseball', cat: 'JUNK', icon: 'ball', qty: 1, weight: 0.5, value: 4, slot: null, equipped: false,
      condition: 100, components: [['Cork', 2], ['Leather', 1]], tagline: 'Stitched leather and cork' },
    { id: 'deskfan', name: 'Desk Fan', cat: 'JUNK', icon: 'fan', qty: 1, weight: 2.0, value: 12, slot: null, equipped: false,
      condition: 100, components: [['Gears', 2], ['Screw', 2], ['Steel', 3]], tagline: 'Still spins if you ask nicely' },
    { id: 'ducttape', name: 'Duct Tape', cat: 'JUNK', icon: 'ducttape', qty: 2, weight: 0.1, value: 1, slot: null, equipped: false,
      condition: 100, components: [['Adhesive', 2], ['Rubber', 1]], tagline: 'Half a roll. Never enough.' },
    { id: 'hairbrush', name: 'Fancy Hairbrush', cat: 'JUNK', icon: 'brush', qty: 2, weight: 0.3, value: 2, slot: null, equipped: false,
      condition: 100, components: [['Plastic', 2], ['Rubber', 1]], tagline: 'Silver-plated, mostly' },
    { id: 'ladle', name: 'Ladle', cat: 'JUNK', icon: 'ladle', qty: 1, weight: 0.5, value: 3, slot: null, equipped: false,
      condition: 100, components: [['Steel', 2]], tagline: 'For soup, stew and desperate measures' },
    { id: 'ovenmitt', name: 'Oven Mitt', cat: 'JUNK', icon: 'mitt', qty: 1, weight: 0.2, value: 1, slot: null, equipped: false,
      condition: 100, components: [['Cloth', 2], ['Plastic', 1]], tagline: 'One previous owner. Probably.' },
    { id: 'paintcan', name: 'Paint Can', cat: 'JUNK', icon: 'paintcan', qty: 1, weight: 4.0, value: 10, slot: null, equipped: false,
      condition: 100, components: [['Oil', 2], ['Steel', 2]], tagline: 'Three-quarters full of “Institutional Green”' },
    { id: 'tincan', name: 'Tin Can', cat: 'JUNK', icon: 'paintcan', qty: 3, weight: 0.1, value: 1, slot: null, equipped: false,
      condition: 100, components: [['Steel', 2]], tagline: 'Dented, empty, faintly tomato-scented' },

    // MODS
    { id: 'reflexsight', name: 'Reflex Sight', cat: 'MODS', icon: 'modsight', qty: 1, weight: 0.5, value: 40, slot: null, equipped: false,
      condition: 100, applies: '10mm Pistol · Pipe Rifle', components: [['Glass', 1], ['Screw', 2], ['Steel', 1]],
      tagline: 'Better target acquisition while aiming' },
    { id: 'suppressor', name: 'Suppressor', cat: 'MODS', icon: 'suppressor', qty: 1, weight: 0.8, value: 70, slot: null, equipped: false,
      condition: 100, applies: '10mm Pistol · Pipe Rifle', components: [['Adhesive', 2], ['Aluminum', 2], ['Screw', 2]],
      tagline: 'Quieter shots, slightly less punch' },
    { id: 'standardstock', name: 'Standard Stock', cat: 'MODS', icon: 'stock', qty: 1, weight: 1.0, value: 25, slot: null, equipped: false,
      condition: 100, applies: 'Pipe Rifle', components: [['Adhesive', 1], ['Screw', 2], ['Wood', 2]],
      tagline: 'Steadier aim, heavier carry' },
    { id: 'pocketedleather', name: 'Pocketed Leather', cat: 'MODS', icon: 'pocket', qty: 1, weight: 0.3, value: 20, slot: null, equipped: false,
      condition: 100, applies: 'Leather Chest Piece', components: [['Adhesive', 2], ['Cloth', 2], ['Leather', 1]],
      tagline: 'Adds 10 carry weight to armor' },

    // AMMO
    { id: 'ammo10mm', name: '10mm Round', cat: 'AMMO', icon: 'bullet', qty: 54, weight: 0, value: 1, slot: null, equipped: false,
      condition: 100, components: [], tagline: 'Common sidearm ammunition' },
    { id: 'ammo308', name: '.308 Round', cat: 'AMMO', icon: 'bullet', qty: 18, weight: 0, value: 3, slot: null, equipped: false,
      condition: 100, components: [], tagline: 'Full-power rifle cartridge' },
    { id: 'ammo38', name: '.38 Round', cat: 'AMMO', icon: 'bullet', qty: 32, weight: 0, value: 1, slot: null, equipped: false,
      condition: 100, components: [], tagline: 'Small, plentiful revolver ammunition' },
    { id: 'ammo556', name: '5.56 Round', cat: 'AMMO', icon: 'bullet', qty: 42, weight: 0, value: 2, slot: null, equipped: false,
      condition: 100, components: [], tagline: 'Light rifle cartridge' },
    { id: 'fusioncell', name: 'Fusion Cell', cat: 'AMMO', icon: 'suppressor', qty: 11, weight: 0, value: 4, slot: null, equipped: false,
      condition: 100, components: [], tagline: 'Energy weapon charge cell' }
  ];

  /* ---------- Quests, settlements, stats ---------- */
  const QUESTS = [
    { id: 'out-of-time', name: 'Out of Time', status: 'COMPLETED', giver: 'Codsworth', location: 'Sanctuary Hills', markerId: 'sanctuary',
      desc: 'You stepped out of Vault 111 into a world that kept living without you. Codsworth is still polishing the floors, and the old neighborhood is not quite what you remember.',
      objectives: [
        { text: 'Talk to Codsworth', done: true },
        { text: 'Search Sanctuary Hills', done: true },
        { text: 'Follow the road into Concord', done: true }
      ] },
    { id: 'jewel-of-the-commonwealth', name: 'Jewel of the Commonwealth', status: 'ACTIVE', giver: 'Nick Valentine', location: 'Park Street Station', markerId: 'park-street',
      desc: 'A detective named Nick Valentine has a lead on a missing person — and a synth who knows more than it should. Meet him beneath the old subway ruins.',
      objectives: [
        { text: 'Meet Nick Valentine at Park Street Station', done: true },
        { text: 'Search Vault 114 for the missing synth', done: false },
        { text: 'Escort the survivors to the surface', done: false }
      ] },
    { id: 'first-step', name: 'The First Step', status: 'ACTIVE', giver: 'Preston Garvey', location: 'Museum of Freedom', markerId: 'museum-freedom',
      desc: 'A group of Minutemen is pinned down in Concord. Preston Garvey asked for help, and a battered suit of power armor in the basement might be the answer.',
      objectives: [
        { text: 'Clear Concord of raiders', done: true },
        { text: 'Retrieve the fusion core in the basement', done: false },
        { text: 'Climb into the power armor', done: false }
      ] },
    { id: 'signal-fire', name: 'Signal Fire', status: 'ACTIVE', giver: 'Pip-OS auto-log', location: 'Relay Tower 0BB-915', markerId: 'relay',
      desc: 'A looping emergency broadcast is bleeding across the northern band. The signal is strongest near an old relay tower off the highway.',
      objectives: [
        { text: 'Reach Relay Tower 0BB-915', done: false },
        { text: 'Tune the Pip-Boy to the emergency frequency', done: false },
        { text: 'Trace the source of the transmission', done: false }
      ] },
    { id: 'gun-run', name: 'Gun Run', status: 'AVAILABLE', giver: 'Wolfgang', location: 'Corvega Assembly Plant', markerId: 'corvega',
      desc: 'A raider gang has turned an old car factory into a fortress. Wolfgang wants a shipment recovered — and he is not particular about how.',
      objectives: [
        { text: 'Enter Corvega Assembly Plant', done: false },
        { text: 'Recover the stolen shipment', done: false },
        { text: 'Return to Wolfgang at Drumlin Diner', done: false }
      ] }
  ];

  const SETTLEMENTS = [
    { id: 'sanctuary', name: 'Sanctuary Hills', markerId: 'sanctuary', pop: 5, food: 6, water: 8, power: 5, defense: 12, beds: 6, happiness: 78,
      desc: 'A quiet cul-de-sac with working plumbing, a stubborn Mr. Handy and a treehouse budget nobody wants to discuss.' },
    { id: 'red-rocket', name: 'Red Rocket Truck Stop', markerId: 'red-rocket', pop: 1, food: 0, water: 0, power: 3, defense: 4, beds: 1, happiness: 64,
      desc: 'A roadside garage with a rocket on the roof. Good sightlines, questionable plumbing.' },
    { id: 'abernathy', name: 'Abernathy Farm', markerId: 'abernathy', pop: 3, food: 9, water: 2, power: 2, defense: 8, beds: 4, happiness: 71,
      desc: 'The Commonwealth’s tallest tato patch, held together by stubbornness and a great deal of brahmin.' },
    { id: 'starlight', name: 'Starlight Drive-In', markerId: 'starlight', pop: 4, food: 3, water: 8, power: 6, defense: 10, beds: 5, happiness: 69,
      desc: 'A wide-open concrete lot facing a weathered cinema screen. Plenty of room to build, once somebody deals with the puddle.' },
    { id: 'tenpines', name: 'Tenpines Bluff', markerId: 'tenpines', pop: 2, food: 4, water: 1, power: 0, defense: 6, beds: 2, happiness: 58,
      desc: 'A wind-beaten bluff with a fine view and a very long walk to anywhere.' }
  ];

  const STATS = [
    { id: 'general', name: 'General', icon: 'compass', desc: 'A running tally of miles walked, beds slept in and oddities collected.',
      rows: [['Locations Discovered', 37], ['Days Passed', 12], ['Hours Slept', 54], ['Magazines Found', 4], ['Bobbleheads Found', 2], ['Journeys Made', 23]] },
    { id: 'quest', name: 'Quest', icon: 'diamond', desc: 'Promises kept, favours called in and loose ends still trailing behind you.',
      rows: [['Quests Completed', 6], ['Misc Objectives Completed', 14], ['Settlements Discovered', 5], ['Radio Stations Found', 4], ['Companions Recruited', 1]] },
    { id: 'combat', name: 'Combat', icon: 'shield', desc: 'Shots fired, threats neutralised and a few situations that could have gone better.',
      rows: [['Enemies Killed', 84], ['Critical Strikes', 21], ['Sneak Attacks', 13], ['Robots Hacked', 3], ['Shots Fired', 612], ['Shot Accuracy', '71%']] },
    { id: 'crafting', name: 'Crafting', icon: 'factory', desc: 'Scrap turned into something useful, one workbench at a time.',
      rows: [['Weapon Mods Installed', 7], ['Armor Mods Installed', 3], ['Crops Harvested', 26], ['Items Scrapped', 41], ['Structures Built', 12], ['Supply Lines', 1]] },
    { id: 'crime', name: 'Crime', icon: 'train', desc: 'For the record: mostly small stuff. The Commonwealth has a long memory anyway.',
      rows: [['Murders', 0], ['Pickpockets', 1], ['Burglaries', 2], ['Computers Hacked', 2], ['Locks Picked', 11], ['Items Stolen', 3]] }
  ];

  /* ---------- Radio (all broadcasts synthesised live in audio.js) ---------- */
  const RADIO_STATIONS = [
    { id: 'diamond', name: 'Diamond City Radio', freq: 96.5, signal: 5, desc: 'ROCKABILLY · DOO-WOP · GOOD CHEER',
      tagline: 'Live from the great green jewel',
      nowPlaying: 'Atom Bomb Baby (Synth Demo)', artist: 'The Wasteland Four · 112 BPM', genre: '1950s POP' },
    { id: 'classical', name: 'Classical Radio', freq: 88.3, signal: 5, desc: 'STRINGS · ETUDE · LONG DECAY',
      tagline: 'For the quieter apocalypse',
      nowPlaying: 'Nocturne in D Minor (Synth Demo)', artist: 'Commonwealth Chamber Synth · 68 BPM', genre: 'CHAMBER' },
    { id: 'freedom', name: 'Radio Freedom', freq: 104.7, signal: 4, desc: 'MARCHES · SNARE · MINUTEMEN',
      tagline: 'A steady beat from the Castle',
      nowPlaying: 'March of the Minutemen (Synth Demo)', artist: 'Field Band No. 1 · 104 BPM', genre: 'MARCH' },
    { id: 'shroud', name: 'Silver Shroud Radio', freq: 101.9, signal: 3, desc: 'THEREMIN · NOIR · MYSTERY',
      tagline: 'A signal dressed in a trench coat',
      nowPlaying: 'The Shadow Walks at Midnight (Synth Demo)', artist: 'The Gray Fedora Trio · 76 BPM', genre: 'NOIR' },
    { id: 'emergency', name: 'Vault 111 Emergency', freq: 89.1, signal: 2, desc: 'MORSE · STATIC · BEACON',
      tagline: 'Somebody left the transmitter on',
      nowPlaying: 'Automated Distress Beacon (Synth Demo)', artist: 'Repeating Morse Loop · 60 BPM', genre: 'BEACON' }
  ];

  /* ---------- Map markers ---------- */
  const PLAYER_POS = { x: 546, y: 176 };
  const MARKERS = [
    { id: 'vault111', name: 'Vault 111', type: 'VAULT', icon: 'vault', x: 286, y: 120,
      desc: 'Cold, quiet and sealed behind a gear-shaped door. Your old home — and not a place you plan to revisit.' },
    { id: 'sanctuary', name: 'Sanctuary Hills', type: 'SETTLEMENT', icon: 'house', x: 350, y: 155, settlementId: 'sanctuary',
      desc: 'A tidy ring of pre-War houses around a dead-end road. The Minutemen have started planting tatos.' },
    { id: 'tenpines', name: 'Tenpines Bluff', type: 'SETTLEMENT', icon: 'house', x: 215, y: 100, settlementId: 'tenpines',
      desc: 'A wind-beaten bluff settlement with a long view and very few conveniences.' },
    { id: 'red-rocket', name: 'Red Rocket Truck Stop', type: 'SETTLEMENT', icon: 'house', x: 414, y: 188, settlementId: 'red-rocket',
      desc: 'A roadside garage crowned by a giant red rocket. It makes a dependable landmark from most of the northwest.' },
    { id: 'abernathy', name: 'Abernathy Farm', type: 'SETTLEMENT', icon: 'house', x: 310, y: 242, settlementId: 'abernathy',
      desc: 'Brahmin, tatos and the tallest homemade watchtower in the region.' },
    { id: 'starlight', name: 'Starlight Drive-In', type: 'SETTLEMENT', icon: 'house', x: 470, y: 292, settlementId: 'starlight',
      desc: 'A broad concrete lot facing a weathered cinema screen. Plenty of room to build.' },
    { id: 'museum-freedom', name: 'Museum of Freedom', type: 'ACTIVE QUEST', icon: 'diamond', x: 500, y: 206, questId: 'first-step',
      desc: 'Concord’s old museum, now a raider stronghold with a Minuteman or two cornered upstairs.' },
    { id: 'corvega', name: 'Corvega Assembly Plant', type: 'ACTIVE QUEST', icon: 'factory', x: 420, y: 378, questId: 'gun-run',
      desc: 'A pre-War car factory that has been retooled into a raider fortress.' },
    { id: 'relay', name: 'Relay Tower 0BB-915', type: 'ACTIVE QUEST', icon: 'relay', x: 620, y: 120, questId: 'signal-fire',
      desc: 'A skeletal broadcast tower on the northern ridge. Something on the emergency band is looping through it.' },
    { id: 'cambridge', name: 'Cambridge Police Station', type: 'LANDMARK', icon: 'shield', x: 652, y: 254,
      desc: 'A sandbagged police station held by the Brotherhood of Steel. Vertibirds occasionally darken the sky here.' },
    { id: 'park-street', name: 'Park Street Station', type: 'ACTIVE QUEST', icon: 'train', x: 640, y: 352, questId: 'jewel-of-the-commonwealth',
      desc: 'One of the old subway entrances, half-buried and easy to miss. Nick Valentine is waiting below.' },
    { id: 'diamond-city', name: 'Diamond City', type: 'LANDMARK', icon: 'building', x: 690, y: 322,
      desc: 'A bustling market built inside Fenway Park’s high green walls. The radio station broadcasts from somewhere above the stands.' },
    { id: 'goodneighbor', name: 'Goodneighbor', type: 'LANDMARK', icon: 'building', x: 752, y: 332,
      desc: 'A few crowded streets where everybody has a past and nobody asks about yours.' },
    { id: 'airport', name: 'Boston Airport', type: 'LANDMARK', icon: 'airplane', x: 862, y: 364,
      desc: 'A cracked runway and a crumbling terminal on the harbor. The Brotherhood has claimed the tarmac.' },
    { id: 'castle', name: 'The Castle', type: 'LANDMARK', icon: 'fort', x: 838, y: 438,
      desc: 'A five-sided star fort guarding the harbor. Radio Freedom’s mast rises from its courtyard.' }
  ];

  // Normalise a couple of icon aliases used above.
  MARKER_ICONS.airplane = MARKER_ICONS.plane;

  window.PIP_DATA = {
    SPECIAL_ICONS, MARKER_ICONS, ITEM_ICONS, MASCOT_SVG, MAP_SVG,
    PLAYER, SPECIAL, PERKS, INVENTORY, QUESTS, SETTLEMENTS, STATS,
    RADIO_STATIONS, MARKERS, PLAYER_POS,
    SUBTABS: {
      STAT: ['STATUS', 'SPECIAL', 'PERKS'],
      INV: ['WEAPONS', 'APPAREL', 'AID', 'MISC', 'JUNK', 'MODS', 'AMMO'],
      DATA: ['QUESTS', 'WORKSHOPS', 'STATS'],
      MAP: [],
      RADIO: []
    },
    TABS: ['STAT', 'INV', 'DATA', 'MAP', 'RADIO'],
    VOLUME_STEPS: [25, 50, 75, 100]
  };
})();
