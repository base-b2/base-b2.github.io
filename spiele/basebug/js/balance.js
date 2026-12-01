/* BaseBug | Balance-Test: spielt Level im Schnelldurchlauf mit einer Standard-Strategie und zeigt, wo es zu leicht
   oder zu schwer wird. Wird nur geladen, wenn die Adresse ?balance enthält (index.html?balance).
   Der echte Spielstand bleibt unberührt: während des Tests wird ein Test-Stand benutzt und nichts gespeichert.

   Standard-Strategie: baut reihum die erlaubten Turmarten auf Bauplätze direkt am Weg, wählt beim Aufstieg zuerst
   Stufenkarten für gebaute Türme, startet jede Welle sofort. Konto und Held wachsen mit dem Level mit. */
'use strict';
const BALANCE = { dt: 0.05, maxZeit: 2400, reihenfolge: ['pfeil', 'kanone', 'frost', 'blitz', 'flak', 'laser', 'mine'] };

/* Bauplätze nach Nähe zum Weg sortieren (viele Wegfelder in der Nachbarschaft zuerst) */
function balancePlaetze() {
  const g = S.karte.grid, wert = (p) => { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const r = g[p.y + dy]; if (r && r[p.x + dx] === 'P') n++; } return n; };
  return [...PADS.keys()].filter((i) => wert(PADS[i]) > 0).sort((a, b) => wert(PADS[b]) - wert(PADS[a]) || PADS[b].y - PADS[a].y);
}
function balanceLevel(info) {
  levelSicher(info); for (const id of ['ov-meldung', 'ov-wahl', 'ov-ende', 'coach']) $(id).hidden = true;
  /* Startwahl wie ein Spieler: aus 3 zufälligen Türmen den ersten der Wunschreihenfolge */
  const angebot = Object.keys(TUERME).filter(turmMoeglich).sort(() => Math.random() - 0.5).slice(0, ZIEHEN.start);
  S.pool = [BALANCE.reihenfolge.find((a) => angebot.includes(a)) || angebot[0]]; let zauber = 0;
  const plaetze = balancePlaetze(); let typ = 0, zeit = 0, aufstiege = 0;
  while (!S.ende && zeit < BALANCE.maxZeit) {
    /* bauen */
    /* Batterie nutzen, wenn Strom knapp; Zauber wirken, sobald bereit und Bugs da sind */
    if (S.akku && S.strom < 3) akkuNutzen();
    if (S.laeuft && S.bugs.length > 4) for (const id of S.zauber) if ((S.zcd[id] || 0) <= 0 && S.strom >= ZAUBER[id].strom + 2) { zauberWirken(id); zauber++; break; }
    const erlaubt = BALANCE.reihenfolge.filter(turmErlaubt);
    for (let v = 0; v < 3 && erlaubt.length; v++) { const a = erlaubt[typ % erlaubt.length], frei = plaetze.find((i) => !S.tuerme.has(i));
      if (frei == null || S.strom < kosten(a)) break; bauen(a, frei); typ++; }
    /* Aufstiege: neue Türme bis 4 Arten, dann Stufen gebauter Türme, Zauber als Ergänzung */
    while (S.aufstiege > 0) { const an = angebote(), gebaut = new Set([...S.tuerme.values()].map((t) => t.a));
      const k = (S.pool.length < 4 && an.find((x) => x.neu)) || an.find((x) => x.evo && gebaut.has(x.turm)) || an.find((x) => x.stufe && gebaut.has(x.turm)) || an.find((x) => x.zauber) || an.find((x) => x.neu) || an[0];
      if (k) waehle(k); S.aufstiege--; aufstiege++; }
    if (!S.laeuft) starteWelle();
    /* Variante "früh": holt Wellen dazu, sobald es erlaubt ist (für die Benchmark-Zeiten) */
    else if (BALANCE.frueh && fruehMoeglich() && S.tuerme.size >= 2 && !S.spawn.length && wellenRest() <= wellenGroesse() * 0.35 && S.hp > S.hpMax * 0.6) starteWelle();
    for (let i = 0; i < 20 && !S.ende; i++) { schritt(BALANCE.dt); zeit += BALANCE.dt; }
  }
  const stufen = Object.values(S.tlv), erg = { L: info.L, hf: info.hf, sieg: S.ende && S.hp > 0, welle: S.welle, wellen: info.wellen, hp: Math.max(0, Math.round(S.hp / S.hpMax * 100)),
    tuerme: S.tuerme.size, maxStufe: stufen.length ? Math.max(...stufen) : 1, aufstiege, minuten: Math.round(zeit / 6) / 10, arten: S.pool.length, zauber, zeit: Math.round(S.zeitLauf || zeit) };
  S = null; return erg;
}
/* Test starten: balanceTest() für Level 1 bis 30, balanceTest([5, 10, 15]) für einzelne Level */
async function balanceTest(level, opt = {}) { BALANCE.frueh = !!opt.frueh;
  const liste = level || Array.from({ length: MAXLV }, (_, i) => i + 1), echt = SP, echtSpeichern = window.speichern, echtMelde = window.melde;
  window.speichern = () => {}; window.melde = () => {}; window.BALANCE_LAEUFT = true; const ergebnisse = [];
  /* Spieler-EP je Level mitzählen, um das Tempo der Spielerstufe zu prüfen */
  const echtKonto = window.kontoEP; let epLevel = 0; window.kontoEP = (n, still) => { if (!still && n > 0) epLevel += n; return echtKonto(n, still); };
  const box = balanceBox(); box.querySelector('pre').textContent = 'Läuft ...';
  try {
    for (const L of liste) {
      SP = leererStand(); SP.konto = { st: Math.round(1 + L * 1.3), ep: 0 }; SP.helden = { bit: Math.max(1, Math.round(L * 0.8)) }; SP.held = 'bit'; SP.frei = L; SP.opt.auto = false;
      /* typische Ausrüstung für dieses Level: vier Teile, Seltenheit und Stufe wachsen mit */
      for (const sl of Object.keys(SLOTS)) { const it = neuesItem(Math.min(3, Math.floor(L / 8)), sl); it.lv = Math.min(RAR[it.r].max, Math.max(1, Math.round(L * 0.7))); SP.angelegt[sl] = it.id; }
      epLevel = 0; const e = balanceLevel(levelInfo(L)); e.ep = Math.round(epLevel); ergebnisse.push(e);
      box.querySelector('pre').textContent = balanceText(ergebnisse) + '\n\nLäuft ...';
      await new Promise((ok) => setTimeout(ok, 0));
    }
  } finally { window.kontoEP = echtKonto; window.BALANCE_LAEUFT = false; SP = echt; window.speichern = echtSpeichern; window.melde = echtMelde; MELDUNGEN.length = 0; S = null; for (const id of ['ov-ende', 'ov-wahl', 'ov-meldung']) $(id).hidden = true; menueZeigen(); }
  box.querySelector('pre').textContent = balanceText(ergebnisse); console.table(ergebnisse); return ergebnisse;
}
/* Spielerstufe nach jedem Level, wenn man nur die Level spielt (Aufgaben, Erfolge und Minispiele bringen in echt noch mehr) */
function balanceKonto(l) { let st = 1, ep = 0; return l.map((e) => { ep += e.ep || 0; while (ep >= kontoZiel(st)) { ep -= kontoZiel(st); st++; } return st; }); }
function balanceText(l) {
  const ks = balanceKonto(l);
  const kopf = 'Level  Ergebnis       HP    Türme  Arten  Stufe  Aufst.  Min.  Sp.-EP  Sp.-St.  Bewertung';
  return [kopf, ...l.map((e) => {
    const bew = !e.sieg ? 'zu schwer' : e.hp >= 95 ? 'zu leicht?' : e.hp < 25 ? 'knapp' : 'passt';
    return [String(e.L).padStart(5), (e.sieg ? 'geschafft' : 'Welle ' + e.welle + '/' + e.wellen).padEnd(14), (e.hp + ' %').padStart(5), String(e.tuerme).padStart(6), String(e.arten).padStart(6),
      String(e.maxStufe).padStart(6), String(e.aufstiege).padStart(7), String(e.minuten).padStart(5), String(e.ep || 0).padStart(7), String(ks[l.indexOf(e)]).padStart(8), ' ' + bew].join(' '); })].join('\n') +
    '\n\nSp.-St. = Spielerstufe nach diesem Level, nur aus Leveln (Ziele: Minispiele 6, Stresstest 10, Härtetests 14, Event 18).';
}
function balanceBox() {
  let b = document.getElementById('balance-box'); if (b) return b;
  b = document.createElement('div'); b.id = 'balance-box'; b.setAttribute('data-roh', '');
  b.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:99;max-width:min(640px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:#1C2E4A;color:#fff;border-radius:14px;padding:12px 14px;font:12px/1.45 "JetBrains Mono",monospace;box-shadow:0 20px 50px rgba(0,0,0,.4)';
  b.innerHTML = '<b style="font-family:Lexend,sans-serif;font-size:14px">Balance-Test</b> <button style="float:right" onclick="this.parentNode.remove()">x</button><pre style="margin:8px 0 0;white-space:pre"></pre>';
  document.body.appendChild(b); return b;
}
/* mit ?balance einen Knopf zum Starten anzeigen */
(() => { const b = balanceBox(); b.querySelector('pre').textContent = 'Spielt Level 1 bis 30 mit einer Standard-Strategie durch.\nDauert etwa eine Minute.';
  const k = document.createElement('button'); k.textContent = 'Test starten'; k.style.cssText = 'margin-top:8px;padding:6px 12px;border-radius:8px;border:0;background:#F7C948;font-weight:700';
  k.onclick = () => { k.remove(); balanceTest(); }; b.appendChild(k); })();
