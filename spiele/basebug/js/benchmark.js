/* BaseBug | Bestzeiten und Benchmarks: ein Level wird wie ein Rechner "gebenchmarkt".
   Gemessen wird die Spielzeit vom ersten Wellenstart bis zum Sieg (Pausen zählen nicht, das Tempo 1x/2x/5x ändert
   die Spielzeit nicht). Drei Stufen je Level: Bronze, Silber, Gold. Unabhängig von den Sternen (Sterne = übrige HP).
   Zielzeiten per ?balance abgestimmt (Dez. 2026): Bronze schafft ein normaler Durchlauf, Silber braucht vorgezogene
   Wellen, Gold zusätzlich einen guten Aufbau (der Balance-Bot mit vorgezogenen Wellen liegt knapp darüber). */
'use strict';
const BENCH_STUFEN = ['bronze', 'silber', 'gold'];
const BENCH_NAME = { bronze: 'Bronze', silber: 'Silber', gold: 'Gold' };
/* Sekunden je Welle: Grundwert + Zuschlag je Level (Härtetests rechnen mit Level + 12) */
const BENCH = { bronze: [29, 0.45], silber: [26, 0.25], gold: [23, 0.1], haerteZuschlag: 12, bits: { bronze: 50, silber: 250 } };
const BENCH_SLOTS = ['tastatur', 'maus', 'kopfhoerer', 'netzteil'];
/* nur reguläre Level und Härtetests haben Benchmarks */
const benchKey = (info) => (info.hf != null ? 'H' + (info.hf + 1) : !info.herausf && !info.event && !info.endlos && info.L ? 'L' + info.L : null);
function benchZiele(info) { const n = info.wellen, l = info.L + (info.hf != null ? BENCH.haerteZuschlag : 0), z = {};
  for (const s of BENCH_STUFEN) z[s] = Math.round(n * (BENCH[s][0] + BENCH[s][1] * l) / 5) * 5; return z; }
/* Gold-Belohnung mit festem Inhalt: Platz je Level, Selten bis Level 14, ab 15 und in Härtetests Episch */
const benchGold = (info) => ({ slot: BENCH_SLOTS[(info.hf != null ? info.hf : info.L) % 4], r: info.hf != null || info.L >= 15 ? 2 : 1 });
const zeitText = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const benchStufe = (zeit, z) => (zeit <= z.gold ? 3 : zeit <= z.silber ? 2 : zeit <= z.bronze ? 1 : 0);
const benchZahl = (stufe) => Object.values(SP.bench || {}).filter((b) => b.stufe >= stufe).length;
/* nach einem Sieg: Bestzeit, Stufe, Belohnungen (je Stufe einmal) und Erfolge */
function benchAuswerten(info, zeit) { const key = benchKey(info); if (!key || window.PRESENTER_AKTIV) return null;
  const z = benchZiele(info), alt = SP.bench[key] || { best: 0, stufe: 0 }, stufe = benchStufe(zeit, z), rekord = !alt.best || zeit < alt.best;
  const neu = []; const titel = info.hf != null ? 'Härtetest ' + (info.hf + 1) : 'Level ' + info.L;
  for (let i = alt.stufe + 1; i <= stufe; i++) { const s = BENCH_STUFEN[i - 1];
    if (s === 'gold') { const g = benchGold(info); feierDazu({ art: 'benchmark', stufe: s, titel, text: RAR[g.r].n + ': ' + SLOTS[g.slot].n }); neuesItem(g.r, g.slot); }
    else { bitsDazu(BENCH.bits[s]); feierDazu({ art: 'benchmark', stufe: s, titel, text: '+' + BENCH.bits[s] + ' Bits' }); }
    neu.push(s); }
  /* die Feier zeigt Benchmarks vor dem Teil, das Gold bringt */
  SP.bench[key] = { best: rekord ? Math.round(zeit * 10) / 10 : alt.best, stufe: Math.max(alt.stufe, stufe) };
  if (rekord && alt.best) feierDazu({ art: 'rekord', titel: zeitText(zeit), text: L('Vorher: {t}', { t: zeitText(alt.best) }) });
  if (benchZahl(3) >= 1) erfolg('uebertaktet');
  for (let k = 0; k < 3; k++) if (Array.from({ length: 10 }, (_, i) => SP.bench['L' + (k * 10 + i + 1)]).every((b) => b && b.stufe >= 3)) erfolg('overclocker');
  return { key, z, zeit, stufe, rekord, vorher: alt.best, neu }; }
/* Benchmark-Boni aus der Sammel-Reihe in den Meilensteinen (dauerhaft, sobald abgeholt) */
function benchBoni(add) { const m = MEILEN.find((x) => x.id === 'gold'); if (!m) return; const st = SP.meil.gold || 0;
  for (let i = 0; i < st; i++) { const b = m.s[i][1].boni; if (b) for (const k in b) add(k, b[k]); } }
function benchBoniHtml() { const b = {}; benchBoni((k, w) => { b[k] = (b[k] || 0) + w; });
  const m = MEILEN.find((x) => x.id === 'gold'), naechst = m.s.find(([z, bel], i) => i >= (SP.meil.gold || 0) && bel.boni);
  return `<div class="etikett" style="margin-top:16px">${L('BENCHMARK-BONI')}</div>` + (Object.keys(b).length
    ? '<div class="chips">' + Object.entries(b).map(([k, w]) => `<span class="chip">${bonusText(k, w)}</span>`).join('') + '</div>'
    : `<p class="leer">${L('Noch keine. Gold-Benchmarks sammeln und in den Meilensteinen abholen.')}</p>`) +
    (naechst ? `<p class="leer">${L('Nächster Bonus bei {n} Gold-Benchmarks: {b}.', { n: naechst[0], b: Object.entries(naechst[1].boni).map(([k, w]) => bonusText(k, w)).join(', ') })}</p>` : ''); }
/* Anzeige beim Level (Auswahl und Härtetests) */
function benchHtml(info) { const key = benchKey(info); if (!key) return ''; const z = benchZiele(info), b = SP.bench[key] || { best: 0, stufe: 0 };
  return `<div class="bench-zeile" aria-label="${L('Benchmark-Zielzeiten')}">${BENCH_STUFEN.map((s, i) => `<span class="bench ${s}${b.stufe > i ? ' an' : ''}" title="${L(BENCH_NAME[s])}"><i></i>${zeitText(z[s])}</span>`).join('')}
    <span class="bench-best">${b.best ? L('Bestzeit {t}', { t: zeitText(b.best) }) : L('Noch keine Bestzeit')}</span></div>`; }
/* kleine Uhr oben im Level: Spielzeit und die nächste noch erreichbare Benchmark-Stufe */
let zeitAlt = '';
function zeitAnzeigen() { const el = $('s-zeit'), key = S && benchKey(S.info); if (!key || window.BALANCE_LAEUFT) { el.hidden = true; return; }
  const z = S.bench || (S.bench = benchZiele(S.info)), t = S.zeitLauf || 0, s = BENCH_STUFEN.slice().reverse().find((x) => t <= z[x]);
  const k = Math.floor(t) + ':' + s; if (k === zeitAlt && !el.hidden) return; zeitAlt = k; el.hidden = false;
  $('s-zeit-t').textContent = zeitText(t); el.className = 'hud-pille hud-zeit ' + (s || 'keine');
  $('s-zeit-z').textContent = s ? L(BENCH_NAME[s]) + ' ' + zeitText(z[s]) : L('Kein Benchmark'); }
/* Archiv: alle Level mit Medaille und Bestzeit auf einen Blick */
function benchListeHtml() {
  const zelle = (key, nr, info) => { const b = SP.bench[key], st = b ? b.stufe : 0, z = benchZiele(info);
    return `<div class="bench-zelle ${st ? BENCH_STUFEN[st - 1] : ''}" title="${L('Gold')} ${zeitText(z.gold)} | ${L('Silber')} ${zeitText(z.silber)} | ${L('Bronze')} ${zeitText(z.bronze)}"><b>${nr}</b><i></i><small>${b && b.best ? zeitText(b.best) : '-'}</small></div>`; };
  let s = `<p class="leer">${L('Gold {g} | Silber {s} | Bronze {b}', { g: benchZahl(3), s: benchZahl(2), b: benchZahl(1) })}</p>`;
  for (let k = 0; k < 3; k++) s += `<div class="etikett" style="margin-top:14px">${L('KAPITEL {n}', { n: k + 1 })} | ${esc(KAPITEL[k].n.toUpperCase())}</div><div class="bench-raster">` +
    Array.from({ length: 10 }, (_, i) => { const L0 = k * 10 + i + 1; return zelle('L' + L0, L0, levelInfo(L0)); }).join('') + '</div>';
  s += `<div class="etikett" style="margin-top:14px">${L('HÄRTETESTS')}</div><div class="bench-raster">` + [0, 1, 2].map((i) => zelle('H' + (i + 1), 'H' + (i + 1), levelInfo(null, i))).join('') + '</div>';
  return s; }
/* MVP: der Turm mit dem meisten Schaden in diesem Level */
function mvpTurm() { let best = null, d = 0; for (const [k, v] of Object.entries(S.dmg || {})) if (TUERME[k] && v > d) { d = v; best = k; } return best ? { a: best, d } : null; }
