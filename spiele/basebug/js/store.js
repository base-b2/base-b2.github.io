/* BaseBug | Store und Saison-Pass.
   TESTPHASE: Es gibt keine echten Zahlungen und keine echte Werbung. Solange ECHTGELD_AKTIV = false ist, gibt es alles gratis.
   Alle Käufe laufen über kaufen(produkt), alle Werbe-Angebote über werbungAnsehen(angebot). Nur dort wird später ein
   echter Zahlungs- bzw. Werbedienst angebunden (erst nach Gewerbeanmeldung, Datenschutzerklärung und Einwilligung, siehe KONZEPT.md).
   Nur Angebote mit festem, sichtbarem Inhalt, keine Lootboxen. */
'use strict';
const ECHTGELD_AKTIV = false;
/* Pakete gegen Echtgeld. dauer = dauerhafter Kauf (wiederherstellbar), einmal = nur einmal kaufbar */
const PAKETE = [
  { id: 'starter', n: 'Startpaket', preis: '2,99 €', einmal: true, inhalt: { bits: 1000, item: 2, daten: 20 }, t: 'Einmal je Spielstand. 1.000 Bits, ein episches Ausrüstungsteil und 20 Datenvolumen.' },
  { id: 'beutel', n: 'Bit-Beutel', preis: '0,99 €', inhalt: { bits: 500 }, t: '500 Bits.' },
  { id: 'truhe', n: 'Bit-Truhe', preis: '4,99 €', inhalt: { bits: 3000 }, t: '3.000 Bits.' },
  { id: 'datenpaket', n: 'Datenpaket', preis: '1,99 €', inhalt: { daten: 60 }, t: '60 Datenvolumen, auch über das Maximum hinaus.' },
  { id: 'speicher', n: 'Großer Speicher', preis: '6,99 €', dauer: true, t: 'Dauerhaft: maximales Datenvolumen +10.' },
  { id: 'pass', n: 'Saison-Pass Premium', preis: '4,99 €', pass: true, t: 'Schaltet die Premium-Reihe des aktuellen Saison-Passes frei. Gilt bis zum Monatsende.' },
];
/* Werbe-Angebote: Video ansehen, Tageslimit */
const WERBUNG = [
  { id: 'v_daten', n: 'Datenvolumen +10', limit: 3, inhalt: { daten: 10 } },
  { id: 'v_bits', n: '+100 Bits', limit: 3, inhalt: { bits: 100 } },
];
/* Gratis-Angebote: einmal am Tag */
const GRATIS = [
  { id: 'g_bits', n: '+40 Bits', inhalt: { bits: 40 } },
  { id: 'g_daten', n: 'Datenvolumen +5', inhalt: { daten: 5 } },
];
const DATEN_GRUND = DATENVOL.max;
function storeTag() { if (SP.store.datum !== heute()) SP.store = { ...SP.store, datum: heute(), gratis: {}, werbung: {} }; }
/* Dauerkäufe wirken sofort nach dem Laden */
function storeDauerAnwenden() { DATENVOL.max = DATEN_GRUND + (SP.store.kaeufe.speicher ? 10 : 0); }
const storePunkt = () => { storeTag(); return GRATIS.some((g) => !SP.store.gratis[g.id]); };
function inhaltText(i) { const t = [];
  if (i.bits) t.push('+' + zahl(i.bits) + ' Bits'); if (i.daten) t.push(L('Datenvolumen +{n}', { n: i.daten }));
  if (i.item != null) t.push(L('Ausrüstung ({r})', { r: RAR[i.item].n })); return t.join(' | '); }
/* gibt den Inhalt eines Angebots, liefert Bits und Teile für die Flug-Animation */
function inhaltGeben(i) { let items = 0;
  if (i.bits) bitsDazu(i.bits);
  if (i.daten) { datenAktualisieren(); SP.daten.n += i.daten; }
  if (i.item != null) { neuesItem(i.item); items++; }
  return { bits: i.bits || 0, items }; }

/* Einziger Einstieg für Käufe. Ohne Echtgeld: nach Bestätigung gratis. */
function kaufen(produkt, btn) {
  const p = PAKETE.find((x) => x.id === produkt); if (!p) return;
  if (p.einmal && SP.store.kaeufe[p.id]) return;
  if (p.dauer && SP.store.kaeufe[p.id]) { toast(L('Schon gekauft.')); return; }
  if (p.pass && SP.pass.premium) { toast(L('Premium ist für diese Saison schon aktiv.')); return; }
  if (ECHTGELD_AKTIV) { /* hier später: Zahlungsdienst des App-Stores aufrufen, Inhalt erst nach bestätigter Zahlung geben */ return; }
  dialog(L('TESTPHASE'), L('{n} für {p}. In der Testphase ist alles gratis, nichts wird bezahlt. Paket erhalten?', { n: L(p.n), p: p.preis }), L('Gratis erhalten'), () => {
    const r = btn ? btn.getBoundingClientRect() : null; let e = { bits: 0, items: 0 };
    if (p.inhalt) e = inhaltGeben(p.inhalt);
    if (p.pass) { passPruefen(); SP.pass.premium = true; }
    SP.store.kaeufe[p.id] = (SP.store.kaeufe[p.id] || 0) + 1; storeDauerAnwenden();
    feierDazu({ art: 'kauf', titel: L(p.n), text: p.inhalt ? inhaltText(p.inhalt) : L(p.t) }); FEIER.unshift(FEIER.pop()); /* Kauf vor den Teilen zeigen */
    speichern(); flieg(r, e.bits, 0); menueZeigen(); }); }
/* Einziger Einstieg für Werbung. Ohne Werbedienst: kurzer Platzhalter statt Video. */
function werbungAnsehen(angebot, btn) {
  storeTag(); const w = WERBUNG.find((x) => x.id === angebot); if (!w) return;
  const n = SP.store.werbung[w.id] || 0; if (n >= w.limit) return;
  if (ECHTGELD_AKTIV) { /* hier später: Werbedienst aufrufen (nur mit Einwilligung), Belohnung erst nach vollständigem Video */ return; }
  const ov = document.createElement('div'); ov.className = 'ueberlagerung'; ov.innerHTML = `<div class="karte video-platz"><div class="etikett">${L('TESTPHASE')}</div>
    <h2>${L('Hier liefe ein Video.')}</h2><p>${L('In der Testphase gibt es keine Werbung. Die Belohnung kommt trotzdem.')}</p><div class="balken"><i id="video-i" style="width:0"></i></div></div>`;
  document.body.appendChild(ov); const r = btn ? btn.getBoundingClientRect() : null;
  const t0 = performance.now(), dauer = reduziert ? 600 : 2000;
  const schritt = (z) => { const k = Math.min(1, (z - t0) / dauer); const i = ov.querySelector('#video-i'); if (i) i.style.width = k * 100 + '%';
    if (k < 1) requestAnimationFrame(schritt); else { ov.remove(); SP.store.werbung[w.id] = n + 1; const e = inhaltGeben(w.inhalt); ton('muenze'); speichern(); flieg(r, e.bits, e.items); menueZeigen(); toast(L('Erhalten: {n}', { n: L(w.n) })); } };
  requestAnimationFrame(schritt); }
function gratisAbholen(id, btn) { storeTag(); const g = GRATIS.find((x) => x.id === id); if (!g || SP.store.gratis[id]) return;
  SP.store.gratis[id] = 1; const e = inhaltGeben(g.inhalt); ton('muenze'); speichern(); flieg(btn.getBoundingClientRect(), e.bits, e.items); menueZeigen(); }
/* Wiederherstellen: nur Dauerkäufe. In der Testphase liegen sie im Spielstand, später kommen sie vom App-Store. */
function kaeufeWiederherstellen() { const d = PAKETE.filter((p) => p.dauer && SP.store.kaeufe[p.id]); storeDauerAnwenden(); speichern();
  melde(L('Käufe wiederherstellen'), d.length ? L('Wiederhergestellt: {n}.', { n: d.map((p) => L(p.n)).join(', ') }) : L('Keine dauerhaften Käufe gefunden. Nur dauerhafte Käufe lassen sich wiederherstellen.')); }

/* Einfacher Bestätigungs-Dialog im Spielstil */
function dialog(titel, text, ja, beiJa) {
  const ov = document.createElement('div'); ov.className = 'ueberlagerung'; ov.innerHTML = `<div class="karte"><div class="etikett">${esc(titel)}</div><p>${esc(text)}</p>
    <button class="knopf" data-d="ja">${esc(ja)}</button><button class="knopf2" data-d="nein">${L('Abbrechen')}</button></div>`;
  document.body.appendChild(ov);
  ov.querySelector('[data-d="ja"]').onclick = () => { ov.remove(); beiJa(); };
  ov.querySelector('[data-d="nein"]').onclick = () => ov.remove();
  ov.querySelector('[data-d="ja"]').focus(); }

function tabStore() { storeTag(); passPruefen();
  let s = `<div class="etikett">${L('STORE')}</div><h2>${L('Angebote')}</h2>
    <div class="testphase" role="note"><b>${L('TESTPHASE')}</b> ${L('Alles gratis, nichts wird bezahlt.')}</div>
    <div class="etikett" style="margin-top:16px">${L('GRATIS HEUTE')}</div><div class="store-reihe">`;
  for (const g of GRATIS) { const hat = SP.store.gratis[g.id];
    s += `<div class="store-karte"><span class="store-ico">${g.inhalt.daten ? svg('sym_daten', 30) : svg('sym_bits', 30)}</span><b>${L(g.n)}</b>
      <button class="knopf-klein" data-akt="gratis" data-wert="${g.id}" ${hat ? 'disabled' : ''}>${hat ? L('Morgen wieder') : L('Abholen')}</button>${hat ? '' : '<i class="punkt"></i>'}</div>`; }
  s += `</div><div class="etikett" style="margin-top:16px">${L('VIDEO ANSEHEN')}</div><div class="store-reihe">`;
  for (const w of WERBUNG) { const n = SP.store.werbung[w.id] || 0;
    s += `<div class="store-karte"><span class="store-ico video"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span><b>${L(w.n)}</b><small>${L('{a} von {b} heute', { a: w.limit - n, b: w.limit })}</small>
      <button class="knopf-klein" data-akt="video" data-wert="${w.id}" ${n >= w.limit ? 'disabled' : ''}>${n >= w.limit ? L('Morgen wieder') : L('Video')}</button></div>`; }
  s += `</div><div class="etikett" style="margin-top:16px">${L('PAKETE')}</div><div class="liste">`;
  for (const p of PAKETE) { const hat = SP.store.kaeufe[p.id], zu = (p.einmal || p.dauer) && hat || (p.pass && SP.pass.premium);
    s += `<div class="zeile paket"><div style="flex:1"><b>${L(p.n)}</b>${p.dauer ? ` <span class="etikett">${L('DAUERHAFT')}</span>` : ''}<p>${L(p.t)}</p></div>
      <button class="knopf-klein preis-knopf" data-akt="kaufen" data-wert="${p.id}" ${zu ? 'disabled' : ''}>${zu ? '✓' : p.preis}</button></div>`; }
  s += `</div><button class="knopf2" data-akt="wiederherstellen" style="margin-top:12px">${L('Käufe wiederherstellen')}</button>
    <p class="leer">${L('Alle Pakete haben einen festen, sichtbaren Inhalt. Es gibt keine Zufallskisten. Wiederherstellen gilt nur für dauerhafte Käufe.')}</p>`;
  return s; }
Object.assign(AKTION, {
  kaufen: (id, btn) => kaufen(id, btn), video: (id, btn) => werbungAnsehen(id, btn), gratis: (id, btn) => gratisAbholen(id, btn),
  wiederherstellen: () => kaeufeWiederherstellen(),
  passab: (w, btn) => passAbholen(w, btn), passalle: (_, btn) => passAlle(btn), passprem: (_, btn) => kaufen('pass', btn),
});

/* ---------- Saison-Pass: eine Saison je Kalendermonat, EP aus allem, was Spieler-EP bringt ---------- */
const PASS = { stufen: 30, ep: 300 };
const saisonJetzt = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
function passPruefen() { const s = saisonJetzt(); if (SP.pass.saison !== s) SP.pass = { saison: s, ep: 0, frei: 0, prem: 0, premium: false }; }
function passEP(n) { if (!n || window.PRESENTER_AKTIV) return; passPruefen(); const vor = passStufe(); SP.pass.ep = Math.min(PASS.stufen * PASS.ep, SP.pass.ep + n);
  const nach = passStufe(); if (nach > vor && typeof feierDazu === 'function') feierDazu({ art: 'pass', stufe: nach }); }
const passStufe = () => Math.min(PASS.stufen, Math.floor(SP.pass.ep / PASS.ep));
/* Belohnung der Stufe i (1 bis 30) */
function passBel(i, prem) {
  if (!prem) return i % 10 === 0 ? { item: i === 30 ? 2 : 1 } : i % 5 === 0 ? { daten: 10 } : { bits: 30 + i * 4 };
  return i % 10 === 0 ? { item: i === 30 ? 3 : 2 } : i % 5 === 0 ? { daten: 20 } : i % 3 === 0 ? { item: 1 } : { bits: 80 + i * 8 }; }
const passPunkt = () => { passPruefen(); const st = passStufe(); return SP.pass.frei < st || (SP.pass.premium && SP.pass.prem < st); };
const passStatus = () => { passPruefen(); return L('Stufe {a} von {b}', { a: passStufe(), b: PASS.stufen }) + (SP.pass.premium ? ' | Premium' : ''); };
function passHtml() { passPruefen(); const st = passStufe(), p = SP.pass, rest = PASS.ep - (p.ep % PASS.ep);
  const ende = new Date(); ende.setMonth(ende.getMonth() + 1, 1); ende.setHours(0, 0, 0, 0); const tage = Math.ceil((ende - Date.now()) / 864e5);
  let s = `<p class="leer">${L('Saison {s}, endet in {t} Tagen. Pass-EP gibt es für alles, was auch Spieler-EP bringt.', { s: p.saison, t: tage })}</p>
    <div class="pass-kopf"><div class="konto-gross"><span>${st}</span></div><div style="flex:1">${balken(st >= PASS.stufen ? 1 : PASS.ep - rest, st >= PASS.stufen ? 1 : PASS.ep)}
    <p>${st >= PASS.stufen ? L('Höchste Stufe erreicht.') : L('Noch {n} EP bis Stufe {s}', { n: zahl(rest), s: st + 1 })}</p></div></div>
    ${p.premium ? `<p class="pass-prem an">${L('Premium aktiv')}</p>` : `<button class="knopf2" data-akt="passprem">${L('Premium freischalten')} | ${PAKETE.find((x) => x.id === 'pass').preis}</button>`}
    ${passPunkt() ? `<button class="knopf" data-akt="passalle">${L('Alle abholen')}</button>` : ''}
    <div class="pass-raster"><div class="pass-zeile kopfzeile"><span></span><b>${L('Gratis')}</b><b>${L('Premium')}</b></div>`;
  for (let i = 1; i <= PASS.stufen; i++) {
    const zelle = (prem) => { const b = passBel(i, prem), geholt = prem ? p.prem >= i : p.frei >= i, bereit = st >= i && !geholt && (!prem || p.premium);
      const zu = prem && !p.premium;
      return `<button class="pass-zelle${geholt ? ' geholt' : ''}${bereit ? ' bereit' : ''}${zu ? ' premium-zu' : ''}" data-akt="passab" data-wert="${prem ? 'p' : 'f'}:${i}" ${bereit ? '' : 'disabled'}>
        ${b.item != null ? rarSym(b.item, 14) : b.daten ? svg('sym_daten', 14) : svg('sym_bits', 14)}<span>${inhaltText(b)}</span>${geholt ? '<i>✓</i>' : zu ? '<i>' + IK.schloss + '</i>' : ''}</button>`; };
    s += `<div class="pass-zeile${st >= i ? ' erreicht' : ''}"><span class="pass-nr">${i}</span>${zelle(false)}${zelle(true)}</div>`; }
  return s + '</div>'; }
/* Abholen geht nur der Reihe nach: erst Stufe 1, dann 2 ... */
function passNehmen(prem) { const p = SP.pass, st = passStufe(), k = prem ? 'prem' : 'frei';
  if (p[k] >= st || (prem && !p.premium)) return null; const i = p[k] + 1; p[k] = i; return inhaltGeben(passBel(i, prem)); }
function passAbholen(w, btn) { const prem = w[0] === 'p'; let e = { bits: 0, items: 0 }, x;
  const ziel = +w.split(':')[1]; while (SP.pass[prem ? 'prem' : 'frei'] < ziel && (x = passNehmen(prem))) { e.bits += x.bits; e.items += x.items; }
  ton(e.items ? 'drop' : 'muenze'); speichern(); flieg(btn.getBoundingClientRect(), e.bits, e.items); menueZeigen(); }
function passAlle(btn) { let e = { bits: 0, items: 0 }, x;
  for (const prem of [false, true]) while ((x = passNehmen(prem))) { e.bits += x.bits; e.items += x.items; }
  ton(e.items ? 'drop' : 'muenze'); speichern(); flieg(btn.getBoundingClientRect(), e.bits, e.items); menueZeigen(); }
