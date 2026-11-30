/* BaseBug | Spiel: Spielfeld, Wellen, Türme, Held, Bosse, Erfahrung, Drops. */
'use strict';
const $ = (id) => document.getElementById(id);
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;
let F = {};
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
  if (svgFertig('sockel_' + a) && svgFertig('kopf_' + a)) {
    c.drawImage(IMG['sockel_' + a], cx - s / 2, cy - s / 2, s, s);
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
const W = 9, H = 15, WAND = 12.2;
let PADS = []; /* freie Felder der aktuellen Karte, wird je Level neu gebaut */
const BAHNEN = [0.5, 2.5, 4.5, 6.5, 8.5];
const padBei = (x, y) => (S && S.padIdx && x >= 0 && x < W && y >= 0 && y < 12 ? S.padIdx[Math.floor(y) * W + Math.floor(x)] : -1);
const HELD_X = 4.5, HELD_Y = 13.55;
const cv = $('feld'), g = cv.getContext('2d'); let Z = 40;
const BREIT = matchMedia('(min-width: 1000px)');
function groesse() {
  const h = (id) => $(id).getBoundingClientRect().height, sp = $('spiel'), weit = BREIT.matches;
  for (const id of ['blatt-bau', 'blatt-turm']) { const ziel = weit ? $('seite-blatt') : $('buehne'); if ($(id).parentElement !== ziel) ziel.appendChild($(id)); }
  const frei = sp.clientHeight - h('s-kopf') - h('s-unten') - (weit ? 0 : h('boni')) - 6, breit = weit ? Math.min(sp.clientWidth - 380, 620) : sp.clientWidth;
  Z = Math.max(10, Math.floor(Math.min(breit / W, frei / H))); const d = devicePixelRatio || 1;
  sp.style.setProperty('--fb', (W * Z) + 'px'); sp.style.setProperty('--z', Z + 'px');
  cv.width = W * Z * d; cv.height = H * Z * d; cv.style.width = W * Z + 'px'; cv.style.height = H * Z + 'px'; g.setTransform(d, 0, 0, d, 0, 0);
  if (S && S.karte) S.terrain = terrainMalen(S.karte, Z, d); }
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
const kosten = (id) => TUERME[id].s;
/* Strom: Obergrenze und Ladeleistung pro Sekunde */
function stromMax() { return STROM.max + B('smax') + (hatBuch('katalog') ? bv('katalog', 'smax') : 0) + (istEvo('mine') ? 3 : 0); }
function stromRate() { let r = STROM.laden * (1 + B('sladen') / 100); const gen = generatorLeistung();
  for (const t of S.tuerme.values()) if (t.a === 'mine') r += gen; return r; }
const generatorLeistung = () => (STROM.gen * stufenFaktor('mine', 'gen') * (istEvo('mine') ? 2 : 1) + B('t_mine_extra')) * (hatBuch('zinseszins') ? 1 + bv('zinseszins', 'gen') / 100 : 1);
function stromDazu(n) { const vor = S.strom; S.strom = Math.min(stromMax(), S.strom + n); S.geladen += S.strom - vor; }

function levelInfo(L, hf) {
  if (hf != null) return { L: (hf + 1) * 10, wellen: 20, hf, mult: HAERTE.mult, kap: hf };
  return { L, wellen: wellenZahl(L), hf: null, mult: 1, kap: Math.min(2, Math.floor((L - 1) / 10)) };
}
function starteLevel(info) {
  const hw = heldWerte(), h = HELDEN[SP.held], b = ausrBonus();
  const hp = Math.round((FESTUNG_HP + b.netzteil) * (1 + kontoWert('festung') / 100));
  S = { info, welle: 1, strom: STROM.start + kontoWert('startstrom'), geladen: 0, verbaut: 0, tlv: {}, evo: {}, evoT: {}, kaffeeMax: KAFFEE_MAX + kontoWert('kaffee'), reroll: NEU_ZIEHEN.gratis + kontoWert('reroll'), rerollBezahlt: 0, hp, hpMax: hp, hpBasis: hp, tuerme: new Map(), bugs: [], schuesse: [], effekte: [], partikel: [], feuer: [], laeuft: false, spawn: [], pause: false, ende: false,
    boni: {}, zahl: {}, ep: 0, stufe: 1, aufstiege: 0, pad: null, bauWahl: null, schiebe: null, kills: 0, t: 0, frierT: 0, wackel: 0,
    beute: { bits: 0, items: [] }, kaffee: 1, schaden: false, faehigGenutzt: false, maxTuerme: 0, tempo3: SP.opt.tempo >= 3, turmBonus: 1 + b.kopfhoerer / 100,
    held: { id: SP.held, atk: hw.atk, rate: hw.rate, krit: hw.krit, cdMax: h.f.cd, cd: 5, schild: 0, turbo: 0, sudo: 0, frost: 0, feuer: 0, schuss: 0 } };
  S.aufstiege = kontoWert('aufstieg'); S.boni = ausrBoni(); S.buch = {}; for (const art of ['off', 'def']) { const id = SP.buchAn[art]; if (id && SP.buchR[id] != null && buchFrei(id)) S.buch[id] = SP.buchR[id]; }
  const bw = (id, k) => BUECHER[id].v[k][S.buch[id]];
  S.kaffeeHeil = KAFFEE_HEIL;
  if ('bollwerk' in S.buch) S.boni.hpmax = B('hpmax') + bw('bollwerk', 'hp');
  if ('wartung' in S.buch) S.boni.regen = B('regen') + bw('wartung', 'regen');
  if ('startkapital' in S.buch) S.strom += bw('startkapital', 'strom');
  S.strom = Math.min(S.strom, stromMax());
  if ('kochbuch' in S.buch) { S.kaffeeMax += bw('kochbuch', 'tasse'); S.kaffeeHeil = bw('kochbuch', 'heil') / 100; } S.ausr = { ...S.boni }; S.set = aktivesSet();
  if (B('hpmax')) { S.hpMax = Math.round(S.hpBasis * (1 + B('hpmax') / 100)); S.hp = S.hpMax; }
  S.karte = karteBauen(info); PADS = []; S.padIdx = new Array(W * 12).fill(-1);
  for (let y = 0; y < 12; y++) for (let x = 0; x < W; x++) if (S.karte.grid[y][x] === '.') { S.padIdx[y * W + x] = PADS.length; PADS.push({ x, y }); }
  $('spiel').style.setProperty('--welt', S.karte.welt.fuge);
  $('menue').hidden = true; $('spiel').hidden = false; vollbild(true);
  const fb = $('faehig-bild').getContext('2d'); fb.clearRect(0, 0, 56, 56); heldMalen(fb, SP.held, 0, 0, 56); $('faehig-name').innerHTML = '<small>Skill</small><br>' + h.f.n;
  $('faehig-tipp').innerHTML = `<b><small>Skill</small><br>${h.f.n}</b>${h.f.t}<br><span>Abklingzeit ${h.f.cd} s. Lädt während der Wellen.</span>`;
  $('s-level').textContent = info.hf != null ? 'HÄRTETEST ' + (info.hf + 1) : 'LEVEL ' + info.L;
  stromAlt = ''; tempoZeigen(); autoZeigen(); groesse(); blattZu(); leisteZeigen(); anzeige(); boniZeigen();
}
function anzeige() { if (!S) return;
  $('s-welle').textContent = 'Welle ' + Math.min(S.welle, S.info.wellen) + '/' + S.info.wellen + (S.welle % 5 === 0 ? ' | Boss' : '');
  stromZeigen(); $('s-hp').textContent = Math.max(0, Math.ceil(S.hp));
  $('start').disabled = S.laeuft; $('start').textContent = S.laeuft ? 'Welle läuft ...' : S.autoT > 0 && SP.opt.auto ? 'Nächste Welle in ' + Math.ceil(S.autoT) + ' s' : (S.welle % 5 === 0 ? 'Boss-Welle ' : 'Welle ') + S.welle + ' starten';
  const h = S.held, cdm = cdMax(); $('faehig-cd').style.height = (h.cd > 0 ? Math.min(1, h.cd / cdm) * 100 : 0) + '%'; $('faehig').classList.toggle('bereit', h.cd <= 0 && S.laeuft);
  const af = $('aufstieg'), offen = S.aufstiege > 0 && !S.ende; if (af.hidden === offen) af.hidden = !offen;
  if (offen) { $('aufstieg-n').textContent = S.aufstiege; af.setAttribute('aria-label', 'Aufstieg: ' + S.aufstiege + ' Verbesserung' + (S.aufstiege > 1 ? 'en' : '') + ' wählen'); }
  if (S.bauWahl) bauTipp();
  const z = epZiel(S.stufe); $('xp-i').style.width = Math.min(100, S.ep / z * 100) + '%'; $('xp-t').textContent = 'Stufe ' + S.stufe + ' | ' + Math.floor(S.ep) + '/' + z + ' EP'; }
/* Strom-Anzeige selbst zeichnet zeichneFestung() neben der Kaffeetasse.
   Hier nur Turmleiste und Bau-Hinweise auffrischen, wenn sich der ganze Wert ändert. */
let stromAlt = '';
function stromZeigen() { if (!S) return; const m = stromMax(), k = Math.floor(S.strom) + '/' + m;
  if (k === stromAlt) return; stromAlt = k; cv.setAttribute('aria-label', 'Spielfeld | Strom ' + k); leisteStrom();
  if (S.bauWahl) bauTipp(); if (!$('blatt-bau').hidden) bauBlatt(); }
const cdMax = () => S.held.cdMax * Math.max(0.3, 1 - B('cd') / 100);
function tempoZeigen() { $('tempo').textContent = SP.opt.tempo + 'x'; }
$('tempo').onclick = () => { SP.opt.tempo = SP.opt.tempo % MAX_TEMPO + 1; if (SP.opt.tempo < 3 && S) S.tempo3 = false; tempoZeigen(); speichern(); };

/* ---------- Wellen ---------- */
/* Stärke einer Welle: bei längeren Leveln wächst die Stärke pro Welle langsamer,
   die letzte Welle entspricht dann etwa WELLEN.endStaerke. Härtetests bleiben unverändert. */
function wellenStaerke(w) { const n = S.info.wellen; if (S.info.hf != null || n <= 1) return w;
  return 1 + (w - 1) * (WELLEN.endStaerke - 1) / (n - 1); }
function bossFuer(w) { if (w === 20 && S.info.hf != null) return 'kernel'; if (w % 10 === 0) return 'bluescreen'; return (S.info.L + w / 5) % 2 ? 'speicherleck' : 'schleife'; }
function starteWelle() {
  if (S.laeuft || S.ende) return; S.laeuft = true; if (!S.tuerme.has(S.pad)) blattZu();
  const w = S.welle, L = S.info.L, boss = w % 5 === 0, hf = S.info.hf != null, ws = wellenStaerke(w);
  const pool = ['bug']; for (const id of ['motte', 'wurm', 'kaefer', 'virus', 'schild']) if (hf || L >= GEGNER[id].ab) pool.push(id);
  let n = Math.round(Math.min(28, 6 + ws + Math.floor(L / 3)) * WELLEN_LAENGE); if (boss) n = Math.ceil(n / 2);
  const liste = [];
  for (let i = 0; i < n; i++) liste.push(Math.random() < 0.4 ? 'bug' : pool[Math.random() * pool.length | 0]);
  if (boss) liste.push(bossFuer(w));
  if (Math.random() < 0.05) liste.splice(Math.random() * liste.length | 0, 0, 'ente');
  let t = 0.4; S.spawn = liste.map((a) => ({ a, t: t += Math.max(0.3, 1.1 - L * 0.015 - ws * 0.03) })); S.zeit = 0;
  ton(boss ? 'boss' : 'welle'); if (boss) vib([60, 40, 60]); anzeige();
}
function erzeuge(id, x, y, eltern) {
  const gg = GEGNER[id], L = S.info.L, w = S.welle, ws = wellenStaerke(w);
  let fh = Math.pow(WACHS.gegnerHpLevel, L - 1) * Math.pow(WACHS.gegnerHpWelle, ws - 1) * S.info.mult;
  const fa = Math.pow(WACHS.gegnerAtkLevel, L - 1) * Math.pow(WACHS.gegnerAtkWelle, ws - 1) * S.info.mult;
  if (gg.boss) fh *= BOSSMULT[w] || 1;
  let pfad = null, wi = 1, off = (Math.random() - 0.5) * 0.36;
  if (eltern && eltern.pfad) { pfad = eltern.pfad; wi = eltern.wi; off = eltern.off + (Math.random() - 0.5) * 0.2; }
  else if (x === undefined && gg.art !== 'luft' && id !== 'ente') { pfad = S.karte.wege[Math.random() * S.karte.wege.length | 0]; x = pfad[0][0] + 0.5 + off; y = -0.5; }
  if (x === undefined) { x = id === 'ente' ? 1 + Math.random() * 7 : 0.5 + Math.random() * 8; y = -0.5; }
  const hp = id === 'ente' ? 1 : gg.hp * fh;
  const tempoPfad = pfad ? Math.min(1.6, Math.sqrt(S.karte.laenge[S.karte.wege.indexOf(pfad)] / 13)) : 1;
  S.bugs.push({ id, art: gg.art, x, y, wx: x, hp, max: hp, hpAnz: hp, schild: id === 'schild' ? hp * 0.5 : 0,
    atk: gg.atk * fa * (gg.boss ? BOSSMULT[w] || 1 : 1), v: gg.v * (1 + L * 0.008), gr: gg.gr,
    pfad, wi, off, tempoPfad, lahm: 0, stop: 0, phase: Math.random() * 6, t: 0, ft: 0, ft2: 0, dir: Math.random() < 0.5 ? -1 : 1, unten: false, beiss: 0, treffT: 0, gift: 0, giftT: 0 });
  if (gg.boss) S.effekte.push({ t: 1.8, art: 'ansage', text: 'BOSS: ' + gg.n });
}

/* ---------- Kampf ---------- */
const buchFuer = (turm) => S && S.buch && Object.keys(S.buch).find((b) => BUECHER[b].turm === turm);
const hatBuch = (id) => !!(S && S.buch && id in S.buch);
const bv = (id, k) => BUECHER[id].v[k][S.buch[id]];
/* Werte eines Turms. t.lv/t.evo dürfen fehlen (dann gelten Stufe und Evolution der Turmart im Level). */
function turmWerte(t) { const a = TUERME[t.a], l = t.lv || tlv(t.a), evo = t.evo != null ? t.evo : istEvo(t.a), s = S.held.sudo > 0 ? 2 : 1;
  let rw = a.rw ? a.rw + B('rw') + stufenSumme(t.a, 'rw', l) : 0; if (t.a === 'flak') rw += B('t_flak_extra');
  let atk = a.atk * S.turmBonus * (1 + B('tatk') / 100) * (1 + B('t_' + t.a + '_atk') / 100) * stufenFaktor(t.a, 'atk', l) * s;
  let rate = a.rate * (1 + B('trate') / 100) * stufenFaktor(t.a, 'rate', l) * s;
  if (evo) { if (t.a === 'pfeil') atk *= 2.5; if (t.a === 'kanone') { atk *= 1.8; rw += 1; } if (t.a === 'flak') atk *= 1.5; }
  if (t.a === 'pfeil' && hatBuch('scharf')) { rw = GANZE_KARTE; rate *= 1 + bv('scharf', 'rate') / 100; atk *= 1 + bv('scharf', 'atk') / 100; }
  if (t.a === 'flak' && hatBuch('radar')) { rw = GANZE_KARTE; atk *= 1 + bv('radar', 'atk') / 100; }
  if (t.a === 'laser' && hatBuch('orbital')) { rw = GANZE_KARTE; atk *= 1 + bv('orbital', 'atk') / 100; }
  if (t.a === 'kanone' && hatBuch('artillerie')) { rw += bv('artillerie', 'rw'); rate *= 1 + bv('artillerie', 'rate') / 100; }
  if (t.a === 'frost' && hatBuch('eiszeit')) rw += bv('eiszeit', 'rw');
  return { atk, rate, rw }; }
function schaden(b, d, quelle) {
  if (b.hp <= 0) return;
  if (b.schild > 0) { const ab = Math.min(b.schild, d); b.schild -= ab; d -= ab; }
  b.hp -= d; b.treffT = 0.12; stat(quelle === 'held' ? 'dmg_held' : 'dmg_turm', Math.round(d));
}
function ziel(x, y, rw, ziele, aus) { let z = null, best = -9;
  for (const b of S.bugs) { if (b.hp <= 0 || b.unten || (aus && aus.has(b)) || !ziele.includes(gruppe(b))) continue;
    if (Math.hypot(b.x - x, b.y - y) <= rw && b.y > best) { best = b.y; z = b; } }
  return z; }
function kette(von, z, atk, n, ziele, quelle, weite = 1.8) { const ge = new Set(); let akt = z;
  for (let i = 0; i < n && akt; i++) { ge.add(akt); schaden(akt, atk, quelle); S.effekte.push({ x: von.x, y: von.y, x2: akt.x, y2: akt.y, t: 0.18, art: 'blitz' }); von = akt;
    let nx = null, nb = weite; for (const b of S.bugs) { if (b.hp > 0 && !b.unten && !ge.has(b) && ziele.includes(gruppe(b))) { const d = Math.hypot(b.x - akt.x, b.y - akt.y); if (d < nb) { nb = d; nx = b; } } } akt = nx; } }
function partikel(x, y, n, f, v = 2) { if (reduziert) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (0.4 + Math.random());
  S.partikel.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0.5 + Math.random() * 0.3, f, gr: 0.05 + Math.random() * 0.06 }); } }

function schritt(dt) {
  S.t += dt; const h = S.held;
  if (S.laeuft) { S.zeit += dt; while (S.spawn.length && S.spawn[0].t <= S.zeit) erzeuge(S.spawn.shift().a); }
  if (S.laeuft) stromDazu(stromRate() * dt);
  stromZeigen();
  if (S.laeuft && h.cd > 0) h.cd -= dt;
  for (const k of ['schild', 'turbo', 'sudo', 'frost', 'schuss']) if (h[k] > 0) h[k] -= dt;
  if (S.frierT > 0) S.frierT -= dt; if (S.wackel > 0) S.wackel -= dt;
  if (B('regen') && S.laeuft) S.hp = Math.min(S.hpMax, S.hp + B('regen') * dt);
  const lahmF = Math.max(0.15, 0.5 - (B('t_frost_extra') + stufenSumme('frost', 'lahm')) / 100);
  /* Bugs */
  for (const b of S.bugs) {
    b.phase += dt * 8; b.t += dt; b.lahm -= dt; b.stop -= dt; b.treffT -= dt; b.hpAnz += (b.hp - b.hpAnz) * Math.min(1, dt * 10);
    if (b.giftT > 0) { b.giftT -= dt; schaden(b, b.gift * dt, 'turm'); }
    const gg = GEGNER[b.id];
    if (gg.boss) { b.ft += dt; b.ft2 += dt;
      if ((b.id === 'speicherleck' && b.ft > 3) || (b.id === 'kernel' && b.ft > 4)) { b.ft = 0; if (S.bugs.length < 60) erzeuge('mini', b.x, b.y, b); }
      if ((b.id === 'bluescreen' && b.ft2 > 7) || (b.id === 'kernel' && b.ft2 > 9)) { b.ft2 = 0; S.frierT = 1.5; S.effekte.push({ t: 0.6, art: 'blau' }); } }
    if (h.frost > 0 || b.stop > 0) continue;
    const v = b.v * (b.lahm > 0 ? lahmF : 1);
    if (b.id === 'ente') { b.x += b.dir * 0.9 * dt; if (b.x < 0.4 || b.x > 8.6) b.dir *= -1; b.y += 0.35 * dt;
      if (b.y > WAND - 1.2) { b.weg = true; S.effekte.push({ x: b.x, y: b.y, t: 0.9, art: 'text', text: 'Quak!' }); ton('quak'); } continue; }
    if (b.art === 'tunnel') b.unten = (b.t % 3.2) > 2.1 && b.y < WAND - 1;
    if (b.y < WAND - b.gr) {
      if (b.pfad) pfadSchritt(b, v * (b.unten ? 1.4 : 1) * dt * b.tempoPfad);
      else { b.y += v * dt;
        if (b.id === 'schleife') b.x = 4.5 + Math.sin(b.t * 1.1) * 3.8;
        else if (b.art === 'luft') b.x = b.wx + Math.sin(b.t * 2) * 0.45; }
    } else { b.unten = false; b.beiss += dt;
      if (B('dorn')) schaden(b, B('dorn') * dt, 'turm');
      if (b.beiss >= 1) { b.beiss = 0; if (h.schild <= 0) { S.hp -= b.atk; S.schaden = true; S.wackel = 0.15; S.effekte.push({ x: b.x, y: WAND, t: 0.3, art: 'treffer' }); partikel(b.x, WAND, 4, F.fehler, 1.5); vib(30); } } }
  }
  /* Held */
  h.feuer -= dt;
  if (h.feuer <= 0) { const z = ziel(HELD_X, HELD_Y, 99, ['boden', 'luft']);
    if (z) { const HD = HELDEN[h.id]; h.feuer = 1 / (h.rate * (1 + B('hrate') / 100) * (h.turbo > 0 ? 4 : 1)); h.schuss = 0.12;
      const schuesse = 1 + B('multi'), ziele = [z]; const aus = new Set([z]);
      for (let i = 1; i < schuesse; i++) { const z2 = ziel(HELD_X, HELD_Y, 99, ['boden', 'luft'], aus); if (z2) { ziele.push(z2); aus.add(z2); } else ziele.push(z); }
      for (const zz of ziele) {
        let atk = h.atk * (1 + B('hatk') / 100); const krit = Math.random() < h.krit + B('krit') / 100; if (krit) { atk *= 2 + B('kritx') / 100; stat('krit'); }
        if (HD.art === 'kette') kette({ x: HELD_X, y: HELD_Y - 0.4 }, zz, atk, HD.kette, ['boden', 'luft'], 'held');
        else S.schuesse.push({ x: HELD_X, y: HELD_Y - 0.4, z: zz, atk, fl: HD.fl, frost: HD.art === 'frost', v: 11, held: true, krit, spur: [] }); } } }
  /* Türme */
  for (const t of S.tuerme.values()) {
    const a = TUERME[t.a]; t.rueck = Math.max(0, (t.rueck || 0) - dt);
    if (t.a === 'mine') t.dreh = (t.dreh || 0) + dt * (S.laeuft ? 3.5 : 0.5);
    /* Kopf weich zum Ziel drehen (kürzester Weg) */
    if (t.ziel != null) { const d = ((t.ziel - (t.w || 0) + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; t.w = (t.w || 0) + d * Math.min(1, dt * 14); }
    if (!a.rw) continue; t.strahl = null; if (S.frierT > 0) continue;
    const w = turmWerte(t), p = PADS[t.p], tx = p.x + 0.5, ty = p.y + 0.5, sp = spezAktiv(t), evo = istEvo(t.a); t.cd -= dt;
    if (t.a === 'laser') { const ziele = [], aus = new Set();
      for (let i = 0; i < (evo ? 3 : 1); i++) { const z = ziel(tx, ty, w.rw, a.ziele, aus); if (!z) break; ziele.push(z); aus.add(z); }
      t.strahl = ziele.length ? ziele : null; if (!ziele.length) continue;
      t.ziel = Math.atan2(ziele[0].x - tx, -(ziele[0].y - ty));
      const brand = B('t_laser_extra');
      for (const z of ziele) {
        if (sp) { const dx = z.x - tx, dy = z.y - ty, l = Math.hypot(dx, dy) || 1;
          for (const b of S.bugs) { if (b.unten) continue; const q = ((b.x - tx) * dx + (b.y - ty) * dy) / l; if (q < 0 || q > w.rw) continue;
            if (Math.abs((b.x - tx) * dy - (b.y - ty) * dx) / l < 0.4) { schaden(b, w.atk * w.rate * dt, 'turm'); if (brand) { b.gift = Math.max(b.gift, w.atk * brand / 100); b.giftT = 3; } } } }
        else { schaden(z, w.atk * w.rate * dt, 'turm'); if (brand) { z.gift = Math.max(z.gift, w.atk * brand / 100); z.giftT = 3; } } }
      continue; }
    /* auch zwischen den Schüssen dem vordersten Ziel folgen, damit der Kopf nicht springt */
    if (t.cd > 0) { if (!reduziert) { const zv = ziel(tx, ty, w.rw, a.ziele); if (zv) t.ziel = Math.atan2(zv.x - tx, -(zv.y - ty)); } continue; }
    const z = ziel(tx, ty, w.rw, a.ziele); if (!z) continue; t.cd = 1 / w.rate; t.rueck = 0.12; t.ziel = Math.atan2(z.x - tx, -(z.y - ty));
    if (t.a === 'blitz') { kette({ x: tx, y: ty }, z, w.atk, (sp ? 5 : 3) + B('t_blitz_extra') + stufenSumme('blitz', 'kette') + (hatBuch('tesla') ? bv('tesla', 'spr') : 0), a.ziele, 'turm', hatBuch('tesla') ? bv('tesla', 'weite') : 1.8); continue; }
    let fl = t.a === 'kanone' ? a.fl + B('t_kanone_extra') + stufenSumme('kanone', 'fl') + (hatBuch('artillerie') ? bv('artillerie', 'fl') : 0) : (t.a === 'flak' && sp ? 0.8 : 0);
    if (t.a === 'kanone' && evo) fl *= 2;
    const mx = tx + Math.sin(t.ziel) * 0.4, my = ty - Math.cos(t.ziel) * 0.4; /* Geschoss startet an der Mündung */
    const schuss = (zz) => S.schuesse.push({ x: mx, y: my, z: zz, atk: w.atk, fl, flZiele: a.ziele, frost: t.a === 'frost', eiszeit: t.a === 'frost' && hatBuch('eiszeit'), eis: t.a === 'frost' && sp,
      gift: t.a === 'pfeil' ? B('t_pfeil_extra') : 0, brand: t.a === 'kanone' && sp, v: t.a === 'kanone' ? 6 : 10, a: t.a, evo, spur: [] });
    schuss(z);
    /* weitere Ziele: Schütze mit Doppelschuss (2) oder als Scharfschütze (3), Flak als Abwehrschirm (alle Flieger in Reichweite) */
    const mehr = t.a === 'pfeil' ? (evo ? 2 : sp ? 1 : 0) : t.a === 'flak' && evo ? 7 : 0;
    if (mehr) { const aus = new Set([z]); for (let i = 0; i < mehr; i++) { const z2 = ziel(tx, ty, w.rw, a.ziele, aus); if (!z2) break; aus.add(z2); schuss(z2); } }
  }
  evoWirkung(dt);
  /* Geschosse */
  for (const s of S.schuesse) { const dx = s.z.x - s.x, dy = s.z.y - s.y, d = Math.hypot(dx, dy); const q = s.held ? 'held' : 'turm';
    if (d < 0.2 || (s.z.hp <= 0 && d < 0.6) || s.z.weg) { s.weg = true;
      if (s.z.unten) continue;
      if (s.fl) { for (const b of S.bugs) if (!b.unten && Math.hypot(b.x - s.z.x, b.y - s.z.y) <= s.fl && (!s.flZiele || s.flZiele.includes(gruppe(b)))) schaden(b, s.atk, q);
        S.effekte.push({ x: s.z.x, y: s.z.y, t: 0.4, art: 'boom', r: s.fl }); partikel(s.z.x, s.z.y, 6, F.akzent, 2.5);
        if (s.brand) S.feuer.push({ x: s.z.x, y: s.z.y, t: 2, atk: s.atk * 0.4 }); }
      else { schaden(s.z, s.atk, q); partikel(s.z.x, s.z.y, 2, s.frost ? F.eisblau : F.akzent, 1.2);
        if (s.frost) { s.z.lahm = 1.6; if (s.eis && Math.random() < 0.2) s.z.stop = 1;
          if (s.eiszeit) { for (const b of S.bugs) if (Math.hypot(b.x - s.z.x, b.y - s.z.y) < bv('eiszeit', 'fl')) b.lahm = 1.6; S.effekte.push({ x: s.z.x, y: s.z.y, t: 0.35, art: 'boom', r: bv('eiszeit', 'fl') }); } }
        if (s.gift) { s.z.gift = Math.max(s.z.gift, s.atk * s.gift / 100); s.z.giftT = 3; } }
      if (s.krit) S.effekte.push({ x: s.z.x, y: s.z.y - 0.3, t: 0.6, art: 'text', text: 'Krit!' });
      continue; }
    s.spur.push([s.x, s.y]); if (s.spur.length > 4) s.spur.shift();
    s.x += dx / d * s.v * dt; s.y += dy / d * s.v * dt; }
  S.schuesse = S.schuesse.filter((s) => !s.weg);
  for (const f of S.feuer) { f.t -= dt; for (const b of S.bugs) if (b.art !== 'luft' && !b.unten && Math.hypot(b.x - f.x, b.y - f.y) < 0.7) schaden(b, f.atk * dt, 'turm'); }
  S.feuer = S.feuer.filter((f) => f.t > 0);
  for (const p of S.partikel) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; } S.partikel = S.partikel.filter((p) => p.t > 0);
  for (const b of S.bugs) if (b.hp <= 0 && !b.tot) besiegt(b);
  S.bugs = S.bugs.filter((b) => !b.tot && !b.weg);
  for (const e of S.effekte) e.t -= dt; S.effekte = S.effekte.filter((e) => e.t > 0);
  if (S.hp <= 0 && !S.ende) { S.ende = true; levelEnde(false); }
  else if (S.laeuft && !S.spawn.length && !S.bugs.length && !S.ende) welleFertig();
  if (S.autoT > 0 && !S.laeuft) { S.autoT -= dt; if (S.autoT <= 0 && SP.opt.auto) starteWelle(); }
}
/* Flächenwirkung evolvierter Türme: einmal je Turmart, solange eine Welle läuft und Bugs da sind */
function evoWirkung(dt) {
  if (!S.laeuft || S.frierT > 0) return;
  for (const a of ['frost', 'blitz']) { if (!istEvo(a)) continue;
    let turm = null; for (const t of S.tuerme.values()) if (t.a === a) { turm = t; break; } if (!turm) continue;
    S.evoT[a] = (S.evoT[a] ?? EVOS[a].cd) - dt; if (S.evoT[a] > 0) continue;
    const ziele = S.bugs.filter((b) => b.hp > 0 && !b.unten && b.id !== 'ente'); if (!ziele.length) { S.evoT[a] = 0; continue; }
    S.evoT[a] = EVOS[a].cd;
    if (a === 'frost') { for (const b of ziele) { b.stop = Math.max(b.stop, 1.5); b.lahm = Math.max(b.lahm, 3); }
      S.effekte.push({ t: 0.7, art: 'eis' }); S.effekte.push({ t: 1.2, art: 'ansage', text: 'Permafrost!', hell: true }); ton('faehig'); }
    if (a === 'blitz') { const w = turmWerte(turm); ziele.sort((x, y) => y.y - x.y);
      for (const b of ziele.slice(0, 8)) { schaden(b, w.atk * 3, 'turm'); S.effekte.push({ x: b.x + (Math.random() - 0.5), y: -0.5, x2: b.x, y2: b.y, t: 0.3, art: 'blitz' }); partikel(b.x, b.y, 5, F.akzent, 2.5); }
      S.effekte.push({ t: 0.25, art: 'licht' }); S.wackel = 0.2; ton('treffer'); } } }
/* Bugs folgen dem Weg von Wegpunkt zu Wegpunkt (Feldmitte + eigener kleiner Versatz) */
function pfadSchritt(b, s) {
  for (let n = 0; s > 0 && n < 8; n++) { const p = b.pfad[b.wi]; if (!p) { b.y += s; return; }
    const tx = p[0] + 0.5 + b.off, ty = p[1] + 0.5 + b.off * 0.6, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
    if (d <= s) { b.x = tx; b.y = ty; s -= d; b.wi++; } else { b.x += dx / d * s; b.y += dy / d * s; s = 0; } } }
function besiegt(b) {
  b.tot = true; const gg = GEGNER[b.id], L = S.info.L, w = S.welle;
  S.kills++;
  stat('kills'); if (b.art === 'luft') stat('kills_luft');
  if (gg.boss) stat('bosse'); if (b.id === 'ente') { stat('enten'); erfolg('ente'); ton('quak'); }
  SP.gesehen.gegner[b.id] = 1;
  partikel(b.x, b.y, gg.boss ? 24 : 8, b.id === 'virus' || gg.boss ? F.akzent : F.text, gg.boss ? 4 : 2.2);
  /* Erfahrung */
  S.ep += (EP[b.id] || 1) * (1 + B('xp') / 100);
  while (S.ep >= epZiel(S.stufe)) { S.ep -= epZiel(S.stufe); S.stufe++; S.aufstiege++; ton('drop');
    S.effekte.push({ t: 1.6, art: 'ansage', text: 'Aufstieg!', hell: true }); anzeige(); }
  if (b.id === 'virus') { erzeuge('mini', b.x - 0.2, b.y, b); erzeuge('mini', b.x + 0.2, b.y, b); }
  if (gg.boss) { S.effekte.push({ x: b.x, y: b.y, t: 0.8, art: 'boom', r: 1.5 }); S.wackel = 0.4; vib(120); }
  /* Drops */
  const hfBonus = S.info.hf != null ? 0.5 : 0;
  let bits = 0, rar = null;
  if (b.id === 'ente') { bits = 30 + L * 2; rar = Math.max(1, rollRar(0.6 + hfBonus)); }
  else if (gg.boss) { bits = Math.round((20 + L * 3) * (w >= 10 ? 2 : 1)); const ch = { 5: 0.3, 10: 0.65, 15: 0.5, 20: 1 }[w] || 0.3;
    if (Math.random() < ch) rar = rollRar((w >= 10 ? 1 : 0.5) + hfBonus); }
  else { if (Math.random() < 0.08) bits = 2 + Math.ceil(L / 2); if (Math.random() < 0.006) rar = Math.min(1, rollRar(0));
    if (Math.random() < 0.04 && S.kaffee < S.kaffeeMax) { S.kaffee++; S.effekte.push({ x: b.x, y: b.y - 0.2, t: 1.2, art: 'text', text: '+1 Kaffee' }); S.effekte.push({ x: b.x, y: b.y, t: 0.7, art: 'kflug' }); } }
  if (bits) { S.beute.bits += bits; S.effekte.push({ x: b.x, y: b.y + 0.4, t: 1.1, art: 'text', text: '+' + bits + ' Bits' }); ton('muenze'); }
  if (rar != null) { const it = neuesItem(rar); S.beute.items.push(it); S.effekte.push({ x: b.x, y: b.y - 0.5, t: 1.5, art: 'text', text: RAR[rar].n + '!' }); ton('drop'); vib(60); }
}
function faehigkeit() { const h = S.held; if (h.cd > 0 || !S.laeuft) return; h.cd = cdMax(); S.faehigGenutzt = true; stat('faehig');
  if (h.id === 'bit') { S.hp = Math.min(S.hpMax, S.hp + S.hpMax * 0.3); h.schild = 3; }
  if (h.id === 'pixel') h.turbo = 5;
  if (h.id === 'cache') h.frost = 3;
  if (h.id === 'root') h.sudo = 6;
  if (h.id === 'byte') { let best = null, bn = -1; for (const b of S.bugs) { if (b.unten) continue; let n = 0; for (const c of S.bugs) if (Math.hypot(b.x - c.x, b.y - c.y) < 1.8) n++; if (n > bn) { bn = n; best = b; } }
    if (best) { const x = best.x, y = best.y; for (const b of S.bugs) if (!b.unten && Math.hypot(b.x - x, b.y - y) < 1.8) schaden(b, h.atk * (1 + B('hatk') / 100) * 10, 'held');
      S.effekte.push({ x, y, t: 0.6, art: 'boom', r: 1.8 }); partikel(x, y, 20, F.akzent, 4); S.wackel = 0.3; } }
  S.effekte.push({ t: 0.5, art: 'licht' }); ton('faehig'); vib(40); anzeige(); }
$('faehig').onclick = faehigkeit;
/* Info zur Fähigkeit: Maus darüber, Fokus oder lange drücken */
(() => { const f = $('faehig'), tp = $('faehig-tipp'); let tm = null;
  const an = () => { tp.hidden = false; }, aus = () => { tp.hidden = true; clearTimeout(tm); };
  f.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') an(); });
  f.addEventListener('pointerleave', aus); f.addEventListener('focus', an); f.addEventListener('blur', aus);
  f.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') tm = setTimeout(an, 350); });
  f.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') { clearTimeout(tm); setTimeout(() => { tp.hidden = true; }, 1600); } });
  f.addEventListener('contextmenu', (e) => e.preventDefault()); })();

/* ---------- Aufstieg mit Verbesserungen ---------- */
function rollSelten() { const sum = SELTEN.reduce((a, s) => a + s.w, 0) ; let x = Math.random() * sum;
  for (let i = 0; i < SELTEN.length; i++) { x -= SELTEN[i].w; if (x < 0) return i; } return 0; }
const KARTEN_MAX = 3;
/* Angebot beim Aufstieg: höchstens drei Karten. Turmstufen nur für freigeschaltete Türme,
   Evolution erst ab Stufe 5 und nur bei epischem oder legendärem Zug. */
function angebote() {
  const gebaut = new Set([...S.tuerme.values()].map((t) => t.a)), out = [], ids = new Set();
  for (let g2 = 0; out.length < KARTEN_MAX && g2 < 200; g2++) {
    const r = rollSelten(), pool = [];
    for (const u of UPGRADES) if (u.pool !== false && r >= (u.minR || 0) && !(u.max && B(u.id) >= u.max) && !(u.id === 'heal' && S.hp >= S.hpMax * 0.9)) pool.push({ ...u, key: u.id, w: 1 });
    for (const a in TUERME) { if (!turmFrei(a)) continue; const tn = TUERME[a].n, lv = tlv(a), da = gebaut.has(a);
      if (lv < TURM_MAX) pool.push({ n: tn + ' | Stufe ' + (lv + 1), z: stufeText(a, lv + 1), key: 'stufe_' + a, turm: a, stufe: lv + 1, fest: STUFE_SELTEN[lv - 1], w: da ? 2.2 : 0.6 });
      else if (!istEvo(a) && r >= 2) pool.push({ n: 'Evolution: ' + EVOS[a].n, z: EVOS[a].t, key: 'evo_' + a, turm: a, evo: true, fest: 3, w: da ? 4 : 1 });
      const x = TURM_EXTRA[a]; if (da && r >= 2 && !(x.max && B('t_' + a + '_extra') >= x.max)) pool.push({ ...x, n: tn + ': ' + x.n, key: 't_' + a + '_extra', turm: a, w: 1.2 });
    }
    const frei = pool.filter((p) => !ids.has(p.key) && (p.fest != null || p.v[r] > 0)); if (!frei.length) continue;
    let sum = frei.reduce((s, p) => s + p.w, 0), x = Math.random() * sum, c = frei[0];
    for (const p of frei) { x -= p.w; if (x < 0) { c = p; break; } }
    ids.add(c.key); out.push({ ...c, r: c.fest != null ? c.fest : r, wert: c.fest != null ? 0 : c.v[r] });
  }
  return out;
}
const fz = (v, e, neg) => (neg ? '-' : '+') + (Math.round(v * 100) / 100).toLocaleString('de-DE') + (e ? ' ' + e : '');
/* Bild auf der Karte: für welche Einheit gilt die Verbesserung? */
function kartenBild(k) {
  if (k.turm) return k.evo ? `<span class="evo-bild">${svg('turm_' + k.turm, 40)}</span>` : svg('turm_' + k.turm, 40);
  const f = FUER[k.key] || '';
  if (f === 'HELD') return svg('held_' + S.held.id, 40);
  if (/TÜRME/.test(f)) { const typen = [...new Set([...S.tuerme.values()].map((t) => t.a))];
    return `<span class="bild-gruppe">${(typen.length ? typen : TURM_START).slice(0, 4).map((a) => svg('turm_' + a, 22)).join('')}</span>`; }
  if (f === 'FESTUNG') return svg('sym_hp', 36);
  if (f === 'ERFAHRUNG') return svg('sym_xp', 36);
  return svg('sym_strom', 36);
}
/* Aufstieg: der Spieler öffnet die Auswahl selbst (Knopf oder L). Das Angebot bleibt bis zur Wahl gleich,
   „Später wählen“ zieht also keine neuen Karten. */
function aufstiegZeigen(neuZiehen) {
  if (!S || S.ende || S.aufstiege <= 0) return;
  if (neuZiehen || !S.angebot) S.angebot = angebote();
  const w = $('wahl'); w.innerHTML = '';
  $('wahl-et').textContent = 'AUFSTIEG | STUFE ' + (S.stufe - S.aufstiege + 1) + (S.aufstiege > 1 ? ' | NOCH ' + (S.aufstiege - 1) + ' DANACH' : '');
  $('wahl-h').textContent = 'Verbesserung wählen';
  for (const k of S.angebot) {
    const vor = B(k.key), n = S.zahl[k.key] || 0, b = document.createElement('button'); b.className = 'karte-wahl s' + k.r + (k.evo ? ' evo' : '');
    const anzahl = [...S.tuerme.values()].filter((t) => t.a === k.turm).length;
    const wertZeile = k.stufe ? `<span class="alt">Stufe ${k.stufe - 1}</span> -> <b class="neu">Stufe ${k.stufe}</b>: ${k.z}`
      : k.evo ? k.z : k.einmal ? k.z + ': ' + fz(k.wert, k.e) :
      `${k.z}: ${vor ? '<span class="alt">' + fz(vor, k.e, k.neg) + '</span>' : '0'} -> <b class="neu">${fz(vor + k.wert, k.e, k.neg)}</b>`;
    const fuer = k.evo ? 'EVOLUTION' : k.turm ? TUERME[k.turm].n.toUpperCase() : FUER[k.key] || '';
    const hinweis = k.stufe || k.evo ? `<span class="stapel">${anzahl ? 'Gilt für ' + (anzahl > 1 ? 'alle ' + anzahl + ' gebauten' : 'den gebauten') + ' und alle neuen' : 'Noch keiner gebaut | gilt für alle neuen'}</span>` : n ? `<span class="stapel">${n}x gewählt</span>` : '';
    b.innerHTML = `<span class="karte-bild">${kartenBild(k)}</span><span class="karte-text"><span class="seltenheit">${SELTEN[k.r].n}${fuer ? ' | ' + fuer : ''}</span><b>${k.n}</b><span>${wertZeile}</span>${hinweis}</span>`;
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
  const set = S.set ? `<span class="chip set" title="${SETS[S.set].t}"><b>Set ${SETS[S.set].n}</b><i>${SETS[S.set].t}</i></span>` : '';
  const stufen = Object.keys(TUERME).filter((a) => tlv(a) > 1 || istEvo(a));
  const stufeChip = (a) => `<span class="chip${istEvo(a) ? ' set' : ''}" title="${TUERME[a].n} Stufe ${tlv(a)}${istEvo(a) ? ' | ' + EVOS[a].t : ''}"><b>${istEvo(a) ? EVOS[a].n : TUERME[a].n}</b> St. ${tlv(a)}<i>${istEvo(a) ? 'Evolution' : stufeText(a, tlv(a))}</i></span>`;
  const html = set + stufen.map(stufeChip).join('') + l.map(chip).join('');
  $('boni').innerHTML = html || '<span class="leer">Noch keine Boni. Aufstiege bringen Verbesserungen.</span>';
  const gruppen = { HELD: [], 'TÜRME': [], FESTUNG: [], 'STROM UND ERFAHRUNG': [] };
  for (const a of stufen) gruppen['TÜRME'].push(`<span class="mini-chip${istEvo(a) ? ' set' : ''}" title="${istEvo(a) ? EVOS[a].t : stufeText(a, tlv(a))}">${svg('turm_' + a, 16)}<b>${istEvo(a) ? EVOS[a].n : TUERME[a].n}</b> <i>St. ${tlv(a)}</i></span>`);
  for (const [k, w] of l) { const f = /^t_/.test(k) ? 'TÜRME' : FUER[k] === 'HELD' ? 'HELD' : FUER[k] === 'FESTUNG' ? 'FESTUNG' : /TÜRME/.test(FUER[k] || '') ? 'TÜRME' : 'STROM UND ERFAHRUNG';
    const m = k.match(/^t_(\w+)_(atk|spez|extra)$/), wert = m ? (m[2] === 'spez' ? 'aktiv' : m[2] === 'atk' ? '+' + w + ' %' : (TURM_EXTRA[m[1]].e ? '+' + w + ' %' : '+' + w)) : bonusText(k, w).replace(/^.*? ([+-][^ ]+( %)?)$/, '$1');
    const n = S.zahl[k] || 0, tip = m ? boniName(k) : bonusText(k, w);
    gruppen[f].push(`<span class="mini-chip" title="${tip}">${m ? svg('turm_' + m[1], 16) : ''}<b>${boniName(k).replace(/^.*?: /, m ? '' : '')}</b> <i>${wert}</i>${n > 1 ? `<em>${n}x</em>` : ''}</span>`); }
  $('boni-seite').innerHTML = (S.set ? `<span class="mini-chip set" title="${SETS[S.set].t}"><b>Set ${SETS[S.set].n}</b> <i>aktiv</i></span>` : '') +
    (Object.entries(gruppen).filter(([, a]) => a.length).map(([n, a]) => `<div class="bgruppe"><span class="etikett">${n}</span><div class="mini-chips">${a.join('')}</div></div>`).join('') || '<p class="leer">Noch keine Boni. Aufstiege bringen Verbesserungen.</p>'); }
function waehle(k) {
  S.zahl[k.key] = (S.zahl[k.key] || 0) + 1;
  if (k.stufe || k.evo) { const a = k.turm;
    if (k.stufe) { S.tlv[a] = k.stufe; stat('ausgebaut'); if (k.stufe >= TURM_MAX) erfolg('stufe5');
      S.effekte.push({ t: 1.4, art: 'ansage', text: TUERME[a].n + ': Stufe ' + k.stufe, hell: true }); }
    else { S.evo[a] = true; stat('evos'); erfolg('evo'); S.evoT[a] = 2;
      S.effekte.push({ t: 1.8, art: 'ansage', text: 'Evolution: ' + EVOS[a].n + '!', hell: true }); S.wackel = 0.25; vib([40, 30, 80]); }
    for (const t of S.tuerme.values()) if (t.a === a) { const p = PADS[t.p]; S.effekte.push({ x: p.x + 0.5, y: p.y + 0.5, t: 0.5, art: 'bau' }); partikel(p.x + 0.5, p.y + 0.5, k.evo ? 22 : 12, k.evo ? GP.orange : F.akzent, k.evo ? 3 : 2); }
    ton(k.evo ? 'sieg' : 'bau'); leisteZeigen(); if (S.pad != null && S.tuerme.has(S.pad)) turmBlatt(); stromAlt = ''; return; }
  if (k.key === 'heal') { S.hp = Math.min(S.hpMax, S.hp + S.hpMax * k.wert / 100); return; }
  if (k.key === 'spende') { stromDazu(k.wert); return; }
  S.boni[k.key] = B(k.key) + k.wert;
  if (k.key === 'hpmax') { const neu = Math.round(S.hpBasis * (1 + B('hpmax') / 100)); S.hp += neu - S.hpMax; S.hpMax = neu; }
}

function welleFertig() {
  S.laeuft = false; stat('wellen');
  if (S.info.hf != null && S.welle >= 11) erfolg('b11');
  if (S.welle >= S.info.wellen) { S.ende = true; levelEnde(true); return; }
  /* Strom-Schub nach der Welle, Generatoren mit Überladung (Stufe 4) geben je +1 */
  let schub = STROM.welle; for (const t of S.tuerme.values()) if (t.a === 'mine' && spezAktiv(t)) schub++;
  const vor = S.strom; stromDazu(schub); const plus = Math.round((S.strom - vor) * 10) / 10;
  stat('strom', Math.round(S.geladen)); S.geladen = 0; S.welle++;
  S.effekte.push({ t: 1.6, art: 'ansage', text: 'Welle ' + (S.welle - 1) + ' geschafft' + (plus > 0 ? ' | +' + String(plus).replace('.', ',') + ' Strom' : ''), hell: true });
  ton('muenze'); anzeige(); speichern();
  if (SP.opt.auto) S.autoT = 2.5;
}
function levelEnde(sieg) {
  /* Spielfeld beruhigen: nach dem Ende läuft schritt() nicht mehr, Wackeln und Effekte würden sonst stehen bleiben */
  S.wackel = 0; S.effekte = S.effekte.filter((e) => e.art === 'ansage');
  blattZu(); $('ov-wahl').hidden = true; const info = S.info, L = info.L, hf = info.hf; let st = 0, bits = 0, extra = [];
  if (S.beute.bits) bitsDazu(S.beute.bits);
  if (S.geladen) { stat('strom', Math.round(S.geladen)); S.geladen = 0; }
  if (sieg) {
    stat('siege'); const q = S.hp / S.hpMax; st = q >= 0.7 ? 3 : q >= 0.35 ? 2 : 1;
    if (hf != null) { const erst = !SP.herausf[hf]; stat('hf'); erfolg('haerte'); SP.herausf[hf] = 1;
      bits = erst ? 400 * (hf + 1) : 120 * (hf + 1); const it = neuesItem(erst ? (hf >= 1 ? 3 : 2) : Math.max(1, rollRar(1)));
      extra.push({ it, t: 'Belohnung' }); }
    else { const erst = !SP.sterne[L]; bits = Math.round((25 + L * 6 + st * 10) * info.wellen / 10 * (erst ? 1 : 0.35));
      SP.sterne[L] = Math.max(SP.sterne[L] || 0, st); if (L >= SP.frei && L < MAXLV) SP.frei = L + 1;
      if (L % 5 === 0 && !SP.garantie[L]) { SP.garantie[L] = 1; const r = L >= 25 ? 3 : L >= 15 ? 2 : 1; const it = neuesItem(r); bits += 20 * L;
        extra.push({ it, t: 'Garantiert' }); }
      if (L === MAXLV) erfolg('kapitel'); }
    erfolg('erster'); if (!S.schaden) erfolg('fehlerfrei'); if (S.maxTuerme <= 3) erfolg('sparfuchs'); if (!S.faehigGenutzt) erfolg('handbetrieb'); if (S.tempo3 && SP.opt.tempo >= 3) erfolg('zeitraffer');
    ton('sieg');
  } else { stat('niederlagen'); bits = (S.welle - 1) * 4 + Math.floor(S.kills / 8); ton('niederlage'); vib([100, 50, 100]); }
  if (sieg && kontoWert('bitsPlus')) bits = Math.round(bits * (1 + kontoWert('bitsPlus') / 100));
  if (sieg) kontoEP(L * 5);
  bitsDazu(bits); speichern();
  $('ende-et').textContent = (hf != null ? 'HÄRTETEST ' + (hf + 1) : 'LEVEL ' + L) + (sieg ? ' GESCHAFFT' : ' VERLOREN');
  $('ende-t').textContent = sieg ? (st === 3 ? 'Fehlerfrei kompiliert.' : 'Geschafft.') : 'Bluescreen.';
  $('ende-sterne').innerHTML = sieg ? sterneHtml(st) : '';
  $('ende-sterne').hidden = !sieg; $('ov-ende').classList.toggle('verloren', !sieg);
  $('ende-bits').innerHTML = `<i class="sym">${svg('sym_bits', 26)}</i>+${(bits + S.beute.bits).toLocaleString('de-DE')} Bits`;
  const beute = S.beute.items.map((it) => ({ it, t: '' })).concat(extra);
  $('ende-p').innerHTML = (sieg ? `<span class="ende-stat"><b>${S.kills}</b> Bugs besiegt</span><span class="ende-stat"><b>${S.stufe}</b> Stufe erreicht</span>`
    : `<span class="ende-stat"><b>${S.welle} / ${info.wellen}</b> Wellen</span><span class="ende-stat"><b>${S.kills}</b> Bugs besiegt</span>`) +
    (beute.length ? `<span class="beute-titel etikett">BEUTE</span><span class="beute">${beute.map(({ it, t }) => `<span class="beute-teil r${it.r}"><span class="ico">${svg('item_' + it.slot + '_' + it.set, 26)}</span><span><b>${esc(itemName(it))}</b><i>${t ? t + ' | ' : ''}${RAR[it.r].n}</i></span></span>`).join('')}</span>` : '');
  /* Sieg: „Weiter“ startet direkt das nächste Level (nach Level 30 den nächsten offenen Härtetest). */
  const htFrei = (i) => SP.frei > (i + 1) * 10 || SP.sterne[(i + 1) * 10];
  let ziel = null;
  if (sieg && hf == null && L < MAXLV) ziel = { info: levelInfo(L + 1), t: 'Weiter | Level ' + (L + 1), lv: L + 1 };
  else if (sieg) { const i = [0, 1, 2].find((n) => htFrei(n) && !SP.herausf[n]); if (i != null) ziel = { info: levelInfo(null, i), t: 'Weiter | Härtetest ' + (i + 1) }; }
  $('ende-weiter').hidden = !ziel; if (ziel) $('ende-weiter').textContent = ziel.t;
  $('ende-weiter').onclick = () => { if (!ziel) return; $('ov-ende').hidden = true; if (ziel.lv) gewLv = ziel.lv; levelSicher(ziel.info); };
  $('ende-nochmal').className = sieg ? 'knopf2' : 'knopf'; $('ende-nochmal').textContent = sieg ? 'Nochmal' : 'Nochmal versuchen';
  $('ende-nochmal').onclick = () => { $('ov-ende').hidden = true; levelSicher(levelInfo(L, hf)); };
  $('ende-menue').className = sieg && !ziel ? 'knopf' : 'knopf2'; $('ende-menue').textContent = 'Menü';
  $('ende-menue').hidden = false; $('ende-menue').onclick = () => { $('ov-ende').hidden = true; S = null; gewLv = Math.min(L + (sieg ? 1 : 0), SP.frei, MAXLV); menueZeigen(); };
  $('ov-ende').hidden = false; meldungZeigen();
}
function levelVerlassen() { if (S && S.beute.bits) bitsDazu(S.beute.bits); stat('niederlagen'); S = null; speichern(); menueZeigen(); }

/* ---------- Bedienung im Level ---------- */
function blattZu() { if (S) S.hover = null; if (S && S.bauWahl) { S.bauWahl = null; setTimeout(leisteZeigen); } $('blatt-bau').hidden = true; $('blatt-turm').hidden = true; $('schnell').hidden = true; infoAuf = false; if (S) { S.pad = null; S.bauWahl = null; S.schiebe = null; } }
for (const b of document.querySelectorAll('[data-zu]')) b.onclick = blattZu;
function feldPunkt(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / Z, y: (e.clientY - r.top) / Z, drin: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom }; }
cv.addEventListener('pointerdown', (e) => {
  if (!S || S.ende) return; const { x, y } = feldPunkt(e), i = padBei(x, y);
  if (x > 0.3 && x < 1.6 && y > 13.4 && y < 14.7) { kaffeeTrinken(); return; }
  if (S.schiebe != null) { if (i >= 0 && i !== S.schiebe) verschieben(S.schiebe, i); else blattZu(); return; }
  if (i >= 0 && S.tuerme.has(i)) { S.bauWahl = null; S.pad = i; ton('klick'); leisteZeigen(); turmBlatt(); return; }
  if (i >= 0 && S.bauWahl) { bauen(S.bauWahl, i); return; }
  blattZu(); leisteZeigen();
});
cv.addEventListener('pointermove', (e) => { if (!S || e.pointerType !== 'mouse' || zug) return; const { x, y } = feldPunkt(e); S.hover = S.bauWahl ? { x: Math.floor(x), y: Math.floor(y), i: padBei(x, y) } : null; });
cv.addEventListener('pointerleave', () => { if (S && !zug) S.hover = null; });

/* ---------- Turmleiste: ziehen oder antippen ---------- */
function leisteZeigen() { if (!S) return; const n = $('turmleiste'); n.innerHTML = '';
  for (const id in TUERME) { const t = TUERME[id], frei = turmFrei(id), b = document.createElement('button');
    b.className = 'leiste-turm' + (S.bauWahl === id ? ' gewaehlt' : '') + (frei ? '' : ' gesperrt'); b.dataset.t = id;
    const lv = tlv(id), stufe = frei && (lv > 1 || istEvo(id)) ? `<i class="lv${istEvo(id) ? ' evo' : ''}">${istEvo(id) ? 'EVO' : lv}</i>` : '';
    b.innerHTML = `${svg('turm_' + id, 40)}${stufe}<span class="k">${frei ? '<i class="sym">' + svg('sym_strom', 12) + '</i>' + kosten(id) : 'St. ' + turmAb(id)}</span>`;
    b.setAttribute('aria-label', frei ? t.n + ', Stufe ' + lv + ', ' + kosten(id) + ' Strom. Auf ein Feld ziehen oder antippen.' : t.n + ', ab Spielerstufe ' + turmAb(id));
    b.title = frei ? t.n + ' | ' + t.info : t.n + ' | ab Spielerstufe ' + turmAb(id);
    if (frei) b.addEventListener('pointerdown', (e) => zugStart(e, id));
    n.appendChild(b); }
  leisteStrom(); bauTipp(); }
function leisteStrom() { if (!S) return; for (const b of $('turmleiste').children) { if (b.classList.contains('gesperrt')) continue; b.classList.toggle('zu-teuer', S.strom < kosten(b.dataset.t)); } }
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
let zug = null;
function zugStart(e, id) {
  if (!S || S.ende) return; e.preventDefault();
  /* Mit dem Finger liegt der Turm etwas über dem Finger (sonst verdeckt), mit der Maus direkt am Zeiger */
  zug = { id, sx: e.clientX, sy: e.clientY, aktiv: false, geist: null, off: e.pointerType === 'mouse' ? 0 : Math.round(Z * 0.8) };
  document.addEventListener('pointermove', zugBewegen); document.addEventListener('pointerup', zugEnde); document.addEventListener('pointercancel', zugAbbruch);
}
function zugBewegen(e) { if (!zug) return;
  if (!zug.aktiv) { if (Math.hypot(e.clientX - zug.sx, e.clientY - zug.sy) < 8) return;
    zug.aktiv = true; S.bauWahl = zug.id; S.pad = null; $('schnell').hidden = true; $('blatt-turm').hidden = true;
    const gst = document.createElement('div'); gst.className = 'geist'; gst.innerHTML = svg('turm_' + zug.id, Math.round(Z * 0.95)); document.body.appendChild(gst); zug.geist = gst; leisteZeigen(); }
  const r = cv.getBoundingClientRect(), px = e.clientX, py = e.clientY - zug.off, x = (px - r.left) / Z, y = (py - r.top) / Z, gh = Z * 0.95 / 2;
  S.hover = x >= 0 && x < W && y >= 0 && y < 12 ? { x: Math.floor(x), y: Math.floor(y), i: padBei(x, y) } : null;
  /* Über einem freien Bauplatz rastet der Turm sanft auf der Feldmitte ein, sonst folgt er dem Zeiger */
  const frei = S.hover && S.hover.i >= 0 && !S.tuerme.has(S.hover.i);
  const gx = frei ? r.left + (S.hover.x + 0.5) * Z : px, gy = frei ? r.top + (S.hover.y + 0.5) * Z : py;
  zug.geist.classList.toggle('rastet', !!frei);
  zug.geist.style.transform = `translate(${gx - gh}px, ${gy - gh}px)`; }
function zugEnde() { if (!zug) return; const z = zug; zugAufraeumen();
  if (!z.aktiv) { S.bauWahl = S.bauWahl === z.id ? null : z.id; S.pad = null; $('schnell').hidden = true; ton('klick'); leisteZeigen(); return; }
  const h = S.hover; S.hover = null;
  if (h && h.i >= 0 && !S.tuerme.has(h.i)) bauen(z.id, h.i); else { S.bauWahl = null; leisteZeigen(); } }
function zugAbbruch() { if (zug && S) { S.hover = null; S.bauWahl = null; } zugAufraeumen(); leisteZeigen(); }
function zugAufraeumen() { if (zug && zug.geist) zug.geist.remove(); zug = null;
  document.removeEventListener('pointermove', zugBewegen); document.removeEventListener('pointerup', zugEnde); document.removeEventListener('pointercancel', zugAbbruch); }
function bauen(id, i) { const k = kosten(id);
  if (S.strom < k) { S.effekte.push({ x: PADS[i].x + 0.5, y: PADS[i].y + 0.3, t: 0.9, art: 'text', text: 'Zu wenig Strom' }); ton('treffer'); return; }
  S.strom -= k; S.verbaut += k; if (S.verbaut >= 42) erfolg('g42');
  S.tuerme.set(i, { a: id, p: i, cd: 0 }); S.maxTuerme = Math.max(S.maxTuerme, S.tuerme.size); SP.gesehen.tuerme[id] = 1; stat('gebaut');
  S.effekte.push({ x: PADS[i].x + 0.5, y: PADS[i].y + 0.5, t: 0.3, art: 'bau' }); partikel(PADS[i].x + 0.5, PADS[i].y + 0.5, 8, F.erfolg, 2); ton('bau');
  S.bauWahl = null; S.hover = null; S.pad = i; leisteZeigen(); turmBlatt(); anzeige(); }

/* ---------- Vollbild ---------- */
function vollbild(an) {
  const el = document.documentElement;
  try { if (an && SP.opt.vollbild !== false && !document.fullscreenElement && el.requestFullscreen && matchMedia('(pointer: coarse)').matches) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch (e) {} }
$('vollbild').onclick = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} };
document.addEventListener('fullscreenchange', () => { $('vollbild').setAttribute('aria-pressed', !!document.fullscreenElement); setTimeout(() => { if (!$('spiel').hidden) groesse(); }, 120); });
function kaffeeTrinken() {
  if (!S.kaffee || S.hp >= S.hpMax) { S.effekte.push({ x: 1, y: 13.3, t: 0.9, art: 'text', text: S.kaffee ? 'Festung ist voll' : 'Kein Kaffee' }); return; }
  S.kaffee--; const plus = Math.round(S.hpMax * S.kaffeeHeil); S.hp = Math.min(S.hpMax, S.hp + plus);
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
    if (!turmFrei(id)) { b.disabled = true; b.className = 'gesperrt-turm'; b.innerHTML = `<span class="ico blur">${svg('turm_' + id, 38)}</span><span class="n">${t.n}</span><span class="k">ab St. ${turmAb(id)}</span>`;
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
  q.hidden = false; const qb = q.offsetWidth / 2 || 90; q.style.left = (cv.offsetLeft + Math.min(W * Z - qb - 2, Math.max(qb + 2, (p.x + 0.5) * Z))) + 'px';
  const oben = p.y > 1.5; q.style.top = (cv.offsetTop + (oben ? p.y * Z - 6 : (p.y + 1) * Z + 6)) + 'px'; q.classList.toggle('unter', !oben);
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
$('t-weg').onclick = () => { const t = S.tuerme.get(S.pad); if (!t) return; S.strom = Math.min(stromMax(), S.strom + verkaufWert(t)); S.tuerme.delete(S.pad); stat('verkauft'); blattZu(); anzeige(); };
$('start').onclick = starteWelle;
function autoZeigen() { $('auto').setAttribute('aria-pressed', !!SP.opt.auto); }
$('auto').onclick = () => { SP.opt.auto = !SP.opt.auto; autoZeigen(); speichern(); ton('klick'); if (SP.opt.auto && S && !S.laeuft && S.welle > 1) S.autoT = 1; };
autoZeigen();
$('pause').onclick = () => { S.pause = true; $('ov-pause').hidden = false; };
$('weiter').onclick = () => { S.pause = false; $('ov-pause').hidden = true; };
$('aufgeben').onclick = () => { $('ov-pause').hidden = true; levelVerlassen(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && S && S.laeuft && !S.ende) { S.pause = true; $('ov-pause').hidden = false; } if (document.hidden) speichern(); });

/* ---------- Zeichnen ---------- */
function zeichneBug(b) {
  const gg = GEGNER[b.id], s = b.gr * Z * 2, bob = b.art === 'luft' ? Math.sin(b.phase) * 2 : Math.abs(Math.sin(b.phase * 0.8)) * -1.5;
  const x0 = b.x * Z - s / 2, y0 = b.y * Z - s / 2 + bob;
  if (b.unten) { g.globalAlpha = 0.55; for (let i = 0; i < 3; i++) kreis(g, x0 + s * (0.25 + i * 0.25), y0 + s * 0.75, s * 0.12, F.nebentext); g.globalAlpha = 1; return; }
  if (b.lahm > 0 || b.stop > 0 || S.held.frost > 0) rr(g, x0 - 3, y0 - 3, s + 6, s + 6, s * 0.3, F.eisblau);
  if (b.giftT > 0) rr(g, x0 - 3, y0 - 3, s + 6, s + 6, s * 0.3, null, F.erfolg, 2);
  bild(g, gg.bild, x0, y0, s, false, b.treffT > 0 ? F.linie : null, GEGNER_FARBE[b.id]);
  if (b.schild > 0) rr(g, x0 - 4, y0 - 4, s + 8, s + 8, s * 0.3, null, F.text, 2);
  if (b.hp < b.max) { const bw = Math.max(s, Z * 0.5), bx = b.x * Z - bw / 2;
    rr(g, bx, y0 - 8, bw, 4, 2, F.linie); rr(g, bx, y0 - 8, bw * Math.max(0, b.hpAnz / b.max), 4, 2, gg.boss ? F.akzent : F.fehler); }
}
function zeichneFestung() {
  const h = S.held, muster = [1, 0, 1, 1];
  /* Mauer aus Bits */
  for (let i = 0; i < W * 2; i++) rr(g, i * Z / 2 + 2, WAND * Z, Z / 2 - 4, Z * 0.36, 3, muster[i % 4] ? F.text : F.akzent);
  /* Schreibtisch */
  rr(g, 0, (WAND + 0.5) * Z, W * Z, (H - WAND - 0.5) * Z + 12, 12, F.flaeche, F.linie, 1);
  const q = Math.max(0, S.hp / S.hpMax); rr(g, Z * 0.4, (WAND + 0.68) * Z, W * Z - Z * 0.8, 7, 4, F.linie); rr(g, Z * 0.4, (WAND + 0.68) * Z, (W * Z - Z * 0.8) * q, 7, 4, q > 0.35 ? F.erfolg : F.fehler);
  if (h.schild > 0) rr(g, 2, (WAND - 0.15) * Z, W * Z - 4, Z * 0.66, 8, null, F.akzent, 3);
  /* Monitor rechts hinten mit Code */
  const mx = 5.25 * Z, my = 13.0 * Z, mw = 3.1 * Z, mh = 1.55 * Z;
  rr(g, mx, my, mw, mh, 8, F.text); rr(g, mx + Z * 0.12, my + Z * 0.12, mw - Z * 0.24, mh - Z * 0.24, 5, S.frierT > 0 ? F.lavendel : F.eisblau);
  const zeilen = [[0.2, 1.1, 'text'], [0.4, 1.6, 'akzent'], [0.4, 0.9, 'text'], [0.2, 1.3, 'nebentext'], [0.6, 1.0, 'akzent']];
  const scroll = reduziert ? 0 : Math.floor(S.t * 2) % zeilen.length;
  for (let i = 0; i < 4; i++) { const zl = zeilen[(i + scroll) % zeilen.length]; rr(g, mx + Z * (0.25 + zl[0]), my + Z * (0.28 + i * 0.27), Z * zl[1], Z * 0.12, 3, F[zl[2]]); }
  if (!reduziert && S.t % 1 < 0.55) g.fillStyle = F.akzent, g.fillRect(mx + Z * 2.3, my + Z * 1.1, Z * 0.25, Z * 0.1);
  rr(g, mx + mw / 2 - Z * 0.15, my + mh, Z * 0.3, Z * 0.2, 2, F.text); rr(g, mx + mw / 2 - Z * 0.6, my + mh + Z * 0.18, Z * 1.2, Z * 0.12, 3, F.text);
  /* Kaffeetasse links */
  const kx = 0.5 * Z, ky = 13.6 * Z; if (svgFertig('sym_kaffee')) g.drawImage(IMG.sym_kaffee, kx - Z * 0.05, ky - Z * 0.05, Z * 0.85, Z * 0.85);
  if (!reduziert) { g.globalAlpha = 0.5; for (let i = 0; i < 2; i++) { const d = (S.t * 0.6 + i * 0.5) % 1; kreis(g, kx + Z * (0.2 + i * 0.2) + Math.sin(d * 6) * 2, ky - d * Z * 0.6, 2.5 * (1 - d), F.nebentext); } g.globalAlpha = 1; }
  for (let i = 0; i < S.kaffeeMax; i++) kreis(g, kx + Z * (0.1 + i * 0.22), ky + Z * 0.85, Z * 0.07, i < S.kaffee ? F.akzent : F.linie);
  if (S.kaffee && S.hp < S.hpMax * 0.6 && !reduziert) { g.globalAlpha = 0.5 + 0.5 * Math.sin(S.t * 6); rr(g, kx - 5, ky - 5, Z * 0.95, Z * 0.75, 8, null, F.akzent, 2); g.globalAlpha = 1; }
  /* Strom neben der Kaffeetasse: Symbol, Wert und Ladebalken */
  { const sx = 1.5 * Z, sy = 13.05 * Z, bw = 1.75 * Z, bh = 1.52 * Z, m = stromMax(), q = Math.min(1, S.strom / m), voll = S.strom >= m;
    rr(g, sx, sy, bw, bh, Z * 0.18, F.grund, voll ? F.erfolg : F.linie, voll ? 2.5 : 1);
    const lade = S.laeuft && !voll && !reduziert ? 0.75 + 0.25 * Math.sin(S.t * 6) : 1;
    g.globalAlpha = lade; if (svgFertig('sym_strom')) g.drawImage(IMG.sym_strom, sx + Z * 0.08, sy + Z * 0.08, Z * 0.48, Z * 0.48); g.globalAlpha = 1;
    text(Math.floor(S.strom) + '/' + m, sx + Z * 1.13, sy + Z * 0.46, Math.round(Z * 0.32), F.text, true);
    const lx = sx + Z * 0.1, lw = bw - Z * 0.2, ly = sy + Z * 0.66;
    /* Gesamtstand */
    rr(g, lx, ly, lw, Z * 0.18, Z * 0.09, F.linie); if (q > 0) rr(g, lx, ly, Math.max(Z * 0.18, lw * q), Z * 0.18, Z * 0.09, voll ? F.erfolg : GP.gelb);
    /* nächste volle Einheit: Anteil der angefangenen Einheit */
    const teil = voll ? 1 : S.strom % 1, ny = sy + Z * 1.02;
    rr(g, lx, ny, lw, Z * 0.14, Z * 0.07, F.linie); if (teil > 0) rr(g, lx, ny, Math.max(Z * 0.14, lw * teil), Z * 0.14, Z * 0.07, voll ? F.erfolg : GP.blau);
    const rest = voll ? 'voll' : S.laeuft ? '+1 in ' + Math.max(0, (1 - teil) / stromRate()).toFixed(1).replace('.', ',') + ' s' : 'lädt in Welle';
    text(rest, sx + bw / 2, ny + Z * 0.34, Math.round(Z * 0.2), F.nebentext, false, 600); }
  /* Held groß vor der Tastatur */
  const hs = 1.45 * Z, hx = HELD_X * Z - hs / 2, hy = 12.85 * Z + (reduziert ? 0 : Math.sin(S.t * 3) * 1.5) - (h.schuss > 0 ? 2 : 0);
  if (h.turbo > 0 || h.sudo > 0 || h.frost > 0) { g.globalAlpha = 0.35 + 0.2 * Math.sin(S.t * 10); kreis(g, HELD_X * Z, hy + hs / 2, hs * 0.72, F.akzent); g.globalAlpha = 1; }
  heldMalen(g, h.id, hx, hy, hs, !reduziert && S.t % 3.2 > 3.02);
  /* Tastatur vor dem Helden */
  const tx = 3.3 * Z, ty = 14.25 * Z, tw = 2.4 * Z, th = 0.5 * Z; rr(g, tx, ty, tw, th, 6, F.text);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const tipp = !reduziert && S.laeuft && ((Math.floor(S.t * 8) + i * 3 + r) % 11 === 0);
    rr(g, tx + Z * 0.14 + i * Z * 0.24, ty + Z * 0.08 + r * Z * 0.2 + (tipp ? 1 : 0), Z * 0.18, Z * 0.13, 2, tipp ? F.akzent : F.flaeche); }
}
function text(t, x, y, gr, f, mono, w) { g.fillStyle = f; g.font = `${w || 700} ${gr}px ${mono ? '"JetBrains Mono", Consolas, monospace' : 'Lexend, "Segoe UI", Arial, sans-serif'}`; g.textAlign = 'center'; g.fillText(t, x, y); }
function zeichnen() {
  if (!S) return; const bg = [F.eisblau, F.lavendel, F.aprikose][S.info.kap];
  g.save(); if (S.wackel > 0 && !S.ende && !reduziert) g.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
  g.fillStyle = F.grund; g.fillRect(-4, -4, W * Z + 8, H * Z + 8);
  if (S.terrain) g.drawImage(S.terrain, 0, 0, W * Z, 13 * Z);
  /* freie Felder hervorheben, wenn gebaut oder verschoben wird */
  if (S.bauWahl || S.schiebe != null) { g.globalAlpha = 0.5 + 0.2 * Math.sin(S.t * 5);
    PADS.forEach((p, i) => { if (S.tuerme.has(i)) return; rr(g, p.x * Z + 3, p.y * Z + 3, Z - 6, Z - 6, Z * 0.16, null, F.akzent, 1.5); }); g.globalAlpha = 1; }
  if (S.hover) { const h = S.hover, ok = h.i >= 0 && !S.tuerme.has(h.i);
    rr(g, h.x * Z + 2, h.y * Z + 2, Z - 4, Z - 4, Z * 0.16, ok ? 'rgba(63,185,132,.35)' : 'rgba(224,86,107,.35)', ok ? GP.gruen : GP.rot, 2.5); }
  /* Reichweite: ausgewählter Turm oder Bauvorschau */
  let rwT = S.pad != null && S.tuerme.get(S.pad); let rwP = rwT ? PADS[rwT.p] : null, rw = rwT && TUERME[rwT.a].rw ? turmWerte(rwT).rw : 0;
  if (!rwT && S.bauWahl && S.hover && S.hover.i >= 0) { rwP = { x: S.hover.x, y: S.hover.y }; rw = turmWerte({ a: S.bauWahl, lv: 1 }).rw; }
  if (rwP && rw >= GANZE_KARTE) { g.globalAlpha = 0.07; g.fillStyle = F.akzent; g.fillRect(0, 0, W * Z, WAND * Z); g.globalAlpha = 1; }
  else if (rwP && rw) { g.globalAlpha = 0.12; kreis(g, (rwP.x + 0.5) * Z, (rwP.y + 0.5) * Z, rw * Z, F.akzent); g.globalAlpha = 1;
    g.strokeStyle = F.akzent; g.setLineDash([5, 5]); g.lineWidth = 1.5; g.beginPath(); g.arc((rwP.x + 0.5) * Z, (rwP.y + 0.5) * Z, rw * Z, 0, 7); g.stroke(); g.setLineDash([]); }
  for (const f of S.feuer) { g.globalAlpha = Math.min(0.8, f.t * 0.5); kreis(g, f.x * Z, f.y * Z, 0.65 * Z, F.aprikose); g.globalAlpha = 1; }
  for (const t of S.tuerme.values()) { const p = PADS[t.p], ts = Z * 0.9;
    /* Drehung: zielende Türme schauen zum Ziel, Frost dreht sich langsam, der Generator läuft während der Wellen schneller */
    const winkel = t.a === 'frost' ? (reduziert ? 0 : S.t * 0.5) : t.a === 'mine' ? (reduziert ? 0 : t.dreh || 0) : t.a === 'blitz' ? 0 : t.w || 0;
    zeichneTurm(g, t.a, (p.x + 0.5) * Z, (p.y + 0.5) * Z, ts, tlv(t.a), { eis: S.frierT > 0, rueckQ: (t.rueck || 0) / 0.12, winkel, strahlt: !!t.strahl, evo: istEvo(t.a), zeit: S.t });
    if (buchFuer(t.a) && svgFertig('sym_buch')) g.drawImage(IMG.sym_buch, p.x * Z + Z * 0.66, p.y * Z - Z * 0.02, Z * 0.34, Z * 0.34);
    if (S.pad === t.p || S.schiebe === t.p) rr(g, p.x * Z + 1, p.y * Z + 1, Z - 2, Z - 2, Z * 0.25, null, F.akzent, 2.5);
    if (t.strahl) for (const z of t.strahl) { if (z.hp <= 0) continue; g.strokeStyle = istEvo('laser') ? GP.orange : F.akzent; g.lineCap = 'round'; g.lineWidth = spezAktiv(t) ? 5 : 3; g.globalAlpha = 0.85;
      g.beginPath(); g.moveTo((p.x + 0.5 + Math.sin(t.w || 0) * 0.4) * Z, (p.y + 0.5 - Math.cos(t.w || 0) * 0.4) * Z); g.lineTo(z.x * Z, z.y * Z); g.stroke(); g.globalAlpha = 1; g.lineCap = 'butt'; } }
  for (const b of S.bugs) if (b.art !== 'luft') zeichneBug(b);
  for (const b of S.bugs) if (b.art === 'luft') zeichneBug(b);
  for (const s of S.schuesse) { const r = s.a === 'kanone' ? Z * 0.13 : s.held ? Z * 0.1 : Z * 0.075, f = s.frost ? F.eisblau : s.a === 'kanone' ? F.text : F.akzent;
    s.spur.forEach(([x, y], i) => { g.globalAlpha = (i + 1) / 10; kreis(g, x * Z, y * Z, r * (0.5 + i * 0.1), f); }); g.globalAlpha = 1;
    kreis(g, s.x * Z, s.y * Z, r, f); if (s.frost) { g.strokeStyle = F.text; g.lineWidth = 1; g.beginPath(); g.arc(s.x * Z, s.y * Z, r, 0, 7); g.stroke(); } }
  for (const p of S.partikel) { g.globalAlpha = Math.min(1, p.t * 2); kreis(g, p.x * Z, p.y * Z, p.gr * Z, p.f); } g.globalAlpha = 1;
  zeichneFestung();
  for (const e of S.effekte) {
    if (e.art === 'boom') { const k = 1 - e.t / 0.8, r = (e.r || 0.5) * Z * (0.3 + k); g.globalAlpha = e.t * 1.5; g.strokeStyle = F.akzent; g.lineWidth = 3; g.beginPath(); g.arc(e.x * Z, e.y * Z, r, 0, 7); g.stroke(); g.globalAlpha = 1; }
    if (e.art === 'blitz') { g.strokeStyle = F.akzent; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(e.x * Z, e.y * Z);
      g.lineTo((e.x * 2 + e.x2) / 3 * Z + 5, (e.y * 2 + e.y2) / 3 * Z - 4); g.lineTo((e.x + e.x2 * 2) / 3 * Z - 5, (e.y + e.y2 * 2) / 3 * Z + 4); g.lineTo(e.x2 * Z, e.y2 * Z); g.stroke(); }
    if (e.art === 'eis') { g.fillStyle = GP.tuerkis; g.globalAlpha = reduziert ? 0.15 : e.t * 0.45; g.fillRect(0, 0, W * Z, WAND * Z); g.globalAlpha = 1; }
    if (e.art === 'text') { g.globalAlpha = Math.min(1, e.t * 2); text(e.text, e.x * Z, (e.y - (1 - e.t) * 0.6) * Z, Math.round(Z * 0.34), F.akzent); g.globalAlpha = 1; }
    if (e.art === 'treffer') { g.globalAlpha = Math.min(1, e.t * 2); kreis(g, e.x * Z, WAND * Z + Z * 0.2, Z * 0.35, F.fehler); g.globalAlpha = 1; }
    if (e.art === 'bau') { const r = Z * 0.55 * (1 + (0.3 - e.t)); g.globalAlpha = e.t * 3; rr(g, e.x * Z - r, e.y * Z - r, r * 2, r * 2, r * 0.4, null, F.erfolg, 2.5); g.globalAlpha = 1; }
    if (e.art === 'licht' && !reduziert) { g.fillStyle = F.akzent; g.globalAlpha = e.t * 0.2; g.fillRect(0, 0, W * Z, H * Z); g.globalAlpha = 1; }
    if (e.art === 'blau' && !reduziert) { g.fillStyle = F.eisblau; g.globalAlpha = e.t * 0.7; g.fillRect(0, 0, W * Z, H * Z); g.globalAlpha = 1; }
    if (e.art === 'ansage') { const a = Math.min(1, e.t * 2, (1.8 - e.t) * 4); g.globalAlpha = a; rr(g, Z * 0.5, H * Z * 0.36, W * Z - Z, Z * 1.1, Z * 0.55, e.hell ? F.flaeche : F.text, e.hell ? F.akzent : null, 2);
      text(e.text, W * Z / 2, H * Z * 0.36 + Z * 0.7, Math.round(Z * (e.text.length > 24 ? 0.32 : 0.42)), e.hell ? F.text : F.grund, true); g.globalAlpha = 1; }
  }
  /* Einstiegshinweise nur in den ersten Leveln, danach ist das Prinzip klar */
  const einstieg = S.info.hf == null && S.info.L <= HINWEIS_BIS_LEVEL && !S.laeuft && !S.ende && !S.tuerme.size;
  if (einstieg && S.strom < 3) { text('Welle starten: Strom lädt während der Welle.', W * Z / 2, Z * 1.5, Math.round(Z * 0.34), F.nebentext, false, 600); text('Dann Türme aus der Leiste aufs Feld ziehen.', W * Z / 2, Z * 2.05, Math.round(Z * 0.26), F.nebentext, false, 400); }
  else if (einstieg) { text('Turm aus der Leiste unten auf ein Feld ziehen.', W * Z / 2, Z * 1.5, Math.round(Z * 0.34), F.nebentext, false, 600); text('Kaffeetasse antippen: heilt die Festung.', W * Z / 2, Z * 2.05, Math.round(Z * 0.26), F.nebentext, false, 400); }
  g.restore();
}

/* ---------- Tastenkürzel (Desktop) ---------- */
document.addEventListener('keydown', (e) => {
  if (!S || $('spiel').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (!$('ov-wahl').hidden) { const n = +k; if (n >= 1 && n <= 4) { const b = $('wahl').children[n - 1]; if (b && b.classList.contains('karte-wahl')) { e.preventDefault(); b.click(); } }
    else if (k === 'escape' || k === 'l') { e.preventDefault(); $('wahl-spaeter').click(); } return; }
  if (!$('ov-hilfe').hidden) { if (k === 'escape' || k === '?' || k === 'h' || k === 'enter') { e.preventDefault(); $('hilfe-zu').click(); } return; }
  if (!$('ov-pause').hidden) { if (k === 'escape' || k === 'p') { e.preventDefault(); $('weiter').click(); } return; }
  if (!$('ov-ende').hidden && $('ov-meldung').hidden && (k === 'enter' || k === ' ')) { e.preventDefault(); ($('ende-weiter').hidden ? $('ende-nochmal') : $('ende-weiter')).click(); return; }
  if (!$('ov-ende').hidden || !$('ov-meldung').hidden) return;
  if (k === ' ') { e.preventDefault(); starteWelle(); }
  else if (k === 'f') faehigkeit();
  else if (k === 'k') kaffeeTrinken();
  else if (k === 'a') $('auto').click();
  else if (k === 'l') aufstiegZeigen();
  else if (+k >= 1 && +k <= MAX_TEMPO) { SP.opt.tempo = +k; if (+k < 3) S.tempo3 = false; tempoZeigen(); speichern(); }
  else if (k === 'p') $('pause').click();
  else if (k === 'v' && S.tuerme.has(S.pad)) $('t-schieb').click();
  else if ((k === 'delete' || k === 'backspace') && S.tuerme.has(S.pad)) $('t-weg').click();
  else if (k === 'h' || k === '?') $('hilfe').click();
  else if (k === 'escape') { if (!$('blatt-bau').hidden || !$('blatt-turm').hidden || S.schiebe != null) blattZu(); else $('pause').click(); }
});

$('hilfe').onclick = () => { if (S) S.pause = true; $('ov-hilfe').hidden = false; };
$('hilfe-zu').onclick = () => { $('ov-hilfe').hidden = true; if (S && $('ov-pause').hidden) S.pause = false; };
