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
function zeichneFirewall() {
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
  /* Der Code läuft erst, wenn die erste Welle gestartet wurde */
  const monitorAn = !reduziert && (S.laeuft || S.welle > 1);
  if (monitorAn && S.monitorT == null) S.monitorT = S.t;
  const scroll = monitorAn ? Math.floor((S.t - S.monitorT) * 2) % zeilen.length : 0;
  for (let i = 0; i < 4; i++) { const zl = zeilen[(i + scroll) % zeilen.length]; rr(g, mx + Z * (0.25 + zl[0]), my + Z * (0.28 + i * 0.27), Z * zl[1], Z * 0.12, 3, F[zl[2]]); }
  if (monitorAn && S.t % 1 < 0.55) g.fillStyle = F.akzent, g.fillRect(mx + Z * 2.3, my + Z * 1.1, Z * 0.25, Z * 0.1);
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
  hintergrundZeichnen();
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
  wellenZeichnen(); nebelZeichnen(); levelBossBalken(); zielZeichnen();
  for (const s of S.schuesse) { const r = s.a === 'kanone' ? Z * 0.13 : s.held ? Z * 0.1 : Z * 0.075, f = s.frost ? F.eisblau : s.a === 'kanone' ? F.text : F.akzent;
    s.spur.forEach(([x, y], i) => { g.globalAlpha = (i + 1) / 10; kreis(g, x * Z, y * Z, r * (0.5 + i * 0.1), f); }); g.globalAlpha = 1;
    kreis(g, s.x * Z, s.y * Z, r, f); if (s.frost) { g.strokeStyle = F.text; g.lineWidth = 1; g.beginPath(); g.arc(s.x * Z, s.y * Z, r, 0, 7); g.stroke(); } }
  for (const p of S.partikel) { g.globalAlpha = Math.min(1, p.t * 2); kreis(g, p.x * Z, p.y * Z, p.gr * Z, p.f); } g.globalAlpha = 1;
  zeichneFirewall();
  for (const e of S.effekte) {
    if (e.art === 'boom') { const k = 1 - e.t / 0.8, r = (e.r || 0.5) * Z * (0.3 + k); g.globalAlpha = e.t * 1.5; g.strokeStyle = F.akzent; g.lineWidth = 3; g.beginPath(); g.arc(e.x * Z, e.y * Z, r, 0, 7); g.stroke(); g.globalAlpha = 1; }
    if (e.art === 'blitz') { g.strokeStyle = F.akzent; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(e.x * Z, e.y * Z);
      g.lineTo((e.x * 2 + e.x2) / 3 * Z + 5, (e.y * 2 + e.y2) / 3 * Z - 4); g.lineTo((e.x + e.x2 * 2) / 3 * Z - 5, (e.y + e.y2 * 2) / 3 * Z + 4); g.lineTo(e.x2 * Z, e.y2 * Z); g.stroke(); }
    if (e.art === 'zahl') { const a = Math.min(1, e.t * 3), gr = Math.round(Z * (e.krit ? 0.4 : 0.28)), y = (e.y - (0.8 - e.t) * 0.9) * Z;
      g.globalAlpha = a; g.font = `800 ${gr}px "JetBrains Mono", Consolas, monospace`; g.textAlign = 'center'; g.lineJoin = 'round';
      g.lineWidth = Math.max(2, gr * 0.22); g.strokeStyle = '#1C2E4A'; g.strokeText(e.w, e.x * Z, y); g.fillStyle = e.krit ? '#F7C948' : e.zauber ? '#C9B8FF' : '#fff'; g.fillText(e.w, e.x * Z, y); g.globalAlpha = 1; }
    if (e.art === 'heil') { g.globalAlpha = e.t * 1.6; g.strokeStyle = F.erfolg; g.lineWidth = 2.5; g.beginPath(); g.arc(e.x * Z, e.y * Z, Z * (1.5 - e.t * 1.6), 0, 7); g.stroke(); g.globalAlpha = 1; }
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
  /* nicht gleichzeitig mit einer Tipp-Blase und nicht in Härtetests oder Herausforderungen */
  const einstieg = S.info.hf == null && !S.info.herausf && S.info.L <= HINWEIS_BIS_LEVEL && !S.laeuft && !S.ende && !S.tuerme.size && $('coach').hidden;
  if (einstieg && S.strom < 3) { text('Welle starten: Strom lädt während der Welle.', W * Z / 2, Z * 1.5, Math.round(Z * 0.34), F.nebentext, false, 600); text('Dann Türme aus der Leiste aufs Feld ziehen.', W * Z / 2, Z * 2.05, Math.round(Z * 0.26), F.nebentext, false, 400); }
  else if (einstieg) { text('Turm aus der Leiste unten auf ein Feld ziehen.', W * Z / 2, Z * 1.5, Math.round(Z * 0.34), F.nebentext, false, 600); text('Kaffeetasse antippen: heilt die Firewall.', W * Z / 2, Z * 2.05, Math.round(Z * 0.26), F.nebentext, false, 400); }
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
