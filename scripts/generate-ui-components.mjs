import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'public/assets/ui');
const previewDir = path.join(root, 'public/assets/previews');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(previewDir, { recursive: true });

const palette = {
  bg: '#17100c',
  parchment: '#f5e7c8',
  parchmentDark: '#caa66a',
  ink: '#3c2314',
  gold: '#d6b45a',
  goldLight: '#fff0a8',
  red: '#8a2f24',
  brown: '#6b3b1f',
  stone: '#6d5b46',
  disabled: '#5a5148',
  fire: '#d95a2b',
  water: '#4e8edb',
  wood: '#56a66a',
  metal: '#d6b45a',
  karma: '#8a55c7',
  hp: '#cf3e32',
  break: '#7fd7ff',
  energy: '#ffd45f',
};

function svg(width, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity="0.45"/></filter>
    <filter id="inner"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#fff" flood-opacity="0.25"/></filter>
    <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset="0.45" stop-color="#d6b45a"/><stop offset="1" stop-color="#8e6822"/></linearGradient>
    <linearGradient id="stoneGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b7254"/><stop offset="0.55" stop-color="#574532"/><stop offset="1" stop-color="#2f2118"/></linearGradient>
    <linearGradient id="parchmentGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3cf"/><stop offset="1" stop-color="#c99f63"/></linearGradient>
    <pattern id="muralSpeckle" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r="1" fill="#8f6841" opacity="0.35"/><circle cx="17" cy="9" r="1.3" fill="#fff2bf" opacity="0.22"/><path d="M2 20 C8 17,14 23,22 19" fill="none" stroke="#5b3522" stroke-width="0.7" opacity="0.25"/></pattern>
    <pattern id="cloud" width="64" height="24" patternUnits="userSpaceOnUse"><path d="M3 15 C12 4,21 4,28 14 C36 6,49 7,58 17" fill="none" stroke="#f6d276" stroke-width="2" opacity="0.42" stroke-linecap="round"/></pattern>
  </defs>
${body}
</svg>`;
}

function write(name, width, height, body) {
  fs.writeFileSync(path.join(outDir, name), svg(width, height, body));
}

function roundedFrame(w, h, fill, stroke = 'url(#goldGrad)', r = 18, extra = '') {
  return `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="${r}" fill="${fill}" stroke="#3b2114" stroke-width="4" filter="url(#shadow)"/>
  <rect x="8" y="8" width="${w - 16}" height="${h - 16}" rx="${Math.max(2, r - 4)}" fill="none" stroke="${stroke}" stroke-width="3"/>
  <rect x="13" y="13" width="${w - 26}" height="${h - 26}" rx="${Math.max(2, r - 8)}" fill="url(#muralSpeckle)" opacity="0.42"/>
  <path d="M22 18 h34 M${w - 56} 18 h34 M22 ${h - 18} h34 M${w - 56} ${h - 18} h34" stroke="#fff0a8" stroke-width="2" opacity="0.45" stroke-linecap="round"/>
  ${extra}`;
}

function button(name, fill1, fill2, opacity = 1) {
  write(name, 260, 70, `
  <linearGradient id="btnGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fill1}"/><stop offset="1" stop-color="${fill2}"/></linearGradient>
  <g opacity="${opacity}">${roundedFrame(260, 70, 'url(#btnGrad)', 'url(#goldGrad)', 22)}
  <path d="M38 35 C70 15,190 15,222 35 C190 54,70 54,38 35Z" fill="url(#cloud)" opacity="0.4"/>
  <circle cx="34" cy="35" r="5" fill="#fff0a8" opacity="0.72"/><circle cx="226" cy="35" r="5" fill="#fff0a8" opacity="0.72"/></g>`);
}

button('ui_btn_primary_normal.svg', '#9e4025', '#5f2419');
button('ui_btn_primary_pressed.svg', '#6f281d', '#3f1812');
button('ui_btn_primary_disabled.svg', '#6a6257', '#3f3934', 0.72);
button('ui_btn_secondary_normal.svg', '#7b5531', '#4c2e1c');

write('ui_panel_large.svg', 390, 520, roundedFrame(390, 520, 'url(#parchmentGrad)', 'url(#goldGrad)', 26, `<rect x="24" y="54" width="342" height="414" rx="16" fill="#3c2314" opacity="0.10"/><path d="M36 38 C110 22,280 22,354 38" fill="none" stroke="#8a2f24" stroke-width="4" opacity="0.75"/>`));
write('ui_popup_small.svg', 330, 240, roundedFrame(330, 240, 'url(#parchmentGrad)', 'url(#goldGrad)', 24, `<path d="M42 45 h246" stroke="#8a2f24" stroke-width="3" opacity="0.75"/><path d="M42 195 h246" stroke="#8a2f24" stroke-width="3" opacity="0.55"/>`));
write('ui_title_bar.svg', 320, 64, `${roundedFrame(320, 64, 'url(#stoneGrad)', 'url(#goldGrad)', 18)}<path d="M72 32 C98 14,222 14,248 32 C222 50,98 50,72 32Z" fill="url(#cloud)" opacity="0.48"/>`);

function card(name, accent, glow = 0.2) {
  write(name, 150, 210, `${roundedFrame(150, 210, 'url(#parchmentGrad)', accent, 16)}<rect x="20" y="22" width="110" height="84" rx="12" fill="#3c2314" opacity="0.18" stroke="${accent}" stroke-width="2"/><circle cx="75" cy="64" r="28" fill="${accent}" opacity="${glow}"/><path d="M34 129 h82 M34 151 h82 M34 173 h54" stroke="#5f3620" stroke-width="4" opacity="0.45" stroke-linecap="round"/>`);
}
card('ui_card_build_common.svg', '#f2e9cf', 0.16);
card('ui_card_build_rare.svg', palette.water, 0.24);
card('ui_card_build_epic.svg', palette.karma, 0.25);
card('ui_card_build_legend.svg', 'url(#goldGrad)', 0.34);
write('ui_card_shop.svg', 320, 108, `${roundedFrame(320, 108, 'url(#parchmentGrad)', 'url(#goldGrad)', 16)}<rect x="22" y="24" width="58" height="58" rx="10" fill="#3c2314" opacity="0.2"/><path d="M100 34 h158 M100 58 h112" stroke="#5f3620" stroke-width="5" stroke-linecap="round" opacity="0.45"/><circle cx="280" cy="54" r="18" fill="url(#goldGrad)"/>`);

function bar(name, fill, w = 320, h = 34) {
  write(name, w, h, `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="${h / 2}" fill="#2b1a13" stroke="#3b2114" stroke-width="3" filter="url(#shadow)"/><rect x="8" y="8" width="${w - 16}" height="${h - 16}" rx="${h / 2 - 5}" fill="#120b08"/><rect x="10" y="10" width="${Math.floor((w - 20) * 0.72)}" height="${h - 20}" rx="${h / 2 - 8}" fill="${fill}"/><rect x="10" y="10" width="${Math.floor((w - 20) * 0.72)}" height="5" rx="3" fill="#fff" opacity="0.28"/><rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="${h / 2 - 3}" fill="none" stroke="url(#goldGrad)" stroke-width="2"/>`);
}
bar('ui_bar_hp.svg', palette.hp);
bar('ui_bar_break.svg', palette.break);
bar('ui_bar_energy.svg', palette.energy, 220, 28);

write('ui_avatar_frame_hero.svg', 92, 92, `<circle cx="46" cy="46" r="42" fill="url(#stoneGrad)" stroke="#3b2114" stroke-width="4" filter="url(#shadow)"/><circle cx="46" cy="46" r="36" fill="#2d1c14" stroke="url(#goldGrad)" stroke-width="4"/><circle cx="46" cy="46" r="26" fill="#f5e7c8" opacity="0.18"/><path d="M18 46 C32 30,60 30,74 46 C60 62,32 62,18 46Z" fill="url(#cloud)" opacity="0.45"/>`);
write('ui_skill_button.svg', 92, 92, `<circle cx="46" cy="46" r="42" fill="#52251b" stroke="#3b2114" stroke-width="4" filter="url(#shadow)"/><circle cx="46" cy="46" r="35" fill="url(#stoneGrad)" stroke="url(#goldGrad)" stroke-width="4"/><path d="M46 18 L55 38 L77 40 L60 54 L66 76 L46 64 L26 76 L32 54 L15 40 L37 38Z" fill="url(#goldGrad)" opacity="0.92"/>`);
write('ui_skill_button_disabled.svg', 92, 92, `<g opacity="0.62"><circle cx="46" cy="46" r="42" fill="#3f3934" stroke="#211813" stroke-width="4" filter="url(#shadow)"/><circle cx="46" cy="46" r="35" fill="#5a5148" stroke="#9d8b73" stroke-width="4"/><path d="M46 18 L55 38 L77 40 L60 54 L66 76 L46 64 L26 76 L32 54 L15 40 L37 38Z" fill="#b8aa93" opacity="0.7"/></g>`);

write('ui_board_7x7_bg.svg', 330, 330, `<rect x="5" y="5" width="320" height="320" rx="18" fill="url(#stoneGrad)" stroke="#3b2114" stroke-width="5" filter="url(#shadow)"/><rect x="15" y="15" width="300" height="300" rx="10" fill="#251912" stroke="url(#goldGrad)" stroke-width="3"/>${Array.from({length:8},(_,i)=>`<path d="M${15+i*300/7} 15 V315 M15 ${15+i*300/7} H315" stroke="#d6b45a" stroke-width="1" opacity="0.2"/>`).join('')}<rect x="15" y="15" width="300" height="300" fill="url(#muralSpeckle)" opacity="0.35"/>`);

const elements = [
  ['fire', palette.fire, 'M32 8 C50 26,20 30,43 57 C18 50,16 28,32 8Z'],
  ['water', palette.water, 'M32 7 C48 27,55 39,32 58 C9 39,16 27,32 7Z'],
  ['wood', palette.wood, 'M32 8 C50 18,51 42,32 58 C13 42,14 18,32 8Z'],
  ['metal', palette.metal, 'M32 8 L55 24 L47 53 H17 L9 24Z'],
  ['karma', palette.karma, 'M32 8 C54 16,58 43,32 58 C6 43,10 16,32 8Z'],
];
for (const [name, color, d] of elements) {
  write(`ui_tile_${name}.svg`, 64, 64, `<circle cx="32" cy="32" r="29" fill="#2b1a13" stroke="#3b2114" stroke-width="3" filter="url(#shadow)"/><path d="${d}" fill="${color}" stroke="#fff4c7" stroke-width="2"/><path d="M22 19 C29 14,39 15,45 22" fill="none" stroke="#fff" stroke-width="4" opacity="0.28" stroke-linecap="round"/>`);
}

const nodeDefs = [
  ['battle', '#d95a2b', 'M32 13 L47 51 M47 13 L32 51 M28 17 L36 9 M43 17 L51 9'],
  ['elite', '#8a55c7', 'M32 10 L39 25 L56 27 L43 39 L47 56 L32 47 L17 56 L21 39 L8 27 L25 25Z'],
  ['shop', '#d6b45a', 'M16 28 H48 L44 53 H20 Z M20 28 L24 16 H40 L44 28'],
  ['event', '#4e8edb', 'M32 13 C46 22,47 42,32 53 C17 42,18 22,32 13Z M32 25 V35 M32 43 V45'],
  ['campfire', '#56a66a', 'M22 52 H43 M24 48 C18 37,28 32,30 20 C44 33,49 42,40 52'],
  ['boss', '#cf3e32', 'M15 51 C15 25,49 25,49 51 M20 32 L10 20 M44 32 L54 20 M25 43 H39'],
];
for (const [name, color, icon] of nodeDefs) {
  write(`ui_map_node_${name}.svg`, 76, 76, `<circle cx="38" cy="38" r="33" fill="url(#stoneGrad)" stroke="#3b2114" stroke-width="4" filter="url(#shadow)"/><circle cx="38" cy="38" r="25" fill="${color}" opacity="0.24" stroke="url(#goldGrad)" stroke-width="3"/><path d="${icon}" fill="none" stroke="#fff0a8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);
}

write('ui_lobby_bg.svg', 430, 760, `<rect width="430" height="760" fill="#17100c"/><radialGradient id="caveGlow" cx="50%" cy="34%" r="58%"><stop offset="0" stop-color="#8a2f24" stop-opacity="0.7"/><stop offset="0.52" stop-color="#3c2314" stop-opacity="0.62"/><stop offset="1" stop-color="#17100c" stop-opacity="1"/></radialGradient><rect width="430" height="760" fill="url(#caveGlow)"/><path d="M45 118 C132 52,298 52,385 118 V628 C300 676,130 676,45 628Z" fill="#241710" stroke="#5d3b22" stroke-width="5" opacity="0.92"/><path d="M72 154 C140 104,290 104,358 154" fill="none" stroke="url(#goldGrad)" stroke-width="4" opacity="0.58"/><path d="M82 220 C155 178,275 178,348 220 M72 295 C148 253,282 253,358 295 M82 370 C155 328,275 328,348 370" fill="none" stroke="#d6b45a" stroke-width="3" opacity="0.18"/><path d="M0 620 C72 584,116 642,188 612 C264 580,328 650,430 604 V760 H0Z" fill="#2f2118"/><rect x="0" y="0" width="430" height="760" fill="url(#muralSpeckle)" opacity="0.42"/>`);
write('ui_lobby_nav_hero.svg', 96, 96, `<circle cx="48" cy="48" r="43" fill="url(#stoneGrad)" stroke="#3b2114" stroke-width="4" filter="url(#shadow)"/><circle cx="48" cy="48" r="34" fill="#8a2f24" opacity="0.28" stroke="url(#goldGrad)" stroke-width="3"/><path d="M27 66 C31 51,65 51,69 66 M34 35 C34 24,62 24,62 35 C62 50,34 50,34 35Z" fill="none" stroke="#fff0a8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
write('ui_lobby_nav_map.svg', 96, 96, `<circle cx="48" cy="48" r="43" fill="url(#stoneGrad)" stroke="#3b2114" stroke-width="4" filter="url(#shadow)"/><circle cx="48" cy="48" r="34" fill="#4e8edb" opacity="0.24" stroke="url(#goldGrad)" stroke-width="3"/><path d="M25 66 L32 30 L48 39 L64 30 L71 66 L55 59 L41 66Z" fill="none" stroke="#fff0a8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
write('ui_lobby_nav_shop.svg', 96, 96, `<circle cx="48" cy="48" r="43" fill="url(#stoneGrad)" stroke="#3b2114" stroke-width="4" filter="url(#shadow)"/><circle cx="48" cy="48" r="34" fill="#d6b45a" opacity="0.28" stroke="url(#goldGrad)" stroke-width="3"/><path d="M28 43 H68 L63 68 H33 Z M34 43 L38 28 H58 L62 43" fill="none" stroke="#fff0a8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);

write('ui_scene_shop_bg.svg', 390, 520, `${roundedFrame(390, 520, 'url(#parchmentGrad)', 'url(#goldGrad)', 26)}<path d="M42 104 H348 M42 198 H348 M42 292 H348 M42 386 H348" stroke="#8a2f24" stroke-width="3" opacity="0.24"/><circle cx="316" cy="70" r="30" fill="url(#goldGrad)" opacity="0.78"/><path d="M285 70 H347 M316 39 V101" stroke="#fff0a8" stroke-width="4" opacity="0.34"/><rect x="28" y="58" width="90" height="70" rx="16" fill="#3c2314" opacity="0.12"/><rect x="28" y="152" width="90" height="70" rx="16" fill="#3c2314" opacity="0.12"/><rect x="28" y="246" width="90" height="70" rx="16" fill="#3c2314" opacity="0.12"/>`);
write('ui_scene_event_bg.svg', 390, 420, `${roundedFrame(390, 420, 'url(#parchmentGrad)', 'url(#goldGrad)', 26)}<path d="M52 76 C118 36,272 36,338 76 C276 112,114 112,52 76Z" fill="#8a2f24" opacity="0.20"/><path d="M80 162 C148 128,242 128,310 162 M64 238 C142 202,248 202,326 238 M92 312 C154 282,236 282,298 312" fill="none" stroke="#d6b45a" stroke-width="4" opacity="0.22"/><circle cx="195" cy="76" r="25" fill="url(#goldGrad)" opacity="0.48"/>`);
write('ui_scene_campfire_bg.svg', 390, 420, `${roundedFrame(390, 420, 'url(#parchmentGrad)', 'url(#goldGrad)', 26)}<radialGradient id="fireGlow" cx="50%" cy="54%" r="48%"><stop offset="0" stop-color="#d95a2b" stop-opacity="0.52"/><stop offset="1" stop-color="#d95a2b" stop-opacity="0"/></radialGradient><rect x="22" y="44" width="346" height="330" rx="20" fill="url(#fireGlow)"/><path d="M140 292 H250 M156 278 C118 226,174 202,178 142 C238 196,274 236,222 292" fill="none" stroke="#8a2f24" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="0.38"/><path d="M168 292 C150 245,194 230,194 186 C230 224,246 254,214 292" fill="#d95a2b" opacity="0.38"/>`);
write('ui_scene_hero_bg.svg', 390, 520, `${roundedFrame(390, 520, 'url(#parchmentGrad)', 'url(#goldGrad)', 26)}<path d="M52 78 C116 42,274 42,338 78 C276 112,114 112,52 78Z" fill="#8a2f24" opacity="0.18"/><path d="M52 160 H338 M52 250 H338 M52 340 H338 M52 430 H338" stroke="#8a2f24" stroke-width="3" opacity="0.20"/><path d="M314 56 C340 84,340 134,314 162 C288 134,288 84,314 56Z" fill="url(#goldGrad)" opacity="0.35"/><rect x="34" y="110" width="322" height="360" rx="22" fill="#3c2314" opacity="0.07"/>`);
write('ui_scene_login_bg.svg', 430, 760, `<rect width="430" height="760" fill="#17100c"/><radialGradient id="loginGlow" cx="50%" cy="38%" r="58%"><stop offset="0" stop-color="#d6b45a" stop-opacity="0.32"/><stop offset="0.42" stop-color="#8a2f24" stop-opacity="0.42"/><stop offset="1" stop-color="#17100c" stop-opacity="1"/></radialGradient><rect width="430" height="760" fill="url(#loginGlow)"/><path d="M40 128 C126 54,304 54,390 128 V642 C306 692,124 692,40 642Z" fill="#241710" stroke="#5d3b22" stroke-width="5" opacity="0.92"/><path d="M70 180 C140 116,290 116,360 180 M90 260 C156 218,274 218,340 260 M98 340 C166 298,264 298,332 340" fill="none" stroke="url(#goldGrad)" stroke-width="4" opacity="0.34"/><circle cx="215" cy="236" r="86" fill="url(#goldGrad)" opacity="0.12"/><rect x="0" y="0" width="430" height="760" fill="url(#muralSpeckle)" opacity="0.48"/>`);
write('ui_scene_map_bg.svg', 390, 570, `${roundedFrame(390, 570, 'url(#parchmentGrad)', 'url(#goldGrad)', 26)}<path d="M195 72 C152 130,238 178,195 236 C152 294,238 342,195 400 C166 440,202 478,184 516" fill="none" stroke="#8a2f24" stroke-width="8" opacity="0.22" stroke-linecap="round"/><path d="M92 120 C148 88,242 88,298 120 M76 230 C142 198,248 198,314 230 M92 340 C148 308,242 308,298 340 M108 450 C158 420,232 420,282 450" fill="none" stroke="#d6b45a" stroke-width="4" opacity="0.22"/><circle cx="195" cy="72" r="24" fill="url(#goldGrad)" opacity="0.28"/><rect x="36" y="72" width="318" height="440" rx="22" fill="#3c2314" opacity="0.06"/>`);
write('ui_scene_result_bg.svg', 390, 440, `${roundedFrame(390, 440, 'url(#parchmentGrad)', 'url(#goldGrad)', 26)}<path d="M52 86 H338 M52 350 H338" stroke="#8a2f24" stroke-width="4" opacity="0.30"/><path d="M74 142 C132 104,258 104,316 142 C258 182,132 182,74 142Z" fill="#d6b45a" opacity="0.15"/><path d="M86 238 H304 M108 282 H282" stroke="#5f3620" stroke-width="8" opacity="0.18" stroke-linecap="round"/><circle cx="78" cy="86" r="16" fill="url(#goldGrad)" opacity="0.42"/><circle cx="312" cy="86" r="16" fill="url(#goldGrad)" opacity="0.42"/>`);
write('ui_scene_battle_bg.svg', 430, 760, `<rect width="430" height="760" fill="#17100c"/><radialGradient id="battleGlow" cx="50%" cy="36%" r="58%"><stop offset="0" stop-color="#8a2f24" stop-opacity="0.44"/><stop offset="0.56" stop-color="#3c2314" stop-opacity="0.34"/><stop offset="1" stop-color="#17100c" stop-opacity="1"/></radialGradient><rect width="430" height="760" fill="url(#battleGlow)"/><path d="M32 108 C118 62,312 62,398 108 V488 C312 532,118 532,32 488Z" fill="#241710" stroke="#5d3b22" stroke-width="4" opacity="0.86"/><path d="M64 142 C138 104,292 104,366 142 M74 214 C146 184,284 184,356 214 M70 438 C146 466,284 466,360 438" fill="none" stroke="url(#goldGrad)" stroke-width="3" opacity="0.26"/><rect x="38" y="205" width="354" height="328" rx="22" fill="#0f0a07" stroke="#5d3b22" stroke-width="3" opacity="0.72"/><path d="M22 528 C86 500,124 552,190 526 C268 496,326 558,408 516 V760 H22Z" fill="#2f2118" opacity="0.86"/><rect width="430" height="760" fill="url(#muralSpeckle)" opacity="0.34"/>`);

const heroFrames = [
  ['fire', palette.fire],
  ['water', palette.water],
  ['wood', palette.wood],
  ['metal', palette.metal],
  ['karma', palette.karma],
];
for (const [name, color] of heroFrames) {
  write(`ui_hero_frame_${name}.svg`, 120, 150, `<rect x="8" y="8" width="104" height="134" rx="24" fill="url(#stoneGrad)" stroke="#3b2114" stroke-width="5" filter="url(#shadow)"/><rect x="15" y="15" width="90" height="120" rx="19" fill="#2d1c14" stroke="${color}" stroke-width="5"/><circle cx="60" cy="57" r="30" fill="${color}" opacity="0.24"/><path d="M31 114 C38 86,82 86,89 114" fill="none" stroke="url(#goldGrad)" stroke-width="7" stroke-linecap="round"/><path d="M38 58 C46 34,74 34,82 58 C72 77,48 77,38 58Z" fill="url(#parchmentGrad)" opacity="0.5"/><path d="M26 128 H94" stroke="#fff0a8" stroke-width="3" opacity="0.38" stroke-linecap="round"/>`);
}

write('ui_victory_title.svg', 300, 88, `<path d="M18 44 C46 8,254 8,282 44 C254 80,46 80,18 44Z" fill="url(#goldGrad)" stroke="#3b2114" stroke-width="4" filter="url(#shadow)"/><path d="M55 44 C91 24,209 24,245 44" fill="none" stroke="#fff8c8" stroke-width="3" opacity="0.65"/>`);
write('ui_defeat_title.svg', 300, 88, `<path d="M18 44 C46 8,254 8,282 44 C254 80,46 80,18 44Z" fill="#5a5148" stroke="#211813" stroke-width="4" filter="url(#shadow)"/><path d="M55 44 C91 64,209 64,245 44" fill="none" stroke="#c8bca8" stroke-width="3" opacity="0.55"/>`);

const manifest = [
  ['按钮', 'ui_btn_primary_normal.svg', '主按钮 normal'],
  ['按钮', 'ui_btn_primary_pressed.svg', '主按钮 pressed'],
  ['按钮', 'ui_btn_primary_disabled.svg', '主按钮 disabled'],
  ['按钮', 'ui_btn_secondary_normal.svg', '次级按钮'],
  ['面板', 'ui_panel_large.svg', '通用大面板'],
  ['面板', 'ui_popup_small.svg', '通用弹窗'],
  ['面板', 'ui_title_bar.svg', '标题条'],
  ['卡片', 'ui_card_build_common.svg', '普通 Build 卡'],
  ['卡片', 'ui_card_build_rare.svg', '稀有 Build 卡'],
  ['卡片', 'ui_card_build_epic.svg', '史诗 Build 卡'],
  ['卡片', 'ui_card_build_legend.svg', '传奇 Build 卡'],
  ['卡片', 'ui_card_shop.svg', '商店商品卡'],
  ['战斗', 'ui_bar_hp.svg', 'HP 条'],
  ['战斗', 'ui_bar_break.svg', 'Break 条'],
  ['战斗', 'ui_bar_energy.svg', '能量条'],
  ['战斗', 'ui_avatar_frame_hero.svg', '英雄头像框'],
  ['战斗', 'ui_skill_button.svg', '技能按钮'],
  ['战斗', 'ui_skill_button_disabled.svg', '技能按钮 disabled'],
  ['棋盘', 'ui_board_7x7_bg.svg', '7x7 棋盘底'],
  ...elements.map(([name]) => ['棋子', `ui_tile_${name}.svg`, `${name} 普通棋子`]),
  ...nodeDefs.map(([name]) => ['地图', `ui_map_node_${name}.svg`, `${name} 节点`]),
  ['大厅', 'ui_lobby_bg.svg', '大厅石窟壁画背景'],
  ['大厅', 'ui_lobby_nav_hero.svg', '英雄入口'],
  ['大厅', 'ui_lobby_nav_map.svg', '地图入口'],
  ['大厅', 'ui_lobby_nav_shop.svg', '商店入口'],
  ['页面包装', 'ui_scene_shop_bg.svg', '商店页面背景'],
  ['页面包装', 'ui_scene_event_bg.svg', '事件页面背景'],
  ['页面包装', 'ui_scene_campfire_bg.svg', '篝火页面背景'],
  ['页面包装', 'ui_scene_hero_bg.svg', '英雄详情页面背景'],
  ['页面包装', 'ui_scene_login_bg.svg', '登录启动页背景'],
  ['页面包装', 'ui_scene_map_bg.svg', '地图页面背景'],
  ['页面包装', 'ui_scene_result_bg.svg', '结算页面背景'],
  ['页面包装', 'ui_scene_battle_bg.svg', '战斗页面背景'],
  ...heroFrames.map(([name]) => ['英雄', `ui_hero_frame_${name}.svg`, `${name} 英雄详情框`]),
  ['结算', 'ui_victory_title.svg', '胜利标题底'],
  ['结算', 'ui_defeat_title.svg', '失败标题底'],
];
fs.writeFileSync(path.join(outDir, 'ui_components_manifest.json'), JSON.stringify({ generatedAt: new Date().toISOString(), designBase: '430x760 portrait', style: '敦煌壁画 / 石刻金边 / 卷轴材质', assets: manifest.map(([category, file, note]) => ({ category, file, note })) }, null, 2));

const groups = manifest.reduce((acc, [category, file, note]) => {
  (acc[category] ??= []).push({ file, note });
  return acc;
}, {});
const preview = `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>敦煌 UI 组件第一版</title><style>body{margin:0;background:#17100c;color:#fff4c7;font-family:PingFang SC,Microsoft YaHei,sans-serif;padding:24px}.wrap{max-width:1100px;margin:auto}h1{color:#ffd27a}h2{color:#d6b45a;border-bottom:1px solid #5d3b22;padding-bottom:8px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:18px}.item{background:#241710;border:1px solid #5d3b22;border-radius:14px;padding:14px;min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center}.item img{max-width:100%;max-height:110px}.note{font-size:13px;color:#ddd2b0;text-align:center;margin-top:10px}.file{font-size:11px;color:#9f8a68;text-align:center;margin-top:4px;word-break:break-all}</style></head><body><div class="wrap"><h1>《敦煌：万象归墟》UI 组件第一版</h1><p>定位：可接入 Web MVP 的第一版组件库；风格：敦煌壁画、石刻金边、卷轴材质、低科技感。</p>${Object.entries(groups).map(([cat, arr]) => `<h2>${cat}</h2><div class="grid">${arr.map(({file,note}) => `<div class="item"><img src="../ui/${file}" alt="${note}"><div class="note">${note}</div><div class="file">${file}</div></div>`).join('')}</div>`).join('')}</div></body></html>`;
fs.writeFileSync(path.join(previewDir, 'ui-components-v1.html'), preview);
console.log(`Generated ${manifest.length} UI assets in ${path.relative(root, outDir)}`);
console.log(`Preview: ${path.relative(root, path.join(previewDir, 'ui-components-v1.html'))}`);
