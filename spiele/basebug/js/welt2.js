/* BaseBug | Ab der 2. Welt: Gelände, Wetter je Welle, Nachbar-Synergien, Elite-Bugs. Dazu die Leistungsbremse für langsame Geräte.
   Werte stehen in daten.js (FEATURE_AB, GELAENDE, WETTER, NACHBAR, ELITE). */
'use strict';
/* Ist ein Merkmal im laufenden Level aktiv? Härtetests und Stresstest haben alles von Anfang an. */
function featAktiv(f) { if (!S || !S.info) return false; const i = S.info;
  if (i.hf != null || i.endlos) return true; return (i.L || 1) >= FEATURE_AB[f]; }
/* Einführungslevel eines Merkmals: reguläres Level, genau ab-Level, noch nie geschafft */
const introLevel = () => S && S.info.hf == null && !S.info.endlos && !S.info.herausf && !S.info.event && !SP.sterne[S.info.L]
  ? Object.keys(FEATURE_AB).find((f) => FEATURE_AB[f] === S.info.L) : null;
/* Der erste Aufstieg im Einführungslevel bringt sicher die passende Karte */
function introKarte(out, ids) { const f = introLevel(); if (!f || S.introKarte || !out.length) return;
  const u = UPGRADES.find((x) => x.feat === f); if (!u || ids.has(u.id)) { S.introKarte = true; return; }
  out[out.length - 1] = { ...u, key: u.id, w: 1, r: 1, wert: u.v[1] }; ids.add(u.id); S.introKarte = true; }

/* ---------- Wetter: je Welle fest ausgewürfelt und vorher angekündigt ---------- */
const WETTER_POOL = ['klar', 'klar', 'regen', 'sturm', 'sonne'];
function wetterFuer(w) { if (!featAktiv('wetter')) return null; S.wetter = S.wetter || {};
  if (S.wetter[w]) return S.wetter[w];
  let x; if (introLevel() === 'wetter' && w <= 3) x = ['regen', 'sturm', 'sonne'][w - 1];
  else { let h = (S.info.L || 1) * 92821 + w * 68917 + (S.info.hf != null ? 7 : 0) + (S.info.endlos ? 13 : 0); h = (h ^ (h >>> 13)) * 1274126177 >>> 0; x = WETTER_POOL[h % WETTER_POOL.length]; }
  return (S.wetter[w] = x); }
const wetterJetzt = () => (S && S.laeuft ? wetterFuer(S.welle) : null);
const wetterBits = () => { const w = wetterJetzt(); return w && WETTER[w].bits ? WETTER[w].bits : 1; };
/* kleine Symbole als SVG (im Text nur Zeichen von der deutschen Tastatur) */
const WS = (p) => '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
const WETTER_SYM = { klar: '', regen: WS('<path d="M4 12a8 8 0 0 1 16 0z"/><path d="M12 12v7a2 2 0 0 0 4 0"/>'),
  sturm: WS('<path d="M3 8h11a3 3 0 1 0-3-3M3 16h15a3 3 0 1 1-3 3M3 12h8"/>'),
  sonne: WS('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>') };
function wetterChip(w) { const x = wetterFuer(w); if (!x || x === 'klar') return '';
  return `<span class="wetter-chip ${x}" title="${esc(L(WETTER[x].n) + ': ' + L(WETTER[x].t))}">${WETTER_SYM[x]} ${L(WETTER[x].n)}</span>`; }
function wetterAnsage(w) { const x = wetterFuer(w); if (!x) return; tutorial('wetter');
  if (x !== 'klar') S.effekte.push({ t: 1.8, art: 'ansage', text: L(WETTER[x].n) + ': ' + L(WETTER[x].t) }); }
/* Gelände-Hinweis beim ersten Wellenstart eines Levels mit Gelände */
function gelaendeHinweis() { if (S && S.karte && S.karte.gelaende) tutorial('gelaende'); }

/* ---------- Gelände: Sand bremst Bodentruppen, Sturm beschleunigt Flieger ---------- */
function tempoGelaende(b) { let f = 1;
  if (S.karte.gelaende && b.pfad && b.art !== 'luft' && S.karte.sand.has(Math.floor(b.x) + ',' + Math.floor(b.y))) f *= GELAENDE.sand;
  const w = wetterJetzt(); if (w && WETTER[w].luft && b.art === 'luft') f *= WETTER[w].luft;
  return f; }

/* ---------- Elite-Bugs: Krone, mehr HP, deutlich mehr Beute ---------- */
/* Elite-Bugs werden schon beim Auswürfeln der Welle festgelegt (E:id), damit die Vorschau sie zeigen kann */
function eliteMarkieren(liste, w) { if (!featAktiv('elite')) return;
  const intro = introLevel() === 'elite' && w === 1;
  for (let i = 0; i < liste.length; i++) { const id = liste[i]; if (id.includes(':') || GEGNER[id].boss || id === 'ente' || id === 'mini') continue;
    if (intro) { liste[i] = 'E:' + id; return; } if (Math.random() < ELITE.chance) liste[i] = 'E:' + id; } }
function eliteSetzen(b) { if (!b) return;
  const intro = introLevel() === 'elite' && !S.eliteIntro;
  b.elite = true; if (intro) S.eliteIntro = true; /* im Einführungslevel geschwächt: nur die normalen HP */
  else { b.hp *= ELITE.hp; b.max = b.hp; b.hpAnz = b.hp; b.atk *= ELITE.atk; }
  tutorial('elite'); }
function eliteKrone(b, x0, y0, s) {
  const kx = b.x * Z, ky = y0 - s * 0.05, kw = s * 0.44;
  g.beginPath(); g.moveTo(kx - kw / 2, ky); g.lineTo(kx - kw / 2, ky - s * 0.18); g.lineTo(kx - kw / 4, ky - s * 0.08); g.lineTo(kx, ky - s * 0.24);
  g.lineTo(kx + kw / 4, ky - s * 0.08); g.lineTo(kx + kw / 2, ky - s * 0.18); g.lineTo(kx + kw / 2, ky); g.closePath();
  g.fillStyle = '#F7C948'; g.fill(); g.strokeStyle = GP.tinte; g.lineWidth = 1.2; g.stroke();
  if (!reduziert && !LEISE) { g.globalAlpha = 0.18 + 0.08 * Math.sin(S.t * 4); kreis(g, b.x * Z, y0 + s / 2, s * 0.62, '#F7C948'); g.globalAlpha = 1; } }

/* ---------- Nachbar-Synergien ---------- */
function nachbarPruefen() { if (!S) return; const alt = new Set((S.synLinien || []).map((l) => l.id + ':' + l.a + ':' + l.b));
  const liste = [...S.tuerme.values()]; S.synLinien = [];
  for (const t of liste) { t.synAtk = 0; t.synRate = 0; }
  if (!featAktiv('synergie')) return;
  for (let i = 0; i < liste.length; i++) for (let j = i + 1; j < liste.length; j++) {
    const t = liste[i], u = liste[j], p = PADS[t.p], q = PADS[u.p]; if (!p || !q || Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) !== 1) continue;
    for (const n of NACHBAR) {
      if (n.a[1] === '*') { const gen = t.a === n.a[0] ? t : u.a === n.a[0] ? u : null, other = gen === t ? u : t;
        if (gen && other.a !== n.a[0]) { other.synRate = Math.min(30, other.synRate + n.rate); S.synLinien.push({ id: n.id, a: t.p, b: u.p }); } continue; }
      if ((t.a === n.a[0] && u.a === n.a[1]) || (t.a === n.a[1] && u.a === n.a[0])) { t.synAtk = Math.min(40, t.synAtk + n.atk); u.synAtk = Math.min(40, u.synAtk + n.atk); S.synLinien.push({ id: n.id, a: t.p, b: u.p }); } } }
  for (const l of S.synLinien) if (!alt.has(l.id + ':' + l.a + ':' + l.b)) { const n = NACHBAR.find((x) => x.id === l.id);
    S.effekte.push({ t: 1.6, art: 'ansage', text: L('Synergie: {n}!', { n: L(n.n) }), hell: true }); tutorial('synergie'); stat('synergie'); break; } }
function synergieZeichnen() { if (!S.synLinien || !S.synLinien.length) return;
  g.save(); g.lineCap = 'round';
  for (const l of S.synLinien) { const p = PADS[l.a], q = PADS[l.b]; if (!p || !q) continue;
    const x1 = (p.x + 0.5) * Z, y1 = (p.y + 0.5) * Z, x2 = (q.x + 0.5) * Z, y2 = (q.y + 0.5) * Z;
    g.globalAlpha = reduziert ? 0.6 : 0.45 + 0.25 * Math.sin(S.t * 4); g.strokeStyle = '#F7C948'; g.lineWidth = Z * 0.14;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.globalAlpha = 0.9; g.strokeStyle = '#fff'; g.lineWidth = Z * 0.04; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  g.restore(); }

/* ---------- Wetter sichtbar machen (sparsam auf langsamen Geräten) ---------- */
function wetterZeichnen() { const w = wetterJetzt(); if (!w || w === 'klar') return;
  const n = reduziert ? 0 : LEISE ? 10 : 34, hoehe = WAND * Z, breite = W * Z;
  g.save();
  if (w === 'regen') { g.fillStyle = 'rgba(60,90,140,.08)'; g.fillRect(0, 0, breite, hoehe); g.strokeStyle = 'rgba(70,110,170,.45)'; g.lineWidth = 1.5;
    for (let i = 0; i < n; i++) { const x = ((i * 97 + S.t * 220) % (breite + 40)) - 20, y = ((i * 53 + S.t * 520) % hoehe); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + 14); g.stroke(); } }
  if (w === 'sturm') { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.lineCap = 'round';
    for (let i = 0; i < n / 2; i++) { const y = (i * 71) % hoehe, x = ((i * 131 + S.t * 420) % (breite + 120)) - 60; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 6, x + 60, y); g.stroke(); } }
  if (w === 'sonne') { const r = g.createRadialGradient(0, 0, 0, 0, 0, breite * 0.9); r.addColorStop(0, 'rgba(255,214,90,.28)'); r.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = r; g.fillRect(0, 0, breite, hoehe); }
  g.restore(); }

/* ---------- Leistungsbremse: läuft das Spiel dauerhaft langsam, weniger Effekte zeichnen ---------- */
let fpsMittel = 1 / 60, fpsLangsam = 0;
function leiseMessen(roh) { if (!S || roh <= 0) return; fpsMittel = fpsMittel * 0.95 + roh * 0.05;
  if (fpsMittel > 1 / 38) { fpsLangsam += roh; if (fpsLangsam > 3 && !LEISE) LEISE = true; } else fpsLangsam = Math.max(0, fpsLangsam - roh); }
