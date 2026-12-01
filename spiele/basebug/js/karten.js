/* BaseBug | Welten und Karten.
   Jede Karte: 9 Spalten x 12 Zeilen. Zeichen: . = freies Feld (bebaubar), T = Baum/Palme/Tanne, R = Fels/Berg,
   ~ = Wasser, S/K = früher Serverschrank/Kabeltrommel (werden zu freien Feldern). Wege sind Wegpunkte (Spalte, Zeile) mit geraden Abschnitten;
   der erste Punkt liegt über dem Feld (Zeile -1), der letzte an der Firewall (Zeile 12). Wege überschreiben Hindernisse. */
'use strict';
const WELTEN = [
  { id: 'tal', n: 'Grünes Tal', boden: '#C4E5A6', boden2: '#B8DE97', fuge: '#A5D184', pfad: '#EAD7A8', pfad2: '#DFC690', wasser: '#7CC6E8', baum: '#3F9E5A', fels: '#9AA4AE' },
  { id: 'kueste', n: 'Silizium-Küste', boden: '#F5E4B8', boden2: '#EFDAA5', fuge: '#E2C98F', pfad: '#CFAE7C', pfad2: '#C19F6B', wasser: '#5DB6E0', baum: '#4BAE6E', fels: '#A79C8E' },
  { id: 'berge', n: 'Datenberge', boden: '#E6EDF2', boden2: '#DAE3EA', fuge: '#C8D4DD', pfad: '#BCA992', pfad2: '#AE9A82', wasser: '#A3D5EF', baum: '#2F7D55', fels: '#7E8A96' },
];
const KARTEN = [
  { n: 'Serpentine', wege: [[[4, -1], [4, 1], [1, 1], [1, 4], [7, 4], [7, 7], [1, 7], [1, 10], [4, 10], [4, 12]]],
    feld: ['T.......T', '.........', '..R...~~.', 'T.....~~.', '.........', '.S......T', '...TT....', '.........', 'T...~~..R', '....~~...', '.........', 'R......TT'] },
  { n: 'Zwei Täler', wege: [[[1, -1], [1, 6], [3, 6], [3, 12]], [[7, -1], [7, 3], [5, 3], [5, 9], [6, 9], [6, 12]]],
    feld: ['...T.T...', '..~~~....', '..~~~...R', '.........', 'R....T...', '....T....', '.......S.', 'T........', '...~~..T.', '...~~....', 'K.......T', '.T..R....'] },
  { n: 'Gabelung', wege: [[[4, -1], [4, 3], [1, 3], [1, 9], [4, 9], [4, 12]], [[4, -1], [4, 3], [7, 3], [7, 9], [4, 9], [4, 12]]],
    feld: ['TT.....TT', '.........', '..R...R..', '.........', '.........', '...~~~...', '...~T~...', '...~~~...', '..S...K..', '.........', 'T.......T', 'RT.....TR'] },
  { n: 'Zickzack', wege: [[[2, -1], [2, 1], [6, 1], [6, 4], [2, 4], [2, 7], [6, 7], [6, 10], [4, 10], [4, 12]]],
    feld: ['T...R...T', '.........', '...~~...T', 'R..~~....', '.........', '.T.....S.', '....TT...', '.........', 'T..~~~..R', '...~~~...', 'K........', 'TT.....TT'] },
  { n: 'Dreizack', wege: [[[1, -1], [1, 8], [3, 8], [3, 12]], [[4, -1], [4, 12]], [[7, -1], [7, 8], [5, 8], [5, 12]]],
    feld: ['.........', '..T...T..', '.........', '..R...S..', '.........', '..~...~..', '..~...~..', '.........', '.........', 'T.......T', '.R.....R.', 'TT.....TT'] },
  { n: 'Insel', wege: [[[7, -1], [7, 2], [1, 2], [1, 10], [4, 10], [4, 12]]],
    feld: ['TT.....T.', '.........', '.........', '.....~~~.', '...~~~~~.', '...~TT~~.', '...~~~~~.', '....~~~..', '.........', 'S......RT', '.........', 'TR.....TT'] },
];
const HAERTE_KARTE = 4; /* Dreizack: drei Wege für den Härtetest */
/* Einführungskarte für Gelände (Level 11): Berge (B, bebaubar, mehr Reichweite), Sand auf dem Weg (langsamer), Wasser (nur Flieger) */
const KARTE_GELAENDE = { n: 'Gebirgspass', wege: [[[4, -1], [4, 2], [1, 2], [1, 6], [7, 6], [7, 9], [4, 9], [4, 12]]], sand: [[[1, 6], [7, 6]]],
  feld: ['T..B..~~~', '.....~~~~', '..B...~~.', '.B......B', '...B..R..', 'T.......B', '.........', '..B..B...', 'R........', '...B.....', 'T......B.', 'TT.....TT'] };
const gelaendeAn = (info) => info.hf != null || !!info.endlos || (info.L || 1) >= FEATURE_AB.gelaende;

/* Karte für ein Level: Layout wechselt reihum, jede zweite Runde gespiegelt, dazu ein paar zufällige Hindernisse (fest je Level) */
function karteBauen(info) {
  const intro = info.L === FEATURE_AB.gelaende && info.hf == null && !info.endlos && !info.herausf && !info.event && info.karteIdx == null;
  const idx = info.karteIdx != null ? info.karteIdx : info.hf != null ? HAERTE_KARTE : (info.L - 1) % KARTEN.length;
  const spiegel = !intro && info.hf == null && info.karteIdx == null && Math.floor((info.L - 1) / KARTEN.length) % 2 === 1;
  const vorlage = intro ? KARTE_GELAENDE : KARTEN[idx], sx = (x) => (spiegel ? 8 - x : x);
  /* Serverschränke (S) und Kabeltrommeln (K) gibt es nicht mehr: dort ist jetzt ein freies Feld */
  const grid = vorlage.feld.map((z) => (spiegel ? [...z].reverse() : [...z]).map((c) => (c === 'S' || c === 'K' ? '.' : c)));
  let s = info.L * 7919 + (info.hf != null ? 31 : 0); const zufall = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  const wege = vorlage.wege.map((w) => w.map(([x, y]) => [sx(x), y]));
  /* Weg-Felder markieren */
  for (const w of wege) for (let i = 1; i < w.length; i++) {
    const [x1, y1] = w[i - 1], [x2, y2] = w[i];
    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++)
      if (y >= 0 && y < 12 && x >= 0 && x < 9) grid[y][x] = 'P';
  }
  /* Ein paar zusätzliche Hindernisse, damit kein Level dem anderen gleicht */
  for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++) if (grid[y][x] === '.' && zufall() < 0.05) grid[y][x] = zufall() < 0.6 ? 'T' : 'R';
  /* Gelände ab der 2. Welt: Berge (bebaubar) und Sand auf einem Wegstück je Weg */
  const sand = new Set(), gel = gelaendeAn(info);
  if (gel && !intro) { for (let y = 1; y < 11; y++) for (let x = 0; x < 9; x++) { if (grid[y][x] === 'R' && zufall() < 0.6) grid[y][x] = 'B'; else if (grid[y][x] === '.' && zufall() < 0.05) grid[y][x] = 'B'; } }
  else if (!gel) for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++) if (grid[y][x] === 'B') grid[y][x] = '.';
  if (gel) { const stuecke = intro ? vorlage.sand.map((s) => s.map(([x, y]) => [sx(x), y])) : wege.map((w) => { let best = null, bl = 0;
      for (let i = 1; i < w.length; i++) { const l = Math.abs(w[i][0] - w[i - 1][0]) + Math.abs(w[i][1] - w[i - 1][1]); if (w[i][1] > 1 && w[i - 1][1] > 1 && w[i][1] < 11 && l > bl) { bl = l; best = [w[i - 1], w[i]]; } } return best; }).filter(Boolean);
    for (const [[x1, y1], [x2, y2]] of stuecke) for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) if (grid[y] && grid[y][x] === 'P') sand.add(x + ',' + y); }
  const wasserX = [...new Set(grid.flatMap((z, y) => z.map((c, x) => (c === '~' && y < 10 ? x : -1)).filter((x) => x >= 0)))];
  const laenge = wege.map((w) => w.reduce((a, p, i) => i ? a + Math.abs(p[0] - w[i - 1][0]) + Math.abs(p[1] - w[i - 1][1]) : 0, 0));
  return { n: vorlage.n, grid, wege, laenge, welt: WELTEN[info.kap], sand, wasserX, gelaende: gel };
}

/* Gelände einmal in ein eigenes Canvas zeichnen (schnell beim Spielen) */
function terrainMalen(K, Z, d) {
  const c = document.createElement('canvas'); c.width = 9 * Z * d; c.height = 13 * Z * d;
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); const w = K.welt;
  let s = 99; const zf = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  x.fillStyle = w.fuge; x.fillRect(0, 0, 9 * Z, 13 * Z);
  const typ = (gx, gy) => (gy >= 12 ? (K.grid[11][gx] === 'P' ? 'P' : '.') : gy < 0 ? '.' : K.grid[gy][gx]);
  /* Benachbarte Bäume bzw. Felsen werden zu Wald bzw. Felsmassiv zusammengefasst */
  const gleich = (gx, gy, t) => gx >= 0 && gx < 9 && gy >= 0 && gy < 12 && K.grid[gy][gx] === t;
  const gruppiert = (gx, gy, t) => (t === 'T' || t === 'R') && (gleich(gx + 1, gy, t) || gleich(gx - 1, gy, t) || gleich(gx, gy + 1, t) || gleich(gx, gy - 1, t));
  const gruppe = [];
  for (let gy = 0; gy < 13; gy++) for (let gx = 0; gx < 9; gx++) {
    const t = typ(gx, gy), px = gx * Z, py = gy * Z;
    if (t === 'P') { const sd = K.sand && K.sand.has(gx + ',' + gy); x.fillStyle = sd ? '#EED89A' : w.pfad; x.fillRect(px, py, Z, Z);
      x.fillStyle = sd ? '#D9BC6A' : w.pfad2; for (let i = 0; i < (sd ? 7 : 3); i++) { x.beginPath(); x.arc(px + zf() * Z, py + zf() * Z, Z * (sd ? 0.025 : 0.03 + zf() * 0.03), 0, 7); x.fill(); }
      if (sd) { x.strokeStyle = 'rgba(160,120,40,.35)'; x.lineWidth = Math.max(1, Z * 0.03); for (let i = 0; i < 2; i++) { const yy = py + Z * (0.3 + i * 0.4); x.beginPath(); x.moveTo(px + Z * 0.1, yy); x.quadraticCurveTo(px + Z * 0.5, yy - Z * 0.08, px + Z * 0.9, yy); x.stroke(); } }
      continue; }
    if (t === 'B') { /* Berg: bebaubares Plateau mit Gipfeln in den Ecken */
      x.fillStyle = mische(w.boden, w.fels, 0.45); x.beginPath(); if (x.roundRect) x.roundRect(px + 1.5, py + 1.5, Z - 3, Z - 3, Z * 0.16); else x.rect(px + 1.5, py + 1.5, Z - 3, Z - 3); x.fill();
      for (const [ox, oy, s] of [[0.2, 0.3, 0.32], [0.78, 0.26, 0.26]]) { const cx = px + ox * Z, cy = py + oy * Z, h = s * Z;
        x.beginPath(); x.moveTo(cx - h * 0.6, cy + h * 0.45); x.lineTo(cx, cy - h * 0.55); x.lineTo(cx + h * 0.6, cy + h * 0.45); x.closePath(); x.fillStyle = w.fels; x.fill();
        x.beginPath(); x.moveTo(cx - h * 0.18, cy - h * 0.22); x.lineTo(cx, cy - h * 0.55); x.lineTo(cx + h * 0.18, cy - h * 0.22); x.closePath(); x.fillStyle = '#fff'; x.fill(); }
      continue; }
    if (t === '~') { x.fillStyle = w.wasser; x.fillRect(px, py, Z, Z);
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = Math.max(1.5, Z * 0.05); x.lineCap = 'round';
      for (let i = 0; i < 2; i++) { const yy = py + Z * (0.35 + i * 0.32), xx = px + Z * (0.18 + (gx + gy + i) % 2 * 0.2);
        x.beginPath(); x.moveTo(xx, yy); x.quadraticCurveTo(xx + Z * 0.12, yy - Z * 0.08, xx + Z * 0.24, yy); x.quadraticCurveTo(xx + Z * 0.36, yy + Z * 0.08, xx + Z * 0.48, yy); x.stroke(); }
      continue; }
    /* normales Feld als Kachel */
    x.fillStyle = (gx + gy) % 2 ? w.boden : w.boden2;
    x.beginPath(); if (x.roundRect) x.roundRect(px + 1.5, py + 1.5, Z - 3, Z - 3, Z * 0.16); else x.rect(px + 1.5, py + 1.5, Z - 3, Z - 3); x.fill();
    if (t !== '.') { if (gruppiert(gx, gy, t)) gruppe.push([gx, gy, t]); else hindernis(x, t, px + Z / 2, py + Z / 2, Z, w); }
  }
  gruppenMalen(x, gruppe, gleich, Z, w, zf);
  return c;
}
/* Zwei Farben mischen (#RRGGBB), q = Anteil von b */
function mische(a, b, q) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), Bf = p(b); return '#' + A.map((v, i) => Math.round(v + (Bf[i] - v) * q).toString(16).padStart(2, '0')).join(''); }
/* Wald und Felsmassiv: erst eine gemeinsame Fläche ohne Fugen, dann viele kleinere Bäume bzw. Felsen,
   auch auf den Grenzen zwischen den Feldern, von hinten nach vorne gezeichnet */
function gruppenMalen(x, liste, gleich, Z, w, zf) {
  if (!liste.length) return;
  const ins = Z * 0.07, r = Z * 0.26;
  for (const [gx, gy, t] of liste) {
    x.fillStyle = t === 'T' ? mische(w.boden, w.baum, 0.42) : mische(w.boden, w.fels, 0.38);
    const px = gx * Z, py = gy * Z;
    x.beginPath(); if (x.roundRect) x.roundRect(px + ins, py + ins, Z - 2 * ins, Z - 2 * ins, r); else x.rect(px + ins, py + ins, Z - 2 * ins, Z - 2 * ins); x.fill();
    if (gleich(gx + 1, gy, t)) x.fillRect(px + Z / 2, py + ins, Z, Z - 2 * ins);
    if (gleich(gx, gy + 1, t)) x.fillRect(px + ins, py + Z / 2, Z - 2 * ins, Z);
    if (gleich(gx + 1, gy, t) && gleich(gx, gy + 1, t) && gleich(gx + 1, gy + 1, t)) x.fillRect(px + Z / 2, py + Z / 2, Z, Z);
  }
  const teile = [];
  for (const [gx, gy, t] of liste) {
    const px = gx * Z, py = gy * Z, j = () => (zf() - 0.5) * Z * 0.1;
    if (t === 'T') {
      teile.push([t, px + Z * 0.3 + j(), py + Z * 0.38 + j(), 0.62], [t, px + Z * 0.7 + j(), py + Z * 0.42 + j(), 0.6], [t, px + Z * 0.5 + j(), py + Z * 0.72 + j(), 0.64]);
      if (gleich(gx + 1, gy, t)) teile.push([t, px + Z + j(), py + Z * 0.55 + j(), 0.66]);
      if (gleich(gx, gy + 1, t)) teile.push([t, px + Z * 0.5 + j(), py + Z + j(), 0.66]);
    } else {
      teile.push([t, px + Z * 0.5 + j(), py + Z * 0.52, 0.82]);
      if (gleich(gx + 1, gy, t)) teile.push([t, px + Z + j(), py + Z * 0.62, 0.62]);
      if (gleich(gx, gy + 1, t)) teile.push([t, px + Z * 0.5 + j(), py + Z, 0.66]);
    }
  }
  teile.sort((a, b) => a[2] - b[2]);
  for (const [t, cx, cy, s] of teile) hindernis(x, t, cx, cy, Z * s, w);
}
function hindernis(x, t, cx, cy, Z, w) {
  const k = (px, py, r, f) => { x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = f; x.fill(); };
  const rr2 = (px, py, ww, hh, r, f) => { x.beginPath(); if (x.roundRect) x.roundRect(px, py, ww, hh, r); else x.rect(px, py, ww, hh); x.fillStyle = f; x.fill(); };
  if (t === 'T') {
    if (w.id === 'kueste') { /* Palme */
      rr2(cx - Z * 0.05, cy - Z * 0.1, Z * 0.1, Z * 0.42, Z * 0.04, '#9B6B43');
      for (const a of [-2.6, -1.9, -1.2, -0.5]) { x.beginPath(); x.ellipse(cx + Math.cos(a) * Z * 0.18, cy - Z * 0.12 + Math.sin(a) * Z * 0.1, Z * 0.22, Z * 0.07, a, 0, 7); x.fillStyle = w.baum; x.fill(); }
      k(cx, cy - Z * 0.14, Z * 0.06, '#7A4F2E');
    } else if (w.id === 'berge') { /* Tanne */
      rr2(cx - Z * 0.04, cy + Z * 0.18, Z * 0.08, Z * 0.16, 2, '#7A4F2E');
      for (let i = 0; i < 3; i++) { const yy = cy - Z * 0.32 + i * Z * 0.16, b = Z * (0.16 + i * 0.07); x.beginPath(); x.moveTo(cx, yy); x.lineTo(cx + b, yy + Z * 0.24); x.lineTo(cx - b, yy + Z * 0.24); x.closePath(); x.fillStyle = w.baum; x.fill(); }
      x.beginPath(); x.moveTo(cx, cy - Z * 0.32); x.lineTo(cx + Z * 0.07, cy - Z * 0.22); x.lineTo(cx - Z * 0.07, cy - Z * 0.22); x.fillStyle = '#fff'; x.fill();
    } else { /* Laubbaum */
      rr2(cx - Z * 0.05, cy + Z * 0.05, Z * 0.1, Z * 0.28, 2, '#8A5A3B');
      k(cx - Z * 0.12, cy - Z * 0.02, Z * 0.2, w.baum); k(cx + Z * 0.12, cy - Z * 0.04, Z * 0.2, w.baum); k(cx, cy - Z * 0.17, Z * 0.22, '#4DB36B');
    }
  }
  if (t === 'R') {
    if (w.id === 'berge') { x.beginPath(); x.moveTo(cx - Z * 0.4, cy + Z * 0.32); x.lineTo(cx - Z * 0.05, cy - Z * 0.34); x.lineTo(cx + Z * 0.4, cy + Z * 0.32); x.fillStyle = w.fels; x.fill();
      x.beginPath(); x.moveTo(cx - Z * 0.05, cy - Z * 0.34); x.lineTo(cx + Z * 0.1, cy - Z * 0.06); x.lineTo(cx - Z * 0.02, cy - Z * 0.12); x.lineTo(cx - Z * 0.16, cy - Z * 0.04); x.fillStyle = '#fff'; x.fill(); }
    else { x.beginPath(); x.moveTo(cx - Z * 0.34, cy + Z * 0.25); x.lineTo(cx - Z * 0.28, cy - Z * 0.08); x.lineTo(cx - Z * 0.05, cy - Z * 0.26); x.lineTo(cx + Z * 0.26, cy - Z * 0.14); x.lineTo(cx + Z * 0.34, cy + Z * 0.25); x.closePath(); x.fillStyle = w.fels; x.fill();
      x.beginPath(); x.moveTo(cx - Z * 0.05, cy - Z * 0.26); x.lineTo(cx + Z * 0.02, cy + Z * 0.05); x.lineTo(cx - Z * 0.28, cy - Z * 0.08); x.fillStyle = 'rgba(255,255,255,.3)'; x.fill(); }
  }
}
