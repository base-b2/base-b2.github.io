/* BaseBug | Moderne Vektorgrafiken (SVG) für Türme, Ausrüstung und Symbole.
   Spielfarben: bewusst etwas bunter als das Base B Corporate Design (nur innerhalb des Spiels). */
'use strict';
const GP = { tinte: '#1C2E4A', bordeaux: '#6A1B2B', rot: '#E0566B', orange: '#F29E4C', gelb: '#F7C948', gruen: '#3FB984',
  tuerkis: '#2EC4B6', blau: '#4C8DF2', violett: '#8E6CF2', weiss: '#FFFFFF', grau: '#A9AEBB' };
const RAR_FARBE = [GP.grau, GP.blau, GP.violett, GP.orange, GP.tuerkis];
const GEGNER_FARBE = { bug: GP.violett, kaefer: '#2F8F6B', motte: '#6C7A96', wurm: '#D9822B', virus: GP.rot, schild: '#1F9E92', mini: GP.violett,
  ente: GP.gelb, hotfix: '#2F9E6B', phantom: '#8C8FB8', glitch: '#1BA7A0', speicherleck: GP.rot, schleife: GP.blau, bluescreen: '#2D63C8', kernel: '#B3364A' };

const T = GP.tinte, sw = 'stroke="' + T + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const basis = (f) => `<circle cx="32" cy="34" r="25" fill="${f}" ${sw}/><circle cx="32" cy="34" r="18" fill="#FFFFFF" fill-opacity=".22"/>`;
const SVG_TEILE = {
  turm_pfeil: basis(GP.blau) + `<path d="M15 26 Q32 6 49 26" fill="none" ${sw} stroke-width="4"/><path d="M32 44 V10" stroke="${GP.rot}" stroke-width="4.5" stroke-linecap="round"/><path d="M25 17 L32 8 L39 17" fill="none" stroke="${GP.rot}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="24" y="36" width="16" height="12" rx="5" fill="#fff" ${sw}/>`,
  turm_kanone: basis(GP.orange) + `<rect x="25" y="7" width="14" height="26" rx="5" fill="${T}"/><rect x="23" y="5" width="18" height="7" rx="3.5" fill="${GP.rot}" ${sw} stroke-width="2.5"/><circle cx="32" cy="39" r="13" fill="${T}"/><circle cx="27.5" cy="34.5" r="4" fill="#fff" fill-opacity=".4"/>`,
  turm_frost: basis(GP.tuerkis) + `<g stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M32 12V56M13 23L51 45M51 23L13 45"/></g><g stroke="${T}" stroke-width="2" stroke-linecap="round" fill="none"><path d="M27 15 L32 19 L37 15M27 53 L32 49 L37 53"/></g><circle cx="32" cy="34" r="7" fill="${GP.blau}" ${sw} stroke-width="2.5"/>`,
  turm_flak: basis(GP.gruen) + `<rect x="18" y="7" width="9" height="27" rx="3.5" fill="${T}"/><rect x="37" y="7" width="9" height="27" rx="3.5" fill="${T}"/><rect x="14" y="30" width="36" height="19" rx="8" fill="${T}"/><circle cx="24" cy="39.5" r="3.5" fill="${GP.gelb}"/><circle cx="40" cy="39.5" r="3.5" fill="${GP.gelb}"/>`,
  turm_blitz: basis(GP.violett) + `<path d="M37 7 L19 37 H31 L26 61 L47 29 H35 Z" fill="${GP.gelb}" ${sw}/>`,
  turm_laser: basis(GP.rot) + `<path d="M32 3V12" stroke="${GP.gelb}" stroke-width="5" stroke-linecap="round"/><path d="M32 10 L47 42 H17 Z" fill="#fff" ${sw}/><circle cx="32" cy="31" r="6" fill="${GP.rot}" ${sw} stroke-width="2.5"/>`,
  turm_mine: basis(GP.gelb) + `<rect x="25" y="8" width="14" height="8" rx="3" fill="${T}"/><rect x="17" y="14" width="30" height="40" rx="7" fill="#fff" ${sw}/><rect x="21" y="36" width="22" height="14" rx="3" fill="${GP.gruen}"/><path d="M35 18 L24 34 H31 L28 47 L41 29 H34 Z" fill="${GP.orange}" ${sw} stroke-width="2.5"/>`,
  item_tastatur: `<rect x="5" y="17" width="54" height="32" rx="8" fill="${T}"/>` +
    [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${10 + i * 7.6}" y="22" width="6" height="6" rx="2" fill="${[GP.rot, GP.orange, GP.gelb, GP.gruen, GP.blau, GP.violett][i]}"/>`).join('') +
    [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${10 + i * 7.6}" y="30" width="6" height="6" rx="2" fill="#fff"/>`).join('') + `<rect x="18" y="39" width="28" height="5" rx="2.5" fill="#fff"/>`,
  item_maus: `<rect x="17" y="6" width="30" height="52" rx="15" fill="#fff" ${sw} stroke-width="3.5"/><path d="M32 6V25M17 25H47" ${sw}/><rect x="29" y="11" width="6" height="10" rx="3" fill="${GP.rot}"/><path d="M24 45 H40" stroke="${GP.tuerkis}" stroke-width="4" stroke-linecap="round"/>`,
  item_kopfhoerer: `<path d="M12 40 V32 a20 20 0 0 1 40 0 V40" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/><rect x="7" y="33" width="15" height="24" rx="7" fill="${GP.violett}" ${sw}/><rect x="42" y="33" width="15" height="24" rx="7" fill="${GP.violett}" ${sw}/><circle cx="14.5" cy="45" r="3" fill="#fff"/><circle cx="49.5" cy="45" r="3" fill="#fff"/>`,
  item_netzteil: `<rect x="24" y="5" width="16" height="9" rx="3" fill="${T}"/><rect x="11" y="11" width="42" height="47" rx="9" fill="${T}"/><rect x="16" y="16" width="32" height="37" rx="6" fill="${GP.gruen}"/><path d="M35 19 L23 37 H31 L28 50 L41 31 H33 Z" fill="${GP.gelb}" ${sw} stroke-width="2.5"/>`,
  sym_gold: `<circle cx="32" cy="32" r="26" fill="${GP.gelb}" ${sw} stroke-width="4"/><circle cx="32" cy="32" r="17" fill="none" stroke="${GP.orange}" stroke-width="4"/><path d="M32 22V42M26 27H36M28 37H38" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`,
  sym_strom: `<circle cx="32" cy="32" r="26" fill="${GP.gelb}" ${sw} stroke-width="4"/><path d="M36 11 L19 36 H30 L26 53 L45 27 H34 Z" fill="${T}" stroke="${T}" stroke-width="2" stroke-linejoin="round"/>`,
  sym_hp:`<path d="M32 56 C10 41 6 30 9 21 C12 11 26 9 32 19 C38 9 52 11 55 21 C58 30 54 41 32 56Z" fill="${GP.rot}" ${sw} stroke-width="4"/><path d="M18 24 C19 19 23 17 26 18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  sym_bits: `<rect x="9" y="9" width="46" height="46" rx="10" fill="${GP.bordeaux}"/><rect x="17" y="17" width="12" height="12" rx="2" fill="#fff"/><rect x="35" y="25" width="12" height="4" rx="1" fill="${GP.gelb}"/><rect x="17" y="35" width="12" height="12" rx="2" fill="#fff"/><rect x="35" y="35" width="12" height="12" rx="2" fill="#fff"/>`,
  sym_buch: `<path d="M10 12 Q10 8 14 8 H30 V56 H14 Q10 56 10 52Z" fill="${GP.violett}" ${sw}/><path d="M54 12 Q54 8 50 8 H34 V56 H50 Q54 56 54 52Z" fill="${GP.blau}" ${sw}/><path d="M30 8 Q32 6 34 8 V56 Q32 58 30 56Z" fill="${T}"/><path d="M16 18 H24M16 25 H24M40 18 H48M40 25 H48" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  sym_xp: `<circle cx="32" cy="32" r="26" fill="${GP.gruen}" ${sw} stroke-width="4"/><path d="M20 34 L32 22 L44 34M20 46 L32 34 L44 46" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  sym_kaffee: `<path d="M12 22 H44 V44 a12 12 0 0 1 -12 12 H24 a12 12 0 0 1 -12 -12 Z" fill="#fff" ${sw} stroke-width="3.5"/><rect x="16" y="26" width="24" height="7" rx="3" fill="#8A5A3B"/><path d="M44 28 h4 a7 7 0 0 1 0 14 h-4" fill="none" ${sw} stroke-width="3.5"/>`,
};
/* Türme: fester Sockel (sitzt wie eine Platte auf dem Feld) und ein Kopf, der sich zum Ziel dreht.
   Köpfe zeigen nach oben, Drehpunkt ist die Bildmitte (32/32). turm_x = Sockel + Kopf für Menüs und Leiste. */
const TURM_FARBE = { pfeil: GP.blau, kanone: GP.orange, frost: GP.tuerkis, flak: GP.gruen, blitz: GP.violett, laser: GP.rot, mine: GP.gelb };
const sockel = (f) => `<rect x="9" y="12" width="46" height="46" rx="13" fill="${T}" fill-opacity=".22"/><rect x="8" y="8" width="48" height="48" rx="13" fill="#EEF1F5" ${sw}/>` +
  `<rect x="12.5" y="12.5" width="39" height="39" rx="10" fill="${f}" fill-opacity=".3"/>` + [[14, 14], [50, 14], [14, 50], [50, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#A9AEBB"/>`).join('');
const TURM_KOPF = {
  pfeil: `<circle cx="32" cy="36" r="11" fill="${GP.blau}" ${sw}/><circle cx="28.5" cy="32.5" r="3" fill="#fff" fill-opacity=".45"/><path d="M13 29 Q32 13 51 29" fill="none" stroke="${T}" stroke-width="4.5" stroke-linecap="round"/>` +
    `<path d="M14 29 L32 37 L50 29" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M32 41 V10" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/><path d="M26.5 15 L32 8 L37.5 15" fill="none" stroke="${GP.rot}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  kanone: `<rect x="26" y="6" width="12" height="26" rx="4" fill="${T}"/><rect x="24" y="4" width="16" height="7" rx="3" fill="${GP.rot}" ${sw} stroke-width="2.5"/><circle cx="32" cy="37" r="14" fill="${GP.orange}" ${sw}/><circle cx="27" cy="32" r="4" fill="#fff" fill-opacity=".45"/><circle cx="32" cy="37" r="5" fill="${T}" fill-opacity=".25"/>`,
  frost: `<circle cx="32" cy="32" r="13" fill="${GP.tuerkis}" ${sw}/><g stroke="#fff" stroke-width="4.5" stroke-linecap="round"><path d="M32 13V51M15.5 22.5L48.5 41.5M48.5 22.5L15.5 41.5"/></g>` +
    `<g stroke="${T}" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M28 15 L32 18.5 L36 15M28 49 L32 45.5 L36 49"/></g><circle cx="32" cy="32" r="5.5" fill="${GP.blau}" ${sw} stroke-width="2.2"/>`,
  flak: `<rect x="21" y="6" width="8" height="25" rx="3" fill="${T}"/><rect x="35" y="6" width="8" height="25" rx="3" fill="${T}"/><rect x="20" y="5" width="10" height="5" rx="2" fill="${GP.gelb}"/><rect x="34" y="5" width="10" height="5" rx="2" fill="${GP.gelb}"/>` +
    `<rect x="15" y="25" width="34" height="22" rx="10" fill="${GP.gruen}" ${sw}/><circle cx="25" cy="36" r="3" fill="#fff" fill-opacity=".6"/><circle cx="39" cy="36" r="3" fill="#fff" fill-opacity=".6"/>`,
  blitz: `<circle cx="32" cy="32" r="15" fill="${GP.violett}" ${sw}/><circle cx="32" cy="32" r="10.5" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M35.5 18 L25 34 H31 L28 46 L39.5 29 H33 Z" fill="${GP.gelb}" ${sw} stroke-width="2"/>`,
  laser: `<circle cx="32" cy="37" r="13" fill="${GP.rot}" ${sw}/><rect x="29" y="3" width="6" height="12" rx="3" fill="${GP.gelb}" ${sw} stroke-width="2"/><path d="M32 10 L45 38 H19 Z" fill="#fff" ${sw}/><circle cx="32" cy="30" r="5.5" fill="${GP.rot}" ${sw} stroke-width="2.2"/>`,
  mine: `<circle cx="32" cy="32" r="16" fill="${GP.gelb}" ${sw}/>` + [0, 120, 240].map((w) => `<path d="M32 32 L27 17 Q32 13 37 17 Z" fill="#fff" stroke="${T}" stroke-width="2" stroke-linejoin="round" transform="rotate(${w} 32 32)"/>`).join('') +
    `<circle cx="32" cy="32" r="6" fill="${GP.orange}" ${sw} stroke-width="2.2"/><path d="M33 28 L30 33 H32.5 L31 36.5 L34.5 31.5 H32 Z" fill="#fff"/>`,
};
/* Sockel im Look eines Sets (Turm-Skins): eigene Platte, farbiger Rand, Bolzen; Gaming mit RGB-Kante */
const sockelSkin = (f, k) => `<rect x="9" y="12" width="46" height="46" rx="13" fill="${T}" fill-opacity=".25"/><rect x="8" y="8" width="48" height="48" rx="13" fill="${k.platte}" ${sw}/>` +
  (k.rgb ? [GP.rot, GP.gelb, GP.gruen, GP.blau].map((c, i) => `<path d="${['M14 10.5 H50', 'M53.5 14 V50', 'M50 53.5 H14', 'M10.5 50 V14'][i]}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`).join('')
    : `<rect x="10.5" y="10.5" width="43" height="43" rx="11" fill="none" stroke="${k.rand}" stroke-width="2"/>`) +
  `<rect x="14" y="14" width="36" height="36" rx="9" fill="${f}" fill-opacity=".3"/>` + [[15, 15], [49, 15], [15, 49], [49, 49]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${k.bolzen}"/>`).join('');
for (const a in TURM_KOPF) for (const k in SKINS) SVG_TEILE['sockel_' + a + '_' + k] = sockelSkin(TURM_FARBE[a], SKINS[k]);
for (const a in TURM_KOPF) { SVG_TEILE['sockel_' + a] = sockel(TURM_FARBE[a]); SVG_TEILE['kopf_' + a] = TURM_KOPF[a]; SVG_TEILE['turm_' + a] = sockel(TURM_FARBE[a]) + TURM_KOPF[a]; }
/* Ausrüstung je Platz und Set: Büro hell und schlicht, Gaming schwarz mit RGB, Server dunkelblau mit Türkis-LEDs, Retro beige-braun */
const SETF = {
  buero: { k: '#EEF1F5', t: '#C8CFDA', a: GP.blau },
  gaming: { k: '#262A33', t: '#454C5A', a: GP.rot },
  server: { k: '#2E4468', t: '#4C6890', a: GP.tuerkis },
  retro: { k: '#EADFC4', t: '#A8845A', a: GP.orange },
  hackathon: { k: '#3A2E6B', t: '#6C5BC4', a: GP.gelb },
};
const rgb = (x, y, w, h) => [GP.rot, GP.gelb, GP.gruen, GP.blau].map((f, i) => `<rect x="${x + i * w / 4}" y="${y}" width="${w / 4 + 0.3}" height="${h}" fill="${f}"/>`).join('');
const ITEM_SVG = {
  tastatur: (s, p) => {
    let k = s === 'retro' ? `<path d="M32 15 C30 8 38 8 36 3" fill="none" stroke="${T}" stroke-width="2.5" stroke-linecap="round"/>` : '';
    k += `<rect x="4" y="${s === 'retro' ? 14 : 17}" width="56" height="${s === 'retro' ? 38 : 33}" rx="8" fill="${p.k}" ${sw}/>`;
    if (s === 'gaming') k += `<clipPath id="kb-g"><rect x="6" y="46" width="52" height="3" rx="1.5"/></clipPath><g clip-path="url(#kb-g)">${rgb(6, 46, 52, 3)}</g>`;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
      let f = p.t; if (s === 'gaming' && ((r === 0 && i === 1) || (r === 1 && i <= 2))) f = p.a; if (s === 'buero' && r === 1 && i === 6) f = p.a; if (s === 'retro' && r === 2 && i === 0) f = p.a;
      k += `<rect x="${9 + i * 6.8}" y="${22 + r * 6.6}" width="5.2" height="5" rx="1.5" fill="${f}"/>`; }
    k += `<rect x="18" y="${s === 'gaming' ? 41 : 42}" width="28" height="4" rx="2" fill="${s === 'retro' ? p.t : p.t}"/>`;
    if (s === 'server') k += `<rect x="42" y="10" width="15" height="7" rx="2" fill="${T}"/><circle cx="46" cy="13.5" r="1.4" fill="${p.a}"/><circle cx="50.5" cy="13.5" r="1.4" fill="${p.a}"/><circle cx="8" cy="46" r="1.3" fill="${p.t}"/><circle cx="56" cy="46" r="1.3" fill="${p.t}"/>`;
    return k; },
  maus: (s, p) => {
    if (s === 'gaming') return `<path d="M20 12 L32 6 L44 12 L48 40 L41 58 H23 L16 40 Z" fill="${p.k}" ${sw}/><path d="M32 7 V26 M18 26 H46" stroke="${p.t}" stroke-width="2"/><rect x="29.5" y="12" width="5" height="10" rx="2.5" fill="${p.a}"/>` +
      `<clipPath id="ms-g"><path d="M19 44 L23 56 H41 L45 44 Z"/></clipPath><g clip-path="url(#ms-g)">${rgb(19, 44, 26, 3.5)}</g><rect x="14" y="28" width="3" height="5" rx="1" fill="${p.a}"/><rect x="14" y="34" width="3" height="5" rx="1" fill="${p.a}"/>`;
    if (s === 'retro') return `<path d="M32 14 C32 6 44 8 44 2" fill="none" stroke="${T}" stroke-width="2.5" stroke-linecap="round"/><rect x="14" y="14" width="36" height="44" rx="11" fill="${p.k}" ${sw}/>` +
      `<rect x="18" y="18" width="12.5" height="14" rx="4" fill="${p.t}"/><rect x="33.5" y="18" width="12.5" height="14" rx="4" fill="${p.t}"/><circle cx="32" cy="46" r="4" fill="${p.a}"/>`;
    const brt = s === 'server' ? 26 : 30, x = 32 - brt / 2;
    return `<rect x="${x}" y="6" width="${brt}" height="52" rx="${brt / 2}" fill="${p.k}" ${sw}/><path d="M32 6V25M${x} 25H${x + brt}" stroke="${s === 'buero' ? T : p.t}" stroke-width="${s === 'buero' ? 2.5 : 2}"/>` +
      `<rect x="29" y="11" width="6" height="10" rx="3" fill="${p.a}"/>` + (s === 'server' ? `<path d="M25 47 H39" stroke="${p.a}" stroke-width="3" stroke-linecap="round"/>` : `<path d="M25 46 H39" stroke="${p.t}" stroke-width="3" stroke-linecap="round"/>`); },
  kopfhoerer: (s, p) => {
    if (s === 'retro') return `<path d="M13 38 V30 a19 19 0 0 1 38 0 V38" fill="none" stroke="${GP.grau}" stroke-width="3" stroke-linecap="round"/><path d="M13 38 V30 a19 19 0 0 1 38 0 V38" fill="none" stroke="${T}" stroke-width="1" stroke-linecap="round" stroke-opacity=".5"/>` +
      `<circle cx="14" cy="44" r="11" fill="${p.a}" ${sw}/><circle cx="50" cy="44" r="11" fill="${p.a}" ${sw}/><circle cx="14" cy="44" r="4" fill="${p.t}"/><circle cx="50" cy="44" r="4" fill="${p.t}"/>`;
    const gr = s === 'gaming' ? 17 : 15, band = s === 'buero' ? p.t : p.k;
    let k = `<path d="M12 40 V32 a20 20 0 0 1 40 0 V40" fill="none" stroke="${s === 'buero' ? T : band}" stroke-width="5" stroke-linecap="round"/>` +
      `<rect x="${14.5 - gr / 2}" y="31" width="${gr}" height="26" rx="${gr / 2}" fill="${p.k}" ${sw}/><rect x="${49.5 - gr / 2}" y="31" width="${gr}" height="26" rx="${gr / 2}" fill="${p.k}" ${sw}/>`;
    if (s === 'gaming') k += `<rect x="9" y="37" width="11" height="14" rx="5.5" fill="none" stroke="${p.a}" stroke-width="2"/><rect x="44" y="37" width="11" height="14" rx="5.5" fill="none" stroke="${GP.blau}" stroke-width="2"/><path d="M16 54 Q22 60 30 58" fill="none" stroke="${T}" stroke-width="2.5" stroke-linecap="round"/><circle cx="31" cy="58" r="2.5" fill="${p.a}"/>`;
    if (s === 'buero') k += `<path d="M14 54 Q18 61 28 59" fill="none" stroke="${T}" stroke-width="2.5" stroke-linecap="round"/><circle cx="29.5" cy="58.5" r="3" fill="${p.a}"/><circle cx="14.5" cy="44" r="3" fill="${p.t}"/><circle cx="49.5" cy="44" r="3" fill="${p.t}"/>`;
    if (s === 'server') k += `<path d="M14.5 37 V51 M49.5 37 V51" stroke="${p.a}" stroke-width="3" stroke-linecap="round"/>`;
    return k; },
  netzteil: (s, p) => {
    if (s === 'buero') return `<path d="M58 32 C62 40 54 48 60 56" fill="none" stroke="${T}" stroke-width="2.5" stroke-linecap="round"/><rect x="3" y="22" width="54" height="20" rx="6" fill="${p.k}" ${sw}/>` +
      [12, 26, 40].map((x) => `<circle cx="${x}" cy="32" r="5.5" fill="${p.t}"/><circle cx="${x - 2}" cy="32" r="1.1" fill="${T}"/><circle cx="${x + 2}" cy="32" r="1.1" fill="${T}"/>`).join('') + `<rect x="49" y="28" width="5" height="8" rx="1.5" fill="${GP.rot}"/>`;
    if (s === 'gaming') return `<rect x="8" y="12" width="48" height="42" rx="8" fill="${p.k}" ${sw}/><clipPath id="nt-g"><circle cx="32" cy="33" r="16"/></clipPath><circle cx="32" cy="33" r="16" fill="none" stroke="${p.a}" stroke-width="3"/>` +
      `<g clip-path="url(#nt-g)"><circle cx="32" cy="33" r="13" fill="${p.t}"/></g>` + [0, 72, 144, 216, 288].map((w) => `<path d="M32 33 L32 22 Q38 24 36 30 Z" fill="${p.k}" transform="rotate(${w} 32 33)"/>`).join('') + `<circle cx="32" cy="33" r="3.5" fill="${p.a}"/>`;
    if (s === 'server') return `<rect x="15" y="5" width="34" height="54" rx="6" fill="${p.k}" ${sw}/><rect x="20" y="10" width="24" height="10" rx="2" fill="${T}"/><path d="M23 15 H34" stroke="${p.a}" stroke-width="2.5" stroke-linecap="round"/>` +
      [26, 32, 38, 44].map((y) => `<path d="M21 ${y} H43" stroke="${p.t}" stroke-width="2.2" stroke-linecap="round"/>`).join('') + `<circle cx="24" cy="52" r="2" fill="${p.a}"/><circle cx="30" cy="52" r="2" fill="${GP.gruen}"/>`;
    return `<rect x="26" y="5" width="12" height="8" rx="2" fill="${GP.grau}" ${sw} stroke-width="2"/><rect x="14" y="11" width="36" height="48" rx="7" fill="${T}" ${sw}/><path d="M14 30 V18 a7 7 0 0 1 7 -7 H43 a7 7 0 0 1 7 7 V30 Z" fill="${p.a}"/>` +
      `<path d="M32 16 V26 M27 21 H37" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M27 45 H37" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`; },
};
/* Event-Sets: eigene Variante mit Funkeln (vier goldene Sterne um das Teil) */
const FUNKELN = [[8, 9, 5], [55, 12, 4], [52, 54, 5], [10, 52, 3.5]].map(([x, y, r]) => `<path class="funkeln" d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="#F7C948" stroke="${T}" stroke-width="1.2"/>`).join('');
for (const sl in ITEM_SVG) for (const s in SETF) SVG_TEILE['item_' + sl + '_' + s] = ITEM_SVG[sl](s, SETF[s]) + (SETS[s] && SETS[s].exklusiv ? FUNKELN : '');
/* Seltenheit zusätzlich als Form (nicht nur Farbe): Kreis, Raute, Dreieck, Stern, Funke (Quanten).
   Unterstufen 1 und 2 als kleine Ziffer neben dem Symbol. */
function rarSym(r, px = 12, u = 0) {
  const f = RAR_FARBE[r] || GP.grau, d = [
    '<circle cx="12" cy="12" r="7"/>',
    '<path d="M12 3 L20 12 L12 21 L4 12 Z"/>',
    '<path d="M12 3.5 L21 19.5 H3 Z"/>',
    '<path d="M12 2.6l2.85 5.9 6.5.92-4.7 4.55 1.13 6.43L12 17.35l-5.78 3.05 1.13-6.43-4.7-4.55 6.5-.92z"/>',
    '<path d="M12 1.5 C13 9 15 11 22.5 12 C15 13 13 15 12 22.5 C11 15 9 13 1.5 12 C9 11 11 9 12 1.5 Z"/>'][r] || '';
  const name = RAR[r] ? RAR[r].n + (u ? ' ' + u : '') : '';
  return '<svg class="rar-sym" viewBox="0 0 24 24" width="' + px + '" height="' + px + '" aria-label="' + name + '" role="img"><g fill="' + f + '" stroke="#1C2E4A" stroke-width="1.8" stroke-linejoin="round">' + d + '</g></svg>' +
    (u ? '<b class="rar-u" style="--rf:' + f + '" aria-hidden="true">' + u + '</b>' : ''); }
/* Datenvolumen: Kreis mit Empfangsbalken */
SVG_TEILE.sym_daten = `<circle cx="32" cy="32" r="26" fill="${GP.blau}" ${sw} stroke-width="4"/>` + [[17, 38, 8], [26, 31, 15], [35, 24, 22], [44, 17, 29]].map(([x, y, h]) => `<rect x="${x}" y="${y}" width="6" height="${h}" rx="2" fill="#fff"/>`).join('');
/* Helden: kleine Roboter mit Bildschirm-Gesicht, je mit eigenem Merkmal. zu = Augen zu (Blinzeln). */
const HG = '#7FE3FF'; /* Leuchtfarbe der Gesichter */
const heldBeine = (x1, x2, y = 49, f = T) => `<rect x="${x1}" y="${y}" width="7" height="9" rx="3" fill="${f}"/><rect x="${x2}" y="${y}" width="7" height="9" rx="3" fill="${f}"/>`;
const heldAugen = (x1, x2, y, w, h, zu, f = HG) => zu
  ? `<rect x="${x1}" y="${y + h / 2 - 1.2}" width="${w}" height="2.4" rx="1.2" fill="${f}"/><rect x="${x2}" y="${y + h / 2 - 1.2}" width="${w}" height="2.4" rx="1.2" fill="${f}"/>`
  : `<rect x="${x1}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${f}"/><rect x="${x2}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${f}"/><circle cx="${x1 + w * 0.65}" cy="${y + h * 0.3}" r="1.1" fill="#fff"/><circle cx="${x2 + w * 0.65}" cy="${y + h * 0.3}" r="1.1" fill="#fff"/>`;
const glanz = (x, y, w, h) => `<path d="M${x} ${y + h} V${y + 5} a5 5 0 0 1 5 -5 H${x + w}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>`;
const HELD_SVG = {
  /* Bit: das Original, blau, Antenne und eine 1 auf der Brust */
  bit: (zu) => `<path d="M32 12V6" stroke="${T}" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="3.6" fill="${GP.gelb}" ${sw} stroke-width="2.2"/>` +
    heldBeine(21, 36) + `<rect x="5" y="29" width="8" height="13" rx="4" fill="${GP.blau}" ${sw} stroke-width="2.5"/><rect x="51" y="29" width="8" height="13" rx="4" fill="${GP.blau}" ${sw} stroke-width="2.5"/>` +
    `<rect x="11" y="12" width="42" height="39" rx="13" fill="${GP.blau}" ${sw}/>` + glanz(15, 16, 12, 10) +
    `<rect x="17" y="18" width="30" height="18" rx="7" fill="${T}"/>` + heldAugen(23, 35, 22, 6, 9, zu) +
    `<path d="M28.5 33 Q32 35 35.5 33" fill="none" stroke="${HG}" stroke-width="1.8" stroke-linecap="round"/>` +
    `<circle cx="32" cy="43.5" r="4.6" fill="${GP.gelb}" ${sw} stroke-width="2"/><path d="M31 41.6 L32.6 40.6 V46.4" fill="none" stroke="${T}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  /* Pixel: klein, schnell, mit Haartolle und Kaffeebecher */
  pixel: (zu) => heldBeine(23, 34, 50) +
    `<path d="M25 24 L27 12 L31 19 L34 9 L37 18 L41 13 L40 24 Z" fill="${GP.orange}" ${sw} stroke-width="2.5"/>` +
    `<rect x="8" y="34" width="7" height="10" rx="3.5" fill="${GP.gruen}" ${sw} stroke-width="2.5"/>` +
    `<rect x="16" y="21" width="32" height="31" rx="11" fill="${GP.gruen}" ${sw}/>` + glanz(20, 25, 9, 8) +
    `<rect x="20" y="26" width="24" height="14" rx="6" fill="${T}"/>` + heldAugen(24, 34, 28.5, 6, 8, zu) +
    `<path d="M29 37 h6" stroke="${HG}" stroke-width="1.8" stroke-linecap="round"/>` +
    `<rect x="47" y="34" width="10" height="11" rx="2.5" fill="#fff" ${sw} stroke-width="2.2"/><path d="M57 36.5 h1.5 a3 3 0 0 1 0 6 H57" fill="none" stroke="${T}" stroke-width="2"/><rect x="48.5" y="37" width="7" height="2.5" rx="1" fill="#8A5A3B"/>` +
    `<path d="M50 31 q-1.5 -2 0 -4 M54 31 q-1.5 -2 0 -4" fill="none" stroke="${GP.grau}" stroke-width="1.6" stroke-linecap="round"/>`,
  /* Byte: breit und kräftig, acht Bits auf dem Bauch, Zündschnur oben */
  byte: (zu) => heldBeine(16, 41) +
    `<path d="M45 17 Q47 10 53 9" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round"/><path d="M54 4 l1.2 3.2 3.3 1 -3.3 1 -1.2 3.3 -1.1 -3.3 -3.3 -1 3.3 -1z" fill="${GP.gelb}" ${sw} stroke-width="1.4"/>` +
    `<rect x="2" y="30" width="7" height="12" rx="3.5" fill="${GP.orange}" ${sw} stroke-width="2.5"/><rect x="55" y="30" width="7" height="12" rx="3.5" fill="${GP.orange}" ${sw} stroke-width="2.5"/>` +
    `<rect x="7" y="16" width="50" height="35" rx="14" fill="${GP.orange}" ${sw}/>` + glanz(11, 20, 12, 9) +
    `<rect x="14" y="21" width="36" height="15" rx="6.5" fill="${T}"/>` + heldAugen(21, 37, 24, 6.5, 8, zu) +
    (zu ? '' : `<path d="M19.5 23 L27.5 25.5 M44.5 23 L36.5 25.5" stroke="${GP.orange}" stroke-width="2.2" stroke-linecap="round"/>`) +
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${13.5 + i * 4.8}" y="40" width="3.4" height="6" rx="1.2" fill="${'10110010'[i] === '1' ? GP.gelb : T}"/>`).join(''),
  /* Cache: Speicherchip als Mütze, Schneeflocke auf der Brust */
  cache: (zu) => heldBeine(21, 36) +
    `<rect x="6" y="31" width="7" height="12" rx="3.5" fill="${GP.tuerkis}" ${sw} stroke-width="2.5"/><rect x="51" y="31" width="7" height="12" rx="3.5" fill="${GP.tuerkis}" ${sw} stroke-width="2.5"/>` +
    `<rect x="12" y="16" width="40" height="35" rx="13" fill="${GP.tuerkis}" ${sw}/>` + glanz(16, 22, 10, 8) +
    [0, 1, 2, 3, 4].map((i) => `<rect x="${16.5 + i * 6.8}" y="4" width="3" height="5" rx="1" fill="${T}"/>`).join('') +
    `<rect x="11" y="8" width="42" height="12" rx="5" fill="${GP.violett}" ${sw}/><rect x="16" y="11.5" width="20" height="2.6" rx="1.3" fill="#fff" fill-opacity=".6"/><circle cx="46" cy="14" r="2" fill="${GP.gelb}"/>` +
    `<rect x="18" y="22.5" width="28" height="14" rx="6" fill="${T}"/>` + heldAugen(23.5, 35.5, 25.5, 5.5, 8, zu, '#BFF4FF') +
    `<g stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M32 39.5 V48.5 M28.1 41.8 L35.9 46.2 M35.9 41.8 L28.1 46.2"/></g>`,
  /* Root: hat alle Rechte. Krone, Umhang, Terminal-Gesicht „>_“ und ein # auf der Brust */
  root: (zu) => `<path d="M14 26 L5 57 Q32 61 59 57 L50 26 Z" fill="${GP.rot}" ${sw}/><path d="M14 26 L9 50" stroke="#fff" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"/>` +
    heldBeine(21, 36, 49, '#121E33') +
    `<rect x="12" y="15" width="40" height="36" rx="13" fill="#2E3B5E" ${sw}/>` + glanz(16, 20, 10, 8) +
    `<path d="M17 17 L18.5 4.5 L25.5 11 L32 2.5 L38.5 11 L45.5 4.5 L47 17 Z" fill="${GP.gelb}" ${sw}/><circle cx="32" cy="11.5" r="2.2" fill="${GP.rot}"/><circle cx="22.5" cy="13" r="1.6" fill="${GP.blau}"/><circle cx="41.5" cy="13" r="1.6" fill="${GP.blau}"/>` +
    `<rect x="17" y="21" width="30" height="16" rx="6" fill="#0B1424"/>` +
    `<path d="M22 25 L27.5 29 L22 33" fill="none" stroke="#5CFF9D" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` +
    (zu ? '' : `<rect x="31" y="31" width="10" height="2.8" rx="1.2" fill="#5CFF9D"/>`) +
    `<g stroke="${GP.gelb}" stroke-width="2" stroke-linecap="round"><path d="M29 40 V48.5 M35 40 V48.5 M26 42.8 H38 M26 46 H38"/></g>`,
  /* Proxy: violetter Wächter mit großem Schild und Visier */
  proxy: (zu) => heldBeine(21, 36) +
    `<rect x="49" y="28" width="8" height="13" rx="4" fill="${GP.violett}" ${sw} stroke-width="2.5"/>` +
    `<rect x="11" y="13" width="42" height="38" rx="12" fill="${GP.violett}" ${sw}/>` + glanz(15, 17, 11, 9) +
    `<path d="M20 7 h24 l-3 6 h-18 z" fill="${GP.gelb}" ${sw} stroke-width="2.2"/>` +
    `<rect x="17" y="19" width="30" height="15" rx="6" fill="${T}"/>` + (zu ? `<rect x="21" y="25.5" width="22" height="2.6" rx="1.3" fill="${HG}"/>` : `<rect x="21" y="23" width="22" height="7" rx="3.5" fill="${HG}"/><rect x="24" y="24.5" width="6" height="2" rx="1" fill="#fff"/>`) +
    `<path d="M2 26 Q10 22 18 26 V38 Q18 47 10 51 Q2 47 2 38 Z" fill="${GP.blau}" ${sw} stroke-width="2.6"/><path d="M10 29 V46 M5 35 H15" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`,
  /* Thread: schlank und grün, drei Fäden mit Knoten als Antennen */
  thread: (zu) => heldBeine(23, 34, 50) +
    [[22, 4, 26], [32, 2, 32], [42, 4, 38]].map(([x, y, x2]) => `<path d="M${x2} 18 Q${(x + x2) / 2 - 3} ${y + 8} ${x} ${y + 3}" fill="none" stroke="${T}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x}" cy="${y + 3}" r="3.2" fill="${GP.gelb}" ${sw} stroke-width="1.8"/>`).join('') +
    `<rect x="9" y="30" width="7" height="12" rx="3.5" fill="${GP.gruen}" ${sw} stroke-width="2.5"/><rect x="48" y="30" width="7" height="12" rx="3.5" fill="${GP.gruen}" ${sw} stroke-width="2.5"/>` +
    `<rect x="15" y="17" width="34" height="35" rx="12" fill="${GP.gruen}" ${sw}/>` + glanz(19, 21, 9, 8) +
    `<rect x="19" y="22" width="26" height="14" rx="6" fill="${T}"/>` + heldAugen(23.5, 35.5, 24.5, 5, 8, zu) +
    `<g stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M24 41 H40 M24 45 H36 M24 49 H38"/></g>`,
  /* Router: grau-blau, zwei Antennen, Lämpchen auf dem Bauch */
  router: (zu) => heldBeine(18, 39) +
    `<path d="M17 18 L12 3 M47 18 L52 3" stroke="${T}" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="3.5" r="2.8" fill="${GP.rot}" ${sw} stroke-width="1.8"/><circle cx="52" cy="3.5" r="2.8" fill="${GP.gruen}" ${sw} stroke-width="1.8"/>` +
    (zu ? '' : `<path d="M5 8 q-3 -4 0 -8 M59 8 q3 -4 0 -8" fill="none" stroke="${HG}" stroke-width="1.8" stroke-linecap="round"/>`) +
    `<rect x="3" y="30" width="7" height="12" rx="3.5" fill="#6C7A96" ${sw} stroke-width="2.5"/><rect x="54" y="30" width="7" height="12" rx="3.5" fill="#6C7A96" ${sw} stroke-width="2.5"/>` +
    `<rect x="8" y="16" width="48" height="35" rx="10" fill="#6C7A96" ${sw}/>` + glanz(12, 20, 12, 8) +
    `<rect x="15" y="21" width="34" height="14" rx="6" fill="${T}"/>` + heldAugen(21, 37, 24, 6, 8, zu) +
    [0, 1, 2, 3].map((i) => `<circle cx="${21 + i * 7.3}" cy="43" r="2.4" fill="${[GP.gruen, GP.gruen, GP.gelb, GP.blau][i]}" ${sw} stroke-width="1.4"/>`).join(''),
  /* Daemon: dunkles Lila, kleine Hörner, Schwanz mit Pfeilspitze, freundlich */
  daemon: (zu) => `<path d="M50 46 Q62 46 58 34 L60 30 L55 32" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 27 L63 34 L55 32 Z" fill="${GP.rot}" ${sw} stroke-width="1.8"/>` +
    heldBeine(21, 36, 49, '#2B1D45') +
    `<path d="M17 18 L13 5 L24 14 Z M47 18 L51 5 L40 14 Z" fill="${GP.rot}" ${sw} stroke-width="2.2"/>` +
    `<rect x="6" y="30" width="7" height="12" rx="3.5" fill="#5B3F8C" ${sw} stroke-width="2.5"/><rect x="51" y="30" width="7" height="12" rx="3.5" fill="#5B3F8C" ${sw} stroke-width="2.5"/>` +
    `<rect x="12" y="13" width="40" height="38" rx="14" fill="#5B3F8C" ${sw}/>` + glanz(16, 18, 10, 8) +
    `<rect x="17" y="20" width="30" height="15" rx="6.5" fill="${T}"/>` + heldAugen(22.5, 35.5, 23, 6, 8, zu, '#FF9EC1') +
    `<path d="M27 31 Q32 34 37 31" fill="none" stroke="#FF9EC1" stroke-width="1.8" stroke-linecap="round"/>` +
    `<text x="32" y="47" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="9" fill="${GP.gelb}">&amp;</text>`,
  /* Patch: weiß, großes Pflaster quer über dem Kopf, Werkzeugtasche */
  patch: (zu) => heldBeine(21, 36) +
    `<rect x="6" y="30" width="7" height="12" rx="3.5" fill="#F4F6F9" ${sw} stroke-width="2.5"/><rect x="51" y="30" width="7" height="12" rx="3.5" fill="#F4F6F9" ${sw} stroke-width="2.5"/>` +
    `<rect x="12" y="13" width="40" height="38" rx="13" fill="#F4F6F9" ${sw}/>` +
    `<g transform="rotate(-18 32 12)"><rect x="17" y="7" width="30" height="10" rx="5" fill="#F2C9A0" ${sw} stroke-width="2"/><rect x="28" y="7" width="8" height="10" fill="#E3B07D"/>` +
    `<circle cx="22" cy="12" r="0.9" fill="${T}"/><circle cx="42" cy="12" r="0.9" fill="${T}"/></g>` +
    `<rect x="17" y="20" width="30" height="15" rx="6.5" fill="${T}"/>` + heldAugen(22.5, 35.5, 23, 6, 8, zu, '#8CFFB4') +
    `<path d="M28.5 31.5 Q32 33.5 35.5 31.5" fill="none" stroke="#8CFFB4" stroke-width="1.8" stroke-linecap="round"/>` +
    `<rect x="25" y="38" width="14" height="10" rx="3" fill="${GP.gruen}" ${sw} stroke-width="2"/><path d="M32 40 V46 M29 43 H35" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
};
/* Neue Grafik für alle Helden (v0.34): weicher Bodenschatten und ein Schein in der Farbe der Rolle */
const ROLLEN_FARBE = { Allrounder: GP.blau, Einzelziel: GP.gruen, 'Fläche': GP.orange, Kontrolle: GP.tuerkis, 'Unterstützung': GP.gelb,
  Verteidigung: GP.violett, Mehrfachziel: GP.gruen, Luftabwehr: GP.blau, Fallen: GP.rot, Heilung: GP.gruen };
const heldBuehne = (id) => `<ellipse cx="32" cy="34" rx="29" ry="27" fill="${ROLLEN_FARBE[HELDEN[id] ? HELDEN[id].rolle : ''] || GP.blau}" fill-opacity=".16"/><ellipse cx="32" cy="59.5" rx="19" ry="3.2" fill="#000" fill-opacity=".18"/>`;
for (const [id, f] of Object.entries(HELD_SVG)) { SVG_TEILE['held_' + id] = heldBuehne(id) + f(false); SVG_TEILE['held_' + id + '_zu'] = heldBuehne(id) + f(true); }
function svg(key, px) { const t = (SVG_TEILE[key] || '').replace(/<[^>]+>/g, (tag) => tag.replace(/stroke-width="[^"]*"(?=[^>]*stroke-width=)/g, '')); return `<svg viewBox="0 0 64 64" width="${px || 64}" height="${px || 64}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${t}</svg>`; }
/* Bilder für das Canvas (einmal vorbereitet) */
const IMG = {};
for (const k in SVG_TEILE) { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(k, 128)); IMG[k] = i; }
const svgFertig = (k) => IMG[k] && IMG[k].complete && IMG[k].naturalWidth;
