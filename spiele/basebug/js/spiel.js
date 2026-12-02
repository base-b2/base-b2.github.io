/* BaseBug | Spiel: Spielfeld, Wellen, Türme, Held, Bosse, Erfahrung, Drops. */
'use strict';
const $ = (id) => document.getElementById(id);
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;
let F = {};
let probeHeld = null; /* gesperrter Held, der im nächsten Level einmal gratis ausprobiert wird */
function farben() { const s = getComputedStyle(document.documentElement);
  for (const k of ['grund', 'flaeche', 'text', 'nebentext', 'akzent', 'lavendel', 'aprikose', 'eisblau', 'erfolg', 'fehler', 'linie']) F[k] = s.getPropertyValue('--bb-' + k).trim(); }

/* ---------- Zeichenhilfen ---------- */
function rr(c, x, y, w, h, r, fill, stroke, lw) {
  c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } }
function kreis(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function bild(c, b, x, y, s, blink, farbe, tFarbe) {
  const n = b.length, u = s / n, m = { T: tFarbe || F.text, A: F.akzent, G: F.grund, P: F.aprikose, E: F.eisblau, L: F.lavendel };
  for (let r = 0; r < n; r++) for (let k = 0; k < b[r].length; k++) {
    const ch = b[r][k]; if (ch === '.' || (ch === 'A' && blink)) continue;
    c.fillStyle = farbe && ch !== 'G' ? farbe : m[ch]; c.fillRect(x + k * u, y + r * u, u + 0.5, u + 0.5);
  }
}
/* Held als Vektorgrafik (zu = Augen zu), solange das Bild lädt als Pixelbild */
function heldMalen(c, id, x, y, s, zu) { const k = 'held_' + id + (zu ? '_zu' : '');
  if (svgFertig(k)) c.drawImage(IMG[k], x, y, s, s); else bild(c, HELDEN[id].bild, x, y, s); }
function turmSymbol(c, a, cx, cy, s) {
  const u = s / 9, o = (x, y, f, w = 1, h = 1) => { c.fillStyle = f; c.fillRect(cx - s / 2 + x * u, cy - s / 2 + y * u, w * u + 0.5, h * u + 0.5); };
  const t = F.text, ak = F.akzent;
  if (a === 'pfeil') { o(3, 3, t, 3, 3); o(4, 1, ak, 1, 3); o(3, 6, t, 1, 1); o(5, 6, t, 1, 1); }
  if (a === 'kanone') { o(2, 4, t, 5, 3); o(3.5, 1.5, t, 2, 3); o(4, 5, ak, 1, 1); }
  if (a === 'frost') { o(4, 1.5, t, 1, 6); o(1.5, 4, t, 6, 1); o(2.5, 2.5, t); o(5.5, 2.5, t); o(2.5, 5.5, t); o(5.5, 5.5, t); o(4, 4, ak); }
  if (a === 'flak') { o(2, 5, t, 5, 2); o(2.5, 2, t, 1, 3); o(5.5, 2, t, 1, 3); o(2.5, 1.2, ak, 1, 1); o(5.5, 1.2, ak, 1, 1); }
  if (a === 'blitz') { o(5, 1.5, t); o(4, 2.5, t); o(3, 3.5, t, 3, 1); o(4, 4.5, t); o(3, 5.5, t); o(2, 6.5, t); o(5, 3.5, ak); }
  if (a === 'laser') { o(3, 4, t, 3, 3); o(4, 1.5, t, 1, 3); o(4, 0.8, ak, 1, 1); }
  if (a === 'mine') { o(2, 5, t, 5, 2); o(3, 3, ak, 1, 2); o(5, 3, ak, 1, 2); o(4, 2, ak, 1, 1); }
}
function zeichneTurm(c, a, cx, cy, s, lv, opt = {}) {
  const k = 'turm_' + a, q = Math.max(0, Math.min(1, opt.rueckQ || 0));
  /* Evolution: leuchtender Kranz, der sich langsam dreht */
  if (opt.evo) { const t = opt.zeit || 0, r = s * 0.56;
    c.save(); c.globalAlpha = 0.3 + (reduziert ? 0 : 0.12 * Math.sin(t * 4)); kreis(c, cx, cy, r, GP.gelb); c.globalAlpha = 1;
    c.translate(cx, cy); if (!reduziert) c.rotate(t * 0.8); c.strokeStyle = GP.orange; c.lineWidth = Math.max(2, s * 0.06); c.setLineDash([s * 0.14, s * 0.1]);
    c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.restore(); }
  const sk = opt.skin && svgFertig('sockel_' + a + '_' + opt.skin) ? 'sockel_' + a + '_' + opt.skin : 'sockel_' + a;
  if (svgFertig(sk) && svgFertig('kopf_' + a)) {
    c.drawImage(IMG[sk], cx - s / 2, cy - s / 2, s, s);
    c.save(); c.translate(cx, cy); c.rotate(opt.winkel || 0);
    /* Rückstoß: Kopf weicht beim Schuss kurz nach hinten aus, Mündungsfeuer an der Spitze */
    if (q && !reduziert && (a === 'pfeil' || a === 'kanone' || a === 'flak')) c.translate(0, q * s * (a === 'kanone' ? 0.09 : 0.05));
    c.drawImage(IMG['kopf_' + a], -s / 2, -s / 2, s, s);
    if (q > 0.35 && (a === 'kanone' || a === 'flak' || a === 'pfeil')) { c.globalAlpha = q;
      const spitzen = a === 'flak' ? [-0.11, 0.11] : [0];
      for (const dx of spitzen) { kreis(c, dx * s, -s * 0.47, s * (a === 'kanone' ? 0.14 : 0.08) * q, GP.gelb); kreis(c, dx * s, -s * 0.47, s * (a === 'kanone' ? 0.07 : 0.04) * q, '#fff'); }
      c.globalAlpha = 1; }
    if (a === 'laser' && opt.strahlt) { c.globalAlpha = 0.6 + (reduziert ? 0 : 0.3 * Math.sin((opt.zeit || 0) * 20)); kreis(c, 0, -s * 0.43, s * 0.1, GP.gelb); c.globalAlpha = 1; }
    c.restore();
    /* Frost: Kältewelle beim Schuss, Blitz: Funken rund um die Spule */
    if (q && a === 'frost') { c.globalAlpha = q * 0.7; c.strokeStyle = GP.tuerkis; c.lineWidth = Math.max(1.5, s * 0.05); c.beginPath(); c.arc(cx, cy, s * (0.3 + (1 - q) * 0.35), 0, 7); c.stroke(); c.globalAlpha = 1; }
    if (q && a === 'blitz' && !reduziert) { c.strokeStyle = GP.gelb; c.lineWidth = Math.max(1.5, s * 0.04); c.globalAlpha = q;
      for (let i = 0; i < 4; i++) { const w = (opt.zeit || 0) * 7 + i * 1.57, r1 = s * 0.22, r2 = s * 0.46; c.beginPath(); c.moveTo(cx + Math.cos(w) * r1, cy + Math.sin(w) * r1);
        c.lineTo(cx + Math.cos(w + 0.25) * (r1 + r2) / 2, cy + Math.sin(w + 0.25) * (r1 + r2) / 2); c.lineTo(cx + Math.cos(w) * r2, cy + Math.sin(w) * r2); c.stroke(); }
      c.globalAlpha = 1; }
  } else if (svgFertig(k)) c.drawImage(IMG[k], cx - s / 2, cy - s / 2, s, s); else rr(c, cx - s / 2, cy - s / 2, s, s, s * 0.3, F[TUERME[a].farbe]);
  if (opt.eis) { c.globalAlpha = 0.55; kreis(c, cx, cy + s * 0.03, s * 0.4, GP.tuerkis); c.globalAlpha = 1; }
  if (lv) { const pw = s * 0.11, gap = s * 0.04, gesamt = lv * pw + (lv - 1) * gap; rr(c, cx - gesamt / 2 - 4, cy + s * 0.42, gesamt + 8, s * 0.13, s * 0.065, F.flaeche, F.linie, 1);
    for (let i = 0; i < lv; i++) rr(c, cx - gesamt / 2 + i * (pw + gap), cy + s * 0.445, pw, s * 0.08, s * 0.04, opt.evo ? GP.gelb : i >= 3 ? GP.orange : GP.tinte); }
  if (opt.evo) { const sx = cx + s * 0.38, sy = cy - s * 0.38, rs = s * 0.15; c.beginPath();
    for (let i = 0; i < 10; i++) { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? rs * 0.45 : rs; c.lineTo(sx + Math.cos(w) * q, sy + Math.sin(w) * q); }
    c.closePath(); c.fillStyle = GP.gelb; c.fill(); c.strokeStyle = GP.tinte; c.lineWidth = 1.5; c.stroke(); }
}

/* ---------- Spielfeld ---------- */
/* H: Feld + Firewall + flacher Schreibtisch mit Held. Seit v0.33 sitzt die Firewall eine Reihe höher und überdeckt
   die unterste Kartenreihe (dort gab es nie Bauplätze). FELD_TEMPO gleicht den kürzeren Weg aus, damit die Bugs
   genauso lange laufen wie vorher (12 statt 13 Reihen). */
const W = 9, H = 13.4, WAND = 11.2, FELD_TEMPO = 12 / 13;
let PADS = []; /* freie Felder der aktuellen Karte, wird je Level neu gebaut */
const BAHNEN = [0.5, 2.5, 4.5, 6.5, 8.5];
const padBei = (x, y) => (S && S.padIdx && x >= 0 && x < W && y >= 0 && y < 12 ? S.padIdx[Math.floor(y) * W + Math.floor(x)] : -1);
const HELD_X = 4.5, HELD_Y = WAND + 1.2;
const cv = $('feld'), g = cv.getContext('2d'); let Z = 40;
const BREIT = matchMedia('(min-width: 1000px)');
/* Kamera: FX/FY = Bildschirmposition des Feld-Ursprungs auf der Zeichenfläche, CW/CH = Größe der Zeichenfläche.
   Handy: Zeichenfläche bildschirmfüllend, Feld so breit wie der Bildschirm, die Firewall sitzt direkt über der
   unteren Leiste. Oben liegen Anzeigen und Nebel; was davon verdeckt wird, ist keine Bauzone (S.sperrBis).
   Desktop: Feld in der linken Spalte neben der Seitenleiste. */
let FX = 0, FY = 0, CW = 0, CH = 0, NEBEL_BIS = 0.6;
/* LEISE: weniger Effekte, wenn das Gerät langsam ist (wird in der Spielschleife gemessen) */
let LEISE = false;
function groesse() {
  const h = (id) => $(id).getBoundingClientRect().height, sp = $('spiel'), weit = BREIT.matches, d = devicePixelRatio || 1;
  for (const id of ['blatt-bau', 'blatt-turm']) { const ziel = weit ? $('seite-blatt') : $('buehne'); if ($(id).parentElement !== ziel) ziel.appendChild($(id)); }
  sp.classList.toggle('vollbildfeld', !weit);
  if (weit) {
    const frei = sp.clientHeight - h('s-kopf') - h('s-unten') - 6, breit = Math.min(sp.clientWidth - 380, 620);
    Z = Math.max(10, Math.floor(Math.min(breit / W, frei / H))); FX = 0; FY = 0; CW = W * Z; CH = H * Z; NEBEL_BIS = 0.6;
  } else {
    const vw = sp.clientWidth, vh = sp.clientHeight, ht = h('s-kopf'), hb = h('s-unten');
    /* Feld genau so breit wie der Bildschirm (keine Ränder). Oben verschwinden dafür Reihen unter Anzeigen und Nebel
       (keine Bauzone, siehe S.sperrBis). Nur bei sehr niedrigen Fenstern (Querformat) wird das Feld schmaler, damit
       mindestens 8 Bau-Reihen sichtbar bleiben. */
    Z = Math.max(10, Math.min(vw / W, (vh - hb - ht) / (H - 3)));
    CW = vw; CH = vh; FX = (vw - W * Z) / 2; FY = vh - hb - H * Z + Z * 0.15;
    NEBEL_BIS = Math.max(0.5, Math.min(3.2, (ht - FY) / Z + 0.6));
    sp.style.setProperty('--ht', ht + 'px'); sp.style.setProperty('--hb', hb + 'px');
  }
  if (S) S.sperrBis = Math.max(1, Math.ceil(NEBEL_BIS - 0.15));
  sp.style.setProperty('--fb', (W * Z) + 'px'); sp.style.setProperty('--z', Z + 'px');
  cv.width = Math.round(CW * d); cv.height = Math.round(CH * d); cv.style.width = CW + 'px'; cv.style.height = CH + 'px'; g.setTransform(d, 0, 0, d, FX * d, FY * d);
  if (S && S.karte) S.terrain = terrainMalen(S.karte, Z, d); if (S) levelupZeigen(); }
/* Bildschirm-Koordinaten der Zeichenfläche -> Feld-Koordinaten */
/* Bauplätze: freie Felder ohne die oberste Randzone (unter Anzeigen und Nebel) und ohne die unterste Zeile an der Firewall.
   Einmal je Level, damit gebaute Türme ihre Plätze behalten (auch wenn das Handy gedreht wird). */
function padsBauen() { PADS = []; S.padIdx = new Array(W * 12).fill(-1); const von = Math.max(1, S.sperrBis || 1);
  for (let y = von; y < 11; y++) for (let x = 0; x < W; x++) { const c = S.karte.grid[y][x]; if (c === '.' || c === 'B') { S.padIdx[y * W + x] = PADS.length; PADS.push({ x, y, berg: c === 'B' }); } } }
const feldVon = (r, cx, cy) => ({ x: (cx - r.left - FX) / Z, y: (cy - r.top - FY) / Z });
addEventListener('resize', () => { if (!$('spiel').hidden) groesse(); });

const gruppe = (b) => b.art === 'luft' ? 'luft' : 'boden';
let S = null;
const B = (k) => (S && S.boni[k]) || 0;
/* Turmstufen gelten je Turmart (über Aufstiegskarten), Evolution ebenso */
const tlv = (a) => (S && S.tlv && S.tlv[a]) || 1;
const istEvo = (a) => !!(S && S.evo && S.evo[a]);
const stufenListe = (a, lv) => TURM_STUFEN[a].slice(0, Math.max(0, lv - 1));
const stufenSumme = (a, k, lv = tlv(a)) => stufenListe(a, lv).reduce((s, x) => s + (x[k] || 0), 0);
const stufenFaktor = (a, k, lv = tlv(a)) => stufenListe(a, lv).reduce((s, x) => s * (1 + (x[k] || 0) / 100), 1);
const spezAktiv = (t) => stufenListe(t.a, t.lv || tlv(t.a)).some((x) => x.spez);
/* Sonderregeln der täglichen Herausforderung */
const regel = (id) => !!(S && S.info && S.info.regeln && S.info.regeln.includes(id));
const kosten = (id) => TUERME[id].s + (regel('teuer') ? 1 : 0);
/* Turm im Level baubar: freigeschaltet und von den Regeln erlaubt */
const turmMoeglich = (id) => turmFrei(id) && !(S && S.info && S.info.erlaubt && !S.info.erlaubt.includes(id));
/* im Level baubar: möglich und schon gezogen (Startwahl oder Aufstiegskarte) */
const turmErlaubt = (id) => turmMoeglich(id) && !(S && S.pool && !S.pool.includes(id));
/* Strom: Obergrenze und Ladeleistung pro Sekunde */
function stromMax() { return STROM.max + B('smax') + (hatBuch('katalog') ? bv('katalog', 'smax') : 0) + (istEvo('mine') ? 3 : 0); }
function stromRate() { let r = STROM.laden * (1 + B('sladen') / 100) * (regel('teuer') ? 1.3 : 1); const gen = generatorLeistung();
  for (const t of S.tuerme.values()) if (t.a === 'mine') r += gen; return r; }
const generatorLeistung = () => (STROM.gen * stufenFaktor('mine', 'gen') * (istEvo('mine') ? 2 : 1) + B('t_mine_extra')) * (hatBuch('zinseszins') ? 1 + bv('zinseszins', 'gen') / 100 : 1);
/* Batterie-Packs: Vorrat im Level, Antippen (Knopf oder Taste B) gibt AKKU.strom */
const akkuFaktor = () => [...S.tuerme.values()].some((t) => t.a === 'mine' && spezAktiv(t)) ? AKKU.generator : 1;
function akkuDazu(n, x, y) { if (S.akku >= AKKU.max) return; S.akku = Math.min(AKKU.max, S.akku + n);
  S.effekte.push({ x, y: y - 0.3, t: 1.2, art: 'text', text: '+1 Batterie' }); ton('muenze'); tutorial('akku'); akkuZeigen(); }
function akkuNutzen() { if (!S || S.ende || !S.akku || S.strom >= stromMax()) { if (S && S.akku && S.strom >= stromMax()) S.effekte.push({ x: 2.4, y: 13.0, t: 0.9, art: 'text', text: 'Strom ist voll' }); return; }
  S.akku--; stromDazu(AKKU.strom); stat('akku'); if (SP.stat.akku >= 10) erfolg('akku10'); S.effekte.push({ x: 2.4, y: 13.0, t: 1.1, art: 'text', text: '+' + AKKU.strom + ' Strom' }); partikel(2.4, 13.6, 10, GP.gelb, 2); ton('faehig'); akkuZeigen(); }
function akkuZeigen() { if (!S) return; const k = $('akku'); k.querySelector('b').textContent = S.akku + '/' + AKKU.max; k.disabled = !S.akku; k.classList.toggle('bereit', S.akku > 0); }
$('akku').onclick = akkuNutzen;
function stromDazu(n) { const vor = S.strom; S.strom = Math.min(stromMax(), S.strom + n); S.geladen += S.strom - vor; }

/* Tägliche Herausforderung: aus dem Datum ausgewürfelt (Karte, Welt, Regeln, erlaubte Türme) */
function heuteHerausf() {
  const h = heute(); let s = 7; for (const c of h) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const z = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  const nach = (art) => Object.keys(REGELN).filter((k) => REGELN[k].art === art);
  const tr = nach('turm'), ex = nach('extra'), regeln = [tr[z() * tr.length | 0], ex[z() * ex.length | 0]];
  const frei = Object.keys(TUERME).filter(turmFrei); let erlaubt = null;
  if (regeln.includes('nur3')) { const l = [...frei]; erlaubt = []; while (erlaubt.length < 3 && l.length) erlaubt.push(l.splice(z() * l.length | 0, 1)[0]); }
  else if (regeln.includes('ohneLieblings')) { erlaubt = frei.filter((a) => !REGELN.ohneLieblings.ohne.includes(a)); if (!erlaubt.length) erlaubt = ['pfeil']; }
  return { datum: h, regeln, erlaubt, L: Math.max(3, Math.min(SP.frei, MAXLV)), karte: z() * KARTEN.length | 0, kap: z() * 3 | 0 };
}
function herausfLevel(stufe) { const h = heuteHerausf(), st = HERAUSF.stufen[stufe];
  return { L: h.L, wellen: HERAUSF.wellen, hf: null, mult: st.mult, kap: h.kap, herausf: { stufe, regeln: h.regeln, datum: h.datum }, regeln: h.regeln, erlaubt: h.erlaubt, karteIdx: h.karte }; }
/* Wochen-Event: Karte, Welt und Regel wechseln jede Woche */
function eventInfo() { const w = wocheId(); let s = 11; for (const c of w) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const z = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }, ex = Object.keys(REGELN).filter((k) => REGELN[k].art === 'extra');
  return { woche: w, regel: ex[z() * ex.length | 0], karte: z() * KARTEN.length | 0, kap: z() * 3 | 0 }; }
function eventLevel() { const e = eventInfo();
  return { L: Math.max(5, Math.min(SP.frei, MAXLV)), wellen: EVENT.wellen, hf: null, mult: 1.15, kap: e.kap, event: { woche: e.woche }, regeln: [e.regel], karteIdx: e.karte }; }
/* Stresstest: Wellen ohne Ende auf einer zufälligen Karte */
function endlosLevel() { return { L: Math.max(5, Math.min(SP.frei, MAXLV)), wellen: 9999, hf: null, mult: 1, kap: Math.random() * 3 | 0, endlos: true, karteIdx: Math.random() * KARTEN.length | 0 }; }
function levelInfo(L, hf) {
  if (hf != null) return { L: (hf + 1) * 10, wellen: 20, hf, mult: HAERTE.mult, kap: hf };
  return { L, wellen: wellenZahl(L), hf: null, mult: 1, kap: Math.min(2, Math.floor((L - 1) / 10)) };
}
function starteLevel(info) {
  /* Probespiel: ein gesperrter Held einmal gratis, nur für dieses eine Level */
  const hid = probeHeld && HELDEN[probeHeld] ? probeHeld : SP.held; probeHeld = null;
  const hw = heldWerte(hid), h = HELDEN[hid], b = ausrBonus();
  const hp = Math.round((FIREWALL_HP + b.netzteil) * (1 + kontoWert('festung') / 100));
  S = { info, welle: 1, strom: STROM.start + kontoWert('startstrom'), geladen: 0, akku: 0, pool: [], zauber: [], zcd: {}, wellenZ: [], zielZauber: null, zielHover: null, overclock: 0, ping: 0, wiederbelebt: 0, wiederOffen: false, dmg: {}, kombis: new Set(), listen: {}, verbaut: 0, tlv: {}, evo: {}, evoT: {}, kaffeeMax: KAFFEE_MAX + kontoWert('kaffee'), reroll: NEU_ZIEHEN.gratis + kontoWert('reroll'), rerollBezahlt: 0, hp, hpMax: hp, hpBasis: hp, tuerme: new Map(), bugs: [], schuesse: [], effekte: [], partikel: [], feuer: [], laeuft: false, spawn: [], pause: false, ende: false,
    boni: {}, zahl: {}, ep: 0, stufe: 1, aufstiege: 0, pad: null, bauWahl: null, schiebe: null, kills: 0, t: 0, frierT: 0, wackel: 0,
    beute: { bits: 0, items: [] }, kaffee: 1, schaden: false, faehigGenutzt: false, maxTuerme: 0, tempo3: SP.opt.tempo >= 3, turmBonus: 1 + b.kopfhoerer / 100,
    held: { id: hid, probe: hid !== SP.held, atk: hw.atk, rate: hw.rate, krit: hw.krit, cdMax: h.f.cd, cd: 5, schild: 0, turbo: 0, sudo: 0, frost: 0, fork: 0, update: 0, feuer: 0, schuss: 0 } };
  S.aufstiege = kontoWert('aufstieg'); S.boni = ausrBoni(); S.buch = {}; if (buecherOffen()) for (const art of ['off', 'def']) { const id = SP.buchAn[art]; if (id && SP.buchR[id] != null && buchFrei(id)) S.buch[id] = SP.buchR[id]; }
  const bw = (id, k) => BUECHER[id].v[k][S.buch[id]];
  S.kaffeeHeil = KAFFEE_HEIL; if (regel('koffeinfrei')) { S.kaffeeMax = 0; S.kaffee = 0; }
  if ('bollwerk' in S.buch) S.boni.hpmax = B('hpmax') + bw('bollwerk', 'hp');
  if ('wartung' in S.buch) S.boni.regen = B('regen') + bw('wartung', 'regen');
  if ('startkapital' in S.buch) S.strom += bw('startkapital', 'strom');
  if (info.quiz) S.strom += QUIZ_BONUS.strom;
  S.strom = Math.min(S.strom, stromMax());
  if ('kochbuch' in S.buch) { S.kaffeeMax += bw('kochbuch', 'tasse'); S.kaffeeHeil = bw('kochbuch', 'heil') / 100; } S.ausr = { ...S.boni }; S.sets = setStufen();
  if (B('hpmax')) { S.hpMax = Math.round(S.hpBasis * (1 + B('hpmax') / 100)); S.hp = S.hpMax; }
  S.karte = karteBauen(info); PADS = []; S.padIdx = new Array(W * 12).fill(-1);
  $('spiel').style.setProperty('--welt', S.karte.welt.fuge);
  $('menue').hidden = true; $('spiel').hidden = false; vollbild(true);
  const fb = $('faehig-bild').getContext('2d'); fb.clearRect(0, 0, 96, 96); heldMalen(fb, S.held.id, 4, 4, 88); $('faehig-name').innerHTML = '<small>Skill</small><br>' + h.f.n;
  $('faehig-tipp').innerHTML = `<b><small>Skill</small><br>${h.f.n}</b>${h.f.t}<br><span>Abklingzeit ${h.f.cd} s. Lädt während der Wellen.</span>`;
  S.skin = SP.skin && SKINS[SP.skin] ? SP.skin : '';
  $('s-level').textContent = info.endlos ? 'STRESSTEST' : info.event ? EVENT.n.toUpperCase() : info.herausf ? 'HERAUSFORDERUNG' : info.hf != null ? 'HÄRTETEST ' + (info.hf + 1) : 'LEVEL ' + info.L;
  stromAlt = ''; tempoZeigen(); autoZeigen(); groesse(); padsBauen(); blattZu(); leisteZeigen(); anzeige(); boniZeigen();
  $('coach').hidden = true; akkuZeigen(); zauberLeiste(); vorschauZeigen(); startwahlZeigen();
  if (S.held.probe) S.effekte.push({ t: 2.5, art: 'ansage', text: L('Probespiel: {n}', { n: HELDEN[S.held.id].n }), hell: true }); tutorial('start');
}
function anzeige() { if (!S) return;
  $('s-welle').textContent = 'Welle ' + (S.info.endlos ? S.welle : Math.min(S.welle, S.info.wellen) + '/' + S.info.wellen) + (istFinale() ? ' | Level-Boss' : S.welle % 5 === 0 ? ' | Boss' : '');
  stromZeigen(); panelAnzeigen();
  /* Welle starten geht das ganze Level über; während einer Welle holt jeder Klick die nächste dazu (mit Strom-Bonus) */
  const frueh = fruehMoeglich(), sperre = S.laeuft && !frueh ? fruehSperre() : ''; $('start').disabled = !!sperre; $('start').classList.toggle('frueh', frueh);
  const naechste = (w) => (istFinale(w) ? 'Finale ' : w % 5 === 0 ? 'Boss-Welle ' : 'Welle ') + w;
  const st = frueh ? naechste(S.welle + 1) + '<small>+' + fruehBonus() + ' Strom</small>' : sperre ? 'Welle ' + S.welle + '<small>' + sperre + '</small>' : S.autoT > 0 && SP.opt.auto ? 'Nächste Welle in ' + Math.ceil(S.autoT) + ' s' : naechste(S.welle) + ' starten';
  if ($('start').dataset.t !== st) { $('start').innerHTML = st; $('start').dataset.t = st; }
  if (frueh) tutorial('frueh');
  const h = S.held, cdm = cdMax(); $('faehig-cd').style.height = (h.cd > 0 ? Math.min(1, h.cd / cdm) * 100 : 0) + '%'; $('faehig').classList.toggle('bereit', h.cd <= 0 && S.laeuft);
  levelupZeigen(); zeitAnzeigen();
  if (S.bauWahl) bauTipp(); zauberLeiste(); vorschauZeigen();
  const z = epZiel(S.stufe); $('xp-i').style.width = Math.min(100, S.ep / z * 100) + '%'; $('xp-t').textContent = 'Stufe ' + S.stufe + ' | ' + Math.floor(S.ep) + '/' + z + ' EP'; }
/* Strom-Anzeige selbst zeichnet zeichneFirewall() neben der Kaffeetasse.
   Hier nur Turmleiste und Bau-Hinweise auffrischen, wenn sich der ganze Wert ändert. */
let stromAlt = '';
function stromZeigen() { if (!S) return; const m = stromMax(), k = Math.floor(S.strom) + '/' + m;
  kartenAktualisieren(); if (k === stromAlt) return; stromAlt = k; cv.setAttribute('aria-label', 'Spielfeld | Strom ' + k);
  if (S.bauWahl) bauTipp(); if (!$('blatt-bau').hidden) bauBlatt(); }
const cdMax = () => S.held.cdMax * Math.max(0.3, 1 - B('cd') / 100);
function tempoZeigen() { $('tempo').textContent = SP.opt.tempo + 'x'; }
$('tempo').onclick = () => { const i = TEMPO_STUFEN.indexOf(SP.opt.tempo); SP.opt.tempo = TEMPO_STUFEN[(i + 1) % TEMPO_STUFEN.length]; if (SP.opt.tempo < 3 && S) S.tempo3 = false; tempoZeigen(); speichern(); };

/* ---------- Wellen ---------- */
/* Stärke einer Welle: bei längeren Leveln wächst die Stärke pro Welle langsamer,
   die letzte Welle entspricht dann etwa WELLEN.endStaerke. Härtetests bleiben unverändert. */
function wellenStaerke(w) { const n = S.info.wellen; if (S.info.hf != null || S.info.endlos || n <= 1) return w;
  return 1 + (w - 1) * (WELLEN.endStaerke - 1) / (n - 1); }
function bossFuer(w) { if (w === 20 && S.info.hf != null) return 'kernel'; if (w % 10 === 0) return 'bluescreen'; return (S.info.L + w / 5) % 2 ? 'speicherleck' : 'schleife'; }
/* Level-Boss in der letzten Welle: im Härtetest Kernel Panic, ab Level 10 Bluescreen, davor abwechselnd */
function levelBossFuer() { if (S.info.hf != null) return 'kernel'; if (S.info.L >= 10) return 'bluescreen'; return S.info.L % 2 ? 'speicherleck' : 'schleife'; }
const istFinale = (w = S.welle) => !S.info.endlos && w >= S.info.wellen;
/* Wellen vorziehen: jederzeit während einer Welle, höchstens FRUEH.maxVoraus Wellen im Voraus;
   vor einer Boss-Welle nur, wenn von der laufenden Welle höchstens FRUEH.bossRest übrig ist. Je mehr noch übrig ist, desto mehr Strom. */
const istBossWelle = (w) => w % 5 === 0 || istFinale(w);
function wellenRest() { let n = S.spawn.length; for (const b of S.bugs) if (b.hp > 0 && b.id !== 'ente') n++; return n; }
const wellenGroesse = () => Math.max(1, (S.listen && S.listen[S.welle] || []).length);
const fruehBonus = () => FRUEH_BONUS.min + Math.round((FRUEH_BONUS.max - FRUEH_BONUS.min) * Math.min(1, wellenRest() / wellenGroesse()));
function fruehSperre() { if (!S || !S.laeuft || S.ende) return '';
  if (S.welle >= S.info.wellen) return 'Finale läuft';
  if ((S.voraus || 0) >= FRUEH.maxVoraus) return 'max. ' + FRUEH.maxVoraus + ' im Voraus';
  if (istBossWelle(S.welle + 1) && wellenRest() > Math.max(FRUEH.bossMin, wellenGroesse() * FRUEH.bossRest)) return 'Boss: erst aufräumen';
  return ''; }
const fruehMoeglich = () => !!S && S.laeuft && !S.ende && !fruehSperre();
function starteWelle() {
  if (S.ende) return; let bonus = 0;
  if (S.laeuft) { if (!fruehMoeglich()) return; bonus = fruehBonus();
    welleFertig(true); S.voraus = (S.voraus || 0) + 1; S.strom = Math.min(stromMax(), S.strom + bonus); stat('frueh');
    S.effekte.push({ x: 4.5, y: WAND - 0.8, t: 1.1, art: 'text', text: '+' + bonus + ' Strom' }); }
  if (!S.gestartet) { S.gestartet = true; S.zeitLauf = 0; }
  /* Ein angefangenes Platzieren (Ziehen oder gewählter Turm) läuft beim Wellenstart weiter */
  S.laeuft = true; if (!zug && !S.bauWahl && !S.tuerme.has(S.pad)) blattZu();
  const w = S.welle, L = S.info.L, finale = istFinale(w), boss = w % 5 === 0 || finale, ws = wellenStaerke(w);
  /* die Gegnerliste steht schon fest (Wellenvorschau), damit die Vorschau stimmt */
  const liste = wellenListe(w); if (finale) tutorial('levelboss');
  /* noch nicht erschienene Bugs vorgezogener Wellen bleiben in der Warteschlange */
  const rest = (S.spawn || []).map((s) => ({ a: s.a, t: s.t - (S.zeit || 0) }));
  let t = 0.4; S.spawn = rest.concat(liste.map((a) => ({ a, t: t += Math.max(0.3, 1.1 - L * 0.015 - ws * 0.03) * (ANLAUF.abstand[w - 1] || 1) }))).sort((a, b) => a.t - b.t); S.zeit = 0;
  ton(boss ? 'boss' : 'welle'); if (boss) vib([60, 40, 60]); anzeige(); wetterAnsage(w); if (w === 1) gelaendeHinweis();
}
/* Gegnerliste einer Welle; einmal ausgewürfelt bleibt sie gleich (S.listen), so zeigt die Vorschau die echte Welle */
function wellenListe(w) { S.listen = S.listen || {}; if (S.listen[w]) return S.listen[w];
  const L = S.info.L, finale = istFinale(w), boss = w % 5 === 0 || finale, hf = S.info.hf != null, ws = wellenStaerke(w);
  const pool = ['bug']; for (const id of ['motte', 'wurm', 'kaefer', 'virus', 'schild', 'hotfix', 'phantom', 'glitch']) if ((hf && GEGNER[id].ab < 99) || L >= GEGNER[id].ab) pool.push(id);
  let n = Math.round(Math.min(28, 6 + ws + Math.floor(L / 3)) * WELLEN_LAENGE * (ANLAUF.anzahl[w - 1] || 1)); if (boss) n = Math.ceil(n / 2);
  const liste = [];
  for (let i = 0; i < n; i++) liste.push(Math.random() < 0.4 ? 'bug' : pool[Math.random() * pool.length | 0]);
  /* neue Gegner erst in der zweiten Levelhälfte, damit die ersten Wellen übersichtlich bleiben */
  for (let i = 0; i < liste.length; i++) if (GEGNER[liste[i]].spaet && w <= S.info.wellen / 2) liste[i] = 'bug';
  if (regel('luftangriff')) for (let i = 0; i < liste.length; i++) if (Math.random() < 0.35) liste[i] = 'motte';
  if (finale) { if (w % 5 === 0 && w % 10 !== 0 && !hf) liste.push(bossFuer(w)); liste.push('LB:' + levelBossFuer()); }
  else if (boss) liste.push(bossFuer(w));
  if (Math.random() < 0.05) liste.splice(Math.random() * liste.length | 0, 0, 'ente');
  eliteMarkieren(liste, w);
  S.listen[w] = liste; return liste;
}
function erzeuge(id, x, y, eltern) {
  let lb = false, el = false; if (id.startsWith('LB:')) { id = id.slice(3); lb = true; } if (id.startsWith('E:')) { id = id.slice(2); el = true; }
  const gg = GEGNER[id], L = S.info.L, w = S.welle, ws = wellenStaerke(w);
  let fh = Math.pow(WACHS.gegnerHpLevel, L - 1) * Math.pow(WACHS.gegnerHpWelle, ws - 1) * S.info.mult;
  let fa = Math.pow(WACHS.gegnerAtkLevel, L - 1) * Math.pow(WACHS.gegnerAtkWelle, ws - 1) * S.info.mult;
  if (gg.boss) fh *= BOSSMULT[w] || BOSSMULT[20];
  if (lb) { fh *= LEVELBOSS.hp; fa *= LEVELBOSS.atk; }
  fh *= (ANLAUF.hp[w - 1] || 1) * GEGNER_HP_MULT;
  let pfad = null, wi = 1, off = (Math.random() - 0.5) * 0.36;
  if (eltern && eltern.pfad) { pfad = eltern.pfad; wi = eltern.wi; off = eltern.off + (Math.random() - 0.5) * 0.2; }
  else if (x === undefined && gg.art !== 'luft' && id !== 'ente') { pfad = S.karte.wege[Math.random() * S.karte.wege.length | 0]; x = pfad[0][0] + 0.5 + off; y = -0.5; }
  if (x === undefined) { x = id === 'ente' ? 1 + Math.random() * 7 : 0.5 + Math.random() * 8; y = -0.5;
    /* Gelände: Flieger kommen gern über das Wasser */
    if (gg.art === 'luft' && id !== 'schleife' && S.karte.gelaende && S.karte.wasserX.length && Math.random() < 0.7) x = S.karte.wasserX[Math.random() * S.karte.wasserX.length | 0] + 0.5; }
  const hp = id === 'ente' ? 1 : gg.hp * fh;
  const tempoPfad = pfad ? Math.min(1.6, Math.sqrt(S.karte.laenge[S.karte.wege.indexOf(pfad)] / 13)) : 1;
  S.bugs.push({ id, art: gg.art, x, y, wx: x, hp, max: hp, hpAnz: hp, schild: id === 'schild' ? hp * 0.5 : 0,
    atk: gg.atk * fa * (gg.boss ? BOSSMULT[w] || BOSSMULT[20] : 1), v: gg.v * (1 + L * 0.008) * (lb ? LEVELBOSS.tempo : 1) * (regel('eilig') ? 1.25 : 1), gr: gg.gr * (lb ? LEVELBOSS.groesse : 1), levelboss: lb,
    pfad, wi, off, tempoPfad, lahm: 0, stop: 0, phase: Math.random() * 6, t: 0, ft: 0, ft2: 0, ft3: Math.random() * 3, dir: Math.random() < 0.5 ? -1 : 1, unten: false, tarn: false, beiss: 0, treffT: 0, gift: 0, giftT: 0 });
  if (el) eliteSetzen(S.bugs[S.bugs.length - 1]);
  if (lb) { bossBanner(id, true); vib([80, 40, 120]); }
  else if (gg.boss) bossBanner(id, false);
}

/* ---------- Aufstieg mit Verbesserungen ---------- */
function rollSelten() { const sum = SELTEN.reduce((a, s) => a + s.w, 0) ; let x = Math.random() * sum;
  for (let i = 0; i < SELTEN.length; i++) { x -= SELTEN[i].w; if (x < 0) return i; } return 0; }
const KARTEN_MAX = 3;
/* Angebot beim Aufstieg: höchstens drei Karten. Turmstufen nur für freigeschaltete Türme,
   Evolution erst ab Stufe 5 und nur bei epischem oder legendärem Zug. */
/* Kategorie einer Karte: turm (Stufe, neuer Turm, Evolution, Turm-Extra), zauber oder die Gruppe aus FUER */
const kartenKat = (p) => (p.neu || p.stufe || p.evo || p.turm ? 'turm' : p.zauber ? 'zauber' : FUER[p.key] || 'sonst');
/* Optimiertes Angebot (bleibt zufällig, aber ausgewogen):
   Platz 1 = Turm-Karte (solange erst 1 Turmart gezogen ist: ein neuer Turm), Platz 2 = Taktik (Zauber oder allgemeine Verbesserung),
   Platz 3 = frei. Keine zwei Karten derselben Gruppe (außer Türme), Karten vom letzten Angebot kommen seltener. */
function angebote() {
  const gebaut = new Set([...S.tuerme.values()].map((t) => t.a)), out = [], ids = new Set(), kats = new Set(), letzte = S.letzteKarten || new Set();
  const plaetze = ['turm', 'taktik', 'frei'];
  for (let g2 = 0; out.length < KARTEN_MAX && g2 < 200; g2++) {
    const platz = plaetze[out.length] || 'frei';
    const r = rollSelten(), pool = [];
    for (const u of UPGRADES) if (u.pool !== false && (!u.feat || featAktiv(u.feat)) && r >= (u.minR || 0) && !(u.max && B(u.id) >= u.max) && !(u.id === 'heal' && S.hp >= S.hpMax * 0.9)) pool.push({ ...u, key: u.id, w: 1 });
    for (const a in TUERME) { if (!turmErlaubt(a)) continue; const tn = TUERME[a].n, lv = tlv(a), da = gebaut.has(a);
      if (lv < TURM_MAX) pool.push({ n: tn + ' | Stufe ' + (lv + 1), z: stufeText(a, lv + 1), key: 'stufe_' + a, turm: a, stufe: lv + 1, fest: STUFE_SELTEN[lv - 1], w: da ? 2.2 : 0.6 });
      else if (!istEvo(a) && r >= 2) pool.push({ n: 'Evolution: ' + EVOS[a].n, z: EVOS[a].t, key: 'evo_' + a, turm: a, evo: true, fest: 3, w: da ? 4 : 1 });
      const x = TURM_EXTRA[a]; if (da && r >= 2 && !(x.max && B('t_' + a + '_extra') >= x.max)) pool.push({ ...x, n: tn + ': ' + x.n, key: 't_' + a + '_extra', turm: a, w: 1.2 });
    }
    /* neue Turmart (höchstens ZIEHEN.maxTuerme) und Zauber (höchstens ZIEHEN.maxZauber) */
    if (S.pool && S.pool.length < ZIEHEN.maxTuerme) for (const a in TUERME) if (turmMoeglich(a) && !S.pool.includes(a))
      pool.push({ n: 'Neuer Turm: ' + TUERME[a].n, z: TUERME[a].info + ' ' + kosten(a) + ' Strom.', key: 'neu_' + a, turm: a, neu: true, fest: 1, w: ZIEHEN.neuTurmGewicht / Math.max(1, S.pool.length) });
    if (S.zauber && S.zauber.length < ZIEHEN.maxZauber) for (const id in ZAUBER) if (!S.zauber.includes(id))
      pool.push({ n: 'Zauber: ' + ZAUBER[id].n, z: ZAUBER[id].t + ' ' + ZAUBER[id].strom + ' Strom, ' + ZAUBER[id].cd + ' s Abklingzeit.', key: 'z_' + id, zauber: id, fest: 1, w: ZIEHEN.zauberGewicht / (1 + S.zauber.length) });
    let frei = pool.filter((p) => !ids.has(p.key) && (p.fest != null || p.v[r] > 0) && (kartenKat(p) === 'turm' || !kats.has(kartenKat(p))));
    /* Platz-Regeln; findet sich nichts Passendes (nach einigen Versuchen), gilt der Platz als frei */
    const streng = g2 < 60;
    if (streng && platz === 'turm') { const t = frei.filter((p) => kartenKat(p) === 'turm'), neu = t.filter((p) => p.neu);
      frei = S.pool && S.pool.length < 2 && neu.length ? neu : t; }
    if (streng && platz === 'taktik') frei = frei.filter((p) => kartenKat(p) !== 'turm');
    if (!frei.length) continue;
    const gew = (p) => p.w * (letzte.has(p.key) ? 0.35 : 1);
    let sum = frei.reduce((s, p) => s + gew(p), 0), x = Math.random() * sum, c = frei[0];
    for (const p of frei) { x -= gew(p); if (x < 0) { c = p; break; } }
    ids.add(c.key); kats.add(kartenKat(c)); out.push({ ...c, r: c.fest != null ? c.fest : r, wert: c.fest != null ? 0 : c.v[r] });
  }
  introKarte(out, ids);
  /* gemischt anzeigen, damit die Turm-Karte nicht immer oben steht */
  for (let i = out.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [out[i], out[j]] = [out[j], out[i]]; }
  S.letzteKarten = ids; return out;
}
const fz = (v, e, neg) => (neg ? '-' : '+') + (Math.round(v * 100) / 100).toLocaleString('de-DE') + (e ? ' ' + e : '');
/* Bild auf der Karte: für welche Einheit gilt die Verbesserung? */
function kartenBild(k) {
  if (k.zauber) return zauberSvg(k.zauber, 34);
  if (k.turm) return k.evo ? `<span class="evo-bild">${svg('turm_' + k.turm, 40)}</span>` : svg('turm_' + k.turm, 40);
  const f = FUER[k.key] || '';
  if (f === 'HELD') return svg('held_' + S.held.id, 40);
  if (/TÜRME/.test(f)) { const typen = [...new Set([...S.tuerme.values()].map((t) => t.a))];
    return `<span class="bild-gruppe">${(typen.length ? typen : TURM_START).slice(0, 4).map((a) => svg('turm_' + a, 22)).join('')}</span>`; }
  if (f === 'FIREWALL') return svg('sym_hp', 36);
  if (f === 'ERFAHRUNG') return svg('sym_xp', 36);
  return svg('sym_strom', 36);
}
/* Aufstieg: der Spieler öffnet die Auswahl selbst (Knopf oder L). Das Angebot bleibt bis zur Wahl gleich,
   „Später wählen“ zieht also keine neuen Karten. */
function aufstiegZeigen(neuZiehen) {
  if (!S || S.ende || S.aufstiege <= 0) return; geistAufraeumen();
  if (neuZiehen || !S.angebot) S.angebot = angebote(); tutorial('karten');
  const w = $('wahl'); w.innerHTML = '';
  $('wahl-et').textContent = 'AUFSTIEG | STUFE ' + (S.stufe - S.aufstiege + 1) + (S.aufstiege > 1 ? ' | NOCH ' + (S.aufstiege - 1) + ' DANACH' : '');
  $('wahl-h').textContent = 'Verbesserung wählen';
  for (const k of S.angebot) {
    /* Kartenart bestimmt die Farbe, die Seltenheit steht als Abzeichen oben rechts */
    const f = FUER[k.key] || '', typ = k.evo ? ['evo', 'Evolution'] : k.neu ? ['neuturm', 'Neuer Turm'] : k.zauber ? ['zauber', 'Zauber'] : k.stufe ? ['turm', 'Turmstufe']
      : k.turm || /TÜRME/.test(f) ? ['turm', k.turm ? TUERME[k.turm].n : 'Alle Türme'] : f === 'HELD' ? ['held', 'Held'] : f === 'FIREWALL' ? ['firewall', 'Firewall'] : f === 'ERFAHRUNG' ? ['xp', 'Erfahrung'] : ['strom', 'Strom'];
    const vor = B(k.key), n = S.zahl[k.key] || 0, b = document.createElement('button'); b.className = 'karte-wahl kt-' + typ[0] + ' s' + k.r + (k.evo ? ' evo' : '');
    const anzahl = [...S.tuerme.values()].filter((t) => t.a === k.turm).length;
    const wertZeile = k.stufe ? `<span class="alt">Stufe ${k.stufe - 1}</span> -> <b class="neu">Stufe ${k.stufe}</b>: ${k.z}`
      : k.evo || k.neu || k.zauber ? k.z : k.einmal ? k.z + ': ' + fz(k.wert, k.e) :
      `${k.z}: ${vor ? '<span class="alt">' + fz(vor, k.e, k.neg) + '</span>' : '0'} -> <b class="neu">${fz(vor + k.wert, k.e, k.neg)}</b>`;
    const fuer = k.evo ? 'EVOLUTION' : k.turm ? TUERME[k.turm].n.toUpperCase() : FUER[k.key] || '';
    const hinweis = k.stufe || k.evo ? `<span class="stapel">${anzahl ? 'Gilt für ' + (anzahl > 1 ? 'alle ' + anzahl + ' gebauten' : 'den gebauten') + ' und alle neuen' : 'Noch keiner gebaut | gilt für alle neuen'}</span>` : n ? `<span class="stapel">${n}x gewählt</span>` : '';
    b.innerHTML = `<span class="karte-bild">${kartenBild(k)}</span><span class="karte-text"><span class="karte-kopf"><span class="kt-name">${typ[1]}${fuer && !k.evo && fuer !== typ[1].toUpperCase() && k.stufe ? ' | ' + TUERME[k.turm].n : ''}</span><span class="kt-rar r${k.r}">${rarSym(k.r, 11)}${SELTEN[k.r].n}</span></span>` +
      `<b class="kt-titel">${k.n}</b><span class="kt-text">${wertZeile}</span>${hinweis || '<span class="stapel">&nbsp;</span>'}</span>`;
    b.onclick = () => { waehle(k); S.aufstiege--; S.angebot = null; ton('klick'); boniZeigen();
      if (S.aufstiege > 0) aufstiegZeigen(); else $('ov-wahl').hidden = true; anzeige(); };
    w.appendChild(b);
  }
  /* Neu ziehen: erst gratis, dann gestaffelt mit Bits (vom Konto) */
  const r = document.createElement('button'); r.className = 'knopf2 neu-ziehen';
  if (S.reroll > 0) r.textContent = 'Neu ziehen | gratis (' + S.reroll + ' übrig)';
  else { const k = neuZiehenKosten(); r.textContent = 'Neu ziehen | ' + k + ' Bits (du hast ' + Math.floor(SP.bits).toLocaleString('de-DE') + ')'; r.disabled = SP.bits < k;
    if (r.disabled) r.title = 'Zu wenig Bits'; }
  r.onclick = () => { if (S.reroll > 0) S.reroll--;
    else { const k = neuZiehenKosten(); if (!bitsWeg(k)) return; S.rerollBezahlt++; speichern(); }
    ton('klick'); aufstiegZeigen(true); }; w.appendChild(r);
  malen(w); $('ov-wahl').hidden = false; anzeige();
}
const neuZiehenKosten = () => Math.round(NEU_ZIEHEN.bits * Math.pow(NEU_ZIEHEN.faktor, S.rerollBezahlt));
$('aufstieg').onclick =() => { ton('klick'); aufstiegZeigen(); };
$('wahl-spaeter').onclick = () => { $('ov-wahl').hidden = true; ton('klick'); anzeige(); };
function boniName(k) { const m = k.match(/^t_(\w+)_(atk|spez|extra)$/);
  if (m) return TUERME[m[1]].n + ': ' + ({ atk: 'Training', spez: 'Geheimtechnik', extra: TURM_EXTRA[m[1]].n })[m[2]];
  const u = UPGRADES.find((x) => x.id === k); return u ? u.n : k; }
function boniZeigen() { if (!S) return;
  const l = Object.entries(S.boni).filter(([, w]) => w);
  const chip = ([k, w]) => { const m = k.match(/^t_(\w+)_(atk|spez|extra)$/), u = UPGRADES.find((x) => x.id === k);
    const txt = m ? (m[2] === 'spez' ? 'Spezialfähigkeit aktiv' : m[2] === 'atk' ? 'Angriff +' + w + ' %' : TURM_EXTRA[m[1]].z + ' ' + (TURM_EXTRA[m[1]].e ? '+' + w + ' %' : '+' + w)) : bonusText(k, w);
    const n = S.zahl[k] || 0, a = S.ausr[k] ? ' | davon Ausrüstung ' + (Math.round(S.ausr[k] * 100) / 100).toLocaleString('de-DE') : '';
    return `<span class="chip" title="${txt}${a}"><b>${boniName(k)}</b>${n ? ' ' + n + 'x' : ''}<i>${txt}</i></span>`; };
  /* aktive Sets in ihrer Farbe (Stufe 2 oder 4) */
  const setTxt = (s, st) => SETS[s].b2.t + (st >= 4 ? ', ' + SETS[s].b4.t : '');
  const sets = Object.entries(S.sets || {});
  const set = sets.map(([s, st]) => `<span class="chip set-chip" style="--sf:${SETS[s].f}" title="${setTxt(s, st)}"><b>Set ${SETS[s].n} ${st}/4</b><i>${setTxt(s, st)}</i></span>`).join('');
  const stufen = Object.keys(TUERME).filter((a) => tlv(a) > 1 || istEvo(a));
  const stufeChip = (a) => `<span class="chip${istEvo(a) ? ' set' : ''}" title="${TUERME[a].n} Stufe ${tlv(a)}${istEvo(a) ? ' | ' + EVOS[a].t : ''}"><b>${istEvo(a) ? EVOS[a].n : TUERME[a].n}</b> St. ${tlv(a)}<i>${istEvo(a) ? 'Evolution' : stufeText(a, tlv(a))}</i></span>`;
  const html = set + kombiHtml() + stufen.map(stufeChip).join('') + l.map(chip).join('');
  $('boni').innerHTML = html || '<span class="leer">Noch keine Boni. Aufstiege bringen Verbesserungen.</span>';
  const gruppen = { HELD: [], 'TÜRME': [], FIREWALL: [], 'STROM UND ERFAHRUNG': [] };
  for (const id of S.kombis || []) gruppen['TÜRME'].push(`<span class="mini-chip kombi-chip" title="${KOMBIS[id].t}"><b>Kombi ${KOMBIS[id].n}</b></span>`);
  for (const a of stufen) gruppen['TÜRME'].push(`<span class="mini-chip${istEvo(a) ? ' set' : ''}" title="${istEvo(a) ? EVOS[a].t : stufeText(a, tlv(a))}">${svg('turm_' + a, 16)}<b>${istEvo(a) ? EVOS[a].n : TUERME[a].n}</b> <i>St. ${tlv(a)}</i></span>`);
  for (const [k, w] of l) { const f = /^t_/.test(k) ? 'TÜRME' : FUER[k] === 'HELD' ? 'HELD' : FUER[k] === 'FIREWALL' ? 'FIREWALL' : /TÜRME/.test(FUER[k] || '') ? 'TÜRME' : 'STROM UND ERFAHRUNG';
    const m = k.match(/^t_(\w+)_(atk|spez|extra)$/), wert = m ? (m[2] === 'spez' ? 'aktiv' : m[2] === 'atk' ? '+' + w + ' %' : (TURM_EXTRA[m[1]].e ? '+' + w + ' %' : '+' + w)) : bonusText(k, w).replace(/^.*? ([+-][^ ]+( %)?)$/, '$1');
    const n = S.zahl[k] || 0, tip = m ? boniName(k) : bonusText(k, w);
    gruppen[f].push(`<span class="mini-chip" title="${tip}">${m ? svg('turm_' + m[1], 16) : ''}<b>${boniName(k).replace(/^.*?: /, m ? '' : '')}</b> <i>${wert}</i>${n > 1 ? `<em>${n}x</em>` : ''}</span>`); }
  $('boni-seite').innerHTML = sets.map(([s, st]) => `<span class="mini-chip set-chip" style="--sf:${SETS[s].f}" title="${setTxt(s, st)}"><b>Set ${SETS[s].n}</b> <i>${st}/4</i></span>`).join('') +
    (Object.entries(gruppen).filter(([, a]) => a.length).map(([n, a]) => `<div class="bgruppe"><span class="etikett">${n}</span><div class="mini-chips">${a.join('')}</div></div>`).join('') || '<p class="leer">Noch keine Boni. Aufstiege bringen Verbesserungen.</p>'); }
function waehle(k) {
  S.zahl[k.key] = (S.zahl[k.key] || 0) + 1;
  if (k.neu) { if (!S.pool.includes(k.turm)) S.pool.push(k.turm); S.effekte.push({ t: 1.6, art: 'ansage', text: 'Neuer Turm: ' + TUERME[k.turm].n, hell: true }); ton('bau'); leisteZeigen(); return; }
  if (k.zauber) { if (!S.zauber.includes(k.zauber)) S.zauber.push(k.zauber); S.zcd[k.zauber] = 0; S.effekte.push({ t: 1.6, art: 'ansage', text: 'Zauber: ' + ZAUBER[k.zauber].n, hell: true }); ton('faehig'); zauberLeiste(); tutorial('zauber'); return; }
  if (k.stufe || k.evo) { const a = k.turm;
    if (k.stufe) { S.tlv[a] = k.stufe; stat('ausgebaut'); if (k.stufe >= TURM_MAX) { erfolg('stufe5'); tutorial('evo'); }
      S.effekte.push({ t: 1.4, art: 'ansage', text: TUERME[a].n + ': Stufe ' + k.stufe, hell: true }); }
    else { S.evo[a] = true; stat('evos'); erfolg('evo'); S.evoT[a] = 2;
      S.effekte.push({ t: 1.8, art: 'ansage', text: 'Evolution: ' + EVOS[a].n + '!', hell: true }); S.wackel = 0.25; vib([40, 30, 80]); }
    for (const t of S.tuerme.values()) if (t.a === a) { const p = PADS[t.p]; S.effekte.push({ x: p.x + 0.5, y: p.y + 0.5, t: 0.5, art: 'bau' }); partikel(p.x + 0.5, p.y + 0.5, k.evo ? 22 : 12, k.evo ? GP.orange : F.akzent, k.evo ? 3 : 2); }
    ton(k.evo ? 'sieg' : 'bau'); leisteZeigen(); if (S.pad != null && S.tuerme.has(S.pad)) turmBlatt(); stromAlt = ''; return; }
  if (k.key === 'heal') { S.hp = Math.min(S.hpMax, S.hp + S.hpMax * k.wert / 100); S.heilT = 0.9; return; }
  if (k.key === 'spende') { stromDazu(k.wert); return; }
  S.boni[k.key] = B(k.key) + k.wert;
  if (k.key === 'hpmax') { const neu = Math.round(S.hpBasis * (1 + B('hpmax') / 100)); S.hp += neu - S.hpMax; S.hpMax = neu; }
}

/* Etappe: alle ETAPPE.jeWellen Wellen einmal je Level eine Belohnung in die Kiste (bleibt auch bei Niederlage) */
function etappePruefen(w) { const i = S.info;
  if (i.hf != null || i.herausf || i.event || i.endlos || w % ETAPPE.jeWellen !== 0 || w >= i.wellen || (SP.etappen[i.L] || 0) >= w) return false;
  SP.etappen[i.L] = w; const r = ETAPPE.item(i.L, w);
  kisteDazu('Level ' + i.L + ' | Etappe Welle ' + w, ETAPPE.bits(i.L, w), r != null ? [kisteTeil(r)] : []); return true; }
function welleFertig(frueh) {
  S.laeuft = false; stat('wellen'); const etappe = etappePruefen(S.welle); if (!frueh) S.voraus = 0;
  if (S.info.hf != null && S.welle >= 11) erfolg('b11');
  if (S.welle >= S.info.wellen) { S.ende = true; levelEnde(true); return; }
  /* Nach einer Welle gibt es keinen Strom mehr geschenkt: Strom lädt nur gleichmäßig (und über Batterien) */
  stat('strom', Math.round(S.geladen)); S.geladen = 0; S.welle++;
  S.effekte.push({ t: etappe ? 2.2 : 1.6, art: 'ansage', text: etappe ? 'Etappe geschafft | Belohnung im Menü' : 'Welle ' + (S.welle - 1) + ' geschafft', hell: true });
  ton(etappe ? 'drop' : 'muenze'); anzeige(); speichern();
  if (SP.opt.auto && !frueh) S.autoT = 2.5;
}
/* Levelende: Bits und Belohnungs-Teile gehen in die Kiste (abholen unter „Spielen“), gefundene Beute ist schon im Inventar */
function levelEnde(sieg) {
  /* Spielfeld beruhigen: nach dem Ende läuft schritt() nicht mehr, Wackeln und Effekte würden sonst stehen bleiben */
  S.wackel = 0; S.effekte = S.effekte.filter((e) => e.art === 'ansage'); $('coach').hidden = true; geistAufraeumen(); $('levelup').hidden = true; $('boss-banner').hidden = true; kartenInfoWeg();
  blattZu(); $('ov-wahl').hidden = true; const info = S.info, L = info.L, hf = info.hf, hz = info.herausf; let st = 0, bits = 0; const extra = [];
  if (S.geladen) { stat('strom', Math.round(S.geladen)); S.geladen = 0; }
  const ev = info.event, en = info.endlos, sonder = hz || ev || en; let marken = 0, extraText = '';
  const name = en ? 'Stresstest' : ev ? EVENT.n : hz ? 'Herausforderung (' + HERAUSF.stufen[hz.stufe].n + ')' : hf != null ? 'Härtetest ' + (hf + 1) : 'Level ' + L;
  if (sieg) {
    stat('siege'); const q = S.hp / S.hpMax; st = q >= 0.7 ? 3 : q >= 0.35 ? 2 : 1;
    if (ev) { marken = EVENT.marken.sieg + EVENT.marken.jeWelle * info.wellen; bits = 20 + L * 2; }
    else if (hz) { const stf = HERAUSF.stufen[hz.stufe]; if (SP.herausf2.datum !== hz.datum) SP.herausf2 = { datum: hz.datum, erledigt: {} };
      const erst = !SP.herausf2.erledigt[hz.stufe]; SP.herausf2.erledigt[hz.stufe] = 1; stat('herausf');
      bits = Math.round(stf.bits * (erst ? 1 : 0.2)); if (erst) extra.push({ it: kisteTeil(stf.item[Math.random() * stf.item.length | 0]), t: 'Tagesbelohnung' }); }
    else if (hf != null) { const erst = !SP.herausf[hf]; stat('hf'); erfolg('haerte'); SP.herausf[hf] = 1;
      if (erst) feierDazu({ art: 'haerte', titel: 'Härtetest ' + (hf + 1), text: KAPITEL[hf].n });
      bits = erst ? 400 * (hf + 1) : 120 * (hf + 1); extra.push({ it: kisteTeil(erst ? (hf >= 1 ? 3 : 2) : Math.max(1, rollRar(1))), t: 'Belohnung' }); }
    else { const erst = !SP.sterne[L]; bits = Math.round((25 + L * 6 + st * 10) * info.wellen / 10 * (erst ? 1 : 0.35));
      if (erst && L % 10 === 0) feierDazu({ art: 'kapitel', titel: KAPITEL[L / 10 - 1].n, text: L < MAXLV ? 'Weiter geht es in ' + KAPITEL[L / 10].n + '.' : 'Alle 30 Level geschafft.' });
      SP.sterne[L] = Math.max(SP.sterne[L] || 0, st); if (L >= SP.frei && L < MAXLV) SP.frei = L + 1;
      if (L % 5 === 0 && !SP.garantie[L]) { SP.garantie[L] = 1; const r = L >= 25 ? 3 : L >= 15 ? 2 : 1; bits += 20 * L; extra.push({ it: kisteTeil(r), t: 'Garantiert' }); }
      if (L === MAXLV) erfolg('kapitel'); }
    if (!S.wiederbelebt && L >= 20 && !sonder) erfolg('ohnewieder'); if (ev) erfolg('event1');
    erfolg('erster'); if (!S.schaden) erfolg('fehlerfrei'); if (S.maxTuerme <= 3) erfolg('sparfuchs'); if (!S.faehigGenutzt) erfolg('handbetrieb'); if (S.tempo3 && SP.opt.tempo >= 3) erfolg('zeitraffer');
    ton('sieg');
  } else { stat('niederlagen'); bits = (S.welle - 1) * 4 + Math.floor(S.kills / 8); ton('niederlage'); vib([100, 50, 100]);
    if (ev) marken = EVENT.marken.jeWelle * (S.welle - 1);
    /* Stresstest endet immer mit einer Niederlage: Rekord merken, einmal am Tag Bits für die erreichte Welle */
    if (en) { const erreicht = S.welle - 1, rekord = erreicht > SP.endlos.best; if (rekord) SP.endlos.best = erreicht; stat('endlos');
      if (erreicht >= 30) erfolg('stress30'); bestenEintrag('stress', erreicht);
      if (SP.endlos.tag !== heute()) { SP.endlos.tag = heute(); bits += Math.min(ENDLOS.maxBits, erreicht * ENDLOS.bitsJeWelle); }
      extraText = `<span class="ende-stat"><b>${erreicht}</b> Wellen überstanden</span><span class="ende-stat"><b>${SP.endlos.best}</b> ${rekord ? 'neuer Rekord!' : 'Rekord'}</span>`; } }
  if (marken) { eventPruefen(); SP.event.marken += marken; stat('marken', marken);
    extraText += `<span class="ende-stat marken"><b>+${marken}</b> Event-Marken (jetzt ${SP.event.marken})</span>`; }
  if (sieg && kontoWert('bitsPlus')) bits = Math.round(bits * (1 + kontoWert('bitsPlus') / 100));
  if (sieg && !sonder) kontoEP(L * 5); else if (sonder) kontoEP(Math.round(L * 2));
  const gesamt = bits + S.beute.bits;
  kisteDazu(name + (sieg ? ' geschafft' : ' | Trostpreis'), gesamt, extra.map((e) => e.it)); speichern();
  $('ende-et').textContent = name.toUpperCase() + (en ? ' BEENDET' : sieg ? ' GESCHAFFT' : ' VERLOREN');
  $('ende-t').textContent = en ? 'Stresstest beendet.' : sieg ? (st === 3 ? 'Fehlerfrei kompiliert.' : 'Geschafft.') : 'Bluescreen.';
  $('ende-sterne').innerHTML = sieg ? sterneHtml(st) : '';
  $('ende-sterne').hidden = !sieg; $('ov-ende').classList.toggle('verloren', !sieg);
  $('ende-bits').innerHTML = `<i class="sym">${svg('sym_bits', 26)}</i>+${gesamt.toLocaleString('de-DE')} Bits`;
  const beute = S.beute.items.map((it) => ({ it, t: 'Gefunden' })).concat(extra);
  /* Siegbildschirm: Zeit mit Benchmark und Bestzeit, Schaden, bester Turm (MVP) */
  const bench = sieg ? benchAuswerten(info, S.zeitLauf || 0) : null, mvp = mvpTurm(), dmg = Object.values(S.dmg || {}).reduce((a, b) => a + b, 0); speichern();
  const benchTeil = bench ? `<span class="bench ${bench.stufe ? BENCH_STUFEN[bench.stufe - 1] : 'keine'} an"><i></i>${bench.stufe ? BENCH_NAME[BENCH_STUFEN[bench.stufe - 1]] : 'Kein Benchmark'}</span>
      <small>${bench.rekord ? (bench.vorher ? 'Neue Bestzeit!' : 'Erste Bestzeit') : 'Bestzeit ' + zeitText(SP.bench[bench.key].best)}${bench.stufe < 3 ? ' | ' + BENCH_NAME[BENCH_STUFEN[bench.stufe]] + ' unter ' + zeitText(bench.z[BENCH_STUFEN[bench.stufe]]) : ''}</small>` : '';
  const siegStat = sieg ? `<span class="sieg-statistik"><span class="sieg-zeit"><small>ZEIT</small><b>${zeitText(S.zeitLauf || 0)}</b>${benchTeil}</span>
    <span class="sieg-zahlen"><span><b>${S.kills}</b> Bugs besiegt</span><span><b>${zahlKurz(dmg)}</b> Schaden</span><span><b>${S.stufe}</b> Stufe erreicht</span></span>
    ${mvp ? `<span class="sieg-mvp"><i class="pokal">${POKAL}</i><small>MVP</small>${svg('turm_' + mvp.a, 34)}<b>${TUERME[mvp.a].n}</b><small>${zahlKurz(mvp.d)} Schaden</small></span>` : ''}</span>` : '';
  $('ende-p').innerHTML = (sieg ? siegStat
    : `${en ? '' : `<span class="ende-stat"><b>${S.welle} / ${info.wellen}</b> Wellen</span>`}<span class="ende-stat"><b>${S.kills}</b> Bugs besiegt</span>`) + extraText +
    (S.wiederbelebt ? `<span class="ende-stat"><b>${S.wiederbelebt}x</b> wiederbelebt</span>` : '') + schadenHtml() +
    (gesamt || extra.length ? `<span class="kiste-hinweis">${IK.geschenk}Belohnung liegt im Menü unter „Spielen“ zum Abholen bereit</span>` : '') +
    (!sieg && !sonder ? buchTippHtml(hf != null ? 'H' + hf : L) : '') +
    (beute.length ? `<span class="beute-titel etikett">BEUTE</span><span class="beute">${beute.map(({ it, t }) => `<span class="beute-teil r${it.r}"><span class="ico">${svg('item_' + it.slot + '_' + it.set, 26)}</span><span><b>${esc(itemName(it))}</b><i>${t ? t + ' | ' : ''}${RAR[it.r].n}</i></span>${rarSym(it.r, 14)}</span>`).join('')}</span>` : '');
  /* Sieg: „Weiter“ startet direkt das nächste Level (nach Level 30 den nächsten offenen Härtetest). */
  const htFrei = (i) => SP.frei > (i + 1) * 10 || SP.sterne[(i + 1) * 10];
  let ziel = null;
  if (sieg && !sonder && hf == null && L < MAXLV) ziel = { info: levelInfo(L + 1), t: 'Weiter | Level ' + (L + 1), lv: L + 1 };
  else if (sieg && !sonder) { const i = [0, 1, 2].find((n) => htFrei(n) && !SP.herausf[n]); if (i != null) ziel = { info: levelInfo(null, i), t: 'Weiter | Härtetest ' + (i + 1) }; }
  $('ende-weiter').hidden = !ziel; if (ziel) $('ende-weiter').innerHTML = ziel.t + datenKostenHtml();
  $('ende-weiter').onclick = () => { if (!ziel) return; $('ov-ende').hidden = true; if (ziel.lv) gewLv = ziel.lv; levelStarten(ziel.info); };
  $('ende-nochmal').hidden = !!sieg; /* nach einem Sieg kein Nochmal, nur Weiter und Menü */
  $('ende-nochmal').className = sieg ? 'knopf2' : 'knopf'; $('ende-nochmal').innerHTML = (sieg ? 'Nochmal' : 'Nochmal versuchen') + datenKostenHtml();
  $('ende-nochmal').onclick = () => { $('ov-ende').hidden = true; levelStarten(en ? endlosLevel() : ev ? eventLevel() : hz ? herausfLevel(hz.stufe) : levelInfo(L, hf)); };
  $('ende-menue').className = sieg && !ziel ? 'knopf' : 'knopf2'; $('ende-menue').textContent = 'Menü';
  $('ende-menue').hidden = false; $('ende-menue').onclick = () => { $('ov-ende').hidden = true; S = null; if (!sonder) gewLv = Math.min(L + (sieg ? 1 : 0), SP.frei, MAXLV); menueZeigen(); };
  const bt = $('ende-p').querySelector('[data-buchtipp]'); if (bt) bt.onclick = () => { $('ov-ende').hidden = true; S = null; gewLv = Math.min(L, SP.frei, MAXLV); tab = 'spielen'; menueZeigen(); buecherZeigen(SP.buchAn.off ? 'def' : 'off'); };
  $('ov-ende').hidden = false; meldungZeigen();
}
function levelVerlassen() { if (S && S.info.endlos && !S.ende) { S.ende = true; levelEnde(false); return; } if (S && S.beute.bits) kisteDazu((S.info.herausf ? 'Herausforderung' : 'Level ' + S.info.L) + ' | abgebrochen', S.beute.bits); stat('niederlagen'); S = null; speichern(); menueZeigen(); }

/* ---------- Einführung: kurze Tipps, je einmal ---------- */
let tippZeit = null; const tippWarte = [];
/* Tipps nacheinander: läuft gerade einer, wartet der nächste, bis der aktuelle weg ist */
function tutorial(id) {
  if (!TIPPS[id] || !SP.tipps || SP.tipps[id] || !S || S.ende) return;
  const el = $('coach'); if (!el.hidden) { if (!tippWarte.includes(id)) tippWarte.push(id); return; }
  SP.tipps[id] = 1; speichern();
  el.querySelector('p').textContent = TIPPS[id]; el.hidden = false; el.classList.remove('neu'); void el.offsetWidth; el.classList.add('neu');
  clearTimeout(tippZeit); tippZeit = setTimeout(tippWeg, 9000); }
function tippWeg() { $('coach').hidden = true; clearTimeout(tippZeit); const n = tippWarte.shift(); if (n) setTimeout(() => tutorial(n), 400); }
$('coach-ok').onclick = tippWeg;
/* ---------- Bedienung im Level ---------- */
function blattZu() { if (S) S.hover = null; if (S && S.bauWahl) { S.bauWahl = null; setTimeout(leisteZeigen); } $('blatt-bau').hidden = true; $('blatt-turm').hidden = true; $('schnell').hidden = true; infoAuf = false; if (S) { S.pad = null; S.bauWahl = null; S.schiebe = null; } }
for (const b of document.querySelectorAll('[data-zu]')) b.onclick = blattZu;
function feldPunkt(e) { const r = cv.getBoundingClientRect(), p = feldVon(r, e.clientX, e.clientY); return { x: p.x, y: p.y, drin: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom }; }
cv.addEventListener('pointerdown', (e) => {
  if (!S || S.ende) return; const { x, y } = feldPunkt(e), i = padBei(x, y);
  if (S.zielZauber) { zauberZiel(x, y); return; }
  if (x > 0.3 && x < 1.6 && y > WAND + 0.9 && y < H) { kaffeeTrinken(); return; }
  if (S.schiebe != null) { if (i >= 0 && i !== S.schiebe) verschieben(S.schiebe, i); else blattZu(); return; }
  if (i >= 0 && S.tuerme.has(i)) { S.bauWahl = null; S.pad = i; ton('klick'); leisteZeigen(); turmBlatt(); return; }
  if (i >= 0 && S.bauWahl) { bauen(S.bauWahl, i); return; }
  blattZu(); leisteZeigen();
});
cv.addEventListener('pointermove', (e) => { if (!S || e.pointerType !== 'mouse' || zug) return; const { x, y } = feldPunkt(e); if (S.zielZauber) S.zielHover = { x, y }; S.hover = S.bauWahl ? { x: Math.floor(x), y: Math.floor(y), i: padBei(x, y) } : null; });
cv.addEventListener('pointerleave', () => { if (S && !zug) S.hover = null; });

/* ---------- Turmleiste: ziehen oder antippen ---------- */
/* Turmleiste: nur die in diesem Level gezogenen Türme, dazu freie Plätze bis ZIEHEN.maxTuerme */
/* Turm- und Zauberkarten stehen gemeinsam in der Kartenreihe (kampfui.js) */
function leisteZeigen() { kartenZeigen(); }
function leisteStrom() { kartenAktualisieren(); }
/* Wie lange es bis zum Bauen noch dauert (nur während einer Welle lädt Strom) */
function stromWarten(id) { const fehlt = kosten(id) - S.strom; if (fehlt <= 0) return '';
  if (kosten(id) > stromMax()) return '✗ Mehr als die Strom-Obergrenze.';
  return '✗ Zu wenig Strom' + (S.laeuft ? ' | noch ca. ' + Math.ceil(fehlt / stromRate()) + ' s' : ' | lädt während der nächsten Welle') + '.'; }
function bauTipp() { const tp = $('bau-tipp'), id = S && S.bauWahl;
  if (!id) { tp.hidden = true; return; }
  /* kurz halten: der Hinweis liegt über dem Schreibtisch und soll keine Bauplätze verdecken */
  const t = TUERME[id], w = turmWerte({ a: id });
  const werte = id === 'mine' ? '+' + zk(generatorLeistung()) + ' Strom/s je Generator' : `Atk. ${w.atk.toFixed(0)} | Rate ${w.rate.toFixed(1)}/s | Reichw. ${w.rw >= GANZE_KARTE ? 'ganze Karte' : w.rw.toFixed(1)}`;
  tp.innerHTML = `<b>${istEvo(id) ? EVOS[id].n : t.n} <small>St. ${tlv(id)} | ${kosten(id)} Strom</small></b>${werte}<br><span class="hinweis">${stromWarten(id) || 'Auf ein freies Feld ziehen oder Feld antippen.'}</span>`; tp.hidden = false; }
/* Turm aus der Leiste ziehen. Der Zug hängt fest am Finger (setPointerCapture); jede Unterbrechung
   (pointercancel, verlorener Capture, Overlay, Levelende, App im Hintergrund) räumt den Geist sicher weg. */
let zug = null;
function zugStart(e, id, zauber) {
  if (!S || S.ende) return; e.preventDefault();
  if (zug) zugAufraeumen(); /* ein alter, hängengebliebener Zug wird zuerst aufgeräumt */
  /* Mit dem Finger liegt der Turm etwas über dem Finger (sonst verdeckt), mit der Maus direkt am Zeiger */
  zug = { id, zauber: !!zauber, sx: e.clientX, sy: e.clientY, aktiv: false, geist: null, off: e.pointerType === 'mouse' ? 0 : Math.round(Z * 0.8), el: e.currentTarget, pid: e.pointerId };
  /* langes Drücken (Finger): nur Info zeigen, nichts spielen */
  if (e.pointerType !== 'mouse') { const z0 = zug; z0.lang = setTimeout(() => { if (zug === z0 && !z0.aktiv) { z0.info = true; kartenInfo((zauber ? 'z:' : 't:') + id, z0.el); vib(20); } }, 450); }
  try { zug.el.setPointerCapture(e.pointerId); } catch (f) {}
  zug.el.addEventListener('lostpointercapture', zugVerloren);
  document.addEventListener('pointermove', zugBewegen); document.addEventListener('pointerup', zugEnde); document.addEventListener('pointercancel', zugAbbruch);
}
/* Capture verloren, ohne dass der Finger losgelassen wurde (z. B. Element neu gezeichnet): abbrechen */
function zugVerloren() { if (zug && !zug.beendet) setTimeout(() => { if (zug && !zug.beendet) zugAbbruch(); }, 0); }
/* alle Geister entfernen und den Zug-Zustand zurücksetzen (Levelende, Menü, Overlay, Hintergrund) */
function geistAufraeumen() { for (const g2 of document.querySelectorAll('.geist')) g2.remove(); if (zug) zugAufraeumen(); if (S) { S.hover = null; if (S.bauWahl && !$('blatt-bau').hidden) return; } }
function zugBewegen(e) { if (!zug || (zug.pid != null && e.pointerId !== zug.pid)) return;
  if (!zug.aktiv) { if (zug.info || Math.hypot(e.clientX - zug.sx, e.clientY - zug.sy) < 8) return;
    clearTimeout(zug.lang); kartenInfoWeg();
    if (zug.zauber && !zauberBereit(zug.id)) { zug.info = true; return; }
    zug.aktiv = true; $('schnell').hidden = true; $('blatt-turm').hidden = true;
    if (!zug.zauber) { S.bauWahl = zug.id; S.pad = null; }
    const gst = document.createElement('div'); gst.className = 'geist' + (zug.zauber ? ' zauber-geist' : ''); gst.innerHTML = zug.zauber ? zauberSvg(zug.id, Math.round(Z * 0.7)) : svg('turm_' + zug.id, Math.round(Z * 0.95)); document.body.appendChild(gst); zug.geist = gst; leisteMarkieren(); }
  const r0 = cv.getBoundingClientRect(), r = { left: r0.left + FX, top: r0.top + FY }, px = e.clientX, py = e.clientY - zug.off, x = (px - r.left) / Z, y = (py - r.top) / Z, gh = Z * 0.95 / 2;
  if (zug.zauber) { const drin = y > -0.5 && y < WAND && x > -0.5 && x < W + 0.5; S.zugZauber = drin ? { id: zug.id, x, y } : null; S.zielHover = drin ? { x, y } : null;
    zug.geist.style.transform = `translate(${px - gh}px, ${py - gh}px)`; return; }
  S.hover = x >= 0 && x < W && y >= 0 && y < 12 ? { x: Math.floor(x), y: Math.floor(y), i: padBei(x, y) } : null;
  /* Über einem freien Bauplatz rastet der Turm sanft auf der Feldmitte ein, sonst folgt er dem Zeiger */
  const frei = S.hover && S.hover.i >= 0 && !S.tuerme.has(S.hover.i);
  const gx = frei ? r.left + (S.hover.x + 0.5) * Z : px, gy = frei ? r.top + (S.hover.y + 0.5) * Z : py;
  zug.geist.classList.toggle('rastet', !!frei);
  zug.geist.style.transform = `translate(${gx - gh}px, ${gy - gh}px)`; }
function zugEnde(e) { if (!zug || (e && zug.pid != null && e.pointerId !== zug.pid)) return; zug.beendet = true; const z = zug; zugAufraeumen();
  if (z.info) { kartenInfoWeg(); return; }
  if (z.zauber) { const ziel = S.zugZauber; S.zugZauber = null; S.zielHover = null;
    if (!z.aktiv) zauberWaehlen(z.id); else if (ziel) zauberWirken(z.id, ZAUBER[z.id].ziel ? { x: ziel.x, y: ziel.y } : null);
    kartenAktualisieren(); return; }
  if (!z.aktiv) { S.bauWahl = S.bauWahl === z.id ? null : z.id; S.pad = null; $('schnell').hidden = true; ton('klick'); leisteZeigen(); return; }
  const h = S.hover; S.hover = null;
  if (h && h.i >= 0 && !S.tuerme.has(h.i)) bauen(z.id, h.i); else { S.bauWahl = null; leisteZeigen(); } }
function zugAbbruch() { if (zug && S) { S.hover = null; if (!zug.zauber) S.bauWahl = null; S.zugZauber = null; S.zielHover = null; } kartenInfoWeg(); if (zug) zug.beendet = true; zugAufraeumen(); leisteZeigen(); }
function zugAufraeumen() { if (zug) { clearTimeout(zug.lang); if (zug.geist) zug.geist.remove(); if (zug.el) { zug.el.removeEventListener('lostpointercapture', zugVerloren); try { zug.el.releasePointerCapture(zug.pid); } catch (f) {} } }
  zug = null; for (const g2 of document.querySelectorAll('.geist')) g2.remove();
  document.removeEventListener('pointermove', zugBewegen); document.removeEventListener('pointerup', zugEnde); document.removeEventListener('pointercancel', zugAbbruch); }
/* während eines Zugs die Leiste nicht neu bauen, nur die Markierung setzen */
function leisteMarkieren() { kartenMarkieren(); }
function bauen(id, i) { const k = kosten(id);
  if (S.strom < k) { S.effekte.push({ x: PADS[i].x + 0.5, y: PADS[i].y + 0.3, t: 0.9, art: 'text', text: 'Zu wenig Strom' }); ton('treffer'); return; }
  S.strom -= k; S.verbaut += k; if (S.verbaut >= 42) erfolg('g42'); kartenGespielt('t:' + id);
  S.tuerme.set(i, { a: id, p: i, cd: 0 }); S.maxTuerme = Math.max(S.maxTuerme, S.tuerme.size); SP.gesehen.tuerme[id] = 1; stat('gebaut');
  S.effekte.push({ x: PADS[i].x + 0.5, y: PADS[i].y + 0.5, t: 0.3, art: 'bau' }); partikel(PADS[i].x + 0.5, PADS[i].y + 0.5, 8, F.erfolg, 2); ton('bau');
  S.bauWahl = null; S.hover = null; S.pad = i; leisteZeigen(); turmBlatt(); kombisPruefen(); anzeige(); }

/* ---------- Vollbild ---------- */
function vollbild(an) {
  const el = document.documentElement;
  try { if (an && SP.opt.vollbild !== false && !document.fullscreenElement && el.requestFullscreen && matchMedia('(pointer: coarse)').matches) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch (e) {} }
$('vollbild').onclick = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} };
document.addEventListener('fullscreenchange', () => { $('vollbild').setAttribute('aria-pressed', !!document.fullscreenElement); setTimeout(() => { if (!$('spiel').hidden) groesse(); }, 120); });
function kaffeeTrinken() {
  if (!S.kaffee || S.hp >= S.hpMax) { S.effekte.push({ x: 1, y: 13.3, t: 0.9, art: 'text', text: S.kaffee ? 'Firewall ist voll' : 'Kein Kaffee' }); return; }
  S.kaffee--; const plus = Math.round(S.hpMax * S.kaffeeHeil); S.hp = Math.min(S.hpMax, S.hp + plus); S.heilT = 0.9;
  S.effekte.push({ x: 1, y: 13.3, t: 1, art: 'text', text: '+' + plus + ' HP' }); partikel(1, 13.9, 10, F.erfolg, 2); ton('faehig'); anzeige();
}
function verschieben(von, nach) {
  const t = S.tuerme.get(von), u = S.tuerme.get(nach);
  S.tuerme.delete(von); t.p = nach; S.tuerme.set(nach, t);
  if (u) { u.p = von; S.tuerme.set(von, u); }
  S.effekte.push({ x: PADS[nach].x + 0.5, y: PADS[nach].y + 0.5, t: 0.3, art: 'bau' }); ton('bau');
  S.schiebe = null; S.pad = nach; turmBlatt();
}
const zk = (v, n = 2) => (Math.round(v * 10 ** n) / 10 ** n).toLocaleString('de-DE');
function turmDaten(id) { const t = TUERME[id], kopf = `<b>${istEvo(id) ? EVOS[id].n : t.n}</b> <span class="etikett">STUFE ${tlv(id)} | ${kosten(id)} STROM</span> ${t.info}`;
  if (id === 'mine') return `${kopf}<br>+${zk(generatorLeistung())} Strom/s je Generator | Stufe 4: ${t.spez}${istEvo(id) ? '<br><b>Evolution:</b> ' + EVOS[id].t : ''}`;
  const w = turmWerte({ a: id });
  return `${kopf}<br>Atk. ${w.atk.toFixed(0)}${id === 'laser' ? '/s' : ''} | ${id === 'laser' ? 'Dauerstrahl' : 'Rate ' + w.rate.toFixed(1) + '/s'} | Reichw. ${w.rw >= GANZE_KARTE ? 'ganze Karte' : w.rw.toFixed(1)} | Ziele: ${t.ziele.map((z) => z === 'luft' ? 'Luft' : 'Boden').join(' + ')}<br>${tlv(id) >= 4 ? '<b>Aktiv:</b>' : 'Stufe 4:'} ${t.spez}${istEvo(id) ? '<br><b>Evolution:</b> ' + EVOS[id].t : ''}${buchFuer(id) ? '<br><b>Skill-Buch:</b> ' + buchText(buchFuer(id), S.buch[buchFuer(id)]) : ''}`; }
function bauBlatt() { $('blatt-turm').hidden = true; $('blatt-bau').classList.toggle('oben', S.pad != null && PADS[S.pad] && PADS[S.pad].y >= 6); const n = $('bauwahl'); n.innerHTML = '';
  for (const id in TUERME) { const t = TUERME[id], k = kosten(id), b = document.createElement('button');
    if (!turmErlaubt(id)) { b.disabled = true; b.className = 'gesperrt-turm'; b.innerHTML = `<span class="ico blur">${svg('turm_' + id, 38)}</span><span class="n">${t.n}</span><span class="k">ab St. ${turmAb(id)}</span>`;
      b.title = 'Wird ab Spielerstufe ' + turmAb(id) + ' freigeschaltet.'; n.appendChild(b); continue; }
    b.className = S.bauWahl === id ? 'gewaehlt' : ''; b.disabled = S.strom < k;
    b.innerHTML = `${svg('turm_' + id, 38)}<span class="n">${t.n}</span><span class="k">${k}</span>`;
    b.onclick = () => { S.bauWahl = id; ton('klick'); bauBlatt(); };
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') $('bau-info').innerHTML = turmDaten(id); });
    b.addEventListener('pointerleave', () => { $('bau-info').innerHTML = S.bauWahl ? turmDaten(S.bauWahl) : 'Turm antippen, um zu sehen, was er kann.'; });
    n.appendChild(b); }
  const id = S.bauWahl;
  $('bau-info').innerHTML = id ? turmDaten(id) : 'Turm antippen, um zu sehen, was er kann.';
  $('bau-ok').hidden = !id; if (id) { const k = kosten(id); $('bau-ok').textContent = 'Bauen | ' + k + ' Strom'; $('bau-ok').disabled = S.strom < k; }
  $('blatt-bau').hidden = false; }
$('bau-ok').onclick = () => { const id = S.bauWahl; if (!id || S.pad == null || S.strom < kosten(id)) return; bauen(id, S.pad); };
const verkaufWert = (t) => Math.max(1, Math.floor(kosten(t.a) * STROM.verkauf));
let infoAuf = false;
function schnellZeigen(t) {
  const q = $('schnell'); if (!t || S.schiebe != null) { q.hidden = true; return; }
  const p = PADS[t.p];
  q.hidden = false; const qb = q.offsetWidth / 2 || 90; q.style.left = (cv.offsetLeft + FX + Math.min(W * Z - qb - 2, Math.max(qb + 2, (p.x + 0.5) * Z))) + 'px';
  const oben = p.y > (S.sperrBis || 1) + 1.5; q.style.top = (cv.offsetTop + FY + (oben ? p.y * Z - 6 : (p.y + 1) * Z + 6)) + 'px'; q.classList.toggle('unter', !oben);
  $('q-weg-k').textContent = '+' + verkaufWert(t); $('q-info').setAttribute('aria-pressed', infoAuf);
  q.hidden = false; }
function turmBlatt() { const t = S.tuerme.get(S.pad); if (!t) return blattZu(); $('blatt-bau').hidden = true; schnellZeigen(t);
  /* Info-Fenster auf die andere Hälfte des Feldes legen, damit der gewählte Turm und seine Nachbarn frei bleiben */
  $('blatt-turm').classList.toggle('oben', PADS[t.p].y >= 6); const a = TUERME[t.a], w = turmWerte(t);
  const lv = tlv(t.a), evo = istEvo(t.a);
  $('t-name').textContent = (evo ? EVOS[t.a].n : a.n) + ' | Stufe ' + lv;
  const naechst = lv < TURM_MAX ? `<br><b>Stufe ${lv + 1} (Aufstiegskarte):</b> ${stufeText(t.a, lv + 1)}` : evo ? `<br><b>Evolution:</b> ${EVOS[t.a].t}` : `<br><b>Evolution möglich:</b> ${EVOS[t.a].n}. ${EVOS[t.a].t} Kommt als seltene Aufstiegskarte.`;
  $('t-info').innerHTML = (t.a === 'mine' ? `+${zk(generatorLeistung())} Strom/s während der Wellen.` :
    `Atk. ${w.atk.toFixed(0)} | Rate ${w.rate.toFixed(1)}/s | Reichw. ${w.rw >= GANZE_KARTE ? 'ganze Karte' : w.rw.toFixed(1)}`) +
    `<br>${spezAktiv(t) ? '<b>Aktiv:</b>' : '<b>Stufe 4:</b>'} ${a.spez}` + naechst + (buchFuer(t.a) ? '<br><b>Skill-Buch:</b> ' + buchText(buchFuer(t.a), S.buch[buchFuer(t.a)]) : '') ;
  $('t-schieb').setAttribute('aria-pressed', S.schiebe != null);
  $('t-weg').textContent = 'Verkaufen | +' + verkaufWert(t) + ' Strom'; $('blatt-turm').hidden = !(BREIT.matches || infoAuf); }
$('q-schieb').onclick = () => $('t-schieb').click();
$('q-weg').onclick = () => $('t-weg').click();
$('q-info').onclick = () => { infoAuf = !infoAuf; turmBlatt(); };
$('t-schieb').onclick = () => { if (S.pad == null) return; S.schiebe = S.pad; ton('klick'); $('blatt-turm').hidden = true; $('schnell').hidden = true;
  S.effekte.push({ t: 1.8, art: 'ansage', text: 'Ziel-Bauplatz antippen', hell: true }); };
$('t-weg').onclick = () => { const t = S.tuerme.get(S.pad); if (!t) return; S.strom = Math.min(stromMax(), S.strom + verkaufWert(t)); S.tuerme.delete(S.pad); stat('verkauft'); blattZu(); kombisPruefen(); anzeige(); };
$('start').onclick = starteWelle;
function autoZeigen() { $('auto').setAttribute('aria-pressed', !!SP.opt.auto); }
$('auto').onclick = () => { SP.opt.auto = !SP.opt.auto; autoZeigen(); speichern(); ton('klick'); if (SP.opt.auto && S && !S.laeuft && S.welle > 1) S.autoT = 1; };
autoZeigen();
$('pause').onclick = () => { geistAufraeumen(); $('pause-boni').innerHTML = $('boni').innerHTML; S.pause = true; $('ov-pause').hidden = false; };
$('weiter').onclick = () => { S.pause = false; $('ov-pause').hidden = true; };
$('aufgeben').onclick = () => { $('ov-pause').hidden = true; levelVerlassen(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) geistAufraeumen(); if (document.hidden && S && S.laeuft && !S.ende) { S.pause = true; $('ov-pause').hidden = false; } if (document.hidden) speichern(); });

/* ---------- Tastenkürzel (Desktop) ---------- */
document.addEventListener('keydown', (e) => {
  if (!S || $('spiel').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (!$('ov-wahl').hidden) { const n = +k; if (n >= 1 && n <= 4) { const b = $('wahl').children[n - 1]; if (b && b.classList.contains('karte-wahl')) { e.preventDefault(); b.click(); } }
    else if ((k === 'escape' || k === 'l') && !$('wahl-spaeter').hidden) { e.preventDefault(); $('wahl-spaeter').click(); } return; }
  if (!$('ov-hilfe').hidden) { if (k === 'escape' || k === '?' || k === 'h' || k === 'enter') { e.preventDefault(); $('hilfe-zu').click(); } return; }
  if (!$('ov-pause').hidden) { if (k === 'escape' || k === 'p') { e.preventDefault(); $('weiter').click(); } return; }
  if (!$('ov-ende').hidden && $('ov-meldung').hidden && (k === 'enter' || k === ' ')) { e.preventDefault(); [$('ende-weiter'), $('ende-nochmal'), $('ende-menue')].find((b) => !b.hidden).click(); return; }
  if (!$('ov-ende').hidden || !$('ov-meldung').hidden) return;
  if (k === ' ') { e.preventDefault(); starteWelle(); }
  else if (k === 'f') faehigkeit();
  else if (k === 'k') kaffeeTrinken();
  else if (k === 'b') akkuNutzen();
  else if (k === 'a') $('auto').click();
  else if (k === 'l') aufstiegZeigen();
  else if (+k >= 1 && +k <= TEMPO_STUFEN.length) { SP.opt.tempo = TEMPO_STUFEN[+k - 1]; if (SP.opt.tempo < 3) S.tempo3 = false; tempoZeigen(); speichern(); }
  else if (k === 'p') $('pause').click();
  else if (k === 'v' && S.tuerme.has(S.pad)) $('t-schieb').click();
  else if ((k === 'delete' || k === 'backspace') && S.tuerme.has(S.pad)) $('t-weg').click();
  else if (k === 'h' || k === '?') $('hilfe').click();
  else if (k === 'escape' && S.zielZauber) { S.zielZauber = null; S.zielHover = null; zauberAlt = ''; zauberLeiste(); }
  else if (k === 'escape') { if (!$('blatt-bau').hidden || !$('blatt-turm').hidden || S.schiebe != null) blattZu(); else $('pause').click(); }
});

$('hilfe').onclick = () => { if (S) S.pause = true; $('ov-hilfe').hidden = false; };
$('hilfe-zu').onclick = () => { $('ov-hilfe').hidden = true; if (S && $('ov-pause').hidden) S.pause = false; };
