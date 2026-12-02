/* BaseBug | Menü: Ausrüstung, Helden, Spielen, Aufgaben, Archiv, Einstellungen. */
'use strict';
let gewLv = Math.min(SP.frei, MAXLV), tab = 'spielen', unter = { aufgaben: '', archiv: 'wiki' }, zeigeHeld = null;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const zahl = (n) => Math.round(n).toLocaleString('de-DE');
const fmt = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d).toLocaleString('de-DE');

/* Canvas mit data-b="held:bit" / "turm:pfeil" / "gegner:bug" / "item:maus" bemalen */
function malen(root) {
  for (const c of root.querySelectorAll('canvas[data-b]')) {
    const [art, id] = c.dataset.b.split(':'), x = c.getContext('2d'), s = c.width; x.clearRect(0, 0, s, s);
    if (art === 'held') heldMalen(x, id, 0, 0, s);
    if (art === 'turm') zeichneTurm(x, id, s / 2, s / 2, s * 0.95, 0);
    if (art === 'gegner') bild(x, GEGNER[id].bild, s * 0.1, s * 0.1, s * 0.8, false, null, GEGNER_FARBE[id]);
    if (art === 'item') bild(x, SLOTS[id].bild, s * 0.15, s * 0.15, s * 0.7);
  }
}
const cvs = (b, px, gesperrt) => /^(item|turm|held):/.test(b) ? `<span class="ico ${gesperrt ? 'blur' : ''}">${svg(b.replace(/:/g, '_'), px)}</span>` : `<canvas data-b="${b}" width="${px * 2}" height="${px * 2}" style="width:${px}px;height:${px}px" class="${gesperrt ? 'blur' : ''}"></canvas>`;
const STERN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.85 5.9 6.5.92-4.7 4.55 1.13 6.43L12 17.35l-5.78 3.05 1.13-6.43-4.7-4.55 6.5-.92z"/></svg>';
const sterneHtml = (st) => `<span class="sterne-reihe" role="img" aria-label="${st} von 3 Sternen">` + [1, 2, 3].map((i) => `<span class="stern ${i <= st ? 'an' : 'aus'}" style="--i:${i}">${STERN}</span>`).join('') + '</span>';
const balken = (a, z) => `<div class="balken"><i style="width:${Math.min(100, a / z * 100)}%"></i></div>`;
const seg = (id, opts) => `<div class="segment" role="tablist">${opts.map(([k, n]) => `<button role="tab" data-seg="${id}:${k}" aria-selected="${unter[id] === k}">${n}</button>`).join('')}</div>`;

function menueZeigen() {
  if (typeof geistAufraeumen === 'function') geistAufraeumen();
  /* laufen gerade Upcycles, nicht dazwischen neu zeichnen (sonst hängende oder doppelte Karten); werkbankNeu() holt es nach */
  if (!fusIntern && (fusAktiv || fusLaeuft) && !$('menue').hidden && tab === 'ausruestung') { kontoZeigen(); return; }
  $('menue').hidden = false; $('spiel').hidden = true;
  /* Menü in den Farben der Welt, in der man gerade spielt (Kapitel des gewählten Levels) */
  const welt = WELTEN[Math.min(2, Math.floor((Math.min(gewLv, MAXLV) - 1) / 10))];
  const m = $('menue').style; m.setProperty('--m-boden', welt.boden); m.setProperty('--m-boden2', welt.boden2); m.setProperty('--m-fuge', welt.fuge); m.setProperty('--m-pfad', welt.pfad);
  const inh = $('inhalt');
  try {
    tagPruefen(); erfolgePruefen(); kontoZeigen(); datenZeigen();
    if (!bitsAnim) { $('m-bits').textContent = zahl(SP.bits); bitsAnz = SP.bits; }
    for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-selected', b.dataset.tab === tab);
    const n = offeneBelohnungen(); $('punkt-aufgaben').hidden = !(n || hubPunkte()); $('punkt-store').hidden = !storePunkt(); $('punkt-ausruestung').hidden = !SP.items.some((i) => i.neu);
    inh.innerHTML = ({ spielen: tabSpielen, helden: tabHelden, ausruestung: tabAusruestung, aufgaben: tabAufgaben, archiv: tabArchiv, store: tabStore })[tab]();
    malen(inh); meldungZeigen();
  } catch (e) {
    /* Notfall-Ansicht: nie einen leeren Bildschirm zeigen */
    console.error('BaseBug: Menü konnte nicht angezeigt werden', e);
    inh.innerHTML = `<div class="etikett">FEHLER IM SPIELSTAND</div><h2>Da ist ein Bug im Speicher.</h2>
      <p>Der Spielstand enthält Werte, mit denen das Menü nicht umgehen kann. Reparieren ersetzt nur die ungültigen Einträge, der Rest bleibt erhalten.</p>
      <button class="knopf" data-akt="reparieren">Spielstand reparieren</button>
      <button class="knopf2" data-akt="einst">Einstellungen öffnen</button>`;
  }
  for (const b of inh.querySelectorAll('[data-seg]')) b.onclick = () => { const [i, k] = b.dataset.seg.split(':'); unter[i] = k; ton('klick'); menueZeigen(); };
  for (const b of inh.querySelectorAll('[data-akt]')) b.onclick = () => { ton('klick'); AKTION[b.dataset.akt](b.dataset.wert, b); };
  extrasBinden(inh);
  speichern(); feierZeigen();
}
function erfolgePruefen() {
  if (Object.keys(HELDEN).every((h) => SP.helden[h])) erfolg('alleh');
  if (Object.values(SP.angelegt).every((v) => v != null && itemById(v))) erfolg('voll');
  skinsPruefen();
  if (aktivesSet()) erfolg('set');
  const rang = Math.max(-1, ...SP.items.map(rarRang));
  if (rang >= 3) erfolg('selten2'); if (rang >= 6) erfolg('episch2'); if (rang >= 9) erfolg('legendaer2'); if (rang >= 10) erfolg('quanten');
  for (const h in HELDEN) { if (HELDEN[h].neu34 && SP.helden[h]) erfolg('held_' + h); if (SP.helden[h] >= HELD_MAX) erfolg('heldmax'); }
}

/* ---------- Spielen ---------- */
function tabSpielen() {
  const ki = Math.min(2, Math.floor((gewLv - 1) / 10)), k = KAPITEL[ki], st = SP.sterne[gewLv] || 0, erst = !SP.sterne[gewLv];
  const garant = gewLv % 5 === 0 && !SP.garantie[gewLv];
  const offen = abholAnzahl();
  let h = `<div class="etikett">KAPITEL ${ki + 1}</div><h2>${k.n}</h2>
  <div class="buehnen-karte ${k.k}">
   <canvas id="vorschau" width="160" height="160" style="width:120px;height:120px"></canvas>
   ${offen ? `<div><button class="belohnung-zeile abhol-zeile" data-akt="zuaufgaben">${IK.geschenk}${L('Belohnungen abholbereit')}<span>${offen}</span></button></div>` : ''}
   <div class="levelwahl">
    <button class="ikon" data-akt="lvzur" aria-label="Level zurück" ${gewLv <= 1 ? 'disabled' : ''}>${IK.links}</button>
    <div><div class="etikett">LEVEL</div><div class="levelnr">${gewLv}</div><div class="sterne">${sterneHtml(st)}</div></div>
    <button class="ikon" data-akt="lvvor" aria-label="Level weiter" ${gewLv >= Math.min(SP.frei, MAXLV) ? 'disabled' : ''}>${IK.rechts}</button>
   </div>
   <div class="etikett">${wellenZahl(gewLv)} WELLEN | BOSS ALLE 5 WELLEN</div>
   <div class="belohnung-zeile">${erst ? 'Erstbelohnung' : 'Belohnung'}: ca. ${Math.round((25 + gewLv * 6 + 20) * wellenZahl(gewLv) / 10 * (erst ? 1 : 0.35))} Bits${garant ? ' + garantiert Ausrüstung (' + RAR[gewLv >= 25 ? 3 : gewLv >= 15 ? 2 : 1].n + ')' : ''}</div>
   ${benchHtml(levelInfo(gewLv))}
  </div>
  ${buchLeiste()}
  ${kisteHtml()}
  <button class="knopf" data-akt="spielen">Spielen${datenKostenHtml()}</button>${(() => { const n = naechsteFreischaltung(); return n ? `<p class="leer" style="text-align:center">Nächste Freischaltung bei Spielerstufe ${n.st}: ${n.t}</p>` : ''; })()}
  ${herausfHtml()}
  <div class="etikett" style="margin-top:24px">HÄRTETESTS | 20 WELLEN, 4 BOSSE</div><div class="liste">`;
  const kk = kampfkraft();
  for (let i = 0; i < 3; i++) {
    const stufeOk = istFrei('haertetests'), frei = stufeOk && (SP.frei > (i + 1) * 10 || SP.sterne[(i + 1) * 10]), done = SP.herausf[i];
    h += `<div class="zeile ${frei ? '' : 'gesperrt-zeile'}"><div style="flex:1"><b>Härtetest ${i + 1}: ${KAPITEL[i].n}</b>
     <p>${frei ? `Empfohlene Kampfkraft ${zahl(HAERTE.empfohlen[i])} | deine: ${zahl(kk)}` : stufeOk ? `Ab Level ${(i + 1) * 10} geschafft` : abStufe('haertetests') + ' | ' + L('Level {n} geschafft', { n: (i + 1) * 10 })}</p>
     ${frei ? benchHtml(levelInfo(null, i)) : ''}<p>${done ? 'Geschafft ✓ | Wiederholung: ' + 120 * (i + 1) + ' Bits + Ausrüstung' : 'Belohnung: ' + 400 * (i + 1) + ' Bits + ' + (i >= 1 ? 'legendäre' : 'epische') + ' Ausrüstung'}</p></div>
     <button class="knopf-klein" data-akt="haerte" data-wert="${i}" ${frei ? '' : 'disabled'}>${frei ? 'Start' : IK.schloss}</button></div>`;
  }
  return h + '</div>';
}
let vt = 0;
function vorschau() { const c = $('vorschau'); if (!c) return; const x = c.getContext('2d'); x.clearRect(0, 0, 160, 160);
  x.globalAlpha = 0.18; x.fillStyle = '#1C2E4A'; x.beginPath(); x.ellipse(80, 148, 44 - (reduziert ? 0 : Math.sin(vt * 3) * 3), 7, 0, 0, 7); x.fill(); x.globalAlpha = 1;
  heldMalen(x, SP.held, 10, 6 + (reduziert ? 0 : Math.sin(vt * 3) * 4), 140, !reduziert && vt % 3.2 > 3.02); }

/* ---------- Helden ---------- */
let heldFilter = '';
/* Rollen-Symbol: kleines Linien-Icon in der Farbe der Rolle */
const ROLLEN_ICON = { Allrounder: 'M12 4v16M4 12h16', Einzelziel: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', 'Fläche': 'M12 12m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  Kontrolle: 'M12 3v18M4 7.5l16 9M20 7.5l-16 9', 'Unterstützung': 'M12 20V4M6 10l6-6 6 6', Verteidigung: 'M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z',
  Mehrfachziel: 'M5 6l6 6-6 6M13 6l6 6-6 6', Luftabwehr: 'M3 18l9-12 9 12M8 18h8', Fallen: 'M4 16h16M6 16l2-6 2 6M10 16l2-6 2 6M14 16l2-6 2 6', Heilung: 'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z' };
const rolleSym = (r) => `<svg class="rolle-sym" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="${ROLLEN_FARBE[r] || 'currentColor'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ROLLEN_ICON[r] || ''}"/></svg>`;
function tabHelden() {
  const id = zeigeHeld || SP.held, h = HELDEN[id], lv = SP.helden[id], w = heldWerte(id);
  const rollen = [...new Set(Object.values(HELDEN).map((x) => x.rolle))];
  let s = `<div class="etikett">HELDEN</div><h2>Wer jagt die Bugs?</h2>
    <div class="rollen-filter" role="group" aria-label="${L('Nach Rolle filtern')}">${['', ...rollen].map((r) => `<button class="chip-knopf${heldFilter === r ? ' an' : ''}" data-akt="heldfilter" data-wert="${r}" aria-pressed="${heldFilter === r}">${r ? rolleSym(r) + L(r) : L('Alle')}</button>`).join('')}</div><div class="helden">`;
  for (const k in HELDEN) { const x = HELDEN[k], hat = SP.helden[k]; if (heldFilter && x.rolle !== heldFilter) continue;
    s += `<button class="held ${hat ? '' : 'gesperrt'}" data-akt="heldzeig" data-wert="${k}" aria-pressed="${id === k}">${cvs('held:' + k, 56)}<b>${x.n}</b><small class="held-rolle">${rolleSym(x.rolle)}${L(x.rolle)}</small><span>${hat ? 'Stufe ' + hat + (SP.held === k ? ' | aktiv' : '') : zahl(x.preis) + ' Bits'}</span></button>`; }
  s += `</div><div class="detail"><span class="held-gross${lv ? '' : ' gesperrt'}">${svg('held_' + id, 92)}</span><div class="etikett">${lv ? 'STUFE ' + lv + ' / ' + HELD_MAX : 'GESPERRT'}</div><h2 style="margin:4px 0">${h.n}</h2><p>${L(h.info)}</p>
  <table class="werte"><tr><th>${L('Rolle')}</th><td><b>${L(h.rolle)}</b> | ${L(HELD_ROLLEN[h.rolle])}</td></tr><tr><th>Atk.</th><td>${fmt(w.atk)}${lv && lv < HELD_MAX ? ' <span class="plus">-> ' + fmt(w.atk * WACHS.held) + '</span>' : ''}</td></tr>
  <tr><th>Feuerrate</th><td>${fmt(w.rate, 2)}/s</td></tr><tr><th>Krit.</th><td>${Math.round(w.krit * 100)} % (doppelter Schaden)</td></tr>
  <tr><th>Angriff</th><td>${h.artT}</td></tr><tr><th>Skill<br>${h.f.n}</th><td>${h.f.t} Abklingzeit ${h.f.cd} s.</td></tr></table>`;
  if (!lv) { s += `<button class="knopf" data-akt="heldkauf" data-wert="${id}" ${SP.bits < h.preis ? 'disabled' : ''}>Freischalten | ${zahl(h.preis)} Bits</button>`;
    s += SP.probe[id] ? `<p class="leer">${L('Probespiel schon genutzt.')}</p>`
      : `<button class="knopf2" data-akt="heldprobe" data-wert="${id}">${L('Einmal gratis ausprobieren')} | Level ${Math.min(SP.frei, MAXLV)}</button>`; }
  else { if (SP.held !== id) s += `<button class="knopf" data-akt="heldwahl" data-wert="${id}">Einsetzen</button>`;
    if (lv < HELD_MAX) s += `<button class="knopf2" data-akt="heldauf" data-wert="${id}" ${SP.bits < heldKosten(lv) ? 'disabled' : ''}>Verbessern | ${heldKosten(lv)} Bits</button>`;
    else s += '<p>Höchste Stufe erreicht.</p>'; s += talenteHtml(id); }
  return s + '</div>';
}

/* ---------- Ausrüstung ---------- */
function tabAusruestung() {
  const b = ausrBonus();
  let s = `<div class="etikett">AUSRÜSTUNG</div><h2>Kampfkraft ${zahl(kampfkraft())}</h2><div class="ausr">`;
  const slotKnopf = (sl) => { const it = itemById(SP.angelegt[sl]);
    const sst = it && setStufen()[it.set];
    return `<button class="slot ${it ? 'r' + it.r + ' u' + (it.u || 0) : ''}${sst ? ' set-an' : ''}" ${sst ? `style="--sf:${SETS[it.set].f}"` : ''} data-akt="${it ? 'item' : 'slotleer'}" data-wert="${it ? it.id : sl}">${cvs('item:' + sl + (it ? ':' + it.set : ''), 40, !it)}${it ? rarSym(it.r, 13, it.u) : ''}<span>${it ? 'St. ' + it.lv : SLOTS[sl].n}</span></button>`; };
  s += `<div class="ausr-spalte">${slotKnopf('tastatur')}${slotKnopf('maus')}</div>${cvs('held:' + SP.held, 110)}<div class="ausr-spalte">${slotKnopf('kopfhoerer')}${slotKnopf('netzteil')}</div></div>
  <div class="ausr-werte">${Object.keys(SLOTS).map((sl) => `<div class="wert-kachel${b[sl] ? '' : ' null'}"><span>${SLOTS[sl].stat}</span><b>+${fmt(b[sl])}${SLOTS[sl].einh ? ' ' + SLOTS[sl].einh : ''}</b></div>`).join('')}</div>
  `;
  const ab = ausrBoni(), stufen = setStufen(), l = angelegteItems();
  /* Zusatzboni stehen ganz unten im Tab */
  const zusatz = `<div class="etikett" style="margin-top:20px">ZUSATZBONI IM LEVEL</div>` + (Object.keys(ab).length ? '<div class="chips">' + Object.entries(ab).map(([k, w]) => `<span class="chip">${bonusText(k, w)}</span>`).join('') + '</div>'
    : '<p class="leer">Seltene, epische und legendäre Teile bringen Zusatzboni. Vier Teile desselben Sets bringen einen Set-Bonus.</p>');
  /* Sets: Fortschritt in Punkten, aktive Stufen in der Farbe des Sets */
  s += `<div class="etikett" style="margin-top:12px">SETS</div><div class="sets">` + Object.entries(SETS).filter(([id, st]) => !st.exklusiv || l.some((i) => i.set === id) || SP.items.some((i) => i.set === id)).map(([id, st]) => {
    const n = l.filter((i) => i.set === id).length, stf = stufen[id] || 0;
    return `<div class="set-zeile ${stf ? 'aktiv s' + stf : ''}" style="--sf:${st.f}"><div class="set-kopf"><b>${st.n}</b><span class="set-punkte">${[1, 2, 3, 4].map((i) => `<i class="${i <= n ? 'an' : ''}"></i>`).join('')}</span></div>
      <p class="${stf >= 2 ? 'an' : ''}"><span class="set-stufe">2</span>${st.b2.t}</p><p class="${stf >= 4 ? 'an' : ''}"><span class="set-stufe">4</span>${st.b4.t}</p></div>`; }).join('') + '</div>';
  const fg = fusionsGruppen();
  if (fg.length) s += werkbank(fg);
  s += `<div class="etikett" style="margin-top:16px">INVENTAR | ${SP.items.length} TEILE</div><p class="leer">${L('Upcyceln immer mit gleichem Platz: 2 gewöhnliche Teile ergeben ein seltenes. Innerhalb einer Hauptstufe (z. B. Selten → Selten 1 → Selten 2) reichen 2 Teile, das Set ist egal. Für die nächste Hauptstufe braucht es 3 Teile mit gleichem Set und gleicher Stufe. Quanten gibt es nur aus Legendär 2.')}</p>`;
  if (!SP.items.length) return s + '<p class="leer">Noch leer. Bosse, Gummienten und jedes fünfte Level lassen Ausrüstung fallen.</p>' + skinHtml() + zusatz + benchBoniHtml();
  const angelegt = new Set(Object.values(SP.angelegt));
  s += '<div class="inventar">';
  /* angelegte Teile eines aktiven Sets leuchten in der Set-Farbe */
  const leuchtet = (it) => angelegt.has(it.id) && stufen[it.set] ? ` set-an" style="--sf:${SETS[it.set].f}` : '';
  for (const it of [...SP.items].sort((a, c) => rarRang(c) - rarRang(a) || c.lv - a.lv))
    s += `<button class="item r${it.r} u${it.u || 0}${SETS[it.set].exklusiv ? ' event' : ''}${leuchtet(it)}" data-akt="item" data-wert="${it.id}" aria-label="${esc(itemName(it) + ', ' + rarName(it))}">${cvs('item:' + it.slot + ':' + it.set, 36)}<span>St. ${it.lv}</span>${rarSym(it.r, 13, it.u)}<i class="set-mark">${SETS[it.set].n}</i>${angelegt.has(it.id) ? '<i class="an-mark">✓</i>' : ''}${it.neu ? '<i class="neu-mark">NEU</i>' : ''}</button>`;
  return s + '</div>' + skinHtml() + zusatz + benchBoniHtml();
}
/* Upcycling-Werkbank im Ausrüstungs-Tab: die Teile fliegen ins Hauptteil, das eine Stufe aufsteigt */
/* Hauptteil je Gruppe: gewählt über das Ergebnis-Set (oder im Teil-Fenster), sonst das stärkste Teil */
const fusWahl = new Map();
const fusKey = (gr) => fusSchluessel(gr[0]);
function fusHaupt(gr) { const w = fusWahl.get(fusKey(gr)); if (w == null) return null;
  if (typeof w === 'number') return gr.find((i) => i.id === w) || null;
  return [...gr].filter((i) => i.set === w).sort(fusStaerke)[0] || null; }
const fusTeile = (gr) => { const a = fusAuswahl(gr, fusHaupt(gr)); return [a.haupt, ...a.weg]; };
const fusZielSet = (gr) => fusTeile(gr)[0].set;
const zielName = (it) => rarName(fusZiel(it));
function werkbank(fg) {
  return `<div class="werkbank"><div class="etikett">${IK.fusion}UPCYCLING | ${fg.length} MÖGLICH</div>` + (fusHinweis ? `<p class="fus-hinweis">${fusHinweis}</p>` : '') + fg.map((gr, i) => {
    const sl = gr[0].slot, teile = fusTeile(gr), h = teile[0], z = fusZiel(h), ziel = h.set, key = fusKey(gr);
    const sets = [...new Set(gr.map((t) => t.set))], warn = fusWarnung(gr, h).length;
    return `<div class="fus-zeile r${z.r}${fusOffen.has(key) ? ' wahl' : ''}" data-fz="${i}" data-key="${key}">
      <div class="fus-teile">${teile.map((it, j) => `<span class="fus-teil r${it.r}${j ? '' : ' haupt'}${SETS[it.set].exklusiv ? ' event' : ''}">${cvs('item:' + sl + ':' + it.set, 30)}${rarSym(it.r, 11, it.u)}<i>St. ${it.lv}</i></span>`).join('')}</div>
      <span class="fus-pfeil" aria-hidden="true">→</span>
      <span class="fus-ziel r${z.r}">${cvs('item:' + sl + ':' + ziel, 30)}<i>?</i></span>
      <div class="fus-text"><b>${SLOTS[sl].n}</b><p>${rarName(h)} → <span class="fus-r">${zielName(h)}</span>${gr.length > teile.length ? ' | ' + gr.length + ' Stück' : ''}</p>
        <p class="fus-regel">${h.r === 0 ? L('2 Teile, Set egal') : z.r > h.r ? L('Neue Hauptstufe: gleiches Set, gleiche Stufe') : L('2 Teile derselben Hauptstufe, Set egal')}</p></div>
      <button class="knopf-klein" data-akt="fusion" data-wert="${key}">Upcyceln</button>
      <div class="fus-sets"><span class="etikett">${L('HAUPTTEIL | ERGEBNIS-SET')}</span>${sets.map((s) => `<button class="fus-set${s === ziel ? ' an' : ''}" style="--sf:${SETS[s].f}" data-akt="fusset" data-wert="${key}|${s}" ${sets.length < 2 ? 'disabled' : ''}>${SETS[s].n}</button>`).join('')}
        <p>${setBonusText(ziel)}</p>${warn ? `<p class="fus-warn">${L('Achtung: Ein Event-Teil würde verbraucht.')}</p>` : ''}</div></div>`; }).join('') +
    (fusionenGesamt() > 1 ? `<button class="knopf2 fus-alle" data-akt="fusionalle">${IK.fusion}Alles upcyceln | ${fusionenGesamt()} Upcycles</button>` : '') +
    `<p class="leer">${L('Das Hauptteil steigt auf und behält Stufe, Set und Bits. Die anderen Teile werden verbraucht, 50 % ihrer Bits gibt es zurück. Event-Teile werden nie automatisch verbraucht.')}</p></div>`; }
/* Wie viele Upcycles „Alles upcyceln“ insgesamt macht (grob: jede Gruppe einmal je Runde, simuliert) */
function fusionenGesamt() { const kopie = SP.items.map((i) => ({ ...i })); let summe = 0;
  for (let runde = 0; runde < 40; runde++) { const m = {};
    for (const it of kopie) { const k = fusSchluessel(it); if (k) (m[k] = m[k] || []).push(it); }
    const gr = Object.values(m).filter((l) => l.length >= fusBedarf(l) && !fusWarnung(l).length); if (!gr.length) break;
    for (const g of gr) { const a = fusAuswahl(g); const z = fusZiel(a.haupt); a.haupt.r = z.r; a.haupt.u = z.u; for (const w of a.weg) kopie.splice(kopie.indexOf(w), 1); summe++; } }
  return summe; }
let fusLaeuft = false;
const warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function fusionAnimieren(zeile, gr, bevorzugt) {
  const ziel = zeile.querySelector('.fus-ziel'), zr = ziel.getBoundingClientRect();
  for (const t of zeile.querySelectorAll('.fus-teil')) { const r = t.getBoundingClientRect();
    t.style.setProperty('--dx', (zr.left + zr.width / 2 - r.left - r.width / 2) + 'px'); t.style.setProperty('--dy', (zr.top + zr.height / 2 - r.top - r.height / 2) + 'px'); }
  for (const b of zeile.querySelectorAll('button')) b.disabled = true;
  zeile.classList.add('laeuft'); ton('bau');
  await warte(reduziert ? 0 : 600);
  const e = fusioniere(gr, bevorzugt || fusHaupt(gr));
  ziel.className = 'fus-ziel r' + e.neu.r + ' fertig'; ziel.innerHTML = cvs('item:' + e.neu.slot + ':' + e.neu.set, 30) + '<i>St. ' + e.neu.lv + '</i>'; malen(ziel);
  zeile.querySelector('.fus-text').innerHTML = `<b>${esc(itemName(e.neu))}</b><p><span class="fus-r">${rarName(e.neu)}</span> | Set ${SETS[e.neu.set].n}${e.rueck ? ' | +' + e.rueck + ' Bits' : ''}</p>`;
  zeile.classList.add('fertig'); ton('drop'); vib(40);
  return e; }
/* Einzelne Fusionen laufen parallel (jede Zeile für sich), neu gezeichnet wird erst, wenn alle fertig sind. */
let fusAktiv = 0, fusHinweis = '';
const fusOffen = new Set(); /* Gruppen (Platz:Seltenheit), für die vor dem Weiterfusionieren ein Ziel-Set gewählt werden muss */
const fusGemischt = (gr) => new Set(gr.map((i) => i.set)).size > 1;
/* Event-Teile verschwinden nie ohne Nachfrage: würde eins verbraucht und das neue Teil hat ein anderes Set, erst fragen */
function fusionEinzeln(zeile, gr, bevorzugt) {
  if (fusLaeuft || !zeile || zeile.dataset.laeuft) return;
  const warn = fusWarnung(gr, bevorzugt || fusHaupt(gr));
  if (warn.length) { const h = fusAuswahl(gr, bevorzugt || fusHaupt(gr)).haupt;
    dialog(L('Event-Teil'), L('{t} (Set {s}) würde verbraucht. Das neue Teil hat Set {z} und bekommt damit einen anderen Set-Bonus. Event-Teile gibt es nur in Events. Trotzdem upcyceln?',
      { t: itemName(warn[0]) + ' | ' + rarName(warn[0]), s: SETS[warn[0].set].n, z: SETS[h.set].n }), L('Trotzdem upcyceln'), () => fusionLos(zeile, gr, bevorzugt)); return; }
  return fusionLos(zeile, gr, bevorzugt); }
async function fusionLos(zeile, gr, bevorzugt) {
  if (fusLaeuft || !zeile || zeile.dataset.laeuft) return; zeile.dataset.laeuft = '1'; fusAktiv++;
  try { await fusionAnimieren(zeile, gr, bevorzugt); fusOffen.delete(fusKey(gr)); erfolg('fusion'); speichern(); await warte(reduziert ? 500 : 1300); }
  finally { fusAktiv--; if (!fusAktiv && !fusLaeuft && !S) werkbankNeu(); } }
/* Werkbank komplett neu aufbauen (nur von hier aus, während Upcycles laufen sperrt menueZeigen sich selbst);
   gibt es danach nichts mehr zu upcyceln, kurz Bescheid geben */
let fusIntern = false;
function werkbankNeu() { fusIntern = true; try { menueZeigen(); } finally { fusIntern = false; }
  if (!fusionsGruppen().length && SP.items.length) toast('Nichts mehr zu upcyceln.'); }
/* Alle fusionieren: Runde für Runde weiter (Gewöhnlich -> Selten -> ...). Hat eine neue Stufe gemischte Sets und
   wurde noch kein Ziel-Set gewählt, hält die Kette an, damit du wählen kannst. Danach geht es mit „Alle fusionieren“ weiter. */
async function fusionKette() {
  if (fusLaeuft || fusAktiv) return; fusLaeuft = true; fusHinweis = '';
  let sichtbar = new Set(fusionsGruppen().map(fusKey)), eventStop = false; /* diese Zeilen hat der Spieler gesehen, ihre Vorauswahl gilt */
  try {
    for (let runde = 0; runde < 40; runde++) {
      const gruppen = fusionsGruppen(), los = [], warten = [];
      for (const gr of gruppen) { const k = fusKey(gr); if (fusWarnung(gr, fusHaupt(gr)).length) { eventStop = true; continue; }
        if (fusGemischt(gr) && !sichtbar.has(k) && !fusWahl.has(k)) warten.push(k); else los.push(gr); }
      if (!los.length) { for (const k of warten) fusOffen.add(k); break; }
      for (const b of document.querySelectorAll('.werkbank button')) b.disabled = true;
      const zeilen = [...document.querySelectorAll('.fus-zeile')];
      await Promise.all(los.map(async (gr, i) => { const z = zeilen.find((x) => x.dataset.key === fusKey(gr)); if (!z) return; await warte(i * (reduziert ? 0 : 160)); await fusionAnimieren(z, gr); }));
      erfolg('fusion'); speichern();
      for (const k of warten) fusOffen.add(k);
      if (!fusionsGruppen().length) break;
      await warte(reduziert ? 300 : 900); fusIntern = true; try { menueZeigen(); } finally { fusIntern = false; }
      const wb = document.querySelector('.werkbank'); if (!wb) break; wb.scrollIntoView({ block: 'nearest', behavior: reduziert ? 'auto' : 'smooth' }); wb.classList.add('kette');
      sichtbar = new Set(); await warte(reduziert ? 0 : 300);
    }
    const offen = fusionsGruppen().filter((gr) => fusOffen.has(fusKey(gr)));
    if (offen.length) fusHinweis = L('Neue Stufe mit gemischten Sets: Bitte bei den markierten Zeilen das Ergebnis-Set wählen und dann erneut „Alles upcyceln“ tippen.');
    if (eventStop) fusHinweis = (fusHinweis ? fusHinweis + ' ' : '') + L('Zeilen, in denen ein Event-Teil verbraucht würde, bitte einzeln upcyceln.');
    await warte(reduziert ? 500 : 1200);
  } finally { fusLaeuft = false; if (!S) { werkbankNeu(); if (fusHinweis) { const wb = document.querySelector('.werkbank'); if (wb) wb.scrollIntoView({ block: 'nearest' }); } } } }
/* Fusion über das Teil-Fenster (bevorzugtes Teil) */
async function fusionStarten(zeilen, gruppen, bevorzugt) { await fusionEinzeln(zeilen[0], gruppen[0], bevorzugt); }
function itemZeigen(id) {
  const it = itemById(id); if (!it) return; if (it.neu) { delete it.neu; speichern(); } const sl = SLOTS[it.slot], an = SP.angelegt[it.slot] === it.id, k = itemKosten(it), max = rarMax(it);
  const fusGr = fusionsGruppen().find((gr) => gr.includes(it)), fk = fusSchluessel(it);
  const fusN = fk ? SP.items.filter((x) => fusSchluessel(x) === fk).length : 0, fusB = fusBedarfTeil(it);
  const nachher = it.lv < max ? itemWert(it, it.lv + 1) : null;
  $('ov-item-inhalt').innerHTML = `<div class="item-gross r${it.r} u${it.u || 0}${SETS[it.set].exklusiv ? ' event' : ''}">${cvs('item:' + it.slot + ':' + it.set, 72)}</div>
   <div class="etikett">${rarName(it).toUpperCase()} | ${sl.n.toUpperCase()}${SETS[it.set].exklusiv ? ' | EVENT' : ''}</div><h2>${esc(itemName(it))}</h2>
   <table class="werte"><tr><th>${sl.stat}</th><td>+${fmt(itemWert(it))}${sl.einh ? ' ' + sl.einh : ''}${nachher ? ' <span class="plus">-> ' + fmt(nachher) + '</span>' : ''}</td></tr>
   <tr><th>Stufe</th><td>${it.lv} / ${max}</td></tr><tr><th>Set</th><td>${SETS[it.set].n}</td></tr></table>
   <div class="etikett" style="text-align:left">SELTENHEITS-BONI</div>
   <div class="etikett" style="text-align:left;margin-top:-4px">SET ${SETS[it.set].n.toUpperCase()} | ${SLOTS[it.slot].n.toUpperCase()}</div>
   <ul class="neben">${NEBEN[it.slot][it.set].map((n, i) => { const ab = Math.min(RAR_MAX, i + 1), an = i < nebenAnzahl(it.r);
     return `<li class="${an ? 'an' : ''}"><span class="rar-punkt r${ab}"></span>${an ? '✓' : RAR[ab].n + ':'} ${bonusText(n.k, n.w)}</li>`; }).join('')}</ul>
   <p class="set-info" style="--sf:${SETS[it.set].f}">${setBonusText(it.set)}${it.r >= RAR_MAX ? ' ' + L('Quanten zählt im Set als zwei Teile.') : ''}</p>
   ${fusGr ? `<button class="knopf2" data-iakt="fusion">${IK.fusion}${L('Als Hauptteil upcyceln')} (${fusN}/${fusB}) → ${zielName(it)}</button>`
     : fk ? `<p class="leer">${L('Upcyceln zu {z}: {a} / {b} passende Teile', { z: zielName(it), a: fusN, b: fusB })} (${it.r === 0 ? L('gleicher Platz') : (it.u || 0) < RAR[it.r].unter ? L('gleicher Platz, gleiche Hauptstufe') : L('gleicher Platz, gleiches Set, gleiche Stufe')})</p>` : ''}
   <button class="knopf" data-iakt="${an ? 'ab' : 'an'}">${an ? 'Ablegen' : 'Anlegen'}</button>
   <button class="knopf2" data-iakt="auf" ${it.lv >= max || SP.bits < k ? 'disabled' : ''}>${it.lv >= max ? 'Höchste Stufe' : 'Verbessern | ' + k + ' Bits'}</button>
   <button class="knopf2" data-iakt="zerlegen">Zerlegen | +${itemZerlegen(it)} Bits</button>
   <button class="knopf2" data-iakt="zu">Schließen</button>`;
  malen($('ov-item-inhalt'));
  for (const b of $('ov-item-inhalt').querySelectorAll('[data-iakt]')) b.onclick = () => {
    const a = b.dataset.iakt; ton('klick');
    if (a === 'an') SP.angelegt[it.slot] = it.id;
    if (a === 'ab') SP.angelegt[it.slot] = null;
    if (a === 'fusion') { $('ov-item').hidden = true; tab = 'ausruestung'; menueZeigen();
      const i = fusionsGruppen().findIndex((gr) => gr.includes(it)), zeile = document.querySelector(`.fus-zeile[data-fz="${i}"]`);
      if (!zeile) return; zeile.scrollIntoView({ block: 'center', behavior: reduziert ? 'auto' : 'smooth' });
      setTimeout(() => fusionStarten([zeile], [fusionsGruppen()[i]], it), reduziert ? 0 : 400); return; }
    if (a === 'auf') { if (!bitsWeg(k)) return; it.inv += k; it.lv++; stat('itemauf'); ton('bau'); itemZeigen(id); menueZeigen(); return; }
    if (a === 'zerlegen') { if (b.dataset.sicher !== '1') { b.dataset.sicher = '1'; b.textContent = 'Wirklich zerlegen?'; return; }
      bitsDazu(itemZerlegen(it)); stat('zerlegt'); if (an) SP.angelegt[it.slot] = null; SP.items = SP.items.filter((x) => x.id !== it.id); ton('muenze'); }
    $('ov-item').hidden = true; menueZeigen(); };
  $('ov-item').hidden = false;
}

/* ---------- Aufgaben ---------- */
/* Teilansichten der Aufgaben-Übersicht (die Kacheln selbst stehen in extras.js) */
function aufgabenTeil(teil) {
  let s = '';
  if (teil === 'woche') s += wocheHtml();
  if (teil === 'taeglich') {
    s += '<div class="liste">';
    for (const [i, a] of SP.tag.aufgaben.entries()) { const fertig = a.fort >= a.ziel;
      s += `<div class="zeile"><div style="flex:1"><b>${a.t}</b>${balken(a.fort, a.ziel)}<p>${zahl(a.fort)} / ${zahl(a.ziel)} | ${a.b} Bits</p></div>
      ${a.abgeholt ? '<span class="ok">✓</span>' : `<button class="knopf-klein" data-akt="tagab" data-wert="${i}" ${fertig ? '' : 'disabled'}>Abholen</button>`}</div>`; }
    const alle = SP.tag.aufgaben.every((a) => a.abgeholt);
    s += `<div class="zeile k2"><div style="flex:1"><b>Alle drei erledigt</b><p>Bonus: 50 Bits + Ausrüstung (Selten)</p></div>
     ${SP.tag.bonus ? '<span class="ok">✓</span>' : `<button class="knopf-klein" data-akt="tagbonus" ${alle ? '' : 'disabled'}>Abholen</button>`}</div></div>
     <p class="leer">Neue Aufgaben gibt es jeden Tag ab Mitternacht.</p>`;
  }
  if (teil === 'meilen') {
    s += '<div class="liste">';
    for (const m of MEILEN) { const st = meilStufe(m), w = statWert(m.id), fertig = st >= m.s.length, ziel = fertig ? m.s[m.s.length - 1][0] : m.s[st][0];
      s += `<div class="zeile"><div style="flex:1"><b>${m.n}</b> <span class="etikett">STUFE ${Math.min(st + 1, m.s.length)} / ${m.s.length}</span>
       <p>${m.t}: ${zahl(w)} / ${zahl(ziel)}</p>${balken(w, ziel)}
       <div class="stufen">${m.s.map(([z, bel], i) => `<span class="stufe ${i < st ? 'erledigt' : ''}">${zahl(z)}: ${belohnungText(bel)}${i < st ? ' ✓' : ''}</span>`).join('')}</div></div>
       ${fertig ? '<span class="ok">✓</span>' : `<button class="knopf-klein" data-akt="meil" data-wert="${m.id}" ${meilAbholbar(m) ? '' : 'disabled'}>Abholen</button>`}</div>`; }
    s += '</div>';
  }
  if (teil === 'erfolge') {
    const n = ERFOLGE.filter((e) => SP.erfolge[e.id]).length;
    s += `<p class="leer">${n} von ${ERFOLGE.length} freigeschaltet.</p><div class="liste">`;
    for (const e of ERFOLGE) { const ok = SP.erfolge[e.id];
      s += `<div class="zeile ${ok ? 'k1' : 'gesperrt-zeile'}"><span class="orden">${ok ? '✓' : IK.schloss}</span><div style="flex:1"><b>${e.n}</b><p>${e.t}</p></div><span class="etikett">${e.b} BITS</span></div>`; }
    s += '</div>';
  }
  return s;
}

/* ---------- Archiv: Enzyklopädie und Statistik ---------- */
function tabArchiv() {
  let s = `<div class="etikett">ARCHIV</div><h2>Enzyklopädie</h2>` + seg('archiv', [['wiki', 'Wiki'], ['fotos', 'Fotos' + (fotoNeuZahl() ? '<i class="seg-punkt"></i>' : '')], ['helden', 'Helden'], ['tuerme', 'Türme'], ['gegner', 'Gegner'], ['album', 'Album'], ['benchmarks', 'Benchmarks'], ['statistik', 'Statistik']]);
  if (unter.archiv === 'benchmarks') s += benchListeHtml();
  if (unter.archiv === 'wiki') s += wikiHtml();
  if (unter.archiv === 'album') s += albumHtml();
  if (unter.archiv === 'fotos') s += fotoHtml();
  const eintrag = (b, gesperrt, name, tag, info, werte) => `<div class="eintrag">${cvs(b, 56, gesperrt)}<div style="flex:1"><b>${gesperrt ? '???' : name}</b> <span class="etikett">${tag}</span>
   ${gesperrt ? '<p>' + info + '</p>' : `<p>${info}</p><table class="werte klein">${werte.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>`}</div></div>`;
  if (unter.archiv === 'helden') for (const k in HELDEN) { const h = HELDEN[k];
    s += eintrag('held:' + k, !SP.helden[k], h.n, 'HELD', SP.helden[k] ? h.info : 'Noch nicht freigeschaltet.',
      [['Atk.', fmt(h.atk) + ' (+10 % je Stufe)'], ['Feuerrate', fmt(h.rate, 2) + '/s'], ['Krit.', Math.round(h.krit * 100) + ' %'], ['Angriff', h.artT], ['Skill<br>' + h.f.n, h.f.t + ' (' + h.f.cd + ' s)'], ['Freischalten', h.preis ? h.preis + ' Bits' : 'von Anfang an']]); }
  if (unter.archiv === 'tuerme') for (const k in TUERME) { const t = TUERME[k], ges = !SP.gesehen.tuerme[k];
    s += eintrag('turm:' + k, ges, t.n, 'TURM', ges ? (turmFrei(k) ? 'Noch nie gebaut.' : 'Ab Spielerstufe ' + turmAb(k) + '.') : t.info,
      (k === 'mine' ? [['Kosten', t.s + ' Strom'], ['Ladung', '+' + fmt(STROM.gen, 2) + ' Strom/s je Generator']]
        : [['Atk.', t.atk + (k === 'laser' ? '/s' : '')], ['Feuerrate', k === 'laser' ? 'Dauerstrahl' : fmt(t.rate, 2) + '/s'], ['Reichweite', fmt(t.rw)], ['Kosten', t.s + ' Strom'],
          ['Freigeschaltet', 'ab Spielerstufe ' + turmAb(k)], ['Ziele', t.ziele.map((z) => z === 'luft' ? 'Luft' : 'Boden').join(' und ')]])
        .concat([2, 3, 4, 5].map((st) => ['Stufe ' + st, stufeText(k, st)]), [['Evolution', EVOS[k].n + ': ' + EVOS[k].t]])); }
  if (unter.archiv === 'gegner') { const artN = { boden: 'BODEN', luft: 'LUFT', tunnel: 'UNTERGRUND', spezial: 'SPEZIAL', boss: 'BOSS', ei: 'EASTER EGG' };
    for (const k in GEGNER) { const e = GEGNER[k], ges = !SP.gesehen.gegner[k];
      s += eintrag('gegner:' + k, ges, e.n, ges ? '' : (e.boss ? 'BOSS | ' : '') + artN[e.art], ges ? 'Noch nicht besiegt.' : e.info,
        [['HP', e.hp], ['Atk.', e.atk + ' je Biss'], ['Tempo', fmt(e.v, 2)], ['Fähigkeit', e.faeh], ['Ab Level', e.ab > 30 ? 'Härtetest' : e.ab], ['Wachstum', '+9 % HP je Level, +7 % je Welle']]); } }
  if (unter.archiv === 'statistik') {
    const zeit = SP.stat.zeit || 0, extra = [['Sterne', statWert('sterne') + ' / ' + MAXLV * 3], ['Höchstes Level', Math.min(SP.frei, MAXLV)],
      ['Helden freigeschaltet', Object.keys(SP.helden).length + ' / ' + Object.keys(HELDEN).length], ['Kampfkraft', zahl(kampfkraft())],
      ['Erfolge', Object.keys(SP.erfolge).length + ' / ' + ERFOLGE.length], ['Gegner entdeckt', Object.keys(SP.gesehen.gegner).length + ' / ' + Object.keys(GEGNER).length],
      ['Benchmarks Gold', benchZahl(3)], ['Benchmarks Silber', benchZahl(2)], ['Benchmarks Bronze', benchZahl(1)]];
    s += '<table class="werte statistik">' + extra.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('') +
      STATS.map(([k, n]) => `<tr><th>${n}</th><td>${k === 'zeit' ? Math.floor(zeit / 3600) + ' h ' + Math.floor(zeit % 3600 / 60) + ' min' : zahl(SP.stat[k] || 0)}</td></tr>`).join('') + '</table>';
  }
  return s;
}

/* ---------- Aktionen ---------- */
const AKTION = {
  lvzur: () => { if (gewLv > 1) { gewLv--; menueZeigen(); } },
  lvvor: () => { if (gewLv < Math.min(SP.frei, MAXLV)) { gewLv++; menueZeigen(); } },
  spielen: () => quizVorLevel(levelInfo(gewLv)),
  haerte: (i) => levelStarten(levelInfo(null, +i)),
  herausf: (stufe) => levelStarten(herausfLevel(stufe)),
  kisteab: (_, btn) => { const r = btn.getBoundingClientRect(), k = SP.kiste.slice(), vorher = FEIER.length, e = kisteAbholen();
    /* Abschluss-Feier: welche Level, was insgesamt; groß bei epischen Teilen oder vielen Bits */
    const quellen = [...new Set(k.map((x) => x.q))], hoch = Math.max(-1, ...k.flatMap((x) => x.items.map((i) => i.r)));
    const text = [e.bits ? '+' + zahl(e.bits) + ' Bits' : '', e.items ? L('{n} Ausrüstung', { n: e.items }) : ''].filter(Boolean).join(' | ');
    FEIER.splice(vorher, 0, { art: 'kiste', titel: quellen.length === 1 ? quellen[0] : L('{n} Belohnungen', { n: quellen.length }), text, items: e.items, gross: hoch >= 2 || e.bits >= 1000 });
    ton(e.items ? 'drop' : 'muenze'); flieg(r, e.bits, e.items); menueZeigen();
  },
  reparieren: () => { const n = standUebernehmen(JSON.parse(JSON.stringify(SP))); speichern(); gewLv = Math.min(SP.frei, MAXLV); tab = 'spielen';
    melde('Spielstand repariert', n ? eintraege(n) + ' ersetzt.' : 'Es wurde nichts Ungültiges gefunden.'); menueZeigen(); },
  einst: () => einstellungen(),
  heldzeig: (k) => { zeigeHeld = k; menueZeigen(); },
  heldwahl: (k) => { SP.held = k; menueZeigen(); },
  heldkauf: (k) => { if (!bitsWeg(HELDEN[k].preis)) return; SP.helden[k] = 1; SP.held = k; melde('Neuer Held', HELDEN[k].n + ' ist jetzt im Team.', { art: 'frei', held: k }); menueZeigen(); },
  heldauf: (k) => { const lv = SP.helden[k]; if (lv >= HELD_MAX || !bitsWeg(heldKosten(lv))) return; SP.helden[k] = lv + 1; ton('bau'); menueZeigen(); },
  item: (id) => itemZeigen(+id),
  slotleer: (sl) => { const best = SP.items.filter((i) => i.slot === sl).sort((a, b) => itemWert(b) - itemWert(a))[0];
    if (best) { SP.angelegt[sl] = best.id; menueZeigen(); } else melde('Kein Teil', 'Für ' + SLOTS[sl].n + ' hast du noch nichts gefunden.'); },
  /* Gruppe über Platz:Seltenheit suchen, nicht über die Position (die ändert sich, während andere Fusionen laufen) */
  heldfilter: (r) => { heldFilter = r || ''; menueZeigen(); },
  heldprobe: (k) => { if (!HELDEN[k] || SP.helden[k] || SP.probe[k]) return;
    dialog(L('Probespiel'), L('{n} spielt einmal gratis mit, im Level {l}. Danach ist das Probespiel für {n} verbraucht.', { n: HELDEN[k].n, l: Math.min(SP.frei, MAXLV) }), L('Los'), () => {
      gewLv = Math.min(SP.frei, MAXLV); const info = levelInfo(gewLv); probeHeld = k; if (!levelStarten(info)) { probeHeld = null; return; } SP.probe[k] = 1; speichern(); }); },
  fusion: (k, btn) => { const gr = fusionsGruppen().find((g) => fusKey(g) === k); if (gr) fusionEinzeln(btn.closest('.fus-zeile'), gr); },
  fusionalle: () => fusionKette(),
  buecher: (art) => buecherZeigen(art),
  zuaufgaben: () => zuAbholen(),
  abholen: (key, btn) => abholen(key, btn),
  alleab: (_, btn) => { const r = btn.getBoundingClientRect(); let bits = 0, items = 0;
    for (const a of abholListe()) { const e = abholen(a.key, null, true); bits += e.bits; items += e.items; }
    flieg(r, bits, items); menueZeigen(); },
  tagab: (i, btn) => abholen('tag:' + i, btn),
  tagbonus: (_, btn) => abholen('bonus', btn),
  meil: (id, btn) => abholen('meil:' + id, btn),
};
for (const b of document.querySelectorAll('.tabs button')) b.onclick = () => { tab = b.dataset.tab; zeigeHeld = null; if (tab === 'aufgaben') unter.aufgaben = ''; /* normaler Tab-Wechsel: immer die Kachel-Übersicht */ ton('klick'); menueZeigen(); $('inhalt').scrollTop = 0; };

/* ---------- Abholen mit Flug-Animation ---------- */
function abholListe() {
  tagPruefen(); const l = [];
  SP.tag.aufgaben.forEach((a, i) => { if (a.fort >= a.ziel && !a.abgeholt) l.push({ key: 'tag:' + i, n: 'Tagesaufgabe: ' + a.t, bel: a.b + ' Bits' }); });
  if (!SP.tag.bonus && SP.tag.aufgaben.every((a) => a.abgeholt)) l.push({ key: 'bonus', n: 'Tagesbonus: alle drei erledigt', bel: '50 Bits + Ausrüstung (Selten)' });
  for (const m of MEILEN) if (meilAbholbar(m)) { const [z, bel] = m.s[meilStufe(m)]; l.push({ key: 'meil:' + m.id, n: m.n + ': ' + zahl(z) + ' ' + m.t, bel: belohnungText(bel) }); }
  return l;
}
function abholen(key, btn, still) {
  const r = btn ? btn.getBoundingClientRect() : null, vorher = SP.bits, itemsVor = SP.items.length; let text = '';
  const [art, w] = key.split(':');
  if (art === 'tag') { const a = SP.tag.aufgaben[+w]; if (a.abgeholt || a.fort < a.ziel) return { bits: 0, items: 0 }; a.abgeholt = true; bitsDazu(a.b); stat('aufgaben'); }
  if (art === 'bonus') { if (SP.tag.bonus || !SP.tag.aufgaben.every((a) => a.abgeholt)) return { bits: 0, items: 0 }; SP.tag.bonus = true; text = belohne({ bits: 50, item: 1 }); }
  if (art === 'meil') { const m = MEILEN.find((x) => x.id === w); if (!meilAbholbar(m)) return { bits: 0, items: 0 }; const bel = m.s[meilStufe(m)][1]; SP.meil[w] = meilStufe(m) + 1; text = belohne(bel); }
  const e = { bits: SP.bits - vorher, items: SP.items.length - itemsVor };
  if (!still) { ton(e.items ? 'drop' : 'muenze'); flieg(r, e.bits, e.items); menueZeigen(); }
  return e;
}
let bitsAnz = SP.bits, bitsAnim = false;
function bitsZaehlen() {
  const start = bitsAnz, ziel = SP.bits, t0 = performance.now(); bitsAnim = true; const p = document.querySelector('#menue .pille');
  p.classList.remove('puls'); void p.offsetWidth; p.classList.add('puls');
  const schritt = (n) => { const k = Math.min(1, (n - t0) / 500); bitsAnz = Math.round(start + (ziel - start) * k); $('m-bits').textContent = zahl(bitsAnz);
    if (k < 1) requestAnimationFrame(schritt); else bitsAnim = false; };
  requestAnimationFrame(schritt);
}
function flieg(von, bits, items) {
  if (!bits && !items) return;
  if (reduziert || !von) { bitsAnim = false; bitsZaehlen(); return; }
  bitsAnim = true; $('m-bits').textContent = zahl(bitsAnz);
  const cx = von.left + von.width / 2, cy = von.top + von.height / 2;
  const flug = (cls, zielEl, i, fertig) => { const z = zielEl.getBoundingClientRect(), d = document.createElement('div'); d.className = 'flug ' + cls;
    const gr = cls ? 36 : 12; d.style.left = cx - gr / 2 + 'px'; d.style.top = cy - gr / 2 + 'px'; document.body.appendChild(d);
    const dx = z.left + z.width / 2 - cx, dy = z.top + z.height / 2 - cy, sx = (Math.random() - 0.5) * 90, sy = -30 - Math.random() * 70;
    d.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { transform: `translate(${sx}px,${sy}px) scale(1.2)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: 0.8 }], { duration: 800, delay: i * 55, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' })
      .onfinish = () => { d.remove(); if (fertig) fertig(); }; };
  const n = bits ? Math.min(12, Math.max(4, Math.round(bits / 12))) : 0;
  for (let i = 0; i < n; i++) flug('', $('m-bits'), i, i === n - 1 ? () => bitsZaehlen() : null);
  if (!n) bitsAnim = false;
  for (let i = 0; i < Math.min(items, 3); i++) flug('item', document.querySelector('.tabs [data-tab="ausruestung"]'), n + i * 3);
}

/* ---------- Meldungen (Erfolge, Belohnungen) ---------- */
function meldungZeigen() {
  if (typeof feierZeigen === 'function') feierZeigen();
  if (feierLaeuft || !$('ov-meldung').hidden || !MELDUNGEN.length || (S && !S.ende)) return;
  const m = MELDUNGEN.shift(); $('meldung-t').textContent = m.titel; $('meldung-p').textContent = m.text; $('ov-meldung').hidden = false;
}
$('meldung-ok').onclick = () => { $('ov-meldung').hidden = true; if (!S && SP.bits !== bitsAnz) flieg($('meldung-ok').getBoundingClientRect(), SP.bits - bitsAnz, 0); if (S) S.pause = $('ov-pause').hidden ? false : S.pause; meldungZeigen(); if (!S) menueZeigen(); };

/* ---------- Einstellungen ---------- */
function einstellungen() {
  const dunkel = document.documentElement.getAttribute('data-theme') === 'dunkel';
  $('opt-ton').setAttribute('aria-checked', SP.opt.ton); $('opt-vib').setAttribute('aria-checked', SP.opt.vib); $('opt-zahlen').setAttribute('aria-checked', SP.opt.zahlen !== false); $('opt-dunkel').setAttribute('aria-checked', dunkel); $('opt-farbenblind').setAttribute('aria-checked', !!SP.opt.farbenblind); $('opt-kartensort').setAttribute('aria-checked', SP.opt.kartenSort !== false); $('opt-laut').value = SP.opt.laut == null ? 70 : SP.opt.laut; $('opt-laut').disabled = !SP.opt.ton;
  $('opt-meldung').textContent = ''; infosZeigen(); $('ov-opt').hidden = false;
}
$('einst').onclick = einstellungen;
$('opt-ton').onclick = () => { SP.opt.ton = !SP.opt.ton; ton('klick'); speichern(); einstellungen(); };
$('opt-vib').onclick = () => { SP.opt.vib = !SP.opt.vib; vib(30); speichern(); einstellungen(); };
$('opt-laut').oninput = () => { SP.opt.laut = +$('opt-laut').value; };
$('opt-laut').onchange = () => { SP.opt.laut = +$('opt-laut').value; speichern(); ton('muenze'); };
$('opt-kartensort').onclick = () => { SP.opt.kartenSort = SP.opt.kartenSort === false; ton('klick'); speichern(); einstellungen(); };
$('opt-farbenblind').onclick = () => { SP.opt.farbenblind = !SP.opt.farbenblind; speichern(); location.reload(); };
$('opt-qr').onclick = () => { $('ov-opt').hidden = true; qrSenden(); };
$('opt-einf').onclick = () => { $('ov-opt').hidden = true; einfuehrungZeigen(); };
$('opt-presenter').onclick = () => { $('ov-opt').hidden = true; presenterFragen(); };
for (const b of document.querySelectorAll('[data-sprache]')) { b.setAttribute('aria-selected', b.dataset.sprache === SPRACHE); b.setAttribute('aria-checked', b.dataset.sprache === SPRACHE);
  b.onclick = () => { if (b.dataset.sprache !== SPRACHE) { speichern(); spracheSetzen(b.dataset.sprache); } }; }
$('opt-zahlen').onclick =() => { SP.opt.zahlen = SP.opt.zahlen === false; ton('klick'); speichern(); einstellungen(); };
$('opt-dunkel').onclick = () => { const d = document.documentElement, dn = d.getAttribute('data-theme') !== 'dunkel';
  if (dn) d.setAttribute('data-theme', 'dunkel'); else d.removeAttribute('data-theme');
  try { localStorage.setItem('basebug.thema', dn ? 'dunkel' : 'hell'); } catch (e) {} farben(); einstellungen(); menueZeigen(); };
$('opt-export').onclick = () => {
  speichern(); const d = new Date(), p = (n) => String(n).padStart(2, '0');
  /* Export mit Prüfsumme über den Stand: wird die Datei von Hand verändert, lehnt der Import sie ab */
  const blob = new Blob([JSON.stringify(exportDaten(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `BaseBug_Spielstand_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}.json`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000); $('opt-meldung').textContent = '✓ Spielstand gespeichert.'; };
$('opt-import').onclick = () => { const b = $('opt-import');
  if (b.dataset.sicher !== '1') { b.dataset.sicher = '1'; b.textContent = 'Ersetzt den aktuellen Stand. Datei wählen?'; return; }
  sicherZurueck(); $('opt-datei').value = ''; $('opt-datei').click(); };
$('opt-datei').onchange = async () => {
  const f = $('opt-datei').files[0]; if (!f) return;
  let j; try { j = JSON.parse(await f.text()); } catch (e) { $('opt-meldung').textContent = '✗ Die Datei ist kein gültiges JSON. Der aktuelle Spielstand bleibt unverändert.'; return; }
  /* Exportierte Datei ({ spiel, stand, pruef }) oder der reine Stand (alt) */
  const st = j && j.spiel === 'BaseBug' ? j.stand : j;
  const pr = importPruefen(j); if (pr === 'falsch') { $('opt-meldung').textContent = '✗ Die Datei wurde verändert (Prüfsumme passt nicht). Der aktuelle Spielstand bleibt unverändert.'; return; }
  if (!st || typeof st !== 'object' || st.v !== 1) { $('opt-meldung').textContent = '✗ Diese Datei ist kein BaseBug-Spielstand. Der aktuelle Spielstand bleibt unverändert.'; return; }
  const n = standUebernehmen(st); if (pr === 'ohne') SP.bearbeitet = true; speichern(); gewLv = Math.min(SP.frei, MAXLV); bitsAnz = SP.bits; tab = 'spielen'; autoZeigen(); tempoZeigen();
  $('opt-meldung').textContent = '✓ Spielstand geladen: Level ' + gewLv + ', ' + zahl(SP.bits) + ' Bits.' + (n ? ' ' + eintraege(n) + ' korrigiert.' : '');
  menueZeigen(); };
const eintraege = (n) => n === 1 ? '1 ungültiger Eintrag wurde' : n + ' ungültige Einträge wurden';
function sicherZurueck() { for (const id of ['opt-import', 'opt-reset']) { const b = $(id); b.dataset.sicher = ''; } $('opt-import').textContent = 'Spielstand importieren'; $('opt-reset').textContent = 'Spielstand löschen'; }
$('opt-zu').onclick = () => { sicherZurueck(); $('ov-opt').hidden = true; };
$('opt-reset').onclick = () => { const b = $('opt-reset');
  if (b.dataset.sicher !== '1') { b.dataset.sicher = '1'; b.textContent = 'Wirklich alles löschen?'; return; }
  SP = leererStand(); speichern(); gewLv = 1; tab = 'spielen'; sicherZurueck(); autoZeigen(); tempoZeigen(); $('ov-opt').hidden = true; menueZeigen(); };

/* ---------- Hauptschleife ---------- */
let letzt = performance.now(), anz = 0, sicher = 0;
let schleifenFehler = 0;
function schleife(n) {
  /* Nächsten Frame zuerst anmelden: ein Fehler darf die Schleife nie anhalten */
  requestAnimationFrame(schleife);
  const roh = Math.min(0.1, Math.max(0, (n - letzt) / 1000)); letzt = n; vt += roh; leiseMessen(roh);
  try {
    if (S) { if (!S.pause && !S.ende && $('ov-wahl').hidden && $('ov-meldung').hidden) {
        SP.stat.zeit = (SP.stat.zeit || 0) + roh;
        let rest = roh * Math.min(MAX_TEMPO, Math.max(0.25, SP.opt.tempo || 1)); while (rest > 0) { const d = Math.min(0.033, rest); schritt(d); rest -= d; if (!S || S.ende) break; }
        anz += roh; if (anz > 0.1 && S) { anz = 0; anzeige(); if (S && S.pad != null && S.tuerme.has(S.pad)) turmBlatt(); } }
      if (S) zeichnen(); }
    else if (!$('menue').hidden && tab === 'spielen') vorschau();
    sicher += roh; if (sicher > 15) { sicher = 0; speichern(); }
    schleifenFehler = 0;
  } catch (e) {
    /* Wiederholt sich ein Fehler im Level, das Level verlassen statt einzufrieren */
    console.error('BaseBug: Fehler in der Spielschleife', e);
    if (++schleifenFehler > 30 && S) { schleifenFehler = 0; S = null; for (const id of ['ov-wahl', 'ov-ende', 'ov-pause']) $(id).hidden = true;
      melde('Level abgebrochen', 'Im Level ist ein Fehler aufgetreten. Dein Spielstand ist sicher, gefundene Beute bleibt erhalten.'); menueZeigen(); }
  }
}
/* Level starten; scheitert der Start, zurück ins Menü statt eines halb aufgebauten Spielfelds */
function levelSicher(info) {
  try { starteLevel(info); }
  catch (e) { console.error('BaseBug: Level konnte nicht gestartet werden', e); S = null;
    melde('Level startet nicht', 'Der Spielstand enthält ungültige Werte. Tipp: Im Menü „Spielstand reparieren“ oder einen anderen Stand importieren.'); menueZeigen(); }
}
/* lokal (Entwicklung) ohne Offline-Speicher, damit Änderungen sofort sichtbar sind */
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

/* ---------- Spielerstufe ---------- */
function kontoZeigen() { const k = SP.konto, z = kontoZiel(k.st);
  $('konto-st').textContent = k.st; $('konto-i').style.width = Math.min(100, k.ep / z * 100) + '%'; $('konto').title = rang(k.st) + ' | ' + zahl(k.ep) + ' / ' + zahl(z) + ' EP'; }
function naechsteFreischaltung() { for (let st = SP.konto.st + 1; st <= 60; st++) if (KONTO[st] && kontoText(KONTO[st], true).length) return { st, t: kontoText(KONTO[st], true).join(', ') }; return null; }
$('konto').onclick = () => { const k = SP.konto, z = kontoZiel(k.st); let h = `<div class="etikett">SPIELERSTUFE</div><h2>${rang(k.st)}</h2>
  <div class="konto-gross"><span>${k.st}</span></div>${balken(k.ep, z)}<p>${zahl(k.ep)} / ${zahl(z)} EP bis Stufe ${k.st + 1}</p>
  <p class="leer">EP gibt es für Bugs (1), Wellen (5), Bosse (25), Gummienten (20), geschaffte Level (40 + 5 je Levelnummer), Tagesaufgaben (30), Upcycles (10) und Erfolge (25).</p>
  <div class="liste konto-liste">`;
  for (let st = 2; st <= 40; st++) { const b = KONTO[st] || {}, erreicht = k.st >= st, txt = [kontoBits(st) + ' Bits'].concat(kontoText(b));
    h += `<div class="zeile ${erreicht ? 'k1' : 'offen'} ${b.turm ? 'r2' : ''}"><span class="orden">${erreicht ? '✓' : st}</span><div style="flex:1;text-align:left"><b>Stufe ${st}${RAENGE.find(([a]) => a === st) ? ' | ' + rang(st) : ''}</b><p>${txt.join(' | ')}</p></div></div>`; }
  h += '</div><button class="knopf" id="konto-zu">Schließen</button>';
  $('ov-item-inhalt').innerHTML = h; $('ov-item').hidden = false; $('konto-zu').onclick = () => { $('ov-item').hidden = true; };
  const ziel = $('ov-item-inhalt').querySelectorAll('.konto-liste .zeile')[Math.max(0, k.st - 3)]; if (ziel) ziel.scrollIntoView({ block: 'center' }); };

/* ---------- Skill-Bücher ---------- */
const buchSym = (id, px) => BUECHER[id].turm ? svg('turm_' + BUECHER[id].turm, px) : svg(BUECHER[id].sym, px);
/* Freischaltung ab Level BUCH_AB_LEVEL (Level davor geschafft). Wer schon Bücher besitzt, behält den Zugang. */
const buecherOffen = () => !!window.PRESENTER_AKTIV || SP.frei >= BUCH_AB_LEVEL || Object.keys(SP.buchR).length > 0;
function buchLeiste() {
  if (!buecherOffen()) return `<div class="buch-leiste gesperrt"><span class="etikett">SKILL-BÜCHER</span><span class="buch-zu">${IK.schloss}${L('ab Level {n}', { n: BUCH_AB_LEVEL })}</span></div>`;
  const leer = !SP.buchAn.off && !SP.buchAn.def; let h = '<div class="buch-leiste"><span class="etikett">SKILL-BÜCHER</span><div class="buch-slots">';
  for (const art of ['off', 'def']) { const id = SP.buchAn[art], b = id && BUECHER[id];
    h += `<button class="buch-slot ${b ? 'voll r' + SP.buchR[id] : leer ? 'hinweis' : ''}" data-akt="buecher" data-wert="${art}">${b ? buchSym(id, 28) : svg('sym_buch', 28)}<span><small>${ARTN[art].toUpperCase()}</small>${b ? b.n : 'Buch wählen'}</span></button>`; }
  return h + '</div></div>'; }
/* Tipp nach einer Niederlage: Bücher helfen (wenn keins angelegt ist oder das Level schon mehrmals verloren ging) */
const fehlVersuche = {};
function buchTippHtml(key) { fehlVersuche[key] = (fehlVersuche[key] || 0) + 1; if (!buecherOffen()) return '';
  const leer = !SP.buchAn.off || !SP.buchAn.def; if (!leer && fehlVersuche[key] < 2) return '';
  return `<span class="buch-tipp">${svg('sym_buch', 26)}<span>${leer ? L('Tipp: Ein Skill-Buch macht einen Turm deutlich stärker. Pro Level passen ein offensives und ein defensives.') : L('Tipp: Ein anderes Skill-Buch passt vielleicht besser zu diesem Level.')}</span><button class="knopf-klein" data-buchtipp="1">${L('Zur Bibliothek')}</button></span>`; }
/* einmal beim Freischalten: Feier mit Einsteiger-Buch geschenkt */
function buecherNeuPruefen() { if (window.PRESENTER_AKTIV || SP.neuGesehen.buecher || !buecherOffen()) return; SP.neuGesehen.buecher = 1;
  const id = BUCH_GESCHENK, b = BUECHER[id]; if (SP.buchR[id] == null) SP.buchR[id] = 0; if (!SP.buchAn[b.art]) SP.buchAn[b.art] = id;
  feierDazu({ art: 'inhalt', titel: L('Skill-Bücher'), text: L('Pro Level ein offensives und ein defensives Buch. Sie machen Türme stärker oder helfen der Firewall. Geschenk zum Start: {b}.', { b: L(b.n) }),
    wo: 'buecher', aktion: { text: L('Zur Bibliothek'), fn: () => { tab = 'spielen'; menueZeigen(); buecherZeigen(b.art); } } }); speichern(); }
var buchTab = 'off';
function buecherZeigen(art) { if (art) buchTab = art; const o = $('ov-item-inhalt');
  let h = `<div class="etikett">SKILL-BÜCHER</div><h2>Bibliothek</h2><p>Pro Level ein offensives und ein defensives Buch. Einmal gekauft, gehört es dir. Mit Bits zu höherer Seltenheit aufwerten.</p>
   <div class="segment">${['off', 'def'].map((a) => `<button data-buch="tab:${a}" aria-selected="${buchTab === a}">${ARTN[a]}</button>`).join('')}</div><div class="liste">`;
  for (const id in BUECHER) { const b = BUECHER[id]; if (b.art !== buchTab) continue;
    const r = SP.buchR[id], hat = r != null, an = SP.buchAn[b.art] === id, frei = buchFrei(id);
    let knoepfe = '';
    if (!frei) knoepfe = `<span class="etikett">ab St. ${turmAb(b.turm)}</span>`;
    else if (!hat) knoepfe = `<button class="knopf-klein" data-buch="kauf:${id}" ${SP.bits < b.preis ? 'disabled' : ''}>${b.preis} Bits</button>`;
    else { knoepfe = `<button class="knopf-klein ${an ? 'an' : ''}" data-buch="an:${id}">${an ? 'Ablegen' : 'Anlegen'}</button>`;
      if (r < 3) knoepfe += `<button class="knopf-klein auf" data-buch="auf:${id}" ${SP.bits < buchAufKosten(id) ? 'disabled' : ''}>${RAR[r + 1].n}<br>${buchAufKosten(id)}</button>`; }
    h += `<div class="zeile buch ${hat ? 'r' + r : ''} ${an ? 'buch-an' : ''} ${frei ? '' : 'gesperrt-zeile'}"><span class="buch-ico">${svg('sym_buch', 34)}<i>${buchSym(id, 20)}</i></span>
      <div style="flex:1;text-align:left"><b>${b.n}</b> <span class="etikett">${hat ? RAR[r].n.toUpperCase() : ''}</span><p>${buchText(id, hat ? r : 0)}</p>
      ${hat && r < 3 ? `<p class="naechst">${RAR[r + 1].n}: ${buchText(id, r + 1)}</p>` : ''}</div><div class="buch-knoepfe">${knoepfe}</div></div>`; }
  h += '</div><button class="knopf" data-buch="zu">Fertig</button>';
  o.innerHTML = h; $('ov-item').hidden = false;
  for (const btn of o.querySelectorAll('[data-buch]')) btn.onclick = () => { const [a, id] = btn.dataset.buch.split(':'); ton('klick');
    if (a === 'zu') { $('ov-item').hidden = true; menueZeigen(); return; }
    if (a === 'tab') { buchTab = id; buecherZeigen(); return; }
    const b = BUECHER[id];
    if (a === 'kauf') { if (!bitsWeg(b.preis)) return; SP.buchR[id] = 0; ton('drop'); if (!SP.buchAn[b.art]) SP.buchAn[b.art] = id; }
    if (a === 'an') SP.buchAn[b.art] = SP.buchAn[b.art] === id ? null : id;
    if (a === 'auf') { if (SP.buchR[id] >= 3 || !bitsWeg(buchAufKosten(id))) return; SP.buchR[id]++; ton('drop'); }
    speichern(); buecherZeigen(); }; }

/* Start erst am Dateiende: alle Konstanten oben (z. B. buchSym) sind dann bereits angelegt */

/* ---------- Datenvolumen: Kontingent zum Spielen ---------- */
const datenKostenHtml = () => `<small class="kosten">${svg('sym_daten', 14)}${DATENVOL.kosten}</small>`;
/* Anzeige oben im Menü: Stand und sekundengenauer Countdown bis zur nächsten ganzen Einheit */
const uhrText = (ms) => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
function datenZeigen() { const n = (datenAktualisieren(), SP.daten.n), rest = datenNaechste();
  $('m-daten').textContent = n + '/' + DATENVOL.max; $('daten').classList.toggle('knapp', n < DATENVOL.kosten);
  const u = $('m-daten-uhr'); u.hidden = !rest; if (rest) u.textContent = '+1 in ' + uhrText(rest);
  $('daten').title = rest ? 'Datenvolumen: nächste Einheit in ' + uhrText(rest) + ' (mm:ss)' : 'Datenvolumen ist voll'; }
const minText = (ms) => { const m = Math.ceil(ms / 60000); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };
function datenInfo() { const n = SP.daten.n, naechst = datenNaechste(), bisVoll = naechst ? naechst + (DATENVOL.max - n - 1) * DATENVOL.minuten * 60000 : 0;
  return `Du hast ${n} von ${DATENVOL.max} Einheiten. Ein Level oder eine Herausforderung kostet ${DATENVOL.kosten}.` +
    (naechst ? ` Nächste Einheit in ${minText(naechst)}, voll in ${minText(bisVoll)}.` : ' Das Volumen ist voll.') + ' Ein Aufstieg der Spielerstufe füllt es ganz auf.'; }
$('daten').onclick = () => { ton('klick'); melde('Datenvolumen', datenInfo()); };
setInterval(() => { if (!$('menue').hidden) datenZeigen(); }, 1000);
/* Level starten und dabei Datenvolumen abziehen; reicht es nicht, zurück ins Menü mit Hinweis */
function levelStarten(info) {
  if (!datenAbziehen(DATENVOL.kosten)) { S = null; for (const id of ['ov-ende', 'ov-pause']) $(id).hidden = true; menueZeigen();
    melde('Zu wenig Datenvolumen', datenInfo()); return false; }
  levelSicher(info); return true; }

/* ---------- Belohnungskiste und tägliche Herausforderung (Tab „Spielen“) ---------- */
function kisteHtml() { const k = SP.kiste; if (!k.length) return '';
  const bits = k.reduce((s, e) => s + e.bits, 0), items = k.flatMap((e) => e.items);
  return `<div class="kiste"><div class="kiste-kopf">${IK.geschenk}<div><b>Belohnungen bereit</b><p>${k.length} ${k.length > 1 ? 'Einträge' : 'Eintrag'} | +${zahl(bits)} Bits${items.length ? ' | ' + items.length + ' Ausrüstung' : ''}</p></div></div>
    <ul class="kiste-liste">${k.slice(-4).reverse().map((e) => `<li><span>${esc(e.q)}</span><b>${e.bits ? '+' + zahl(e.bits) + ' Bits' : ''}${e.items.map((i) => ' ' + rarSym(i.r, 12)).join('')}</b></li>`).join('')}${k.length > 4 ? `<li class="mehr">und ${k.length - 4} weitere</li>` : ''}</ul>
    <button class="knopf-klein kiste-knopf" data-akt="kisteab">Alle abholen</button></div>`; }
function herausfHtml() { const h = heuteHerausf(); if (SP.herausf2.datum !== h.datum) SP.herausf2 = { datum: h.datum, erledigt: {} };
  const erl = SP.herausf2.erledigt;
  return `<div class="herausf"><div class="etikett">TÄGLICHE HERAUSFORDERUNG | ${KAPITEL[h.kap].n.toUpperCase()}</div>
    <div class="regeln">${h.regeln.map((r) => `<span class="regel"><b>${REGELN[r].n}</b>${REGELN[r].t}</span>`).join('')}</div>
    ${h.erlaubt ? `<div class="erlaubt"><span class="etikett">TÜRME HEUTE</span>${h.erlaubt.map((a) => svg('turm_' + a, 26)).join('')}</div>` : ''}
    <div class="stufen-wahl">${Object.entries(HERAUSF.stufen).map(([id, st]) => `<button class="stufe-knopf ${id}${erl[id] ? ' erledigt' : ''}" data-akt="herausf" data-wert="${id}">
      <b>${st.n}</b><span>${erl[id] ? '✓ erledigt' : '+' + st.bits + ' Bits'}</span><span class="rar-reihe">${erl[id] ? '' : st.item.map((r) => rarSym(r, 12)).join('')}</span>${datenKostenHtml()}</button>`).join('')}</div>
    <p class="leer">${HERAUSF.wellen} Wellen, Level ${h.L}. Jede Stufe gibt einmal am Tag die volle Belohnung, Wiederholungen bringen 20 % der Bits.</p></div>`; }


/* ---------- Wochen-Event „Hackathon“ mit Event-Shop ---------- */
function eventHtml() { eventPruefen(); const e = eventInfo(), m = SP.event.marken;
  const shop = EVENT.shop.map((s) => s.id === 'teil'
    ? `<div class="shop-zeile"><div><b>${s.n}</b><p>${s.t}</p><div class="shop-slots">${Object.keys(SLOTS).map((sl) => `<button class="shop-slot" data-akt="shop" data-wert="teil:${sl}" ${m < s.preis ? 'disabled' : ''} title="${SLOTS[sl].n}">${svg('item_' + sl + '_hackathon', 30)}</button>`).join('')}</div></div><span class="preis">${s.preis}</span></div>`
    : `<div class="shop-zeile"><div><b>${s.n}</b><p>${s.t}</p></div><button class="knopf-klein" data-akt="shop" data-wert="${s.id}" ${m < s.preis ? 'disabled' : ''}>${s.preis}</button></div>`).join('');
  return `<div class="event"><div class="event-kopf"><div><div class="etikett">WOCHEN-EVENT | ${e.woche}</div><h3>${EVENT.n}</h3></div><span class="marken-pille">${m} Marken</span></div>
    <p class="leer">${EVENT.wellen} Wellen mit der Regel <b>${REGELN[e.regel].n}</b>: ${REGELN[e.regel].t} Jeder Sieg bringt ${EVENT.marken.sieg + EVENT.marken.jeWelle * EVENT.wellen} Marken, Niederlagen ${EVENT.marken.jeWelle} je Welle. Marken verfallen am Ende der Woche.</p>
    <button class="knopf event-knopf" data-akt="event">Event spielen${datenKostenHtml()}</button>
    <details class="shop"><summary>Event-Shop</summary>${shop}</details></div>`; }
function shopKaufen(wert) { eventPruefen(); const [id, sl] = wert.split(':'), s = EVENT.shop.find((x) => x.id === id); if (!s || SP.event.marken < s.preis) return;
  SP.event.marken -= s.preis;
  if (id === 'teil') { const it = neuesItem(2, sl); it.set = 'hackathon'; }
  if (id === 'daten') { datenAktualisieren(); SP.daten.n += 15; feierDazu({ art: 'kauf', titel: s.n, text: 'Datenvolumen +15' }); }
  if (id === 'bits') { bitsDazu(300); feierDazu({ art: 'kauf', titel: s.n, text: '+300 Bits' }); }
  ton('drop'); speichern(); menueZeigen(); }

/* ---------- Extras: Stresstest und Mini-Game ---------- */
function miniPruefen() { if (SP.mini.datum !== heute()) SP.mini = { datum: heute(), versuche: 0, best: SP.mini.best }; }
function extrasHtml() { miniPruefen(); const rest = MINI.versuche - SP.mini.versuche, heuteBelohnt = SP.endlos.tag === heute();
  return `<div class="extras">
    <div class="extra-karte"><div class="etikett">STRESSTEST</div><b>Wellen ohne Ende</b><p>Rekord: Welle ${SP.endlos.best}. ${heuteBelohnt ? 'Heutige Belohnung schon erhalten.' : 'Heute: ' + ENDLOS.bitsJeWelle + ' Bits je Welle.'}</p>
      <button class="knopf-klein" data-akt="endlos">Starten${datenKostenHtml()}</button></div>
    <div class="extra-karte"><div class="etikett">MINI-GAME</div><b>Debugging</b><p>Bugs antippen, Features in Ruhe lassen. Noch ${rest} von ${MINI.versuche} Versuchen heute. Bestwert: ${SP.mini.best}.</p>
      <button class="knopf-klein" data-akt="mini" ${rest > 0 ? '' : 'disabled'}>${rest > 0 ? 'Spielen' : 'Morgen wieder'}</button></div></div>`; }

/* Mini-Game: 12 Codezeilen, Bugs erscheinen kurz. Bug antippen +1, Gummiente („Feature“) antippen -2. */
function miniStarten() { miniPruefen(); if (SP.mini.versuche >= MINI.versuche) return; SP.mini.versuche++; speichern();
  let ov = $('ov-mini'); if (!ov) { ov = document.createElement('div'); ov.className = 'ueberlagerung'; ov.id = 'ov-mini'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="karte mini"><div class="etikett">MINI-GAME | DEBUGGING</div><div class="mini-kopf"><span>Punkte <b id="mini-p">0</b></span><span>Zeit <b id="mini-z">${MINI.dauer}</b> s</span></div>
    <div class="mini-feld" id="mini-feld">${Array.from({ length: 12 }, (_, i) => `<button class="mini-zeile" data-i="${i}"><i style="width:${30 + (i * 37) % 55}%"></i><span></span></button>`).join('')}</div>
    <p class="leer">Bugs antippen (+1). Die Gummiente ist ein Feature: nicht antippen (-2).</p></div>`;
  ov.hidden = false; let punkte = 0, zeit = MINI.dauer; const felder = [...ov.querySelectorAll('.mini-zeile')], belegt = new Map();
  const zeige = () => { const frei = felder.filter((f) => !belegt.has(f)); if (!frei.length) return; const f = frei[Math.random() * frei.length | 0], ente = Math.random() < 0.18;
    const g = ente ? 'ente' : ['bug', 'motte', 'wurm', 'virus', 'kaefer'][Math.random() * 5 | 0];
    f.querySelector('span').innerHTML = cvs('gegner:' + g, 26); malen(f); f.classList.add(ente ? 'ente' : 'bug');
    belegt.set(f, { ente, bis: setTimeout(() => { leeren(f); }, Math.max(450, 1100 - (MINI.dauer - zeit) * 25) * MINI.sicht) }); };
  const leeren = (f) => { const b = belegt.get(f); if (b) clearTimeout(b.bis); belegt.delete(f); f.classList.remove('bug', 'ente', 'treffer'); f.querySelector('span').innerHTML = ''; };
  for (const f of felder) f.onclick = () => { const b = belegt.get(f); if (!b) return; punkte = Math.max(0, punkte + (b.ente ? -2 : 1)); ton(b.ente ? 'quak' : 'treffer'); f.classList.add('treffer');
    $('mini-p').textContent = punkte; setTimeout(() => leeren(f), 120); };
  const takt = setInterval(zeige, 420), uhr = setInterval(() => { zeit--; $('mini-z').textContent = zeit; if (zeit <= 0) ende(); }, 1000);
  const ende = () => { clearInterval(takt); clearInterval(uhr); for (const f of [...belegt.keys()]) leeren(f);
    const bits = punkte * MINI.bitsJePunkt, rekord = punkte > SP.mini.best; if (rekord) SP.mini.best = punkte; stat('mini'); bestenEintrag('debug', punkte); passEP(punkte * 2); if (punkte >= 30) erfolg('mini30');
    if (bits) kisteDazu('Debugging: ' + punkte + ' Punkte', bits);
    if (punkte >= MINI.datenAb) { datenAktualisieren(); SP.daten.n += MINI.datenPlus; }
    ov.querySelector('.karte').innerHTML = `<div class="etikett">MINI-GAME | ERGEBNIS</div><h2>${punkte} Punkte${rekord ? ' | Rekord!' : ''}</h2>
      <p>${bits ? '+' + bits + ' Bits liegen unter „Spielen“ zum Abholen bereit.' : 'Diesmal keine Bits.'}${punkte >= MINI.datenAb ? ' Bonus: Datenvolumen +' + MINI.datenPlus + '.' : ' Ab ' + MINI.datenAb + ' Punkten gibt es Datenvolumen dazu.'}</p>
      <button class="knopf" id="mini-zu">Zurück</button>`; $('mini-zu').onclick = () => { ov.hidden = true; menueZeigen(); }; speichern(); }; }

/* ---------- Turm-Skins (Tab Ausrüstung) ---------- */
function skinHtml() { const frei = Object.keys(SKINS).filter((k) => SP.skins[k]);
  return `<div class="etikett" style="margin-top:16px">TURM-SKINS</div>` + (frei.length
    ? `<div class="skins"><button class="skin-wahl ${SP.skin ? '' : 'an'}" data-akt="skin" data-wert="">${svg('turm_kanone', 40)}<span>Standard</span></button>` +
      frei.map((k) => `<button class="skin-wahl ${SP.skin === k ? 'an' : ''}" data-akt="skin" data-wert="${k}"><svg viewBox="0 0 64 64" width="40" height="40">${SVG_TEILE['sockel_kanone_' + k]}${SVG_TEILE.kopf_kanone}</svg><span>${SKINS[k].n}</span></button>`).join('') + '</div>'
    : '<p class="leer">Lege vier Teile desselben Sets an, um das passende Aussehen für deine Türme freizuschalten.</p>'); }

/* ---------- Wochenziele (Tab Aufgaben) ---------- */
function wocheHtml() { wochePruefen(); const w = SP.woche, ziele = w.ziele.map((id) => WOCHENZIELE.find((z) => z.id === id)), alle = ziele.every((z) => w.abgeholt[z.id]);
  return `<div class="liste">${ziele.map((z) => { const f = Math.min(z.z, wocheFort(z.id)), fertig = f >= z.z;
    return `<div class="zeile"><div style="flex:1"><b>${z.t.replace('{z}', zahl(z.z))}</b>${balken(f, z.z)}<p>${zahl(f)} / ${zahl(z.z)} | ${z.b} Bits</p></div>
      ${w.abgeholt[z.id] ? '<span class="ok">✓</span>' : `<button class="knopf-klein" data-akt="wocheab" data-wert="${z.id}" ${fertig ? '' : 'disabled'}>Abholen</button>`}</div>`; }).join('')}
    <div class="zeile k2"><div style="flex:1"><b>Alle drei erledigt</b><p>Bonus: ${WOCHE_BONUS.bits} Bits + Ausrüstung (${RAR[WOCHE_BONUS.item].n})</p></div>
      ${w.bonus ? '<span class="ok">✓</span>' : `<button class="knopf-klein" data-akt="wochebonus" ${alle ? '' : 'disabled'}>Abholen</button>`}</div></div>
    <p class="leer">Neue Wochenziele gibt es jeden Montag. Woche ${w.id}.</p>`; }
Object.assign(AKTION, {
  event: () => levelStarten(eventLevel()),
  endlos: () => levelStarten(endlosLevel()),
  mini: () => miniStarten(),
  shop: (w) => shopVorschau(w),
  fusset: (w) => { if (fusAktiv || fusLaeuft) return; const [key, s] = w.split('|'); fusWahl.set(key, s); fusOffen.delete(key); if (!fusOffen.size) fusHinweis = ''; menueZeigen(); },
  skin: (k) => { SP.skin = k && SP.skins[k] ? k : ''; speichern(); menueZeigen(); },
  wocheab: (id, btn) => { wochePruefen(); const z = WOCHENZIELE.find((x) => x.id === id); if (!z || SP.woche.abgeholt[id] || wocheFort(id) < z.z) return;
    SP.woche.abgeholt[id] = 1; bitsDazu(z.b); flieg(btn.getBoundingClientRect(), z.b, 0); ton('muenze'); menueZeigen(); },
  wochebonus: (_, btn) => { wochePruefen(); if (SP.woche.bonus || !SP.woche.ziele.every((id) => SP.woche.abgeholt[id])) return;
    SP.woche.bonus = true; bitsDazu(WOCHE_BONUS.bits); const it = neuesItem(WOCHE_BONUS.item); flieg(btn.getBoundingClientRect(), WOCHE_BONUS.bits, 1); ton('drop');
    menueZeigen(); },
});


/* Event-Shop: erst ansehen, dann kaufen */
function shopVorschau(wert) { eventPruefen(); const [id, sl] = wert.split(':'), s = EVENT.shop.find((x) => x.id === id); if (!s) return;
  const m = SP.event.marken, genug = m >= s.preis, o = $('ov-item-inhalt'); let kopf = '', mitte = `<p>${s.t}</p>`;
  if (id === 'teil') { const it = { slot: sl, set: 'hackathon', r: 2, lv: 1 }, slot = SLOTS[sl];
    kopf = `<div class="item-gross r2">${cvs('item:' + sl + ':hackathon', 72)}</div><div class="etikett">EPISCH | ${slot.n.toUpperCase()} | SET HACKATHON</div><h2>${itemName(it)}</h2>`;
    mitte = `<table class="werte"><tr><th>${slot.stat}</th><td>+${fmt(itemWert(it))}${slot.einh ? ' ' + slot.einh : ''}</td></tr><tr><th>Stufe</th><td>1 / ${RAR[2].max}</td></tr></table>
      <div class="etikett" style="text-align:left">ZUSATZBONI</div><ul class="neben">${NEBEN[sl].hackathon.map((n, i) => `<li class="${i < 2 ? 'an' : ''}"><span class="rar-punkt r${i + 1}"></span>${i < 2 ? '✓' : RAR[Math.min(RAR_MAX, i + 1)].n + ':'} ${bonusText(n.k, n.w)}</li>`).join('')}</ul>
      <p class="set-info">${setBonusText('hackathon')}</p>`; }
  else kopf = `<div class="etikett">EVENT-SHOP</div><h2>${s.n}</h2>`;
  o.innerHTML = kopf + mitte + `<p class="leer">Du hast ${m} Marken.${genug ? '' : ' Dir fehlen ' + (s.preis - m) + '.'}</p>
    <button class="knopf" data-shop="kaufen" ${genug ? '' : 'disabled'}>Kaufen | ${s.preis} Marken</button><button class="knopf2" data-shop="zu">Abbrechen</button>`;
  malen(o); $('ov-item').hidden = false;
  o.querySelector('[data-shop="kaufen"]').onclick = () => { $('ov-item').hidden = true; shopKaufen(wert); };
  o.querySelector('[data-shop="zu"]').onclick = () => { $('ov-item').hidden = true; }; }

/* Der Start des Menüs steht in start.js (nach allen Erweiterungen) */


/* Einstellungen -> Infos: Version und nützliche Angaben zum Spielstand */
function infosZeigen() {
  let groesse = 0; try { groesse = (localStorage.getItem(SPEICHER) || '').length; } catch (e) {}
  const zeit = SP.stat.zeit || 0, offline = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
  const zeilen = [
    ['Version', 'v' + SPIEL_VERSION + ' <span class="leer">(Stand ' + SPIEL_STAND + ')</span>'],
    ['Spielerstufe', SP.konto.st + ' | ' + rang(SP.konto.st)],
    ['Fortschritt', 'Level ' + Math.min(SP.frei, MAXLV) + ' von ' + MAXLV + ' | ' + statWert('sterne') + ' Sterne'],
    ['Spielzeit', Math.floor(zeit / 3600) + ' h ' + Math.floor(zeit % 3600 / 60) + ' min'],
    ['Ausrüstung', SP.items.length + ' Teile | ' + Object.keys(SP.helden).length + ' von ' + Object.keys(HELDEN).length + ' Helden'],
    ['Spielstand', (groesse / 1024).toFixed(1).replace('.', ',') + ' KB, nur auf diesem Gerät' + (SP.bearbeitet ? ' | <b>bearbeitet</b>' : ' | Prüfsumme in Ordnung')],
    ['Offline spielbar', offline ? 'Ja' : 'Noch nicht (beim nächsten Start)'],
    ['Tempo im Test', TEMPO_STUFEN.map((t) => t + 'x').join(', ')],
  ];
  $('opt-infos').innerHTML = zeilen.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join(''); }

/* kurze Einblendung unten (verschwindet von selbst) */
let toastZeit = null;
function toast(text) { let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = text; t.classList.add('an'); clearTimeout(toastZeit); toastZeit = setTimeout(() => t.classList.remove('an'), 2600); }

/* Export-Daten mit Prüfsumme (auch für die QR-Übertragung) */
function exportDaten() { const stand = JSON.parse(JSON.stringify(SP)); return { spiel: 'BaseBug', version: 2, exportiert: new Date().toISOString(), stand, pruef: pruefsumme(JSON.stringify(stand)) }; }
/* 'ok' = Prüfsumme stimmt, 'falsch' = Datei wurde verändert, 'ohne' = ältere Datei ohne Prüfsumme (wird als bearbeitet markiert) */
function importPruefen(j) { if (!j || j.spiel !== 'BaseBug' || !j.pruef) return 'ohne'; return pruefsumme(JSON.stringify(j.stand)) === j.pruef ? 'ok' : 'falsch'; }
