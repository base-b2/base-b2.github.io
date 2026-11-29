/* BaseBug | Moderne Vektorgrafiken (SVG) für Türme, Ausrüstung und Symbole.
   Spielfarben: bewusst etwas bunter als das Base B Corporate Design (nur innerhalb des Spiels). */
'use strict';
const GP = { tinte: '#1C2E4A', bordeaux: '#6A1B2B', rot: '#E0566B', orange: '#F29E4C', gelb: '#F7C948', gruen: '#3FB984',
  tuerkis: '#2EC4B6', blau: '#4C8DF2', violett: '#8E6CF2', weiss: '#FFFFFF', grau: '#A9AEBB' };
const RAR_FARBE = [GP.grau, GP.blau, GP.violett, GP.orange];
const GEGNER_FARBE = { bug: GP.violett, kaefer: '#2F8F6B', motte: '#6C7A96', wurm: '#D9822B', virus: GP.rot, schild: '#1F9E92', mini: GP.violett,
  ente: GP.gelb, speicherleck: GP.rot, schleife: GP.blau, bluescreen: '#2D63C8', kernel: '#B3364A' };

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
};
for (const [id, f] of Object.entries(HELD_SVG)) { SVG_TEILE['held_' + id] = f(false); SVG_TEILE['held_' + id + '_zu'] = f(true); }
function svg(key, px) { const t = (SVG_TEILE[key] || '').replace(/<[^>]+>/g, (tag) => tag.replace(/stroke-width="[^"]*"(?=[^>]*stroke-width=)/g, '')); return `<svg viewBox="0 0 64 64" width="${px || 64}" height="${px || 64}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${t}</svg>`; }
/* Bilder für das Canvas (einmal vorbereitet) */
const IMG = {};
for (const k in SVG_TEILE) { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(k, 128)); IMG[k] = i; }
const svgFertig = (k) => IMG[k] && IMG[k].complete && IMG[k].naturalWidth;
