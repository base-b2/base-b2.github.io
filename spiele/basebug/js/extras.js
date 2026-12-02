/* BaseBug | Freischaltungen nach Spielerstufe, Aufgaben-Übersicht (Kacheln), täglicher Login-Kalender und Wiki im Archiv.
   Wird nach menue.js geladen; der Start des Menüs steht in start.js. */
'use strict';

/* ---------- Freischaltungen nach Spielerstufe ---------- */
const FREI = { minispiele: 6, stresstest: 10, haertetests: 14, event: 18 };
const FREI_NAME = { minispiele: 'Minispiele', stresstest: 'Stresstest', haertetests: 'Härtetests', event: 'Wochen-Event' };
/* wohin „Ansehen“ führt */
const FREI_ZIEL = { minispiele: ['aufgaben', 'debugging'], stresstest: ['aufgaben', 'stresstest'], haertetests: ['spielen', null], event: ['aufgaben', 'event'] };
const istFrei = (id) => !!window.PRESENTER_AKTIV || SP.konto.st >= FREI[id];
const abStufe = (id) => L('ab Spielerstufe {n}', { n: FREI[id] });
/* Hinweis „Neu freigeschaltet“ einmal je Freischaltung, als kleine Feier mit Knopf „Ansehen“ (springt gezielt in die Rubrik) */
const FREI_TEXT = { minispiele: 'Debugging und Binär: kurze Runden für Bits und Datenvolumen.', stresstest: 'Wellen ohne Ende, jede stärker als die letzte.', haertetests: 'Schwere Prüfungen mit eigenen Belohnungen, je nach geschafftem Kapitel.', event: 'Jede Woche ein Hackathon mit eigenem Shop.' };
function neuPruefen() {
  if (window.PRESENTER_AKTIV) return; buecherNeuPruefen();
  const ids = Object.keys(FREI).filter((k) => SP.konto.st >= FREI[k] && !SP.neuGesehen[k]); if (!ids.length) return;
  for (const id of ids) { SP.neuGesehen[id] = 1;
    feierDazu({ art: 'inhalt', titel: L(FREI_NAME[id]), text: L(FREI_TEXT[id]), aktion: { text: L('Ansehen'), fn: () => { const [t, u] = FREI_ZIEL[id]; tab = t; unter.aufgaben = u || ''; menueZeigen(); $('inhalt').scrollTop = t === 'spielen' ? 9999 : 0; } } }); }
  speichern(); }

/* ---------- Täglicher Login-Kalender: jeden neuen Tag die nächste Belohnung, Tag 7 ist besonders ---------- */
const LOGIN = [{ bits: 50 }, { daten: 5 }, { bits: 100 }, { item: 1 }, { bits: 150 }, { daten: 10 }, { item: 2, gross: true }];
const loginBereit = () => SP.login.datum !== heute();
function loginText(b) { return b.bits ? '+' + b.bits + ' Bits' : b.daten ? L('Datenvolumen +{n}', { n: b.daten }) : L('Ausrüstung ({r})', { r: RAR[b.item].n }); }
function loginHtml() {
  const tag = SP.login.tag, bereit = loginBereit();
  return `<p class="leer">${L('Jeden Tag gibt es die nächste Belohnung, auch wenn du einen Tag auslässt. Tag 7 ist ein episches Ausrüstungsteil, danach beginnt die Woche von vorn.')}</p>
    <div class="login-raster">${LOGIN.map((b, i) => { const zustand = i < tag ? 'erledigt' : i === tag ? (bereit ? 'bereit' : 'morgen') : 'offen';
      return `<div class="login-tag ${zustand}${b.gross ? ' gross' : ''}"><small>${L('Tag {n}', { n: i + 1 })}</small>
        <span class="login-ico">${b.item != null ? svg('item_netzteil_' + (b.gross ? 'hackathon' : 'buero'), 34) : b.daten ? svg('sym_daten', 28) : svg('sym_bits', 28)}</span>
        <b>${loginText(b)}</b>${zustand === 'erledigt' ? '<i class="ok">✓</i>' : ''}</div>`; }).join('')}</div>
    <button class="knopf" data-akt="login" ${bereit ? '' : 'disabled'}>${bereit ? L('Tag {n} abholen', { n: tag + 1 }) : L('Morgen wieder')}</button>`; }
function loginAbholen(btn) {
  if (!loginBereit()) return; const b = LOGIN[SP.login.tag], r = btn ? btn.getBoundingClientRect() : null; let items = 0, text = '';
  if (b.bits) bitsDazu(b.bits);
  if (b.daten) { datenAktualisieren(); SP.daten.n += b.daten; toast(L('Datenvolumen +{n}', { n: b.daten })); }
  if (b.item != null) { const it = neuesItem(b.item); items = 1; text = RAR[it.r].n + ': ' + itemName(it); }
  SP.login = { datum: heute(), tag: (SP.login.tag + 1) % 7 }; passEP(20); speichern();
  ton(items ? 'drop' : 'muenze'); flieg(r, b.bits || 0, items); menueZeigen(); }

/* ---------- Aufgaben-Übersicht: Kacheln mit Status und rotem Punkt ---------- */
const HUB_ICO = {
  login: IK.geschenk,
  taeglich: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><polyline points="8,12 11,15 16,9"/></svg>',
  woche: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  meilen: '<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
  erfolge: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/></svg>',
  pass: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M15 6v12" stroke-dasharray="2 2"/><path d="M7 10h4M7 14h3"/></svg>',
  event: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.5 6.7 19.4l1.1-6L3.4 9.3l6-.8z"/></svg>',
  debugging: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="13" rx="5" ry="6"/><path d="M12 7v12M7 10l-3-2M17 10l3-2M7 14H4M17 14h3M7.5 17.5 5 20M16.5 17.5 19 20M9.5 7.5 8 5M14.5 7.5 16 5"/></svg>',
  binaer: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="7" height="14" rx="3.5"/><path d="M15 5h3v14M15 19h6"/></svg>',
  stresstest: '<svg viewBox="0 0 24 24"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>',
};
function hubKacheln() {
  miniPruefen(); binaerPruefen(); const t = SP.tag.aufgaben, erl = t.filter((a) => a.abgeholt).length;
  const tagPunkt = t.some((a) => a.fort >= a.ziel && !a.abgeholt) || (!SP.tag.bonus && t.every((a) => a.abgeholt));
  wochePruefen(); const w = SP.woche, wz = w.ziele.map((id) => WOCHENZIELE.find((z) => z.id === id));
  const wochePunkt = wz.some((z) => !w.abgeholt[z.id] && wocheFort(z.id) >= z.z) || (!w.bonus && wz.every((z) => w.abgeholt[z.id]));
  const meilPunkt = MEILEN.some((m) => meilAbholbar(m)), restMini = MINI.versuche - SP.mini.versuche, restBin = BINAER.versuche - SP.binaer.versuche;
  return [
    { id: 'login', n: 'Tägliche Belohnung', s: loginBereit() ? L('Tag {n} bereit', { n: SP.login.tag + 1 }) : L('Morgen: Tag {n}', { n: SP.login.tag + 1 }), p: loginBereit() },
    { id: 'taeglich', n: 'Tägliche Aufgaben', s: L('{a} von 3 erledigt', { a: erl }), p: tagPunkt },
    { id: 'woche', n: 'Wochenziele', s: L('{a} von 3 erledigt', { a: wz.filter((z) => w.abgeholt[z.id]).length }), p: wochePunkt },
    { id: 'meilen', n: 'Meilensteine', s: meilPunkt ? L('Belohnung bereit') : L('{a} Stufen erreicht', { a: Object.values(SP.meil).reduce((x, y) => x + y, 0) }), p: meilPunkt },
    { id: 'erfolge', n: 'Erfolge', s: L('{a} von {b}', { a: Object.keys(SP.erfolge).length, b: ERFOLGE.length }), p: false },
    { id: 'pass', n: 'Saison-Pass', s: passStatus(), p: passPunkt() },
    { id: 'event', n: 'Event', frei: 'event', s: L('{n} Marken', { n: (eventPruefen(), SP.event.marken) }), p: false },
    { id: 'debugging', n: 'Minispiel Debugging', frei: 'minispiele', s: L('{a} von {b} Versuchen frei', { a: restMini, b: MINI.versuche }), p: restMini === MINI.versuche },
    { id: 'binaer', n: 'Minispiel Binär', frei: 'minispiele', s: L('{a} von {b} Versuchen frei', { a: restBin, b: BINAER.versuche }), p: restBin === BINAER.versuche },
    { id: 'stresstest', n: 'Stresstest', frei: 'stresstest', s: L('Rekord: Welle {w}', { w: SP.endlos.best }), p: SP.endlos.tag !== heute() },
  ]; }
/* Abhol-Sprünge: immer gezielt in die erste Rubrik mit abholbarer Belohnung (nie in die zuletzt offene Unteransicht) */
const ABHOL_RUBRIKEN = ['login', 'taeglich', 'woche', 'meilen', 'pass'];
const abholRubriken = () => hubKacheln().filter((k) => ABHOL_RUBRIKEN.includes(k.id) && k.p);
const abholAnzahl = () => offeneBelohnungen() + (loginBereit() ? 1 : 0) + (passPunkt() ? 1 : 0);
function zuAbholen() { tab = 'aufgaben'; const r = abholRubriken()[0]; unter.aufgaben = r ? r.id : ''; menueZeigen(); $('inhalt').scrollTop = 0; }
const hubPunkte = () => hubKacheln().some((k) => k.p && (!k.frei || istFrei(k.frei)));
function tabAufgaben() {
  const k = hubKacheln(), u = k.find((x) => x.id === unter.aufgaben);
  if (u && (!u.frei || istFrei(u.frei))) return `<button class="zurueck" data-akt="hub">${IK.links}${L('Übersicht')}</button><div class="etikett">${L('AUFGABEN')}</div><h2>${L(u.n)}</h2>` + hubTeil(u.id);
  unter.aufgaben = '';
  const ab = abholListe();
  let s = `<div class="etikett">${L('AUFGABEN')}</div><h2>${L('Zu tun')}</h2>`;
  if (ab.length) s += `<div class="abholen-box"><div class="etikett" style="color:var(--bb-text)">${L('ABHOLBEREIT')} | ${ab.length}</div><div class="liste" style="margin-top:8px">` +
    ab.map((a) => `<div class="zeile"><div style="flex:1"><b>${esc(a.n)}</b><p>${a.bel}</p></div><button class="knopf-klein" data-akt="abholen" data-wert="${a.key}">${L('Abholen')}</button></div>`).join('') +
    `</div>${ab.length > 1 ? `<button class="knopf" data-akt="alleab" style="margin-top:12px;height:48px;font-size:16px">${L('Alle abholen')}</button>` : ''}</div>`;
  s += '<div class="hub">' + k.map((x) => { const frei = !x.frei || istFrei(x.frei);
    return `<button class="hub-kachel${frei ? '' : ' gesperrt'}" data-akt="hubteil" data-wert="${x.id}" ${frei ? '' : 'aria-disabled="true"'}>
      <span class="hub-ico" aria-hidden="true">${HUB_ICO[x.id]}</span><b>${L(x.n)}</b><small>${frei ? x.s : IK.schloss + ' ' + abStufe(x.frei)}</small>${frei && x.p ? `<i class="punkt" aria-label="${L('neu')}"></i>` : ''}</button>`; }).join('') + '</div>';
  return s; }
function hubTeil(id) {
  if (id === 'login') return loginHtml();
  if (id === 'pass') return passHtml();
  if (id === 'event') return eventHtml();
  if (id === 'debugging') { const rest = MINI.versuche - SP.mini.versuche;
    return `<div class="extra-karte gross"><b>${L('Debugging')}</b><p>${L('Bugs antippen, Features in Ruhe lassen. Noch {r} von {m} Versuchen heute. Bestwert: {b}.', { r: rest, m: MINI.versuche, b: SP.mini.best })}</p>
      <button class="knopf" data-akt="mini" ${rest > 0 ? '' : 'disabled'}>${rest > 0 ? L('Spielen') : L('Morgen wieder')}</button></div>`; }
  if (id === 'binaer') return binaerHtml();
  if (id === 'stresstest') { const heuteBelohnt = SP.endlos.tag === heute();
    return `<div class="extra-karte gross"><b>${L('Wellen ohne Ende')}</b><p>${L('Jede Welle wird stärker. Einmal am Tag gibt es Bits für die erreichte Welle.')}</p>
      <p>${heuteBelohnt ? L('Rekord: Welle {w}. Heutige Belohnung schon erhalten.', { w: SP.endlos.best }) : L('Rekord: Welle {w}. Heute: {n} Bits je Welle.', { w: SP.endlos.best, n: ENDLOS.bitsJeWelle })}</p>
      <button class="knopf" data-akt="endlos">${L('Starten')}${datenKostenHtml()}</button></div>` + bestenHtml('stress'); }
  return aufgabenTeil(id); }
Object.assign(AKTION, {
  hub: () => { unter.aufgaben = ''; menueZeigen(); $('inhalt').scrollTop = 0; },
  hubteil: (id) => { const k = hubKacheln().find((x) => x.id === id); if (k && k.frei && !istFrei(k.frei)) { toast(L('{n} gibt es {a}.', { n: L(k.n), a: abStufe(k.frei) })); return; }
    unter.aufgaben = id; menueZeigen(); $('inhalt').scrollTop = 0; },
  login: (_, btn) => loginAbholen(btn),
});

/* ---------- Wiki im Archiv ---------- */
function wikiFrei(e) { const f = e.frei; if (!f || window.PRESENTER_AKTIV) return true;
  if (f.gegner) return !!SP.gesehen.gegner[f.gegner]; if (f.held) return !!SP.helden[f.held]; return true; }
const wikiText = (e) => e[SPRACHE] || e.de;
const wikiOffen = () => WIKI.filter((e) => wikiFrei(e) && !SP.wiki[e.id]).length;
function wikiHtml() {
  const l = WIKI.map((e) => ({ e, frei: wikiFrei(e) })).sort((a, b) => (b.frei - a.frei) || wikiText(a.e).n.localeCompare(wikiText(b.e).n, SPRACHE));
  const gelesen = Object.keys(SP.wiki).length;
  let s = `<p class="leer">${L('{a} von {b} Begriffen gelesen. Beim ersten Lesen gibt es {c} Bits, jeder fünfte Begriff bringt zusätzlich {d} Datenvolumen.', { a: gelesen, b: WIKI.length, c: WIKI_BELOHNUNG.bits, d: WIKI_BELOHNUNG.daten })}</p><div class="wiki" data-roh>`;
  for (const { e, frei } of l) {
    if (!frei) { s += `<div class="wiki-eintrag gesperrt"><b>???</b><small>${L('Noch nicht entdeckt. Der Begriff erscheint, sobald er dir im Spiel begegnet.')}</small></div>`; continue; }
    const t = wikiText(e), neu = !SP.wiki[e.id], link = e.wp && e.wp[SPRACHE];
    s += `<details class="wiki-eintrag" data-wiki="${e.id}"><summary><b>${esc(t.n)}</b>${neu ? `<span class="wiki-lohn">+${WIKI_BELOHNUNG.bits} Bits</span><i class="punkt" aria-label="${L('neu')}"></i>` : ''}</summary>
      <p>${esc(t.t)}</p><div class="wiki-fuss">${link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${L('Mehr auf Wikipedia')}</a>` : ''}
      ${window.PRESENTER_AKTIV ? `<button class="knopf-klein" data-akt="wikigross" data-wert="${e.id}">${L('Groß zeigen')}</button>` : ''}</div></details>`; }
  return s + '</div>'; }
function wikiLesen(id, el) {
  if (SP.wiki[id] || window.PRESENTER_AKTIV) return;
  SP.wiki[id] = 1; bitsDazu(WIKI_BELOHNUNG.bits); const n = Object.keys(SP.wiki).length;
  const r = el.querySelector('summary').getBoundingClientRect(); flieg(r, WIKI_BELOHNUNG.bits, 0); ton('muenze');
  if (n % WIKI_BELOHNUNG.datenJe === 0) { datenAktualisieren(); SP.daten.n += WIKI_BELOHNUNG.daten; datenZeigen(); toast(L('{n} Begriffe gelesen: Datenvolumen +{d}', { n, d: WIKI_BELOHNUNG.daten })); }
  passEP(5); for (const x of el.querySelectorAll('.wiki-lohn, .punkt')) x.remove();
  $('punkt-archiv').hidden = !(wikiOffen() || fotoNeuZahl()); speichern(); }
/* nach jedem Zeichnen des Menüs: Wiki-Einträge zum Lesen verbinden */
function extrasBinden(root) {
  fotosPruefen(); fotosMalen(root);
  for (const d of root.querySelectorAll('details[data-wiki]')) d.addEventListener('toggle', () => { if (d.open) wikiLesen(d.dataset.wiki, d); });
  $('punkt-archiv').hidden = !(wikiOffen() || fotoNeuZahl());
  neuPruefen(); }
