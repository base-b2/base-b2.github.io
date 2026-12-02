/* BaseBug | Zeichnen: Bugs, Firewall mit Schreibtisch, Spielfeld und Effekte.
   Wird nach spiel.js geladen; die kleinen Zeichenhilfen (rr, kreis, bild, zeichneTurm) stehen in spiel.js. */
'use strict';
/* ---------- Zeichnen ---------- */
function zeichneBug(b) {
  const gg = GEGNER[b.id], s = b.gr * Z * 2, bob = b.art === 'luft' ? Math.sin(b.phase) * 2 : Math.abs(Math.sin(b.phase * 0.8)) * -1.5;
  const x0 = b.x * Z - s / 2, y0 = b.y * Z - s / 2 + bob;
  if (b.unten) { g.globalAlpha = 0.55; for (let i = 0; i < 3; i++) kreis(g, x0 + s * (0.25 + i * 0.25), y0 + s * 0.75, s * 0.12, F.nebentext); g.globalAlpha = 1; return; }
  if (b.tarn) g.globalAlpha = 0.22;
  if (b.levelboss) { /* Level-Boss: Krone und roter Schein */
    if (!reduziert) { g.globalAlpha = 0.25 + 0.1 * Math.sin(S.t * 5); kreis(g, b.x * Z, b.y * Z + bob, s * 0.75, F.fehler); g.globalAlpha = 1; }
    const kx = b.x * Z, ky = y0 - s * 0.12, kw = s * 0.5; g.beginPath(); g.moveTo(kx - kw / 2, ky); g.lineTo(kx - kw / 2, ky - s * 0.22); g.lineTo(kx - kw / 4, ky - s * 0.1); g.lineTo(kx, ky - s * 0.28);
    g.lineTo(kx + kw / 4, ky - s * 0.1); g.lineTo(kx + kw / 2, ky - s * 0.22); g.lineTo(kx + kw / 2, ky); g.closePath(); g.fillStyle = GP.gelb; g.fill(); g.strokeStyle = GP.tinte; g.lineWidth = 1.5; g.stroke(); }
  if (b.lahm > 0 || b.stop > 0 || S.held.frost > 0) rr(g, x0 - 3, y0 - 3, s + 6, s + 6, s * 0.3, F.eisblau);
  if (b.giftT > 0) rr(g, x0 - 3, y0 - 3, s + 6, s + 6, s * 0.3, null, b.giftQ === 'turm:pfeil' ? F.erfolg : GP.orange, 2); /* Gift grün, Brand orange */
  bild(g, gg.bild, x0, y0, s, false, b.treffT > 0 ? F.linie : null, GEGNER_FARBE[b.id]);
  if (b.schild > 0) rr(g, x0 - 4, y0 - 4, s + 8, s + 8, s * 0.3, null, F.text, 2);
  if (b.elite) eliteKrone(b, x0, y0, s);
  if (b.hp < b.max) { const bw = Math.max(s, Z * 0.5), bx = b.x * Z - bw / 2;
    rr(g, bx, y0 - 8, bw, 4, 2, F.linie); rr(g, bx, y0 - 8, bw * Math.max(0, b.hpAnz / b.max), 4, 2, gg.boss ? F.akzent : F.fehler); }
  g.globalAlpha = 1;
}
/* Lebensbalken des Level-Bosses oben über dem Feld */
function levelBossBalken() { const b = S.bugs.find((x) => x.levelboss && x.hp > 0); if (!b) return;
  const x = Z * 0.5, y = Z * 0.35, w = W * Z - Z, h = Z * 0.32, q = Math.max(0, b.hpAnz / b.max);
  rr(g, x - 2, y - Z * 0.36, w + 4, h + Z * 0.44, Z * 0.2, 'rgba(28,46,74,.82)');
  text('LEVEL-BOSS: ' + GEGNER[b.id].n, W * Z / 2, y - Z * 0.08, Math.round(Z * 0.24), '#fff', true);
  rr(g, x + Z * 0.1, y, w - Z * 0.2, h * 0.6, h * 0.3, 'rgba(255,255,255,.25)'); rr(g, x + Z * 0.1, y, (w - Z * 0.2) * q, h * 0.6, h * 0.3, F.fehler); }
/* Firewall als lodernde Feuerwand. Sie überdeckt die unterste Kartenreihe. Höhe und Ruhe der Flammen zeigen die HP,
   Treffer lassen sie aufflackern (mit Funken), bei 0 HP erlöschen sie, beim Wiederbeleben lodern sie wieder auf.
   Schild: bläulich, Heilung: grünlich. Bei „Bewegung reduzieren“ ruhig und ohne Funken. Läuft mit der echten Zeit (vt),
   damit das Feuer auch in der Pause brennt. */
/* Die Flammen liegen hinter Türmen und Bugs (Bugs an der Firewall stehen sichtbar davor), der Schreibtisch davor. */
const FLAMMEN = { n: 16, unten: WAND + 0.62, oben: WAND - 0.08, max: 0.74, funkenMax: 36 };
const FLAMMEN_FARBEN = { feuer: ['#B3263A', '#E0566B', '#F29E4C', '#F7C948', '#FFF3C4'], schild: ['#1F4FA8', '#4C8DF2', '#7FC4F5', '#CDEBFF', '#FFFFFF'], heil: ['#1F7A4A', '#3FB984', '#8FE0A8', '#D8F7C9', '#FFFFFF'] };
/* Daemon-Falle: runde Klappe mit Zähnen, schnappt im Takt (ohne Bewegung bei „Bewegung reduzieren“) */
function falleZeichnen(f) { const x = f.x * Z, y = f.y * Z, r = (f.r || 0.6) * Z, a = Math.min(1, f.t * 0.8);
  const auf = reduziert ? 0.5 : 0.5 + 0.5 * Math.abs(Math.sin(vt * 3 + f.x));
  g.save(); g.globalAlpha = a;
  g.fillStyle = 'rgba(91,63,140,.35)'; g.beginPath(); g.ellipse(x, y, r, r * 0.55, 0, 0, 7); g.fill();
  g.strokeStyle = '#5B3F8C'; g.lineWidth = Math.max(1.5, Z * 0.05); g.stroke();
  g.fillStyle = '#F4F6F9'; g.strokeStyle = '#1C2E4A'; g.lineWidth = Math.max(1, Z * 0.025);
  for (const s of [-1, 1]) { const yy = y + s * r * 0.08 * auf; g.beginPath();
    for (let i = 0; i <= 6; i++) { const xx = x - r * 0.8 + i * r * 0.267, sp = i % 2 ? yy - s * r * 0.32 : yy; if (i) g.lineTo(xx, sp); else g.moveTo(xx, sp); }
    g.closePath(); g.fill(); g.stroke(); }
  g.restore(); }
function flammenRauschen(i, t) { return 0.5 + 0.28 * Math.sin(t * 7.3 + i * 1.7) + 0.16 * Math.sin(t * 12.1 + i * 3.1) + 0.06 * Math.sin(t * 23 + i * 5.3); }
function feuerwandZeichnen() {
  const t = reduziert ? 0 : vt, dtw = Math.min(0.1, Math.max(0, t - (S.flT ?? t))); S.flT = t;
  const q = Math.max(0, Math.min(1, S.hp / S.hpMax)), ziel = S.hp > 0 ? 0.35 + 0.65 * q : 0;
  S.flamme = S.flamme == null ? ziel : reduziert ? ziel : S.flamme + (ziel - S.flamme) * Math.min(1, dtw * (ziel > S.flamme ? 2.5 : 1.6));
  S.flacker = Math.max(0, (S.flacker || 0) - dtw * 3);
  const h = S.held, art = h.schild > 0 ? 'schild' : (S.heilT || 0) > 0 ? 'heil' : 'feuer', fb = FLAMMEN_FARBEN[art]; if (S.heilT > 0) S.heilT -= dtw;
  const fl = S.flamme, unruhe = 1 + (1 - q) * 1.6, N = FLAMMEN.n, bw = W / N, yU = FLAMMEN.unten * Z;
  /* Treffer: Aufflackern und Funkenwolke an der Stelle */
  for (const e of S.effekte) if (e.art === 'treffer' && !e.gesehen) { e.gesehen = 1; S.flacker = 1; S.flX = e.x; funkenDazu(e.x, 7); }
  /* Glut-Sockel (deckt die unterste Reihe ab) */
  const sockel = g.createLinearGradient(0, (FLAMMEN.oben - 0.1) * Z, 0, yU);
  sockel.addColorStop(0, fl > 0.02 ? fb[0] + '00' : 'rgba(40,30,40,0)'); sockel.addColorStop(0.35, fl > 0.02 ? fb[0] : '#3A2E35'); sockel.addColorStop(1, fl > 0.02 ? '#6A1B2B' : '#2A2228');
  g.fillStyle = sockel; g.fillRect(0, (FLAMMEN.oben - 0.1) * Z, W * Z, yU - (FLAMMEN.oben - 0.1) * Z + 2);
  if (fl > 0.02) {
    /* Zungen je Spalte: Höhe aus Rauschen, Lücken bei wenig HP, Aufflackern nahe der Trefferstelle */
    const hoehe = []; for (let i = 0; i <= N; i++) { const x = (i + 0.5) * bw, luecke = q < 0.5 && ((i * 7919) % 13) / 13 > q * 1.6 ? 0.35 : 1;
      const flack = S.flacker * Math.max(0, 1 - Math.abs(x - (S.flX ?? 4.5)) / 2.5) * 0.5;
      hoehe.push(Math.max(0.12, (FLAMMEN.max * (0.55 + 0.45 * (reduziert ? 0.7 : flammenRauschen(i, t * unruhe))) * luecke + flack) * fl)); }
    /* Schein über den Flammen */
    const top = (FLAMMEN.oben - FLAMMEN.max * 1.6 * fl) * Z, schein = g.createLinearGradient(0, top, 0, FLAMMEN.oben * Z);
    schein.addColorStop(0, fb[2] + '00'); schein.addColorStop(1, fb[2] + '55'); g.fillStyle = schein; g.fillRect(0, top, W * Z, FLAMMEN.oben * Z - top);
    /* Schichten: außen Rot, dann Orange, Gelb, innen hell; jede Schicht mit eigener Breite und Phase, unten dunkler */
    const schicht = (k, f, fu, ph) => { const basis = FLAMMEN.oben + 0.3 * (1 - k), sp = (basis - FLAMMEN.max * k * 1.2) * Z;
      const vl = g.createLinearGradient(0, sp, 0, yU); vl.addColorStop(0, f); vl.addColorStop(0.55, f); vl.addColorStop(1, fu);
      g.beginPath(); g.moveTo(-2, yU);
      for (let i = 0; i <= N; i++) { const x0 = i * bw * Z, xm = (i + 0.5) * bw * Z, ws = reduziert ? 0 : Math.sin(t * 4.2 + i * 1.3 + ph) * bw * Z * 0.35 * unruhe;
        const hh = hoehe[(i + Math.round(ph * 3)) % (N + 1)], spitze = (basis - hh * k * (0.85 + 0.3 * ((i * 37 + ph * 11) % 7) / 7)) * Z, tal = (basis + 0.04) * Z; g.lineTo(x0, tal);
        const hT = tal - spitze;
        g.bezierCurveTo(x0 - bw * Z * 0.05, tal - hT * 0.55, xm + ws * 0.6 - bw * Z * 0.22, spitze + hT * 0.38, xm + ws, spitze);
        g.bezierCurveTo(xm + ws * 0.6 + bw * Z * 0.22, spitze + hT * 0.38, x0 + bw * Z * 1.05, tal - hT * 0.55, x0 + bw * Z, tal); }
      g.lineTo(W * Z + 2, yU); g.closePath(); g.fillStyle = vl; g.fill(); };
    schicht(1, fb[1], '#6A1B2B', 0); schicht(0.82, fb[2], fb[1], 1.7); schicht(0.6, fb[3], fb[2], 3.1); schicht(0.36, fb[4], fb[2], 4.4);
    /* aufsteigende Funken */
    if (!reduziert) { if (Math.random() < dtw * (6 + 14 * q) * (LEISE ? 0.4 : 1)) funkenDazu(Math.random() * W, 1); } }
  else { /* erloschen: Glut und Rauch */
    g.fillStyle = '#4A3A40'; for (let i = 0; i < W * 3; i++) kreis(g, (i + 0.5) / 3 * Z, (FLAMMEN.oben + 0.42 + Math.sin(i * 2.3) * 0.04) * Z, Z * 0.06, i % 4 ? '#5A4A50' : '#B3263A'); }
  if (!S.funken) S.funken = [];
  for (const f of S.funken) { f.t -= dtw; f.x += f.vx * dtw; f.y += f.vy * dtw; f.vy -= dtw * 0.6; }
  S.funken = S.funken.filter((f) => f.t > 0);
}
function funkenDazu(x, n) { if (reduziert || !S) return; if (!S.funken) S.funken = []; const max = LEISE ? 12 : FLAMMEN.funkenMax;
  for (let k = 0; k < n && S.funken.length < max; k++) S.funken.push({ x: x + (Math.random() - 0.5) * 0.5, y: FLAMMEN.oben - 0.1, vx: (Math.random() - 0.5) * 0.8, vy: -(0.8 + Math.random() * 1.4), t: 0.6 + Math.random() * 0.7, r: 0.025 + Math.random() * 0.035 }); }
function zeichneFirewall() {
  const h = S.held;
  /* Funken fliegen vor allem anderen */
  if (S.funken) { const fb = FLAMMEN_FARBEN[h.schild > 0 ? 'schild' : (S.heilT || 0) > 0 ? 'heil' : 'feuer'];
    for (const f of S.funken) { g.globalAlpha = Math.max(0, Math.min(1, f.t * 1.5)); kreis(g, f.x * Z, f.y * Z, Z * f.r, f.t > 0.5 ? fb[4] : fb[2]); } g.globalAlpha = 1; }
  /* Schreibtisch */
  rr(g, 0, (WAND + 0.5) * Z, W * Z, (H - WAND - 0.5) * Z + 12, 12, F.flaeche, F.linie, 1);
  /* Monitor rechts hinten mit Code */
  const mx = 5.35 * Z, my = (WAND + 0.62) * Z, mw = 2.9 * Z, mh = 1.22 * Z;
  rr(g, mx, my, mw, mh, 8, F.text); rr(g, mx + Z * 0.12, my + Z * 0.12, mw - Z * 0.24, mh - Z * 0.24, 5, S.frierT > 0 ? F.lavendel : F.eisblau);
  const zeilen = [[0.2, 1.1, 'text'], [0.4, 1.6, 'akzent'], [0.4, 0.9, 'text'], [0.2, 1.3, 'nebentext'], [0.6, 1.0, 'akzent']];
  /* Der Code läuft erst, wenn die erste Welle gestartet wurde */
  const monitorAn = !reduziert && (S.laeuft || S.welle > 1);
  if (monitorAn && S.monitorT == null) S.monitorT = S.t;
  const scroll = monitorAn ? Math.floor((S.t - S.monitorT) * 2) % zeilen.length : 0;
  for (let i = 0; i < 3; i++) { const zl = zeilen[(i + scroll) % zeilen.length]; rr(g, mx + Z * (0.25 + zl[0]), my + Z * (0.26 + i * 0.27), Z * zl[1], Z * 0.12, 3, F[zl[2]]); }
  if (monitorAn && S.t % 1 < 0.55) g.fillStyle = F.akzent, g.fillRect(mx + Z * 2.1, my + Z * 0.86, Z * 0.25, Z * 0.1);
  rr(g, mx + mw / 2 - Z * 0.15, my + mh, Z * 0.3, Z * 0.14, 2, F.text); rr(g, mx + mw / 2 - Z * 0.6, my + mh + Z * 0.12, Z * 1.2, Z * 0.1, 3, F.text);
  /* Kaffeetasse links */
  const kx = 0.5 * Z, ky = (WAND + 1.05) * Z; if (svgFertig('sym_kaffee')) g.drawImage(IMG.sym_kaffee, kx - Z * 0.05, ky - Z * 0.05, Z * 0.85, Z * 0.85);
  if (!reduziert) { g.globalAlpha = 0.5; for (let i = 0; i < 2; i++) { const d = (S.t * 0.6 + i * 0.5) % 1; kreis(g, kx + Z * (0.2 + i * 0.2) + Math.sin(d * 6) * 2, ky - d * Z * 0.6, 2.5 * (1 - d), F.nebentext); } g.globalAlpha = 1; }
  for (let i = 0; i < S.kaffeeMax; i++) kreis(g, kx + Z * (0.1 + i * 0.22), ky + Z * 0.85, Z * 0.07, i < S.kaffee ? F.akzent : F.linie);
  if (S.kaffee && S.hp < S.hpMax * 0.6 && !reduziert) { g.globalAlpha = 0.5 + 0.5 * Math.sin(S.t * 6); rr(g, kx - 5, ky - 5, Z * 0.95, Z * 0.75, 8, null, F.akzent, 2); g.globalAlpha = 1; }
  /* Strom und Mauer-HP stehen jetzt unten im Kampf-Overlay (kampfui.js) */
  /* Held groß vor der Tastatur */
  const hs = 1.45 * Z, hx = HELD_X * Z - hs / 2, hy = (WAND + 0.52) * Z + (reduziert ? 0 : Math.sin(S.t * 3) * 1.5) - (h.schuss > 0 ? 2 : 0);
  if (h.turbo > 0 || h.sudo > 0 || h.frost > 0 || h.fork > 0 || h.update > 0) { g.globalAlpha = 0.35 + 0.2 * Math.sin(S.t * 10); kreis(g, HELD_X * Z, hy + hs / 2, hs * 0.72, F.akzent); g.globalAlpha = 1; }
  heldMalen(g, h.id, hx, hy, hs, !reduziert && S.t % 3.2 > 3.02);
  /* Tastatur vor dem Helden */
  const tx = 3.3 * Z, ty = (WAND + 1.66) * Z, tw = 2.4 * Z, th = 0.46 * Z; rr(g, tx, ty, tw, th, 6, F.text);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const tipp = !reduziert && S.laeuft && ((Math.floor(S.t * 8) + i * 3 + r) % 11 === 0);
    rr(g, tx + Z * 0.14 + i * Z * 0.24, ty + Z * 0.08 + r * Z * 0.2 + (tipp ? 1 : 0), Z * 0.18, Z * 0.13, 2, tipp ? F.akzent : F.flaeche); }
}
function text(t, x, y, gr, f, mono, w) { g.fillStyle = f; g.font = `${w || 700} ${gr}px ${mono ? '"JetBrains Mono", Consolas, monospace' : 'Lexend, "Segoe UI", Arial, sans-serif'}`; g.textAlign = 'center'; g.fillText(t, x, y); }
function zeichnen() {
  if (!S) return; const bg = [F.eisblau, F.lavendel, F.aprikose][S.info.kap];
  g.save(); if (S.wackel > 0 && !S.ende && !reduziert) g.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
  hintergrundZeichnen();
  if (S.terrain) g.drawImage(S.terrain, 0, 0, W * Z, 13 * Z);
  feuerwandZeichnen();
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
  for (const f of S.feuer) { if (f.falle) { falleZeichnen(f); continue; } g.globalAlpha = Math.min(0.8, f.t * 0.5); kreis(g, f.x * Z, f.y * Z, 0.65 * Z, F.aprikose); g.globalAlpha = 1; }
  for (const t of S.tuerme.values()) { const p = PADS[t.p], ts = Z * 0.9;
    /* Drehung: zielende Türme schauen zum Ziel, Frost dreht sich langsam, der Generator läuft während der Wellen schneller */
    const winkel = t.a === 'frost' ? (reduziert ? 0 : S.t * 0.5) : t.a === 'mine' ? (reduziert ? 0 : t.dreh || 0) : t.a === 'blitz' ? 0 : t.w || 0;
    zeichneTurm(g, t.a, (p.x + 0.5) * Z, (p.y + 0.5) * Z, ts, tlv(t.a), { eis: S.frierT > 0, rueckQ: (t.rueck || 0) / 0.12, winkel, strahlt: !!t.strahl, evo: istEvo(t.a), zeit: S.t, skin: S.skin });
    if (t.stoer > 0) { /* Glitch-Störung: bunte Störstreifen über dem Turm */ for (let i = 0; i < 3; i++) { g.globalAlpha = 0.7; g.fillStyle = [GP.tuerkis, GP.rot, GP.violett][i];
      g.fillRect(p.x * Z + (reduziert ? 0.1 : Math.random() * 0.4) * Z, p.y * Z + (0.2 + i * 0.25) * Z, Z * 0.5, Z * 0.08); } g.globalAlpha = 1; }
    if (buchFuer(t.a) && svgFertig('sym_buch')) g.drawImage(IMG.sym_buch, p.x * Z + Z * 0.66, p.y * Z - Z * 0.02, Z * 0.34, Z * 0.34);
    if (S.pad === t.p || S.schiebe === t.p) rr(g, p.x * Z + 1, p.y * Z + 1, Z - 2, Z - 2, Z * 0.25, null, F.akzent, 2.5);
    if (t.strahl) for (const z of t.strahl) { if (z.hp <= 0) continue; g.strokeStyle = istEvo('laser') ? GP.orange : F.akzent; g.lineCap = 'round'; g.lineWidth = spezAktiv(t) ? 5 : 3; g.globalAlpha = 0.85;
      g.beginPath(); g.moveTo((p.x + 0.5 + Math.sin(t.w || 0) * 0.4) * Z, (p.y + 0.5 - Math.cos(t.w || 0) * 0.4) * Z); g.lineTo(z.x * Z, z.y * Z); g.stroke(); g.globalAlpha = 1; g.lineCap = 'butt'; } }
  synergieZeichnen();
  for (const b of S.bugs) if (b.art !== 'luft') zeichneBug(b);
  for (const b of S.bugs) if (b.art === 'luft') zeichneBug(b);
  wetterZeichnen();
  wellenZeichnen(); nebelZeichnen(); levelBossBalken(); zielZeichnen(); kostenHinweisZeichnen();
  for (const s of S.schuesse) { const r = s.a === 'kanone' ? Z * 0.13 : s.held ? Z * 0.1 : Z * 0.075, f = s.frost ? F.eisblau : s.a === 'kanone' ? F.text : F.akzent;
    s.spur.forEach(([x, y], i) => { g.globalAlpha = (i + 1) / 10; kreis(g, x * Z, y * Z, r * (0.5 + i * 0.1), f); }); g.globalAlpha = 1;
    kreis(g, s.x * Z, s.y * Z, r, f); if (s.frost) { g.strokeStyle = F.text; g.lineWidth = 1; g.beginPath(); g.arc(s.x * Z, s.y * Z, r, 0, 7); g.stroke(); } }
  for (const p of S.partikel) { g.globalAlpha = Math.min(1, p.t * 2); kreis(g, p.x * Z, p.y * Z, p.gr * Z, p.f); } g.globalAlpha = 1;
  zeichneFirewall();
  for (const e of S.effekte) {
    if (e.art === 'boom') { const k = 1 - e.t / 0.8, r = (e.r || 0.5) * Z * (0.3 + k); g.globalAlpha = e.t * 1.5; g.strokeStyle = F.akzent; g.lineWidth = 3; g.beginPath(); g.arc(e.x * Z, e.y * Z, r, 0, 7); g.stroke(); g.globalAlpha = 1; }
    if (e.art === 'blitz') { g.strokeStyle = F.akzent; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(e.x * Z, e.y * Z);
      g.lineTo((e.x * 2 + e.x2) / 3 * Z + 5, (e.y * 2 + e.y2) / 3 * Z - 4); g.lineTo((e.x + e.x2 * 2) / 3 * Z - 5, (e.y + e.y2 * 2) / 3 * Z + 4); g.lineTo(e.x2 * Z, e.y2 * Z); g.stroke(); }
    if (e.art === 'zahl') { const a = Math.min(1, e.t * 3), gr = Math.round(Z * (e.krit ? 0.46 : 0.28) * (e.krit && e.t > 0.6 ? 1.25 : 1)), y = (e.y - (0.8 - e.t) * 0.9) * Z;
      g.globalAlpha = a; g.font = `800 ${gr}px "JetBrains Mono", Consolas, monospace`; g.textAlign = 'center'; g.lineJoin = 'round';
      g.lineWidth = Math.max(2, gr * 0.22); g.strokeStyle = '#1C2E4A'; g.strokeText(e.w, e.x * Z, y); g.fillStyle = e.krit ? '#F7C948' : e.zauber ? '#C9B8FF' : '#fff'; g.fillText(e.w, e.x * Z, y); g.globalAlpha = 1; }
    if (e.art === 'heil') { g.globalAlpha = e.t * 1.6; g.strokeStyle = F.erfolg; g.lineWidth = 2.5; g.beginPath(); g.arc(e.x * Z, e.y * Z, Z * (1.5 - e.t * 1.6), 0, 7); g.stroke(); g.globalAlpha = 1; }
    if (e.art === 'eis') { g.fillStyle = GP.tuerkis; g.globalAlpha = reduziert ? 0.15 : e.t * 0.45; g.fillRect(0, 0, W * Z, WAND * Z); g.globalAlpha = 1; }
    if (e.art === 'text') { g.globalAlpha = Math.min(1, e.t * 2); text(e.text, e.x * Z, (e.y - (1 - e.t) * 0.6) * Z, Math.round(Z * 0.34), F.akzent); g.globalAlpha = 1; }
    if (e.art === 'treffer') { g.globalAlpha = Math.min(1, e.t * 2) * 0.6; kreis(g, e.x * Z, (WAND - 0.1) * Z, Z * 0.3, '#FFF3C4'); g.globalAlpha = 1; }
    if (e.art === 'bau') { const r = Z * 0.55 * (1 + (0.3 - e.t)); g.globalAlpha = e.t * 3; rr(g, e.x * Z - r, e.y * Z - r, r * 2, r * 2, r * 0.4, null, F.erfolg, 2.5); g.globalAlpha = 1; }
    if (e.art === 'licht' && !reduziert) { g.fillStyle = F.akzent; g.globalAlpha = e.t * 0.2; g.fillRect(0, 0, W * Z, H * Z); g.globalAlpha = 1; }
    if (e.art === 'blau' && !reduziert) { g.fillStyle = F.eisblau; g.globalAlpha = e.t * 0.7; g.fillRect(0, 0, W * Z, H * Z); g.globalAlpha = 1; }
    if (e.art === 'ansage') { const a = Math.min(1, e.t * 2, (1.8 - e.t) * 4); g.globalAlpha = a; rr(g, Z * 0.5, H * Z * 0.36, W * Z - Z, Z * 1.1, Z * 0.55, e.hell ? F.flaeche : F.text, e.hell ? F.akzent : null, 2);
      text(e.text, W * Z / 2, H * Z * 0.36 + Z * 0.7, Math.round(Z * (e.text.length > 24 ? 0.32 : 0.42)), e.hell ? F.text : F.grund, true); g.globalAlpha = 1; }
  }
  /* Einstiegshinweise nur in den ersten Leveln, danach ist das Prinzip klar */
  /* nicht gleichzeitig mit einer Tipp-Blase und nicht in Härtetests oder Herausforderungen */
  const einstieg = S.info.hf == null && !S.info.herausf && S.info.L <= HINWEIS_BIS_LEVEL && !S.laeuft && !S.ende && !S.tuerme.size && $('coach').hidden;
  const hy = (Math.max(1, S.sperrBis || 1) + 0.5) * Z; /* unter den Anzeigen oben */
  if (einstieg && S.strom < 3) { text('Welle starten: Strom lädt während der Welle.', W * Z / 2, hy, Math.round(Z * 0.34), F.nebentext, false, 600); text('Dann Türme aus der Leiste aufs Feld ziehen.', W * Z / 2, hy + Z * 0.55, Math.round(Z * 0.26), F.nebentext, false, 400); }
  else if (einstieg) { text('Turm aus der Leiste unten auf ein Feld ziehen.', W * Z / 2, hy, Math.round(Z * 0.34), F.nebentext, false, 600); text('Kaffeetasse antippen: heilt die Firewall.', W * Z / 2, hy + Z * 0.55, Math.round(Z * 0.26), F.nebentext, false, 400); }
  g.restore();
}

/* Fläche außerhalb des Feldes (seitlich und oberhalb): Weltfarbe, oberhalb setzen sich die Wege fort */
function hintergrundZeichnen() {
  const w = S.karte.welt, x0 = -FX / Z, y0 = -FY / Z, x1 = x0 + CW / Z, y1 = y0 + CH / Z;
  g.fillStyle = w.fuge; g.fillRect(x0 * Z - 4, y0 * Z - 4, (x1 - x0) * Z + 8, (y1 - y0) * Z + 8);
  if (y0 < 0) { /* Zufahrt oberhalb der Karte: Kacheln und die Wege bis zum Bildschirmrand */
    for (let gy = Math.floor(y0); gy < 0; gy++) for (let gx = 0; gx < W; gx++) { g.fillStyle = (gx + gy) % 2 ? w.boden : w.boden2; rr(g, gx * Z + 1.5, gy * Z + 1.5, Z - 3, Z - 3, Z * 0.16, g.fillStyle); }
    for (const weg of S.karte.wege) { g.fillStyle = w.pfad; g.fillRect(weg[0][0] * Z, y0 * Z - 2, Z, -y0 * Z + 2); } }
}
/* Nebel oben: die Bugs tauchen daraus auf. Die Eingangspfeile bleiben darüber sichtbar. */
function nebelZeichnen() {
  const w = S.karte.welt, oben = -FY / Z - 0.1, bis = NEBEL_BIS, voll = Math.max(oben, bis - 0.9);
  const gr = g.createLinearGradient(0, oben * Z, 0, bis * Z);
  const f = (a) => w.id === 'berge' ? `rgba(240,244,248,${a})` : w.id === 'kueste' ? `rgba(250,244,228,${a})` : `rgba(232,244,226,${a})`;
  gr.addColorStop(0, f(0.97)); gr.addColorStop(Math.max(0, Math.min(0.98, (voll - oben) / Math.max(0.01, bis - oben))), f(0.9)); gr.addColorStop(1, f(0));
  g.fillStyle = gr; g.fillRect(-FX, oben * Z, CW, (bis - oben) * Z);
  if (!reduziert && !LEISE) { g.globalAlpha = 0.25; for (let i = 0; i < 4; i++) { const x = ((S.t * 0.25 + i * 0.27) % 1.2 - 0.1) * W * Z;
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, (bis - 0.55) * Z, Z * 1.4, Z * 0.28, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }
  /* Eingänge: zwei Pfeile am Nebelrand */
  const y = (bis - 0.45) * Z, pulse = reduziert ? 0 : Math.sin(S.t * 4) * Z * 0.04;
  for (const weg of S.karte.wege) { const ex = (weg[0][0] + 0.5) * Z; g.fillStyle = 'rgba(28,46,74,.55)';
    for (let i = 0; i < 2; i++) { const yy = y + i * Z * 0.22 + pulse; g.beginPath(); g.moveTo(ex - Z * 0.16, yy); g.lineTo(ex, yy + Z * 0.14); g.lineTo(ex + Z * 0.16, yy);
      g.lineTo(ex + Z * 0.16, yy + Z * 0.06); g.lineTo(ex, yy + Z * 0.2); g.lineTo(ex - Z * 0.16, yy + Z * 0.06); g.fill(); } }
}
