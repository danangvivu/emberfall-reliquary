// Emberfall Reliquary — hand-drawn inline SVG: 24 icons and 12 foe silhouettes.
// No images, no emoji: every picture in the game is vector code in this file.

const ICON_PATHS = {
  blade: 'M4 20 L16 4 l4-1 -1 4 L7 19 z M4 20 l-1 1 M14 14 l3 3',
  shield: 'M12 3 l7 3 v6 c0 4-3 7-7 9 c-4-2-7-5-7-9 V6 z M12 7 v10',
  flame: 'M12 3 c1 4-4 6-4 10 a4.5 4.5 0 0 0 9 0 c0-2-1-3-2-5 c0 2-1 2-1 2 c0-3 0-5-2-7 z',
  arc: 'M3 18 a10 10 0 0 1 18 0 M12 8 v4 M6 12 l3 3 M18 12 l-3 3',
  anchor: 'M12 4 v13 M6 10 h12 M5 15 a7 7 0 0 0 14 0 M5 15 l-2-3 M5 15 l3-1 M19 15 l2-3 M19 15 l-3-1 M12 4 a2 2 0 1 0 .01 0',
  dart: 'M3 21 L17 7 M14 4 l6 6 M17 7 l-6 1 M17 7 l-1 6',
  spear: 'M5 19 L15 9 M15 9 l5-6 -1 7 z M5 19 l-2 2',
  bell: 'M12 4 a6 6 0 0 1 6 6 c0 4 1 5 2 6 H4 c1-1 2-2 2-6 a6 6 0 0 1 6-6 z M10 19 a2 2 0 0 0 4 0',
  wave: 'M2 9 c3-3 6-3 9 0 s6 3 9 0 M2 15 c3-3 6-3 9 0 s6 3 9 0',
  map: 'M4 5 l5-2 6 2 5-2 v14 l-5 2-6-2-5 2 z M9 3 v14 M15 5 v14',
  coat: 'M9 4 L5 7 l2 4 v9 h10 v-9 l2-4 -4-3 a3 3 0 0 1-6 0 z',
  wind: 'M3 8 h10 a3 3 0 1 0-3-3 M2 13 h14 a3 3 0 1 1-3 3 M4 18 h7',
  shard: 'M12 3 l4 9-4 9-4-9 z M12 3 v18 M8 12 h8',
  cross: 'M10 4 h4 v6 h6 v4 h-6 v6 h-4 v-6 H4 v-4 h6 z',
  hook: 'M15 3 v10 a5 5 0 0 1-10 0 M15 3 l3 3 M15 3 l-3 3',
  vial: 'M10 3 h4 M11 3 v5 l-4 9 a3 3 0 0 0 3 4 h4 a3 3 0 0 0 3-4 l-4-9 V3 M8 15 h8',
  lung: 'M12 4 v6 M12 10 c-4-2-7 1-7 6 a3 3 0 0 0 6 1 l1-4 1 4 a3 3 0 0 0 6-1 c0-5-3-8-7-6',
  shell: 'M12 20 a8 8 0 0 1-8-8 c0-5 4-9 8-9 s8 4 8 9 a8 8 0 0 1-8 8 z M12 20 L7 8 M12 20 V5 M12 20 l5-12',
  clock: 'M12 21 a9 9 0 1 0 0-18 a9 9 0 0 0 0 18 z M12 7 v5 l4 2',
  note: 'M9 18 V5 l10-2 v12 M9 18 a3 3 0 1 1-6 0 a3 3 0 0 1 6 0 z M19 15 a3 3 0 1 1-6 0 a3 3 0 0 1 6 0 z',
  sun: 'M12 17 a5 5 0 1 0 0-10 a5 5 0 0 0 0 10 z M12 2 v3 M12 19 v3 M2 12 h3 M19 12 h3 M5 5 l2 2 M17 17 l2 2 M19 5 l-2 2 M7 17 l-2 2',
  tooth: 'M7 4 c-2 5 0 10 2 16 c1-4 2-6 3-6 s2 2 3 6 c2-6 4-11 2-16 c-3-1-7-1-10 0 z',
  crown: 'M3 18 L5 8 l5 4 2-7 2 7 5-4 2 10 z M4 21 h16',
  coin: 'M12 21 a9 9 0 1 0 0-18 a9 9 0 0 0 0 18 z M12 7 v10 M15 9 c-1-1-5-1-5 1.5 c0 3 6 1 6 4 c0 2.5-4 2.5-6 .5',
  drop: 'M12 3 c3 5 6 8 6 12 a6 6 0 0 1-12 0 c0-4 3-7 6-12 z',
  chest: 'M3 10 h18 v9 H3 z M3 10 a9 6 0 0 1 18 0 M12 10 v4 M10 14 h4 v3 h-4 z',
  heart: 'M12 20 C6 15 3 12 3 8.5 A4.5 4.5 0 0 1 12 6 a4.5 4.5 0 0 1 9 2.5 C21 12 18 15 12 20 z',
  skull: 'M12 3 a8 8 0 0 1 8 8 c0 3-2 4-3 5 v3 h-10 v-3 c-1-1-3-2-3-5 a8 8 0 0 1 8-8 z M9 12 a1.6 1.6 0 1 0 .01 0 M15 12 a1.6 1.6 0 1 0 .01 0',
};
export function icon(name, size = 20, color = 'currentColor') {
  const d = ICON_PATHS[name] || ICON_PATHS.flame;
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

// Foe silhouettes: filled shapes + glowing eyes, tinted per foe.
const FOE_SHAPES = {
  gull: '<path d="M20 78 Q34 40 62 34 Q58 22 70 16 L96 24 L72 32 Q92 44 88 70 Q104 62 112 74 Q92 92 58 92 Q30 92 20 78Z"/>',
  crab: '<ellipse cx="65" cy="72" rx="34" ry="24"/><circle cx="24" cy="46" r="17"/><circle cx="106" cy="46" r="17"/><path d="M34 88 l-16 14 M50 94 l-8 14 M80 94 l8 14 M96 88 l16 14 M52 52 l-4-18 M78 52 l4-18"/>',
  hood: '<path d="M65 8 Q96 18 94 52 L102 108 L28 108 L36 52 Q34 18 65 8Z"/><ellipse cx="65" cy="44" rx="17" ry="20" fill="#0a1420"/>',
  eel: '<path d="M18 92 Q52 96 58 66 Q64 38 96 34" fill="none" stroke="currentColor" stroke-width="25" stroke-linecap="round"/><circle cx="104" cy="32" r="17"/><path d="M58 66 Q40 54 26 58 Q40 72 52 76 M96 34 Q98 18 112 10 Q110 28 104 38"/>',
  knight: '<path d="M45 108 V46 Q45 18 65 12 Q85 18 85 46 V108Z"/><path d="M50 44 h30 M65 12 v-8 M96 30 l14 66 -10 4 -12-62z"/><rect x="52" y="34" width="26" height="6" fill="#0a1420"/>',
  siren: '<path d="M65 10 Q88 22 84 48 Q104 70 96 108 Q80 92 65 108 Q50 92 34 108 Q26 70 46 48 Q42 22 65 10Z"/><ellipse cx="65" cy="40" rx="14" ry="17" fill="#0a1420"/>',
  golem: '<path d="M34 108 L30 52 Q32 30 52 26 L54 12 h24 l2 14 Q98 30 100 52 L96 108 L76 108 L72 76 H58 L54 108Z"/><path d="M30 52 L8 84 l12 8 14-24 M100 52 l22 32-12 8-14-24"/>',
  wraith: '<path d="M65 8 Q94 20 92 54 L98 104 L82 90 L68 106 L54 90 L38 104 L40 54 Q38 20 65 8Z"/><ellipse cx="54" cy="44" rx="6" ry="9" fill="#0a1420"/><ellipse cx="76" cy="44" rx="6" ry="9" fill="#0a1420"/>',
  chest: '<path d="M22 52 h86 v52 H22Z"/><path d="M22 52 Q24 22 65 20 Q106 22 108 52 L94 60 L80 48 L65 62 L50 48 L36 60Z"/><rect x="56" y="66" width="18" height="22" fill="#0a1420"/>',
  abbot: '<path d="M65 6 Q94 16 92 50 L104 108 H26 L38 50 Q36 16 65 6Z"/><path d="M65 6 v-4 M50 84 h30"/><ellipse cx="65" cy="42" rx="15" ry="18" fill="#0a1420"/><circle cx="65" cy="72" r="10" fill="none" stroke="#0a1420" stroke-width="4"/>',
  leviathan: '<path d="M8 78 Q30 34 76 30 Q112 28 120 52 L98 58 Q112 74 96 90 Q60 106 8 78Z"/><path d="M30 44 l-8-20 20 8 M58 34 l-2-22 16 14"/>',
  keeper: '<circle cx="65" cy="58" r="52" fill="rgba(154,123,255,.20)"/><path d="M65 10 Q100 20 98 54 L112 108 H18 L32 54 Q30 20 65 10Z"/><path d="M40 18 L48 2 L58 14 L65 0 L72 14 L82 2 L90 18 Q65 10 40 18Z" fill="#ffd98a"/><ellipse cx="65" cy="42" rx="17" ry="20" fill="#0a1420"/><path d="M38 60 L52 74 L44 88 M92 58 L80 74 L90 90" stroke="#0a1420" stroke-width="3" fill="none"/><rect x="50" y="64" width="30" height="38" rx="5" fill="#0a1420" stroke="#ffd98a" stroke-width="2.5"/><circle cx="65" cy="83" r="17" fill="rgba(255,180,84,.35)"/><circle cx="65" cy="83" r="10" fill="#ffd98a"/>',
};
export function foeArt(art, hue, size = 150) {
  return `<svg class="foe-art" width="${size}" height="${size * 0.85}" viewBox="0 0 130 112" aria-hidden="true">
    <g fill="${hue}" color="${hue}" stroke="rgba(0,0,0,.45)" stroke-width="2.5" stroke-linejoin="round">${FOE_SHAPES[art] || FOE_SHAPES.wraith}</g>
    <circle cx="56" cy="42" r="3.4" fill="#fff3c4"/><circle cx="74" cy="42" r="3.4" fill="#fff3c4"/></svg>`;
}
export function keeperArt(color, size = 170) {
  return `<svg class="keeper-art" width="${size}" height="${size}" viewBox="0 0 130 130" aria-hidden="true">
    <path d="M46 124 L54 58 Q56 40 74 38 Q92 40 94 58 L102 124 Q74 114 46 124Z" fill="${color}" stroke="rgba(0,0,0,.45)" stroke-width="2.5"/>
    <path d="M54 58 Q74 68 94 58 L98 92 Q74 82 50 92Z" fill="rgba(0,0,0,.22)"/>
    <path d="M74 38 V112" stroke="rgba(0,0,0,.35)" stroke-width="2.5"/>
    <circle cx="74" cy="30" r="16" fill="#2b1d16"/>
    <path d="M56 34 Q58 8 74 7 Q90 8 92 34 Q84 20 74 20 Q64 20 56 34Z" fill="#26324a" stroke="rgba(0,0,0,.4)" stroke-width="2"/>
    <circle cx="68" cy="31" r="2.6" fill="#ffd98a"/><circle cx="80" cy="31" r="2.6" fill="#ffd98a"/>
    <path d="M56 66 Q38 72 33 90" stroke="${color}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <rect x="18" y="86" width="30" height="38" rx="6" fill="#1b2436" stroke="#ffb454" stroke-width="2.5"/>
    <circle cx="33" cy="105" r="17" fill="#ffb454" opacity=".30"/><circle cx="33" cy="105" r="9" fill="#ffd98a"/>
    <path d="M92 66 Q106 76 108 94" stroke="${color}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M104 92 l10 22" stroke="#d7e8f5" stroke-width="4" stroke-linecap="round"/></svg>`;
}
export function lanternSvg(ember, threshold, size = 64) {
  const frac = Math.min(1, ember / threshold);
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="34" r="${10 + frac * 16}" fill="#ffb454" opacity="${0.15 + frac * 0.35}"/>
    <rect x="20" y="14" width="24" height="36" rx="5" fill="#141c2c" stroke="#ffb454" stroke-width="2.5"/>
    <path d="M26 14 a6 6 0 0 1 12 0 M20 50 h24" stroke="#ffb454" stroke-width="2.5" fill="none"/>
    <path d="M32 ${44 - frac * 18} c4 5 6 8 6 11 a6 6 0 0 1-12 0 c0-3 2-6 6-11z" fill="#ffd98a"/>
    </svg>`;
}
