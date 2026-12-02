/* BaseBug | Automatische Tests: Spielstand, Belohnungen, Balancing-Formeln, Sprachen, QR-Code.
   Läuft im Browser (tests/index.html lädt das Spiel in einem iframe) und später unter Vitest (siehe vitest.config.js).
   Jeder Test bekommt w = das window des Spiels. */
export const TESTS = {
  /* ---------- Spielstand ---------- */
  'Leerer Stand übersteht die Reparatur ohne Korrektur': (w, t) => { const e = w.standReparieren(w.leererStand()); t.gleich(e.korrigiert, 0); },
  'Müll wird zu einem gültigen Stand': (w, t) => { for (const roh of [null, 42, 'x', [], { bits: 'viel', frei: -3, helden: { niemand: 9 }, items: 'nein' }]) {
    const e = w.standReparieren(roh); t.ok(e.stand.helden.bit >= 1, 'Bit fehlt'); t.ok(e.stand.frei >= 1 && e.stand.frei <= w.MAXLV, 'frei'); t.ok(Number.isFinite(e.stand.bits), 'bits'); } },
  'Neue Felder werden geprüft (Wiki, Talente, Liste)': (w, t) => {
    const roh = w.leererStand(); roh.wiki = { bit: 1, gibtsnicht: 1 }; roh.talente = { bit: { 10: 'a', 20: 'z' }, niemand: { 10: 'a' } }; roh.liste = [{ m: 'stress', w: 12, d: '2026-12-1', h: 'bit' }, { m: '<script>', w: 1 }];
    const e = w.standReparieren(roh); t.gleich(Object.keys(e.stand.wiki).join(), 'bit'); t.gleich(e.stand.talente.bit[10], 'a'); t.gleich(e.stand.talente.bit[20], undefined);
    t.gleich(e.stand.talente.niemand, undefined); t.gleich(e.stand.liste.length, 1); t.ok(e.korrigiert >= 3, 'Korrekturen gezählt'); },
  'Alte Stände ohne neue Felder bekommen Standardwerte': (w, t) => { const roh = w.leererStand(); for (const k of ['wiki', 'login', 'pass', 'store', 'album', 'fotos', 'talente', 'binaer', 'liste']) delete roh[k];
    const s = w.standReparieren(roh).stand; t.ok(s.login && s.pass && s.store && Array.isArray(s.liste), 'Standardwerte fehlen'); },
  'Prüfsumme ist stabil und erkennt Änderungen': (w, t) => { const a = JSON.stringify({ bits: 10 }), b = JSON.stringify({ bits: 11 });
    t.gleich(w.pruefsumme(a), w.pruefsumme(a)); t.ok(w.pruefsumme(a) !== w.pruefsumme(b), 'Änderung nicht erkannt'); },
  'Export: verändert = abgelehnt, ohne Prüfsumme = markiert': (w, t) => { const d = w.exportDaten(); t.gleich(w.importPruefen(d), 'ok');
    const f = JSON.parse(JSON.stringify(d)); f.stand.bits += 1000; t.gleich(w.importPruefen(f), 'falsch');
    const o = JSON.parse(JSON.stringify(d)); delete o.pruef; t.gleich(w.importPruefen(o), 'ohne'); },
  /* ---------- Belohnungen ---------- */
  'Login-Kalender: 7 Tage, Tag 7 episch': (w, t) => { t.gleich(w.LOGIN.length, 7); t.gleich(w.LOGIN[6].item, 2); },
  'Saison-Pass: jede Stufe hat eine Belohnung, Stufe 30 premium legendär': (w, t) => { for (let i = 1; i <= w.PASS.stufen; i++) for (const p of [false, true]) { const b = w.passBel(i, p); t.ok(b.bits || b.daten || b.item != null, 'Stufe ' + i); }
    t.gleich(w.passBel(30, true).item, 3); },
  'Store: nur feste Inhalte, Preise als Text, Echtgeld aus': (w, t) => { t.gleich(w.ECHTGELD_AKTIV, false); for (const p of w.PAKETE) { t.ok(/€$/.test(p.preis) || typeof p.bitsPreis === 'function', p.id + ' Preis'); t.ok(p.inhalt || p.dauer || p.pass, p.id + ' Inhalt'); } },
  'Store: Ausrüstung des Tages fest, ohne Event-Sets, gleich für den ganzen Tag': (w, t) => { const a = w.tagesWare(), b = w.tagesWare(); t.gleich(JSON.stringify(a), JSON.stringify(b));
    t.gleich(a.length, 4); for (const x of a) { t.ok(!w.SETS[x.set].exklusiv, 'Event-Set ' + x.set); t.ok(w.SLOTS[x.slot], x.slot); t.ok(x.bits > 0 || /€$/.test(x.preis), x.id + ' Preis'); }
    for (const p of w.PAKETE) { const i = w.paketInhalt(p); for (const x of (i && i.teile) || []) t.ok(!w.SETS[x.set].exklusiv, p.id + ' Event-Set'); } },
  'Stufen: alte Teile werden übernommen (Mythisch -> Legendär 2, Quanten bleibt)': (w, t) => { const s = w.standReparieren({ items: [{ id: 1, slot: 'maus', r: 4, lv: 45, set: 'gaming' }, { id: 2, slot: 'maus', r: 5, lv: 55, set: 'retro' }, { id: 3, slot: 'maus', r: 2, u: 1, lv: 3, set: 'retro' }] });
    const l = (s.stand || s).items; t.gleich(l[0].r + '/' + l[0].u, '3/2'); t.gleich(l[1].r + '/' + l[1].u, '4/0'); t.gleich(l[2].r + '/' + l[2].u, '2/1'); t.gleich(l[0].lv, 45);
    let m = 0; for (const r of [0, 1, 2, 3]) for (const u of [0, 1, 2].slice(0, w.RAR[r].unter + 1)) { const x = w.rarM({ r, u }); t.ok(x > m, 'Wert steigt ' + r + '/' + u); m = x; } t.ok(w.rarM({ r: 4, u: 0 }) > m, 'Quanten am stärksten'); },
  'Upcycling: Regeln für Platz, Set und Anzahl': (w, t) => { const ev = w.eval; ev('window.__echtSP = SP; SP = leererStand(); window.BALANCE_LAEUFT = true'); try {
      const n = (r, slot, set, u = 0) => { const it = w.neuesItem(r, slot, set); it.u = u; return it; };
      n(0, 'maus', 'buero'); n(0, 'tastatur', 'buero'); t.gleich(w.fusionsGruppen().length, 0, 'Gewöhnlich: Platz verschieden');
      n(0, 'maus', 'gaming'); t.gleich(w.fusionsGruppen().length, 1, 'Gewöhnlich: 2 Teile, Set egal');
      n(1, 'kopfhoerer', 'buero'); n(1, 'kopfhoerer', 'gaming', 1); n(1, 'kopfhoerer', 'retro'); const g = w.fusionsGruppen().find((x) => x[0].slot === 'kopfhoerer'); t.ok(g, 'Selten: Set egal');
      const h = g.find((i) => i.u === 1), e = w.fusioniere(g); t.gleich(e.neu, h, 'Hauptteil = stärkstes'); t.gleich(w.rarName(h), 'Selten 2');
      n(1, 'netzteil', 'buero', 2); n(1, 'netzteil', 'buero', 2); n(1, 'netzteil', 'server', 2); t.ok(!w.fusionsGruppen().some((x) => x[0].slot === 'netzteil'), 'Stufenwechsel braucht gleiches Set');
      const ev = n(1, 'netzteil', 'hackathon', 2); t.gleich(w.fusWarnung([ev, ...w.SP.items.filter((i) => i.slot === 'netzteil' && i.set === 'buero')], w.SP.items.find((i) => i.set === 'buero' && i.slot === 'netzteil')).length, 1, 'Warnung bei Event-Teil');
    } finally { ev('SP = window.__echtSP; window.BALANCE_LAEUFT = false'); } },
  'Helden: Rolle, Preise 0 bis 4.000, Fotos und Wiki für alle': (w, t) => { for (const [k, h] of Object.entries(w.HELDEN)) { t.ok(w.HELD_ROLLEN[h.rolle], k + ' Rolle'); t.ok(h.preis >= 0 && h.preis <= 4000, k + ' Preis');
      t.ok(w.FOTOS_HELD[k] && w.FOTOS_HELD[k].length === 2, k + ' Fotos'); t.ok(w.WIKI.some((e) => e.id === k || (e.frei && e.frei.held === k)), k + ' Wiki'); t.ok(w.SVG_TEILE['held_' + k], k + ' Grafik');
      if (h.neu34) t.ok(w.ERFOLGE.some((e) => e.id === 'held_' + k), k + ' Erfolg'); } },
  'Feiern: jede Belohnung sagt, wo sie liegt': (w, t) => { for (const e of [{ art: 'item', item: { id: 1 } }, { art: 'erfolg' }, { art: 'foto', id: 'bug_1' }, { art: 'pass', stufe: 2 }, { art: 'benchmark', stufe: 'silber' }, { art: 'kiste', items: 1 }, { art: 'frei', held: 'pixel' }, { art: 'inhalt', wo: 'buecher' }])
    { const o = w.feierOrt(e); t.ok(o && o.t, e.art); } },
  'Wiki: jeder Begriff hat DE und EN, Links nur auf Wikipedia': (w, t) => { const ids = new Set();
    for (const e of w.WIKI) { t.ok(!ids.has(e.id), 'doppelt ' + e.id); ids.add(e.id); t.ok(e.de.n && e.de.t && e.en.n && e.en.t, e.id);
      for (const l of Object.values(e.wp || {})) t.ok(!l || /^https:\/\/(de|en)\.wikipedia\.org\/wiki\//.test(l), e.id + ' Link'); } },
  'Schnappschüsse: zwei je Gegner, Texte in beiden Sprachen': (w, t) => { for (const g in w.FOTOS) { t.gleich(w.FOTOS[g].length, 2); t.ok(w.GEGNER[g], g); for (const f of w.FOTOS[g]) t.ok(f.de && f.en, g); } },
  'Fotoalbum: Gegner, Helden, Türme und Makros, alle mit DE und EN': (w, t) => { const l = w.fotoListe(), ids = new Set(l.map((f) => f.id));
    t.gleich(ids.size, l.length); t.gleich(l.filter((f) => f.gr === 'held').length, Object.keys(w.HELDEN).length * 2); t.gleich(l.filter((f) => f.gr === 'turm').length, Object.keys(w.TUERME).length * 2);
    for (const f of l) { const i = w.fotoInfo(f.id); t.gleich(i.gr, f.gr, f.id); t.ok(/^[a-z0-9_]{1,24}$/.test(f.id), f.id); if (f.gr !== 'gegner') { const d = w.fotoDaten(f); t.ok(d.de && d.en, f.id); } }
    for (const g in w.MAKRO) t.ok(w.FOTOS[g], 'Makro ohne Selfies: ' + g); },
  'Fotos werden gezeichnet, ohne Fehler': (w, t) => { const c = w.document.createElement('canvas'); c.width = c.height = 64; for (const f of w.fotoListe()) w.fotoZeichnen(c, f.id); t.ok(true); },
  /* ---------- Balancing-Formeln ---------- */
  'Spielerstufe: steigend, Freischaltungen in sinnvoller Reihenfolge': (w, t) => { let vor = 0; for (let st = 1; st < 40; st++) { const z = w.kontoZiel(st); t.ok(z > vor, 'kontoZiel ' + st); vor = z; }
    const summe = (n) => { let s = 0; for (let st = 1; st < n; st++) s += w.kontoZiel(st); return s; };
    t.ok(summe(18) > 2 * summe(10), 'Event deutlich später als Stresstest'); t.ok(w.FREI.minispiele < w.FREI.stresstest && w.FREI.stresstest < w.FREI.haertetests && w.FREI.haertetests < w.FREI.event, 'Reihenfolge'); },
  'Wellen, Heldenkosten, EP-Ziel': (w, t) => { t.gleich(w.wellenZahl(1), 12); t.ok(w.wellenZahl(30) <= w.WELLEN.max, 'max'); t.ok(w.heldKosten(10) > w.heldKosten(9), 'heldKosten'); t.ok(w.epZiel(5) > w.epZiel(4), 'epZiel'); },
  'Paket 6 startet in der 2. Welt, in dieser Reihenfolge': (w, t) => { const f = w.FEATURE_AB; t.ok(f.gelaende === 11 && f.gelaende < f.wetter && f.wetter < f.synergie && f.synergie < f.elite, 'FEATURE_AB'); },
  /* ---------- Benchmarks, Wellen vorziehen, Anzeige ---------- */
  'Benchmarks: Gold < Silber < Bronze, Härtetests länger': (w, t) => { for (let L = 1; L <= 30; L++) { const z = w.benchZiele(w.levelInfo(L)); t.ok(z.gold < z.silber && z.silber < z.bronze, 'Level ' + L); }
    t.ok(w.benchZiele(w.levelInfo(null, 0)).gold > w.benchZiele(w.levelInfo(10)).gold, 'Härtetest'); t.gleich(w.benchStufe(1, { gold: 5, silber: 6, bronze: 7 }), 3); t.gleich(w.benchStufe(99, { gold: 5, silber: 6, bronze: 7 }), 0); },
  'Benchmarks: Gold-Teil hat festen Inhalt': (w, t) => { const a = w.benchGold(w.levelInfo(7)), b = w.benchGold(w.levelInfo(7)); t.gleich(a.slot, b.slot); t.gleich(a.r, 1); t.gleich(w.benchGold(w.levelInfo(20)).r, 2); },
  'Zeit und kompakte Zahlen': (w, t) => { t.gleich(w.zeitText(125), '2:05'); t.gleich(w.zahlKurz(56000), '56K'); t.ok(/^1[.,]2M$/.test(w.zahlKurz(1200000)), '1,2M'); t.gleich(w.zahlKurz(42), '42'); },
  'Wellen vorziehen: Grenzen und Bonus': (w, t) => { t.ok(w.FRUEH.maxVoraus >= 1 && w.FRUEH_BONUS.min >= 1 && w.FRUEH_BONUS.max > w.FRUEH_BONUS.min, 'Werte'); },
  'Gold-Meilenstein mit dauerhaften Boni': (w, t) => { const m = w.MEILEN.find((x) => x.id === 'gold'); t.ok(m && m.s.some(([, b]) => b.boni), 'Reihe fehlt'); },
  /* ---------- Sprachen ---------- */
  'Englisch: Muster, Zahlen und Rückfall auf Deutsch': (w, t) => { if (w.SPRACHE !== 'en') return t.uebersprungen('Spiel läuft auf Deutsch');
    t.gleich(w.uebersetze('Welle 3 geschafft'), 'Wave 3 cleared'); t.gleich(w.zahlEn('1.234 und 1,5'), '1,234 und 1.5'); t.gleich(w.zahlEn('1,000'), '1,000');
    t.gleich(w.uebersetze('Xyzzy 123'), 'Xyzzy 123'); },
  /* ---------- QR-Code ---------- */
  'QR: Formatinformation und Reed-Solomon-Prüfung stimmen': (w, t) => {
    const daten = new TextEncoder().encode('https://base-b.de/spiele/basebug/#bb=1.1.abc.' + 'x'.repeat(300));
    const m = w.qrErzeugen(daten), n = m.length; t.ok((n - 17) % 4 === 0, 'Größe');
    /* Format aus der ersten Kopie lesen und gegen alle 32 gültigen Codewörter prüfen */
    const bit = (x, y) => (m[y][x] ? 1 : 0); let f = 0;
    for (let i = 0; i <= 5; i++) f |= bit(8, i) << i; f |= bit(8, 7) << 6; f |= bit(8, 8) << 7; f |= bit(7, 8) << 8; for (let i = 9; i < 15; i++) f |= bit(14 - i, 8) << i;
    let ok = false; for (let d = 0; d < 32; d++) { let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); if ((((d << 10) | r) ^ 0x5412) === f) { ok = (d >> 3) === 1; } }
    t.ok(ok, 'Formatinformation (Stufe L) ungültig');
    /* zweite Kopie muss gleich sein */
    let f2 = 0; for (let i = 0; i < 8; i++) f2 |= bit(n - 1 - i, 8) << i; for (let i = 8; i < 15; i++) f2 |= bit(8, n - 15 + i) << i; t.gleich(f2, f);
    /* Reed-Solomon: Rest eines Blocks mit seinem Prüfteil ist null */
    const d = Array.from({ length: 40 }, (_, i) => (i * 37 + 11) & 255), tl = w.qrTeiler(20), e = w.qrRest(d, tl);
    t.ok(w.qrRest(d.concat(e), tl).every((x) => x === 0), 'Reed-Solomon'); },
};
