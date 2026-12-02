/* BaseBug | Fotoalbum: Schnappschüsse von Gegnern (fallen im Kampf), Helden (kommen mit der Heldenstufe), Türmen
   (kommen, wenn ein Turm oft gebaut wird) und Makroaufnahmen in hoher Auflösung (beide Selfies einer Art gesammelt).
   Alles wird auf dem Canvas gezeichnet, es gibt keine Bilddateien. Neue Fotos werden gefeiert und tragen „NEU“,
   bis sie einmal groß angesehen wurden. */
'use strict';
const FOTO_FREI = { held: [5, 15], turm: [10, 100] };
const MAKRO_PX = 1600, FOTO_PX = 900;
/* s = Szene, p = Requisite */
const FOTOS_HELD = {
  bit: [{ s: 'buero', p: 'kaffee', de: 'Erster Arbeitstag. Strg + Z liegt griffbereit.', en: 'First day at work. Ctrl + Z within reach.' },
    { s: 'sonne', p: 'stern', de: 'Feierabend. Den Montag hat er rückgängig gemacht.', en: 'Off the clock. He undid Monday.' }],
  pixel: [{ s: 'party', p: 'tassen', de: 'Dritter Kaffee. Vor neun Uhr.', en: 'Third coffee. Before nine.' },
    { s: 'buero', p: 'tempo', de: 'Unscharf? Nein. Nur sehr schnell.', en: 'Blurry? No. Just very fast.' }],
  byte: [{ s: 'party', p: 'konfetti', de: 'Acht Bits, ein Lächeln.', en: 'Eight bits, one smile.' },
    { s: 'nacht', p: 'stern', de: 'Bitte lächeln. Und Abstand halten.', en: 'Say cheese. And keep your distance.' }],
  cache: [{ s: 'eis', p: 'schnee', de: 'Kühl gelagert. Frisch abrufbar.', en: 'Stored cold. Served fresh.' },
    { s: 'buero', p: 'herz', de: 'Erinnert sich jetzt schon an dieses Foto.', en: 'Already remembers this photo.' }],
  root: [{ s: 'terminal', p: 'stern', de: 'sudo lächeln', en: 'sudo smile' },
    { s: 'nacht', p: 'blitz', de: 'Hat das Foto selbst freigegeben.', en: 'Approved this photo personally.' }],
  proxy: [{ s: 'buero', p: 'stern', de: 'Dieses Foto wurde geprüft und weitergeleitet.', en: 'This photo has been checked and forwarded.' },
    { s: 'nacht', p: 'blitz', de: 'Nachtschicht am Eingang. Niemand kommt durch.', en: 'Night shift at the gate. Nobody gets through.' }],
  thread: [{ s: 'party', p: 'konfetti', de: 'Tanzt, lacht und fotografiert. Gleichzeitig.', en: 'Dancing, laughing and taking photos. At once.' },
    { s: 'terminal', p: 'tempo', de: 'Drei Aufgaben, ein Lächeln.', en: 'Three tasks, one smile.' }],
  router: [{ s: 'sonne', p: 'stern', de: 'Volle Balken. Endlich Urlaub.', en: 'Full bars. Holiday at last.' },
    { s: 'buero', p: 'blitz', de: 'Zweimal blinken heißt: alles gut.', en: 'Blinking twice means: all good.' }],
  daemon: [{ s: 'nacht', p: 'stern', de: 'Startet um 3 Uhr nachts. Jeden Tag.', en: 'Starts at 3 a.m. Every day.' },
    { s: 'terminal', p: 'herz', de: 'Hintergrundprozess, Vordergrundlächeln.', en: 'Background process, foreground smile.' }],
  patch: [{ s: 'buero', p: 'herz', de: 'Version 1.0.1. Jetzt mit weniger Fehlern.', en: 'Version 1.0.1. Now with fewer bugs.' },
    { s: 'eis', p: 'schnee', de: 'Kühl bleiben, Neustart folgt.', en: 'Stay cool, restart incoming.' }],
};
const FOTOS_TURM = {
  pfeil: [{ s: 'feld', p: 'ziel', de: 'Ziel erfasst. Der Fotograf auch.', en: 'Target acquired. So is the photographer.' },
    { s: 'sonne', p: 'stern', de: 'Hundert Pfeile, null Ausreden.', en: 'A hundred arrows, zero excuses.' }],
  kanone: [{ s: 'feld', p: 'rauch', de: 'Leise ist anders.', en: 'Quiet is something else.' },
    { s: 'party', p: 'konfetti', de: 'Konfetti-Modus. Leider nur fürs Foto.', en: 'Confetti mode. For the photo only.' }],
  frost: [{ s: 'eis', p: 'schnee', de: 'Bitte nicht auftauen.', en: 'Do not defrost.' },
    { s: 'nacht', p: 'stern', de: 'Cool bleiben. Immer.', en: 'Stay cool. Always.' }],
  flak: [{ s: 'sonne', p: 'motte', de: 'Kinn hoch, Blick nach oben.', en: 'Chin up, eyes on the sky.' },
    { s: 'nacht', p: 'stern', de: 'Sternschnuppe? Wurde abgefangen.', en: 'Shooting star? Intercepted.' }],
  blitz: [{ s: 'gewitter', p: 'blitz', de: 'Spannung: 100 %. Frisur: auch.', en: 'Voltage: 100 %. Hair: also.' },
    { s: 'buero', p: 'kaffee', de: 'Lädt ein Handy in zwei Sekunden.', en: 'Charges a phone in two seconds.' }],
  laser: [{ s: 'nacht', p: 'strahl', de: 'Nicht in den Strahl schauen. Auch nicht fürs Foto.', en: 'Do not look into the beam. Not even for the photo.' },
    { s: 'party', p: 'herz', de: 'Rote Augen? Absicht.', en: 'Red eyes? On purpose.' }],
  mine: [{ s: 'feld', p: 'blitz', de: 'Lädt. Bitte warten.', en: 'Charging. Please wait.' },
    { s: 'sonne', p: 'kaffee', de: 'Strom für alle. Kaffee nur für sich.', en: 'Power for everyone. Coffee just for itself.' }],
};
const MAKRO = {
  bug: { de: 'Krabbler, 40-fach vergrößert. Von nahem auch nicht ordentlicher.', en: 'Crawler at 40x. Not any tidier up close.' },
  kaefer: { de: 'Panzerkäfer im Streiflicht. Die Panzerung ist echt, die Eile nicht.', en: 'Armored beetle in raking light. The armor is real, the hurry is not.' },
  motte: { de: 'Motte an der Schreibtischlampe. Jede Schuppe einzeln, sie hatte Zeit.', en: 'Moth at the desk lamp. Every scale in place, she had time.' },
  virus: { de: 'Virus unter dem Elektronenmikroskop. Bitte nicht weiterleiten.', en: 'Virus under the electron microscope. Please do not forward.' },
};

/* ---------- Liste, Freischaltung, Texte ---------- */
function fotoListe() { const l = [];
  for (const g in MAKRO) l.push({ id: 'm_' + g, gr: 'makro', g });
  for (const g in FOTOS) for (const i of [0, 1]) l.push({ id: g + '_' + i, gr: 'gegner', g, i });
  for (const g in FOTOS_HELD) for (const i of [0, 1]) l.push({ id: 'h_' + g + '_' + i, gr: 'held', g, i });
  for (const g in FOTOS_TURM) for (const i of [0, 1]) l.push({ id: 't_' + g + '_' + i, gr: 'turm', g, i });
  return l; }
function fotoInfo(id) { const t = id.split('_');
  if (t[0] === 'm') return { id, gr: 'makro', g: t[1] };
  if (t[0] === 'h') return { id, gr: 'held', g: t[1], i: +t[2] };
  if (t[0] === 't') return { id, gr: 'turm', g: t[1], i: +t[2] };
  return { id, gr: 'gegner', g: t[0], i: +t[1] }; }
function fotoFrei(f) { if (window.PRESENTER_AKTIV) return true;
  if (f.gr === 'gegner') return !!SP.fotos[f.id];
  if (f.gr === 'makro') return !!(SP.fotos[f.g + '_0'] && SP.fotos[f.g + '_1']);
  if (f.gr === 'held') return (SP.helden[f.g] || 0) >= FOTO_FREI.held[f.i];
  return ((SP.karten || {})['t:' + f.g] || 0) >= FOTO_FREI.turm[f.i]; }
function fotoDaten(f) { return f.gr === 'makro' ? MAKRO[f.g] : f.gr === 'held' ? FOTOS_HELD[f.g][f.i] : f.gr === 'turm' ? FOTOS_TURM[f.g][f.i] : FOTOS[f.g][f.i]; }
const fotoUnterschrift = (id) => { const d = fotoDaten(fotoInfo(id)); return d[SPRACHE] || d.de; };
const fotoTitel = (f) => f.gr === 'makro' ? L('Makro') + ': ' + GEGNER[f.g].n : f.gr === 'held' ? HELDEN[f.g].n : f.gr === 'turm' ? TUERME[f.g].n : GEGNER[f.g].n;
function fotoBedingung(f) {
  if (f.gr === 'gegner') return L('Fällt im Kampf');
  if (f.gr === 'makro') return L('Beide Selfies: {n}', { n: GEGNER[f.g].n });
  if (f.gr === 'held') return L('{n} auf Stufe {s}', { n: HELDEN[f.g].n, s: FOTO_FREI.held[f.i] });
  return L('{n} {z}-mal bauen', { n: TUERME[f.g].n, z: FOTO_FREI.turm[f.i] }); }
const fotoNeuZahl = () => Object.keys(SP.fotoNeu || {}).length;
/* im Menü aufgerufen: neu freigeschaltete Fotos feiern und als NEU markieren (alte Stände: einmal still übernehmen) */
function fotosPruefen() { if (window.PRESENTER_AKTIV || !SP) return; SP.fotoNeu = SP.fotoNeu || {};
  const frei = fotoListe().filter(fotoFrei);
  if (!SP.fotoBekannt) { SP.fotoBekannt = {}; for (const f of frei) SP.fotoBekannt[f.id] = 1; return; }
  for (const f of frei) if (!SP.fotoBekannt[f.id]) { SP.fotoBekannt[f.id] = 1; SP.fotoNeu[f.id] = 1; feierDazu({ art: 'foto', id: f.id }); } }

/* ---------- Zeichnen ---------- */
function fotoZufall(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const fotoHash = (id) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function fotoZeichnen(c, id) { const x = c.getContext('2d'), s = c.width, f = fotoInfo(id);
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, s, s); x.lineCap = 'butt'; x.lineJoin = 'miter'; x.setLineDash([]);
  if (f.gr === 'gegner') fotoMalen(x, id, s);
  else if (f.gr === 'makro') makroMalen(x, f.g, s);
  else einheitMalen(c, x, f, s);
  x.restore(); fotoRahmen(x, s, id); }
/* Vignette und Datumsstempel wie bei einer alten Kamera */
function fotoRahmen(x, s, id) { x.save();
  const g = x.createRadialGradient(s / 2, s / 2, s * 0.35, s / 2, s / 2, s * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = g; x.fillRect(0, 0, s, s);
  const h = fotoHash(id), t = "'26 " + String(h % 12 + 1).padStart(2, '0') + ' ' + String((h >>> 4) % 28 + 1).padStart(2, '0');
  x.font = `700 ${Math.round(s * 0.045)}px "JetBrains Mono",Consolas,monospace`; x.textAlign = 'right'; x.textBaseline = 'bottom';
  x.shadowColor = 'rgba(255,120,40,.8)'; x.shadowBlur = s * 0.012; x.fillStyle = '#FF9A3C'; x.fillText(t, s * 0.95, s * 0.96); x.restore(); }

const SVG_GROSS = {};
function svgGross(k) { if (!SVG_GROSS[k]) { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(k, 512)); SVG_GROSS[k] = i; } return SVG_GROSS[k]; }
/* Held oder Turm in einer Szene */
function einheitMalen(c, x, f, s) { const d = fotoDaten(f), r = fotoZufall(fotoHash(f.id)), img = svgGross((f.gr === 'held' ? 'held_' : 'turm_') + f.g);
  szeneMalen(x, s, d.s, r);
  if (!(img.complete && img.naturalWidth)) { img.addEventListener('load', () => { if (c.isConnected) fotoZeichnen(c, f.id); }, { once: true }); return; }
  const g = s * 0.58, cx = s * 0.5, cy = s * 0.56, w = (f.i ? 1 : -1) * 0.07;
  if (d.p === 'tempo') { for (const k of [3, 2, 1]) { x.save(); x.globalAlpha = 0.12 * (4 - k); x.translate(cx - k * s * 0.07, cy); x.rotate(w); x.drawImage(img, -g / 2, -g / 2, g, g); x.restore(); }
    x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineCap = 'round'; x.lineWidth = s * 0.012; for (let k = 0; k < 5; k++) { const y = cy - g * 0.3 + k * g * 0.15; x.beginPath(); x.moveTo(s * 0.04, y); x.lineTo(s * 0.04 + s * (0.12 + r() * 0.1), y); x.stroke(); } }
  if (d.p === 'motte') propMalen(x, s, 'motte', r, g);
  x.save(); x.translate(cx, cy); x.rotate(w); x.shadowColor = 'rgba(28,46,74,.4)'; x.shadowBlur = s * 0.04; x.shadowOffsetY = s * 0.02; x.drawImage(img, -g / 2, -g / 2, g, g); x.restore();
  if (d.p !== 'motte' && d.p !== 'tempo') propMalen(x, s, d.p, r, g); }

function verlauf(x, s, a, b, diag) { const g = diag ? x.createLinearGradient(0, 0, s, s) : x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, s, s); }
function schneeflocke(x, cx, cy, r) { x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  x.moveTo(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55); x.lineTo(cx + Math.cos(a + 0.5) * r * 0.8, cy + Math.sin(a + 0.5) * r * 0.8); } x.stroke(); }
function blitzForm(x, cx, cy, h) { x.beginPath(); x.moveTo(cx + h * 0.1, cy - h * 0.5); x.lineTo(cx - h * 0.25, cy + h * 0.05); x.lineTo(cx + h * 0.02, cy + h * 0.05); x.lineTo(cx - h * 0.1, cy + h * 0.5); x.lineTo(cx + h * 0.28, cy - h * 0.1); x.lineTo(cx + h * 0.02, cy - h * 0.1); x.closePath(); }
function herzForm(x, hx, hy, r) { x.beginPath(); x.moveTo(hx, hy + r * 1.6); x.bezierCurveTo(hx - r * 2.2, hy + r * 0.2, hx - r, hy - r * 1.4, hx, hy - r * 0.3); x.bezierCurveTo(hx + r, hy - r * 1.4, hx + r * 2.2, hy + r * 0.2, hx, hy + r * 1.6); }
function funkeln(x, cx, cy, r) { x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); }
function tasse(x, cx, cy, w) { x.lineWidth = w * 0.08; x.strokeStyle = GP.tinte; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(cx - w / 2, cy - w * 0.6, w, w * 1.1, w * 0.16); x.fill(); x.stroke();
  x.fillStyle = '#8A5A3B'; x.fillRect(cx - w * 0.38, cy - w * 0.5, w * 0.76, w * 0.2); x.beginPath(); x.arc(cx + w * 0.55, cy - w * 0.05, w * 0.22, -1.3, 1.3); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineCap = 'round'; for (const d of [-0.18, 0.12]) { x.beginPath(); x.moveTo(cx + w * d, cy - w * 0.75); x.bezierCurveTo(cx + w * (d - 0.12), cy - w * 0.95, cx + w * (d + 0.12), cy - w * 1.05, cx + w * d, cy - w * 1.25); x.stroke(); } }
/* Hintergründe */
function szeneMalen(x, s, art, r) {
  if (art === 'buero') { verlauf(x, s, '#F3F1EC', '#DDEBF2');
    x.fillStyle = '#BFE3F7'; x.strokeStyle = '#fff'; x.lineWidth = s * 0.015; x.beginPath(); x.roundRect(s * 0.07, s * 0.08, s * 0.34, s * 0.3, s * 0.02); x.fill(); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.9)'; for (const [a, b, c] of [[0.16, 0.2, 0.05], [0.22, 0.19, 0.06], [0.28, 0.21, 0.045]]) { x.beginPath(); x.arc(s * a, s * b, s * c, 0, 7); x.fill(); }
    x.beginPath(); x.moveTo(s * 0.24, s * 0.08); x.lineTo(s * 0.24, s * 0.38); x.moveTo(s * 0.07, s * 0.23); x.lineTo(s * 0.41, s * 0.23); x.stroke();
    x.fillStyle = '#E7E2F3'; x.fillRect(s * 0.64, s * 0.1, s * 0.22, s * 0.16); x.fillStyle = GP.rot; x.fillRect(s * 0.67, s * 0.13, s * 0.08, s * 0.02); x.fillStyle = GP.tinte; for (let k = 0; k < 3; k++) x.fillRect(s * 0.67, s * (0.17 + k * 0.03), s * (0.1 + r() * 0.06), s * 0.012);
    x.fillStyle = '#C89B6D'; x.fillRect(0, s * 0.8, s, s * 0.2); x.fillStyle = '#A97C52'; x.fillRect(0, s * 0.8, s, s * 0.02);
    x.fillStyle = '#2E3B5E'; x.beginPath(); x.roundRect(s * 0.06, s * 0.86, s * 0.3, s * 0.07, s * 0.012); x.fill(); x.fillStyle = '#fff'; for (let k = 0; k < 8; k++) x.fillRect(s * (0.075 + k * 0.034), s * 0.875, s * 0.024, s * 0.018); }
  else if (art === 'sonne') { verlauf(x, s, '#F7C948', '#E0566B');
    const g = x.createRadialGradient(s * 0.72, s * 0.4, 0, s * 0.72, s * 0.4, s * 0.3); g.addColorStop(0, 'rgba(255,247,214,1)'); g.addColorStop(0.45, 'rgba(255,240,190,.9)'); g.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s);
    x.fillStyle = 'rgba(106,27,43,.45)'; x.beginPath(); x.moveTo(0, s * 0.82); x.quadraticCurveTo(s * 0.3, s * 0.7, s * 0.55, s * 0.8); x.quadraticCurveTo(s * 0.8, s * 0.72, s, s * 0.78); x.lineTo(s, s); x.lineTo(0, s); x.fill();
    x.fillStyle = 'rgba(106,27,43,.7)'; x.beginPath(); x.moveTo(0, s * 0.9); x.quadraticCurveTo(s * 0.5, s * 0.8, s, s * 0.92); x.lineTo(s, s); x.lineTo(0, s); x.fill(); }
  else if (art === 'nacht') { verlauf(x, s, '#141F36', '#2D3E66');
    x.fillStyle = '#fff'; for (let k = 0; k < 60; k++) { x.globalAlpha = 0.3 + r() * 0.7; x.beginPath(); x.arc(r() * s, r() * s * 0.8, s * (0.002 + r() * 0.005), 0, 7); x.fill(); } x.globalAlpha = 1;
    x.fillStyle = '#FFF3C4'; x.beginPath(); x.arc(s * 0.8, s * 0.18, s * 0.08, 0, 7); x.fill(); x.fillStyle = '#18233D'; x.beginPath(); x.arc(s * 0.83, s * 0.16, s * 0.07, 0, 7); x.fill();
    x.fillStyle = '#0E1628'; x.fillRect(0, s * 0.86, s, s * 0.14); }
  else if (art === 'eis') { verlauf(x, s, '#E9F6FB', '#A9DCEB');
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineCap = 'round'; for (let k = 0; k < 14; k++) { x.lineWidth = s * 0.006; schneeflocke(x, r() * s, r() * s * 0.75, s * (0.02 + r() * 0.03)); }
    x.fillStyle = '#D6F0F7'; x.beginPath(); x.ellipse(s * 0.5, s * 0.95, s * 0.7, s * 0.16, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(s * 0.35, s * 0.84, s * 0.2, s * 0.02, 0, 0, 7); x.fill(); }
  else if (art === 'terminal') { verlauf(x, s, '#0B1424', '#132238');
    x.font = `500 ${Math.round(s * 0.034)}px "JetBrains Mono",Consolas,monospace`; x.textAlign = 'left'; x.textBaseline = 'top';
    const z = ['$ sudo foto --laecheln', '[sudo] Passwort: ********', 'Berechtigung erteilt.', '$ chmod +x laune', '$ ls ~/fotos', 'selfie_001.png', '$ uptime', 'up 9999 days', '$ _'];
    z.forEach((t, k) => { x.fillStyle = k % 3 === 2 ? 'rgba(92,255,157,.85)' : 'rgba(92,255,157,.4)'; x.fillText(t, s * 0.05, s * (0.05 + k * 0.055)); });
    x.fillStyle = 'rgba(92,255,157,.06)'; for (let y = 0; y < s; y += s * 0.012) x.fillRect(0, y, s, s * 0.004); }
  else if (art === 'party') { verlauf(x, s, '#8E6CF2', '#E0566B', true);
    const g = x.createRadialGradient(s * 0.5, s * 0.45, 0, s * 0.5, s * 0.45, s * 0.5); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s);
    const fb = [GP.gelb, GP.tuerkis, '#fff', GP.orange, GP.blau]; for (let k = 0; k < 50; k++) { x.save(); x.translate(r() * s, r() * s); x.rotate(r() * 6); x.fillStyle = fb[k % 5]; x.globalAlpha = 0.5; x.fillRect(-s * 0.012, -s * 0.005, s * 0.024, s * 0.01); x.restore(); }
    x.strokeStyle = GP.gelb; x.lineWidth = s * 0.008; x.beginPath(); x.moveTo(0, s * 0.06); x.quadraticCurveTo(s * 0.25, s * 0.16, s * 0.5, s * 0.06); x.quadraticCurveTo(s * 0.75, s * 0.16, s, s * 0.06); x.stroke();
    [GP.rot, GP.gelb, GP.tuerkis, GP.blau, GP.gruen, GP.orange, '#fff', GP.rot, GP.gelb].forEach((c, k) => { const px = s * (0.06 + k * 0.11), py = s * (0.06 + Math.abs(Math.sin(k * 1.4)) * 0.06); x.fillStyle = c; x.beginPath(); x.moveTo(px - s * 0.03, py); x.lineTo(px + s * 0.03, py); x.lineTo(px, py + s * 0.07); x.fill(); }); }
  else if (art === 'gewitter') { verlauf(x, s, '#231F3F', '#5B4B8A');
    x.fillStyle = 'rgba(20,16,40,.6)'; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(s * (k * 0.17), s * 0.1, s * (0.1 + r() * 0.06), 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(247,201,72,.75)'; x.lineWidth = s * 0.008; x.lineJoin = 'round'; for (const bx of [0.18, 0.84]) { let px = s * bx, py = s * 0.14; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * s * 0.08; py += s * 0.07; x.lineTo(px, py); } x.stroke(); }
    x.fillStyle = '#1A1630'; x.fillRect(0, s * 0.88, s, s * 0.12); }
  else { verlauf(x, s, '#5CCB94', '#2F8F6B');
    x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = s * 0.004; for (let k = 1; k < 8; k++) { x.beginPath(); x.moveTo(s * k / 8, 0); x.lineTo(s * k / 8, s); x.moveTo(0, s * k / 8); x.lineTo(s, s * k / 8); x.stroke(); }
    x.fillStyle = '#E8D3A9'; x.beginPath(); x.moveTo(0, s * 0.7); x.lineTo(s, s * 0.62); x.lineTo(s, s * 0.82); x.lineTo(0, s * 0.9); x.fill();
    x.fillStyle = 'rgba(28,46,74,.12)'; for (let k = 0; k < 18; k++) { x.beginPath(); x.arc(r() * s, s * (0.7 + r() * 0.15), s * 0.006, 0, 7); x.fill(); } }
}
/* Requisiten im Vordergrund */
function propMalen(x, s, p, r, g) { x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
  if (p === 'kaffee') tasse(x, s * 0.82, s * 0.8, s * 0.13);
  if (p === 'tassen') for (let k = 0; k < 3; k++) tasse(x, s * (0.16 + k * 0.1), s * (0.84 - (k % 2) * 0.02), s * 0.08);
  if (p === 'herz') { x.fillStyle = GP.rot; x.strokeStyle = '#fff'; x.lineWidth = s * 0.006; for (const [a, b, c] of [[0.8, 0.2, 0.04], [0.88, 0.32, 0.025], [0.15, 0.25, 0.03]]) { herzForm(x, s * a, s * b, s * c); x.fill(); x.stroke(); } }
  if (p === 'stern') { x.fillStyle = '#FFF7D6'; x.shadowColor = 'rgba(255,240,180,.9)'; x.shadowBlur = s * 0.02; for (const [a, b, c] of [[0.2, 0.2, 0.05], [0.82, 0.3, 0.035], [0.75, 0.12, 0.022], [0.12, 0.6, 0.025]]) funkeln(x, s * a, s * b, s * c); }
  if (p === 'blitz') { x.fillStyle = GP.gelb; x.strokeStyle = GP.tinte; x.lineWidth = s * 0.008; for (const [a, b, c] of [[0.18, 0.24, 0.12], [0.84, 0.3, 0.09]]) { blitzForm(x, s * a, s * b, s * c); x.fill(); x.stroke(); } }
  if (p === 'schnee') { x.strokeStyle = '#fff'; x.lineWidth = s * 0.008; for (let k = 0; k < 9; k++) schneeflocke(x, r() * s, r() * s, s * (0.015 + r() * 0.025)); }
  if (p === 'konfetti') { const fb = [GP.gelb, GP.tuerkis, '#fff', GP.rot, GP.blau, GP.gruen]; for (let k = 0; k < 40; k++) { x.save(); x.translate(r() * s, r() * s); x.rotate(r() * 6); x.fillStyle = fb[k % 6]; x.fillRect(-s * 0.014, -s * 0.006, s * 0.028, s * 0.012); x.restore(); } }
  if (p === 'ziel') { x.strokeStyle = GP.rot; x.lineWidth = s * 0.008; x.beginPath(); x.arc(s * 0.5, s * 0.56, g * 0.62, 0, 7); x.stroke();
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; x.beginPath(); x.moveTo(s * 0.5 + Math.cos(a) * g * 0.5, s * 0.56 + Math.sin(a) * g * 0.5); x.lineTo(s * 0.5 + Math.cos(a) * g * 0.75, s * 0.56 + Math.sin(a) * g * 0.75); x.stroke(); } }
  if (p === 'rauch') { for (let k = 0; k < 6; k++) { x.fillStyle = `rgba(240,240,245,${0.75 - k * 0.1})`; x.beginPath(); x.arc(s * (0.5 + Math.sin(k) * 0.05), s * (0.2 - k * 0.03), s * (0.04 + k * 0.012), 0, 7); x.fill(); } }
  if (p === 'motte') { x.save(); x.translate(s * 0.72, s * 0.14); x.rotate(0.3); bild(x, GEGNER.motte.bild, -s * 0.06, -s * 0.06, s * 0.12, false, null, GEGNER_FARBE.motte); x.restore(); }
  if (p === 'strahl') { const g2 = x.createLinearGradient(s * 0.5, s * 0.3, s, 0); g2.addColorStop(0, 'rgba(255,80,100,.95)'); g2.addColorStop(1, 'rgba(255,80,100,.2)');
    x.strokeStyle = g2; x.lineWidth = s * 0.02; x.shadowColor = '#FF5064'; x.shadowBlur = s * 0.03; x.beginPath(); x.moveTo(s * 0.5, s * 0.34); x.lineTo(s * 1.02, s * 0.02); x.stroke(); }
  x.restore(); }

/* ---------- Makroaufnahmen: detailreich, für große Auflösung gedacht ---------- */
function mkMisch(a, b, t) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; }
function mkKugel(x, cx, cy, rx, ry, f) { const g = x.createRadialGradient(cx - rx * 0.35, cy - ry * 0.45, Math.min(rx, ry) * 0.05, cx, cy, Math.max(rx, ry) * 1.05);
  g.addColorStop(0, mkMisch(f, '#FFFFFF', 0.55)); g.addColorStop(0.35, f); g.addColorStop(0.85, mkMisch(f, '#000000', 0.45)); g.addColorStop(1, mkMisch(f, '#000000', 0.7)); return g; }
function mkEllipse(x, cx, cy, rx, ry, fill) { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.fillStyle = fill; x.fill(); }
function mkGlanz(x, cx, cy, rx, ry, rot, a) { const m = Math.max(rx, ry); x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(rx / m, ry / m);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, m); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, m, 0, 7); x.fill(); x.restore(); }
function mkHaare(x, cx, cy, rx, ry, n, len, farbe, r) { x.strokeStyle = farbe; x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, px = cx + Math.cos(a) * rx * (0.9 + r() * 0.1), py = cy + Math.sin(a) * ry * (0.9 + r() * 0.1), l = len * (0.5 + r()), aa = a + (r() - 0.5) * 0.8;
    x.lineWidth = Math.max(0.5, len * 0.06); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(aa) * l * 0.6, py + Math.sin(aa) * l * 0.6, px + Math.cos(aa + 0.35) * l, py + Math.sin(aa + 0.35) * l); x.stroke(); } }
function mkPunkte(x, cx, cy, rx, ry, n, r0, farbe, r) { x.save(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.clip(); x.fillStyle = farbe;
  for (let i = 0; i < n; i++) { const a = r() * 7, d = Math.sqrt(r()); x.beginPath(); x.arc(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, r0 * (0.5 + r()), 0, 7); x.fill(); } x.restore(); }
function mkSchatten(x, cx, cy, rx, ry, a) { x.save(); x.translate(cx, cy); x.scale(1, ry / rx);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore(); }
/* Bein aus mehreren Gliedern mit Gelenken, Lichtkante, Borsten und zwei Krallen */
function mkBein(x, pts, w, f, r) { x.lineCap = 'round';
  for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], lw = w * Math.max(0.3, 1 - i * 0.2), dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    x.strokeStyle = mkMisch(f, '#000000', 0.55); x.lineWidth = lw; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
    x.strokeStyle = mkMisch(f, '#000000', 0.2); x.lineWidth = lw * 0.55; x.beginPath(); x.moveTo(ax - nx * lw * 0.12, ay - ny * lw * 0.12); x.lineTo(bx - nx * lw * 0.12, by - ny * lw * 0.12); x.stroke();
    x.strokeStyle = mkMisch(f, '#FFFFFF', 0.35); x.lineWidth = lw * 0.16; x.beginPath(); x.moveTo(ax - nx * lw * 0.26, ay - ny * lw * 0.26); x.lineTo(bx - nx * lw * 0.26, by - ny * lw * 0.26); x.stroke();
    x.strokeStyle = mkMisch(f, '#000000', 0.75); x.lineWidth = Math.max(0.5, lw * 0.07);
    for (let k = 1; k <= 6; k++) { const t = k / 7, px = ax + dx * t, py = ay + dy * t, sg = r() < 0.5 ? -1 : 1, hl = lw * (0.5 + r() * 0.7);
      x.beginPath(); x.moveTo(px + nx * sg * lw * 0.45, py + ny * sg * lw * 0.45); x.lineTo(px + nx * sg * (lw * 0.45 + hl) + dx / l * hl * 0.7, py + ny * sg * (lw * 0.45 + hl) + dy / l * hl * 0.7); x.stroke(); }
    x.fillStyle = mkMisch(f, '#000000', 0.4); x.beginPath(); x.arc(bx, by, lw * 0.48, 0, 7); x.fill();
    x.fillStyle = mkMisch(f, '#FFFFFF', 0.3); x.beginPath(); x.arc(bx - lw * 0.15, by - lw * 0.15, lw * 0.15, 0, 7); x.fill(); }
  const [ex, ey] = pts[pts.length - 1], [qx, qy] = pts[pts.length - 2], an = Math.atan2(ey - qy, ex - qx);
  x.strokeStyle = mkMisch(f, '#000000', 0.7); x.lineWidth = w * 0.13;
  for (const d of [-0.45, 0.45]) { x.beginPath(); x.moveTo(ex, ey); x.quadraticCurveTo(ex + Math.cos(an + d) * w * 0.9, ey + Math.sin(an + d) * w * 0.9, ex + Math.cos(an + d * 2.2) * w * 1.2, ey + Math.sin(an + d * 2.2) * w * 1.2); x.stroke(); } }
/* Fühler aus Gliedern; gefiedert für die Motte, mit Keule für den Käfer */
function mkFuehler(x, a, c, b, w, f, art) { const n = 16, P = (t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  for (let i = 0; i <= n; i++) { const t = i / n, [px, py] = P(t);
    if (art === 'feder') { const [qx, qy] = P(Math.min(1, t + 0.02)), an = Math.atan2(qy - py, qx - px), l = w * 5 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08));
      x.strokeStyle = mkMisch(f, '#000000', 0.25); x.lineWidth = Math.max(0.5, w * 0.18);
      for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) { const tt = Math.min(1, t + k * 0.02), [sx, sy] = P(tt); x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(an + sg * 1.2) * l, sy + Math.sin(an + sg * 1.2) * l); x.stroke(); } }
    const rr = art === 'keule' && t > 0.72 ? w * (1.3 + (t - 0.72) * 2.2) : w * (1 - t * 0.45);
    x.fillStyle = mkKugel(x, px, py, rr, rr, f); x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); } }
/* Facettenauge */
function mkAuge(x, cx, cy, r, tint) { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7);
  const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r); g.addColorStop(0, tint || '#5A4A7A'); g.addColorStop(1, '#07070D'); x.fillStyle = g; x.fill(); x.clip();
  const f = r / 7; let row = 0;
  for (let yy = -r; yy <= r; yy += f * 1.5, row++) for (let xx = -r; xx <= r; xx += f * 1.732) { const ox = xx + (row % 2 ? f * 0.866 : 0), d = Math.hypot(ox, yy) / r; if (d > 1) continue;
    x.strokeStyle = `rgba(255,255,255,${0.04 + 0.14 * (1 - d)})`; x.lineWidth = Math.max(0.4, f * 0.14); x.beginPath(); x.arc(cx + ox, cy + yy, f * 0.82, 0, 7); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(cx - r * 0.35, cy - r * 0.4, r * 0.24, r * 0.14, -0.6, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.arc(cx + r * 0.32, cy + r * 0.36, r * 0.09, 0, 7); x.fill(); x.restore(); }
/* unscharfe Platine als Untergrund (klein zeichnen und hochskalieren = weich) mit Lichtpunkten */
function mkPlatine(x, s, r, a, b, licht) { const k = Math.max(48, Math.round(s / 6)), o = document.createElement('canvas'); o.width = o.height = k; const y = o.getContext('2d');
  const g = y.createLinearGradient(0, 0, k, k); g.addColorStop(0, a); g.addColorStop(1, b); y.fillStyle = g; y.fillRect(0, 0, k, k); y.lineCap = 'round'; y.lineJoin = 'round';
  for (let i = 0; i < 30; i++) { let px = r() * k, py = r() * k; y.strokeStyle = `rgba(214,170,84,${0.3 + r() * 0.4})`; y.lineWidth = k * (0.008 + r() * 0.01); y.beginPath(); y.moveTo(px, py);
    for (let j = 0; j < 4; j++) { const d = (r() * 8 | 0) * Math.PI / 4, l = k * (0.05 + r() * 0.2); px += Math.cos(d) * l; py += Math.sin(d) * l; y.lineTo(px, py); } y.stroke();
    y.fillStyle = '#D9B25A'; y.beginPath(); y.arc(px, py, k * 0.014, 0, 7); y.fill(); }
  for (let i = 0; i < 4; i++) { const w = k * (0.1 + r() * 0.12), h = k * (0.06 + r() * 0.1), cx = r() * k, cy = r() * k; y.fillStyle = '#10151C'; y.fillRect(cx, cy, w, h);
    y.fillStyle = '#B8BEC8'; for (let p = 0; p < 6; p++) { y.fillRect(cx + w * (p + 0.5) / 6 - k * 0.004, cy - k * 0.012, k * 0.008, k * 0.012); y.fillRect(cx + w * (p + 0.5) / 6 - k * 0.004, cy + h, k * 0.008, k * 0.012); } }
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(o, 0, 0, s, s);
  for (let i = 0; i < 20; i++) { const bx = r() * s, by = r() * s, br = s * (0.02 + r() * 0.06), g2 = x.createRadialGradient(bx, by, 0, bx, by, br);
    g2.addColorStop(0, `rgba(${licht},.22)`); g2.addColorStop(0.75, `rgba(${licht},.12)`); g2.addColorStop(1, `rgba(${licht},0)`); x.fillStyle = g2; x.beginPath(); x.arc(bx, by, br, 0, 7); x.fill(); } }
function makroMalen(x, g, s) { const r = fotoZufall(fotoHash('m_' + g)); x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
  if (g === 'virus') mkVirus(x, s, r);
  else if (g === 'motte') mkMotte(x, s, r);
  else mkInsekt(x, s, r, g === 'kaefer');
  x.restore(); }
/* Krabbler und Panzerkäfer von oben */
function mkInsekt(x, s, r, kaefer) { const u = s / 100, f = kaefer ? '#2F8F6B' : '#8E6CF2';
  mkPlatine(x, s, r, kaefer ? '#2A1F14' : '#0E3A2D', kaefer ? '#5A3D22' : '#1D5C46', '255,230,160');
  x.translate(s * 0.5, s * 0.55); x.rotate(kaefer ? 0.22 : -0.18); x.scale(0.84, 0.84);
  mkSchatten(x, 5 * u, 9 * u, 40 * u, 46 * u, 0.55);
  const B = [[[9, -12], [22, -22], [30, -35], [32, -41], [34, -46]], [[11, -5], [28, -7], [39, 4], [43, 8], [47, 11]], [[10, 2], [24, 15], [31, 32], [33, 39], [35, 45]]];
  for (const sg of [-1, 1]) for (const b of B) mkBein(x, b.map(([a, c]) => [a * u * sg, c * u]), (kaefer ? 3.4 : 2.6) * u, f, r);
  for (const sg of [-1, 1]) kaefer ? mkFuehler(x, [sg * 4 * u, -27 * u], [sg * 9 * u, -36 * u], [sg * 15 * u, -42 * u], 1.1 * u, f, 'keule')
    : mkFuehler(x, [sg * 4 * u, -27 * u], [sg * 8 * u, -44 * u], [sg * 24 * u, -56 * u], 1.3 * u, f, '');
  /* Hinterleib */
  if (kaefer) { const cy = 14 * u, rx = 19 * u, ry = 27 * u;
    const m = x.createLinearGradient(-rx, 0, rx, 0); m.addColorStop(0, '#0E4A3A'); m.addColorStop(0.25, '#2FB08A'); m.addColorStop(0.45, '#C9D86B'); m.addColorStop(0.6, '#2F8F6B'); m.addColorStop(1, '#0B3B2E');
    mkEllipse(x, 0, cy, rx, ry, m); x.save(); x.beginPath(); x.ellipse(0, cy, rx, ry, 0, 0, 7); x.clip();
    const d = x.createRadialGradient(-rx * 0.3, cy - ry * 0.4, ry * 0.1, 0, cy, ry * 1.1); d.addColorStop(0, 'rgba(255,255,255,.18)'); d.addColorStop(0.6, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = d; x.fillRect(-rx, cy - ry, rx * 2, ry * 2);
    x.fillStyle = 'rgba(5,30,22,.55)'; for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) for (let yy = -ry * 0.85; yy < ry * 0.9; yy += 1.6 * u) { const wf = Math.sqrt(Math.max(0, 1 - (yy / ry) ** 2)), px = sg * (3 + k * 3.8) * u * wf; x.beginPath(); x.arc(px, cy + yy, 0.42 * u, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(3,25,18,.8)'; x.lineWidth = 0.9 * u; x.beginPath(); x.moveTo(0, cy - ry); x.lineTo(0, cy + ry); x.stroke();
    x.strokeStyle = 'rgba(220,255,230,.35)'; x.lineWidth = 0.35 * u; x.beginPath(); x.moveTo(0.8 * u, cy - ry); x.lineTo(0.8 * u, cy + ry); x.stroke(); x.restore();
    mkGlanz(x, -8 * u, cy - 6 * u, 4 * u, 15 * u, 0.12, 0.6); mkGlanz(x, 9 * u, cy - 9 * u, 2.5 * u, 9 * u, -0.1, 0.4); mkGlanz(x, -9 * u, cy - 12 * u, 1.2 * u, 3 * u, 0.12, 0.95); }
  else { const cy = 16 * u, rx = 17 * u, ry = 25 * u; mkEllipse(x, 0, cy, rx, ry, mkKugel(x, 0, cy, rx, ry, f));
    x.save(); x.beginPath(); x.ellipse(0, cy, rx, ry, 0, 0, 7); x.clip();
    for (let k = 1; k <= 6; k++) { const yy = cy - ry + k * 7 * u; x.strokeStyle = 'rgba(20,10,50,.45)'; x.lineWidth = 0.8 * u; x.beginPath(); x.ellipse(0, yy - 4 * u, rx * 1.15, 5 * u, 0, 0.12 * Math.PI, 0.88 * Math.PI); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 0.45 * u; x.beginPath(); x.ellipse(0, yy - 3.2 * u, rx * 1.15, 5 * u, 0, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
    x.restore(); mkPunkte(x, 0, cy, rx, ry, 260, 0.25 * u, 'rgba(30,10,70,.35)', r); mkHaare(x, 0, cy, rx, ry, 160, 2.4 * u, 'rgba(40,20,80,.8)', r);
    mkGlanz(x, -6 * u, cy - 9 * u, 5 * u, 9 * u, 0.3, 0.55); mkGlanz(x, -7 * u, cy - 12 * u, 1.3 * u, 2.4 * u, 0.3, 0.95); }
  /* Brust und Kopf */
  const tf = kaefer ? '#1F7A5A' : f, trx = kaefer ? 15 * u : 12.5 * u;
  mkEllipse(x, 0, -9 * u, trx, 9.5 * u, mkKugel(x, 0, -9 * u, trx, 9.5 * u, tf)); mkPunkte(x, 0, -9 * u, trx, 9.5 * u, 120, 0.22 * u, 'rgba(0,0,0,.3)', r);
  if (!kaefer) mkHaare(x, 0, -9 * u, trx, 9.5 * u, 90, 2 * u, 'rgba(40,20,80,.8)', r);
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 0.6 * u; x.beginPath(); x.moveTo(0, -17 * u); x.lineTo(0, -2 * u); x.stroke();
  mkGlanz(x, -5 * u, -13 * u, 4 * u, 2.5 * u, -0.3, 0.6);
  mkEllipse(x, 0, -22 * u, 10 * u, 8 * u, mkKugel(x, 0, -22 * u, 10 * u, 8 * u, tf));
  if (kaefer) { x.fillStyle = mkKugel(x, 0, -32 * u, 3 * u, 6 * u, '#174F3D'); x.beginPath(); x.moveTo(-3 * u, -27 * u); x.quadraticCurveTo(-1 * u, -36 * u, 0, -39 * u); x.quadraticCurveTo(1 * u, -36 * u, 3 * u, -27 * u); x.fill(); mkGlanz(x, -0.6 * u, -33 * u, 0.6 * u, 2.5 * u, 0, 0.8); }
  x.strokeStyle = mkMisch(f, '#000000', 0.7); x.lineWidth = 1.6 * u;
  for (const sg of [-1, 1]) { x.beginPath(); x.moveTo(sg * 3 * u, -28 * u); x.quadraticCurveTo(sg * 5.5 * u, -33 * u, sg * 1.2 * u, -34.5 * u); x.stroke(); }
  for (const sg of [-1, 1]) mkAuge(x, sg * 7.2 * u, -23.5 * u, (kaefer ? 3.4 : 4.4) * u, kaefer ? '#4A6A3A' : '#5A4A7A');
  mkGlanz(x, -3 * u, -25 * u, 2.5 * u, 1.5 * u, -0.3, 0.55); }
/* Motte im Lampenlicht */
function mkMotte(x, s, r) { const u = s / 100;
  const hg = x.createLinearGradient(0, 0, 0, s); hg.addColorStop(0, '#141A2C'); hg.addColorStop(1, '#2A2236'); x.fillStyle = hg; x.fillRect(0, 0, s, s);
  const l = x.createRadialGradient(s * 0.85, s * 0.08, 0, s * 0.85, s * 0.08, s * 0.75); l.addColorStop(0, 'rgba(255,226,160,.85)'); l.addColorStop(0.3, 'rgba(255,190,110,.35)'); l.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = l; x.fillRect(0, 0, s, s);
  for (let i = 0; i < 22; i++) { const bx = r() * s, by = r() * s, br = s * (0.015 + r() * 0.05), g2 = x.createRadialGradient(bx, by, 0, bx, by, br); g2.addColorStop(0, 'rgba(255,214,150,.2)'); g2.addColorStop(0.8, 'rgba(255,214,150,.1)'); g2.addColorStop(1, 'rgba(255,214,150,0)'); x.fillStyle = g2; x.beginPath(); x.arc(bx, by, br, 0, 7); x.fill(); }
  x.translate(s * 0.5, s * 0.52);
  const vorne = (sg) => { x.beginPath(); x.moveTo(sg * 2 * u, -8 * u); x.bezierCurveTo(sg * 14 * u, -26 * u, sg * 34 * u, -34 * u, sg * 46 * u, -30 * u); x.bezierCurveTo(sg * 47 * u, -16 * u, sg * 44 * u, -2 * u, sg * 38 * u, 6 * u); x.bezierCurveTo(sg * 26 * u, 4 * u, sg * 12 * u, 4 * u, sg * 2 * u, 2 * u); x.closePath(); };
  const hinten = (sg) => { x.beginPath(); x.moveTo(sg * 2 * u, 0); x.bezierCurveTo(sg * 18 * u, 2 * u, sg * 34 * u, 6 * u, sg * 36 * u, 16 * u); x.bezierCurveTo(sg * 36 * u, 30 * u, sg * 22 * u, 38 * u, sg * 12 * u, 36 * u); x.bezierCurveTo(sg * 4 * u, 30 * u, sg * 2 * u, 16 * u, sg * 2 * u, 0); x.closePath(); };
  const flugel = (form, sg, f1, f2, n) => { form(sg); const g = x.createRadialGradient(0, 0, 4 * u, 0, 0, 46 * u); g.addColorStop(0, f1); g.addColorStop(1, f2); x.fillStyle = g; x.fill();
    x.save(); form(sg); x.clip();
    for (let i = 0; i < n; i++) { const px = sg * r() * 48 * u, py = (r() * 72 - 36) * u, h = r(); x.fillStyle = h < 0.5 ? `rgba(30,26,34,${0.12 + h * 0.2})` : `rgba(235,220,190,${(h - 0.5) * 0.35})`; x.beginPath(); x.ellipse(px, py, 0.55 * u, 0.32 * u, sg * 0.5 + (r() - 0.5) * 0.4, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(30,24,30,.35)'; x.lineWidth = 0.35 * u; for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.32; x.beginPath(); x.moveTo(sg * 2 * u, -2 * u); x.quadraticCurveTo(sg * 20 * u * Math.cos(a), 20 * u * Math.sin(a), sg * 52 * u * Math.cos(a), 52 * u * Math.sin(a)); x.stroke(); }
    x.restore(); x.save(); form(sg); x.setLineDash([0.35 * u, 0.5 * u]); x.strokeStyle = 'rgba(235,225,205,.55)'; x.lineWidth = 1.4 * u; x.stroke(); x.restore(); };
  mkSchatten(x, 3 * u, 12 * u, 46 * u, 30 * u, 0.4);
  for (const sg of [-1, 1]) flugel(hinten, sg, '#7C6A58', '#B8A58A', Math.round(300 + 900 * s / MAKRO_PX));
  for (const sg of [-1, 1]) { const ax = sg * 22 * u, ay = 20 * u; for (const [rr, c] of [[5.5, '#2A2026'], [4.4, '#E8B54A'], [3, '#3A2A30'], [1, '#F5F0E6']]) { x.fillStyle = c; x.beginPath(); x.arc(ax, ay, rr * u, 0, 7); x.fill(); } }
  for (const sg of [-1, 1]) flugel(vorne, sg, '#4F5A70', '#9AA3B8', Math.round(400 + 1200 * s / MAKRO_PX));
  x.strokeStyle = 'rgba(40,34,44,.55)'; x.lineWidth = 0.9 * u; for (const sg of [-1, 1]) { x.beginPath(); x.moveTo(sg * 10 * u, -18 * u); for (let k = 0; k < 6; k++) x.lineTo(sg * (14 + k * 5) * u, (k % 2 ? -14 : -19) * u - k * 1.2 * u); x.stroke(); }
  for (const sg of [-1, 1]) { x.fillStyle = 'rgba(245,240,230,.75)'; x.beginPath(); x.arc(sg * 30 * u, -20 * u, 1.6 * u, 0, 7); x.fill(); }
  mkEllipse(x, 0, 14 * u, 5 * u, 18 * u, mkKugel(x, 0, 14 * u, 5 * u, 18 * u, '#6E6458')); mkHaare(x, 0, 14 * u, 4.5 * u, 17 * u, 260, 2 * u, 'rgba(210,195,170,.55)', r);
  for (let k = 1; k < 7; k++) { x.strokeStyle = 'rgba(30,24,20,.35)'; x.lineWidth = 0.5 * u; x.beginPath(); x.ellipse(0, (2 + k * 4.2) * u, 4.6 * u, 1.4 * u, 0, 0.1, Math.PI - 0.1); x.stroke(); }
  mkEllipse(x, 0, -5 * u, 6.5 * u, 7.5 * u, mkKugel(x, 0, -5 * u, 6.5 * u, 7.5 * u, '#857A6C')); mkHaare(x, 0, -5 * u, 6 * u, 7 * u, 420, 2.8 * u, 'rgba(225,212,190,.6)', r); mkHaare(x, 0, -5 * u, 3 * u, 3.5 * u, 160, 2.2 * u, 'rgba(90,80,70,.5)', r);
  for (const sg of [-1, 1]) mkFuehler(x, [sg * 2 * u, -16 * u], [sg * 6 * u, -30 * u], [sg * 17 * u, -40 * u], 0.55 * u, '#7A6E60', 'feder');
  mkEllipse(x, 0, -14 * u, 4.6 * u, 4 * u, mkKugel(x, 0, -14 * u, 4.6 * u, 4 * u, '#7A6E60')); mkHaare(x, 0, -14 * u, 4.4 * u, 3.8 * u, 120, 1.4 * u, 'rgba(225,212,190,.55)', r);
  for (const sg of [-1, 1]) mkAuge(x, sg * 3.6 * u, -14.6 * u, 2.5 * u, '#5A3A2A');
  mkGlanz(x, 1 * u, -8 * u, 2 * u, 3 * u, 0, 0.25); }
/* Virus wie unter dem Elektronenmikroskop: Kugel mit Oberflächenstruktur und Spikes */
function mkVirus(x, s, r) { const u = s / 100, R = 25 * u;
  const k = Math.max(48, Math.round(s / 6)), o = document.createElement('canvas'); o.width = o.height = k; const y = o.getContext('2d');
  const hg = y.createLinearGradient(0, 0, k, k); hg.addColorStop(0, '#0B1A2E'); hg.addColorStop(1, '#123C4A'); y.fillStyle = hg; y.fillRect(0, 0, k, k);
  for (let i = 0; i < 40; i++) { y.fillStyle = `rgba(${r() < 0.5 ? '120,220,230' : '240,120,140'},${0.15 + r() * 0.3})`; y.beginPath(); y.arc(r() * k, r() * k, k * (0.006 + r() * 0.03), 0, 7); y.fill(); }
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(o, 0, 0, s, s);
  x.translate(s * 0.5, s * 0.5);
  const glow = x.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 2.1); glow.addColorStop(0, 'rgba(224,86,107,.35)'); glow.addColorStop(1, 'rgba(224,86,107,0)'); x.fillStyle = glow; x.beginPath(); x.arc(0, 0, R * 2.1, 0, 7); x.fill();
  /* Spikes gleichmäßig auf der Kugel verteilt, leicht gedreht */
  const N = 64, sp = [], ga = Math.PI * (3 - Math.sqrt(5)), dr = 0.5;
  for (let i = 0; i < N; i++) { const yy = 1 - (i + 0.5) * 2 / N, rr = Math.sqrt(1 - yy * yy), th = ga * i; let px = Math.cos(th) * rr, pz = Math.sin(th) * rr, py = yy;
    const py2 = py * Math.cos(dr) - pz * Math.sin(dr), pz2 = py * Math.sin(dr) + pz * Math.cos(dr); sp.push([px, py2, pz2, 1.32 + r() * 0.12]); }
  sp.sort((a, b) => a[2] - b[2]);
  const spike = ([px, py, pz, L2]) => { const hell = 0.5 + pz * 0.5, bx = px * R * 0.96, by = py * R * 0.96, tx = px * R * L2, ty = py * R * L2;
    x.strokeStyle = mkMisch('#7A1E30', '#F28C9C', hell); x.lineWidth = 1.5 * u; x.beginPath(); x.moveTo(bx, by); x.lineTo(tx, ty); x.stroke();
    x.strokeStyle = `rgba(255,255,255,${0.2 * hell})`; x.lineWidth = 0.4 * u; x.beginPath(); x.moveTo(bx - 0.3 * u, by - 0.3 * u); x.lineTo(tx - 0.3 * u, ty - 0.3 * u); x.stroke();
    const kr = (2.3 + pz * 0.5) * u; x.fillStyle = mkKugel(x, tx, ty, kr, kr, mkHex(mkMisch('#9A2A40', '#F7C948', 0.25 + hell * 0.35))); x.beginPath(); x.arc(tx, ty, kr, 0, 7); x.fill(); };
  for (const p of sp) if (p[2] < 0) spike(p);
  x.fillStyle = mkKugel(x, 0, 0, R, R, '#E0566B'); x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
  x.save(); x.beginPath(); x.arc(0, 0, R, 0, 7); x.clip();
  for (let i = 0; i < 520; i++) { const yy = r() * 2 - 1, th = r() * Math.PI * 2, rr = Math.sqrt(1 - yy * yy), px = Math.cos(th) * rr, pz = Math.sin(th) * rr; if (pz < 0) continue;
    const cx = px * R, cy = yy * R, br = (0.6 + r() * 1.2) * u * (0.35 + pz * 0.65);
    x.fillStyle = `rgba(255,210,215,${0.12 + 0.2 * pz})`; x.beginPath(); x.arc(cx - br * 0.25, cy - br * 0.25, br, 0, 7); x.fill();
    x.fillStyle = `rgba(90,10,30,${0.12 + 0.15 * pz})`; x.beginPath(); x.arc(cx + br * 0.3, cy + br * 0.3, br * 0.8, 0, 7); x.fill(); }
  const rim = x.createRadialGradient(0, 0, R * 0.75, 0, 0, R); rim.addColorStop(0, 'rgba(0,0,0,0)'); rim.addColorStop(0.85, 'rgba(60,0,20,.35)'); rim.addColorStop(1, 'rgba(120,230,240,.45)'); x.fillStyle = rim; x.fillRect(-R, -R, 2 * R, 2 * R);
  x.restore(); mkGlanz(x, -9 * u, -10 * u, 8 * u, 5 * u, -0.6, 0.45); mkGlanz(x, -11 * u, -12 * u, 2 * u, 1.2 * u, -0.6, 0.9);
  for (const p of sp) if (p[2] >= 0) spike(p); }
const mkHex = (rgb) => '#' + rgb.match(/\d+/g).map((v) => (+v).toString(16).padStart(2, '0')).join('');

/* ---------- Galerie ---------- */
function fotosMalen(root) { const cs = [...root.querySelectorAll('canvas[data-foto]')];
  const eins = (c) => { if (!c.isConnected) return; fotoZeichnen(c, c.dataset.foto); if (c.dataset.blur) c.classList.add('blur'); };
  cs.slice(0, 6).forEach(eins); let i = 6; const weiter = () => { const ende = Math.min(cs.length, i + 6); for (; i < ende; i++) eins(cs[i]); if (i < cs.length) requestAnimationFrame(weiter); };
  if (cs.length > 6) requestAnimationFrame(weiter); }
const FOTO_GRUPPEN = [
  ['makro', 'MAKROAUFNAHMEN', 'Hohe Auflösung. Antippen und mit der Lupe ganz nah heran. Kommen, wenn beide Selfies einer Art gesammelt sind.'],
  ['gegner', 'GEGNER', ''],
  ['held', 'HELDEN', 'Kommen mit der Heldenstufe ({a} und {b}).'],
  ['turm', 'TÜRME', 'Kommen, wenn ein Turm oft gebaut wird ({a}- und {b}-mal).']];
function fotoHtml() { const l = fotoListe(), frei = l.filter(fotoFrei), neu = SP.fotoNeu || {};
  const top = frei.find((f) => neu[f.id]) || frei.find((f) => f.gr === 'makro') || frei[new Date().getDate() % Math.max(1, frei.length)];
  let s = `<p class="leer">${L('{a} von {b} Fotos gesammelt.', { a: frei.length, b: l.length })}</p>`;
  s += top ? `<button class="foto-held" data-akt="foto" data-wert="${top.id}"><canvas data-foto="${top.id}" width="${top.gr === 'makro' ? 960 : 640}" height="${top.gr === 'makro' ? 960 : 640}"></canvas>
      <span class="foto-held-text"><span class="etikett">${neu[top.id] ? L('NEU') : top.gr === 'makro' ? L('MAKROAUFNAHME') : L('FOTO DES TAGES')}</span><b>${esc(fotoTitel(top))}</b><small>${esc(fotoUnterschrift(top.id))}</small></span></button>`
    : `<div class="foto-held leer-held"><p class="leer">${L('Noch keine Fotos. Bugs lassen im Kampf manchmal ein Selfie fallen.')}</p></div>`;
  for (const [gr, et, txt] of FOTO_GRUPPEN) { const g = l.filter((f) => f.gr === gr), n = g.filter(fotoFrei).length;
    const t = gr === 'gegner' ? L('Bugs machen gern Selfies. Manchmal lassen sie eins fallen, Bosse öfter. Spätestens nach {n} Siegen über eine Art ist ein Foto sicher (Bosse nach {b}).', { n: FOTO.garantie, b: FOTO.garantieBoss })
      : L(txt, { a: FOTO_FREI[gr] ? FOTO_FREI[gr][0] : '', b: FOTO_FREI[gr] ? FOTO_FREI[gr][1] : '' });
    s += `<div class="etikett foto-gruppe">${L(et)} | ${n} / ${g.length}</div><p class="leer">${t}</p><div class="foto-raster${gr === 'makro' ? ' makro' : ''}">` + g.map((f) => fotoFrei(f)
      ? `<button class="foto" data-akt="foto" data-wert="${f.id}">${neu[f.id] ? `<i class="neu-mark">${L('NEU')}</i>` : ''}<canvas data-foto="${f.id}" width="${gr === 'makro' ? 480 : 300}" height="${gr === 'makro' ? 480 : 300}"></canvas><small>${esc(gr === 'makro' ? fotoTitel(f) : fotoUnterschrift(f.id))}</small></button>`
      : `<span class="foto verdeckt"><canvas data-foto="${f.id}" data-blur="1" width="96" height="96"></canvas><small>${esc(fotoBedingung(f))}</small></span>`).join('') + '</div>'; }
  return s; }
/* kleine Vorschau im Album */
const KAMERA = '<svg class="foto-kamera" viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
function fotoTeaserHtml() { const l = fotoListe(), frei = l.filter(fotoFrei);
  return `<button class="foto-teaser" data-akt="zufotos"><span class="foto-teaser-bilder">${frei.slice(-3).map((f) => `<canvas data-foto="${f.id}" width="120" height="120"></canvas>`).join('') || KAMERA}</span>
    <span><b>${L('Fotoalbum')} →</b><small>${L('{a} von {b} Fotos', { a: frei.length, b: l.length })}${fotoNeuZahl() ? ' | ' + L('{n} neu', { n: fotoNeuZahl() }) : ''}</small></span></button>`; }
AKTION.zufotos = () => { unter.archiv = 'fotos'; menueZeigen(); };

/* Großansicht: blättern (Pfeile, Wischen, Tasten), Lupe für volle Auflösung */
const PFEIL_L = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const PFEIL_R = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
function fotoGross(id) { const liste = fotoListe().filter(fotoFrei).map((f) => f.id); let i = liste.indexOf(id); if (i < 0) return;
  const ov = document.createElement('div'); ov.className = 'ueberlagerung foto-ansicht'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  ov.innerHTML = `<div class="fa-karte"><div class="fa-kopf"><span class="etikett fa-et"></span><span class="etikett fa-zahl"></span></div>
    <div class="fa-bild"><canvas></canvas></div><b class="fa-titel"></b><p class="fa-text"></p>
    <div class="fa-knoepfe"><button class="knopf2 fa-zurueck" aria-label="${L('Voriges Foto')}">${PFEIL_L}</button><button class="knopf2 fa-lupe" aria-pressed="false">${L('Lupe')}</button>
    <button class="knopf2 fa-zu">${L('Schließen')}</button><button class="knopf2 fa-vor" aria-label="${L('Nächstes Foto')}">${PFEIL_R}</button></div></div>`;
  document.body.appendChild(ov); const c = ov.querySelector('canvas'), box = ov.querySelector('.fa-bild'), lupe = ov.querySelector('.fa-lupe');
  const zoom = (an) => { box.classList.toggle('zoom', an); lupe.setAttribute('aria-pressed', an); lupe.textContent = an ? L('Ganzes Bild') : L('Lupe');
    if (an) requestAnimationFrame(() => { box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = (box.scrollHeight - box.clientHeight) / 2; }); };
  const zeige = (n) => { i = (n + liste.length) % liste.length; const f = fotoInfo(liste[i]); zoom(false);
    c.width = c.height = f.gr === 'makro' ? MAKRO_PX : FOTO_PX; c.style.setProperty('--px', (c.width / Math.max(1, Math.min(2, window.devicePixelRatio || 1))) + 'px'); fotoZeichnen(c, f.id);
    ov.querySelector('.fa-et').textContent = f.gr === 'makro' ? L('MAKROAUFNAHME') + ' | ' + MAKRO_PX + ' x ' + MAKRO_PX : ({ gegner: L('GEGNER'), held: L('HELDEN'), turm: L('TÜRME') })[f.gr];
    ov.querySelector('.fa-zahl').textContent = (i + 1) + ' / ' + liste.length; ov.querySelector('.fa-titel').textContent = fotoTitel(f); ov.querySelector('.fa-text').textContent = fotoUnterschrift(f.id);
    if (SP.fotoNeu && SP.fotoNeu[f.id]) { delete SP.fotoNeu[f.id]; speichern(); } };
  const zu = () => { document.removeEventListener('keydown', taste); ov.remove(); menueZeigen(); };
  const taste = (e) => { if (e.key === 'ArrowLeft') zeige(i - 1); else if (e.key === 'ArrowRight') zeige(i + 1); else if (e.key === 'Escape') zu(); };
  document.addEventListener('keydown', taste);
  ov.querySelector('.fa-zurueck').onclick = () => zeige(i - 1); ov.querySelector('.fa-vor').onclick = () => zeige(i + 1); ov.querySelector('.fa-zu').onclick = zu;
  lupe.onclick = () => zoom(!box.classList.contains('zoom'));
  ov.addEventListener('click', (e) => { if (e.target === ov) zu(); });
  /* Wischen zum Blättern, in der Lupe mit der Maus ziehen zum Verschieben */
  let start = null; box.addEventListener('pointerdown', (e) => { start = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop, maus: e.pointerType === 'mouse' }; });
  box.addEventListener('pointermove', (e) => { if (start && start.maus && box.classList.contains('zoom') && e.buttons) { box.scrollLeft = start.l - (e.clientX - start.x); box.scrollTop = start.t - (e.clientY - start.y); } });
  box.addEventListener('pointerup', (e) => { if (!start) return; const dx = e.clientX - start.x, dy = e.clientY - start.y; const z = box.classList.contains('zoom'); start = null;
    if (!z && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) zeige(i + (dx < 0 ? 1 : -1)); else if (!z && Math.abs(dx) < 6 && Math.abs(dy) < 6) zoom(true); });
  ov.querySelector('.fa-zurueck').hidden = ov.querySelector('.fa-vor').hidden = liste.length < 2;
  zeige(i); }
