/* BaseBug | Store und Saison-Pass.
   TESTPHASE: Es gibt keine echten Zahlungen und keine echte Werbung. Solange ECHTGELD_AKTIV = false ist, gibt es alles gratis.
   Alle Käufe laufen über kaufen(produkt), alle Werbe-Angebote über werbungAnsehen(angebot). Nur dort wird später ein
   echter Zahlungs- bzw. Werbedienst angebunden (erst nach Gewerbeanmeldung, Datenschutzerklärung und Einwilligung, siehe KONZEPT.md).
   Nur Angebote mit festem, sichtbarem Inhalt, keine Lootboxen. */
'use strict';
const ECHTGELD_AKTIV = false;
/* Pakete. preis = Echtgeld-Text, bits = Preis in Bits. dauer = dauerhafter Kauf (wiederherstellbar), einmal = nur einmal kaufbar.
   inhalt darf eine Funktion sein (Inhalt hängt vom Spielstand ab); liefert sie null, wird das Paket nicht angeboten. */
const storeRng = (txt) => { let h = 2166136261; for (const ch of txt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const storeSets = () => Object.keys(SETS).filter((s) => !SETS[s].exklusiv);
/* Set der Woche für das Set-Paket */
const wochenSet = () => { const k = storeSets(); return k[Math.floor(storeRng('set' + wocheId())() * k.length)]; };
const PAKETE = [
  { id: 'starter', n: 'Startpaket', preis: '2,99 €', einmal: true, inhalt: { bits: 1000, daten: 20, teile: [{ r: 1, slot: 'tastatur', set: 'buero' }] }, t: 'Einmal je Spielstand.' },
  { id: 'heldpaket', n: 'Helden-Paket', preis: '1,99 €', t: 'Der nächste Held, den Sie noch nicht haben, dazu 300 Bits.',
    inhalt: () => { const k = Object.keys(HELDEN).filter((h) => !SP.helden[h]).sort((a, b) => HELDEN[a].preis - HELDEN[b].preis)[0]; return k ? { held: k, bits: 300 } : null; } },
  { id: 'buchpaket', n: 'Buch-Paket', t: 'Die zwei günstigsten Skill-Bücher, die Ihnen noch fehlen. 20 % billiger als einzeln.',
    inhalt: () => { if (!buecherOffen()) return null; const k = Object.keys(BUECHER).filter((b) => SP.buchR[b] == null).sort((a, b) => BUECHER[a].preis - BUECHER[b].preis).slice(0, 2);
      return k.length ? { buecher: k } : null; },
    bitsPreis: (i) => Math.round(i.buecher.reduce((s, b) => s + BUECHER[b].preis, 0) * 0.8 / 10) * 10 },
  { id: 'setpaket', n: 'Set-Paket', preis: '3,99 €', t: 'Vier seltene Teile aus dem Set der Woche, eins für jeden Platz.',
    inhalt: () => { const set = wochenSet(); return { teile: Object.keys(SLOTS).map((slot) => ({ r: 1, slot, set })) }; } },
  /* Bewusst teuer: soll ein Ziel über Wochen sein, nicht nach einem halben Tag Farmen erledigt */
  { id: 'setpaket_bits', n: 'Set-Paket (Bits)', t: 'Wie das Set-Paket, nur für Bits. Ein Ziel für viele Wochen.', bitsPreis: () => 20000,
    inhalt: () => { const set = wochenSet(); return { teile: Object.keys(SLOTS).map((slot) => ({ r: 1, slot, set })) }; } },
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
function storeTag() { if (SP.store.datum !== heute()) SP.store = { ...SP.store, datum: heute(), gratis: {}, werbung: {}, ware: {} }; }
/* Ausrüstung des Tages: fester Platz, feste Seltenheit, festes Set (nie Event-Sets). Jedes Teil einmal am Tag. */
const WARE_BITS = [150, 400, 1000];
function tagesWare() { const z = storeRng('ware' + heute()), slots = Object.keys(SLOTS), sets = storeSets();
  const rs = [0, 1, 1, 2]; if (z() < 1 / 3) rs[3] = 3;
  return rs.map((r, i) => { const w = { id: 'w' + i, r, slot: slots[Math.floor(z() * slots.length)], set: sets[Math.floor(z() * sets.length)] };
    if (r >= 3) w.preis = '2,99 €'; else w.bits = WARE_BITS[r]; return w; }); }
const paketInhalt = (p) => typeof p.inhalt === 'function' ? p.inhalt() : p.inhalt || null;
const paketBits = (p, i) => p.bitsPreis ? p.bitsPreis(i) : 0;
const teilText = (t) => L('{s} ({r}), Set {set}', { r: L(RAR[t.r].n), s: L(SLOTS[t.slot].n), set: L(SETS[t.set].n) });
/* Dauerkäufe wirken sofort nach dem Laden */
function storeDauerAnwenden() { DATENVOL.max = DATEN_GRUND + (SP.store.kaeufe.speicher ? 10 : 0); }
const storePunkt = () => { storeTag(); return GRATIS.some((g) => !SP.store.gratis[g.id]); };
function inhaltText(i) { const t = [];
  if (i.bits) t.push('+' + zahl(i.bits) + ' Bits'); if (i.daten) t.push(L('Datenvolumen +{n}', { n: i.daten }));
  if (i.item != null) t.push(L('Ausrüstung ({r})', { r: L(RAR[i.item].n) }));
  for (const x of i.teile || []) t.push(teilText(x));
  if (i.held) t.push(L('Held {n}', { n: HELDEN[i.held].n }));
  for (const b of i.buecher || []) t.push(L(BUECHER[b].n));
  return t.join(' | '); }
/* gibt den Inhalt eines Angebots, liefert Bits und Teile für die Flug-Animation */
function inhaltGeben(i) { let items = 0;
  if (i.bits) bitsDazu(i.bits);
  if (i.daten) { datenAktualisieren(); SP.daten.n += i.daten; }
  if (i.item != null) { neuesItem(i.item); items++; }
  for (const x of i.teile || []) { neuesItem(x.r, x.slot, x.set); items++; }
  if (i.held && !SP.helden[i.held]) { SP.helden[i.held] = 1; feierDazu({ art: 'frei', titel: L('Neuer Held'), text: L('{n} ist jetzt im Team.', { n: HELDEN[i.held].n }), held: i.held }); }
  for (const b of i.buecher || []) if (SP.buchR[b] == null) { SP.buchR[b] = 0; if (!SP.buchAn[BUECHER[b].art]) SP.buchAn[BUECHER[b].art] = b;
    feierDazu({ art: 'inhalt', titel: L('Neues Skill-Buch'), text: L(BUECHER[b].n), wo: 'buecher' }); }
  return { bits: i.bits || 0, items }; }

/* Einziger Einstieg für Käufe. Echtgeld gibt es noch nicht (ECHTGELD_AKTIV = false): der Inhalt kommt direkt.
   Bits-Preise werden nach Bestätigung abgezogen. */
function kaufen(produkt, btn) {
  const p = PAKETE.find((x) => x.id === produkt); if (!p) return;
  if (p.einmal && SP.store.kaeufe[p.id]) return;
  if (p.dauer && SP.store.kaeufe[p.id]) { toast(L('Schon gekauft.')); return; }
  if (p.pass && SP.pass.premium) { toast(L('Premium ist für diese Saison schon aktiv.')); return; }
  const inh = paketInhalt(p); if (p.inhalt && !inh) return;
  const preisBits = paketBits(p, inh);
  const geben = () => { if (preisBits && !bitsWeg(preisBits)) { toast(L('Zu wenig Bits.')); return; }
    const r = btn ? btn.getBoundingClientRect() : null; const vorher = FEIER.length; let e = { bits: 0, items: 0 };
    if (inh) e = inhaltGeben(inh);
    if (p.pass) { passPruefen(); SP.pass.premium = true; }
    SP.store.kaeufe[p.id] = (SP.store.kaeufe[p.id] || 0) + 1; storeDauerAnwenden();
    /* Kauf vor den einzelnen Teilen zeigen */
    FEIER.splice(vorher, 0, { art: 'kauf', titel: L(p.n), text: inh ? inhaltText(inh) : L(p.t), held: inh && inh.held,
      wo: p.pass ? 'pass' : !inh ? 'bits' : inh.teile || inh.item != null ? 'inventar' : inh.buecher ? 'buecher' : inh.daten && !inh.bits ? 'daten' : 'bits' });
    if (typeof feierZeigen === 'function') feierZeigen();
    ton('muenze'); speichern(); flieg(r, e.bits, 0); menueZeigen(); };
  if (ECHTGELD_AKTIV && p.preis) { /* hier später: Zahlungsdienst des App-Stores aufrufen, Inhalt erst nach bestätigter Zahlung geben */ return; }
  if (preisBits) dialog(L('Kaufen'), L('{n} für {p} Bits?', { n: L(p.n), p: zahl(preisBits) }), L('Kaufen'), geben); else geben(); }
/* Ausrüstung des Tages kaufen */
function wareKaufen(id, btn) { storeTag(); const w = tagesWare().find((x) => x.id === id); if (!w || SP.store.ware[id]) return;
  const geben = () => { if (w.bits && !bitsWeg(w.bits)) { toast(L('Zu wenig Bits.')); return; }
    SP.store.ware[id] = 1; neuesItem(w.r, w.slot, w.set); ton('drop'); speichern(); flieg(btn ? btn.getBoundingClientRect() : null, 0, 1); menueZeigen(); };
  if (w.preis && ECHTGELD_AKTIV) return; /* hier später: Zahlungsdienst */
  if (w.bits) dialog(L('Kaufen'), L('{n} für {p} Bits?', { n: teilText(w), p: zahl(w.bits) }), L('Kaufen'), geben); else geben(); }
/* Einziger Einstieg für Werbung. Ohne Werbedienst kommt die Belohnung direkt. */
function werbungAnsehen(angebot, btn) {
  storeTag(); const w = WERBUNG.find((x) => x.id === angebot); if (!w) return;
  const n = SP.store.werbung[w.id] || 0; if (n >= w.limit) return;
  if (ECHTGELD_AKTIV) { /* hier später: Werbedienst aufrufen (nur mit Einwilligung), Belohnung erst nach vollständigem Video */ return; }
  SP.store.werbung[w.id] = n + 1; const e = inhaltGeben(w.inhalt); ton('muenze'); speichern();
  flieg(btn ? btn.getBoundingClientRect() : null, e.bits, e.items); menueZeigen(); toast(L('Erhalten: {n}', { n: L(w.n) })); }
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
    <div class="etikett" style="margin-top:16px">${L('GRATIS HEUTE')}</div><div class="store-reihe">`;
  for (const g of GRATIS) { const hat = SP.store.gratis[g.id];
    s += `<div class="store-karte"><span class="store-ico">${g.inhalt.daten ? svg('sym_daten', 30) : svg('sym_bits', 30)}</span><b>${L(g.n)}</b>
      <button class="knopf-klein" data-akt="gratis" data-wert="${g.id}" ${hat ? 'disabled' : ''}>${hat ? L('Morgen wieder') : L('Abholen')}</button>${hat ? '' : '<i class="punkt"></i>'}</div>`; }
  s += `</div><div class="etikett" style="margin-top:16px">${L('VIDEO ANSEHEN')}</div><div class="store-reihe">`;
  for (const w of WERBUNG) { const n = SP.store.werbung[w.id] || 0;
    s += `<div class="store-karte"><span class="store-ico video"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span><b>${L(w.n)}</b><small>${L('{a} von {b} heute', { a: w.limit - n, b: w.limit })}</small>
      <button class="knopf-klein" data-akt="video" data-wert="${w.id}" ${n >= w.limit ? 'disabled' : ''}>${n >= w.limit ? L('Morgen wieder') : L('Video')}</button></div>`; }
  /* Ausrüstung des Tages */
  const morgen = new Date(); morgen.setHours(24, 0, 0, 0); const std = Math.max(1, Math.ceil((morgen - Date.now()) / 36e5));
  s += `</div><div class="etikett" style="margin-top:16px">${L('AUSRÜSTUNG DES TAGES')}</div><p class="leer store-neu">${L('Neue Auswahl in {n} Std.', { n: std })}</p><div class="store-ware">`;
  for (const w of tagesWare()) { const hat = SP.store.ware[w.id], it = { slot: w.slot, set: w.set, r: w.r, lv: 1 }, sl = SLOTS[w.slot];
    s += `<div class="ware-karte" style="--rf:${RAR_FARBE[w.r]}"><span class="ware-bild">${svg('item_' + w.slot + '_' + w.set, 52)}</span>
      <small class="ware-rar">${rarSym(w.r, 11)} ${L(RAR[w.r].n)}</small><b>${esc(itemName(it))}</b>
      <small>${L(sl.stat)} +${fmt(itemWert(it))}${sl.einh ? ' ' + sl.einh : ''} | ${L('Set')} ${L(SETS[w.set].n)}</small>
      <button class="knopf-klein preis-knopf" data-akt="ware" data-wert="${w.id}" ${hat || (w.bits && SP.bits < w.bits) ? 'disabled' : ''}>${hat ? '✓' : w.bits ? zahl(w.bits) + ' Bits' : w.preis}</button></div>`; }
  s += `</div><div class="etikett" style="margin-top:16px">${L('PAKETE')}</div><div class="liste">`;
  for (const p of PAKETE) { const inh = paketInhalt(p); if (p.inhalt && !inh && !(p.einmal && SP.store.kaeufe[p.id])) continue;
    const hat = SP.store.kaeufe[p.id], zu = (p.einmal || p.dauer) && hat || (p.pass && SP.pass.premium), pb = inh ? paketBits(p, inh) : 0;
    s += `<div class="zeile paket"><div style="flex:1"><b>${L(p.n)}</b>${p.dauer ? ` <span class="etikett">${L('DAUERHAFT')}</span>` : ''}${p.einmal ? ` <span class="etikett">${L('EINMALIG')}</span>` : ''}<p>${L(p.t)}</p>
      ${inh && !zu ? `<p class="paket-inhalt">${L('Inhalt')}: ${esc(inhaltText(inh))}</p>` : ''}</div>
      <button class="knopf-klein preis-knopf" data-akt="kaufen" data-wert="${p.id}" ${zu || (pb && SP.bits < pb) ? 'disabled' : ''}>${zu ? '✓' : pb ? zahl(pb) + ' Bits' : p.preis}</button></div>`; }
  s += `</div><button class="knopf2" data-akt="wiederherstellen" style="margin-top:12px">${L('Käufe wiederherstellen')}</button>
    <p class="leer">${L('Alle Pakete haben einen festen, sichtbaren Inhalt. Es gibt keine Zufallskisten. Event-Sets gibt es nur in Events. Wiederherstellen gilt nur für dauerhafte Käufe.')}</p>`;
  return s; }
Object.assign(AKTION, {
  kaufen: (id, btn) => kaufen(id, btn), ware: (id, btn) => wareKaufen(id, btn), video: (id, btn) => werbungAnsehen(id, btn), gratis: (id, btn) => gratisAbholen(id, btn),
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
