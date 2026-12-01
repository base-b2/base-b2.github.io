/* BaseBug | Einführung für neue Spieler, Spielstand per QR-Code übertragen, lokale Bestenliste, Farbenblind-Modus. */
'use strict';

/* ---------- Farbenblind-Modus: Okabe-Ito-Farben statt Rot/Grün ---------- */
function farbenblindSetzen() {
  const an = !!SP.opt.farbenblind; document.documentElement.toggleAttribute('data-farbenblind', an);
  if (an) { GP.gruen = '#0072B2'; GP.rot = '#D55E00'; GP.orange = '#E69F00'; RAR_FARBE.splice(0, RAR_FARBE.length, GP.grau, '#56B4E9', '#CC79A7', '#E69F00', '#D55E00', '#009E73'); } }

/* ---------- Lokale Bestenliste (nur dieses Gerät) ---------- */
const BESTEN_NAME = { stress: 'Stresstest: Welle', debug: 'Debugging: Punkte', binaer: 'Binär: richtig' };
function bestenEintrag(m, w) { if (window.PRESENTER_AKTIV || !w) return;
  SP.liste.push({ m, w, d: heute(), h: SP.held });
  const l = SP.liste.filter((e) => e.m === m).sort((a, b) => b.w - a.w).slice(0, 10);
  SP.liste = SP.liste.filter((e) => e.m !== m).concat(l); }
function bestenHtml(m) { const l = SP.liste.filter((e) => e.m === m).sort((a, b) => b.w - a.w).slice(0, 5);
  return `<div class="etikett" style="margin-top:16px">${L('BESTENLISTE | NUR DIESES GERÄT')}</div>` + (l.length
    ? `<ol class="besten">${l.map((e, i) => `<li><span class="platz">${i + 1}</span>${cvs('held:' + e.h, 26)}<b>${zahl(e.w)}</b><small>${e.d.split('-').reverse().join('.')}</small></li>`).join('')}</ol>`
    : `<p class="leer">${L('Noch keine Einträge.')}</p>`); }

/* ---------- Einführung für neue Spieler (überspringbar) ---------- */
const EINFUEHRUNG = [
  { b: 'gegner:bug', t: 'Bugs greifen an', p: 'Von oben krabbeln Bugs auf deine Firewall zu. Hält sie nicht, ist das Level verloren.' },
  { b: 'turm:pfeil', t: 'Türme bauen', p: 'Zieh einen Turm aus der Leiste unten auf ein freies Feld. Türme schießen von selbst.' },
  { b: 'sym:strom', t: 'Strom laden', p: 'Türme kosten Strom. Strom lädt nur, solange eine Welle läuft. Also: erste Welle starten, dann bauen.' },
  { b: 'held:bit', t: 'Aufstiege und Karten', p: 'Besiegte Bugs bringen Erfahrung. Bei jedem Aufstieg wählst du eine Karte: neue Türme, Zauber oder Verbesserungen.' },
  { b: 'sym:bits', t: 'Nach dem Level', p: 'Bits und Ausrüstung machen deinen Helden stärker. Mit der Spielerstufe schaltest du nach und nach mehr frei.' },
];
function tutorialPruefen() { if (SP.tutorial || window.PRESENTER_AKTIV) return;
  /* nur für wirklich neue Spieler; wer schon gespielt hat, bekommt sie nicht mehr aufgedrängt */
  if (SP.stat.siege || SP.frei > 1 || SP.stat.wellen) { SP.tutorial = 1; speichern(); return; }
  einfuehrungZeigen(); }
function einfuehrungZeigen() {
  let i = 0; const ov = document.createElement('div'); ov.className = 'ueberlagerung'; document.body.appendChild(ov);
  const zu = () => { ov.remove(); SP.tutorial = 1; speichern(); };
  const zeige = () => { const e = EINFUEHRUNG[i], letzte = i === EINFUEHRUNG.length - 1, [art, id] = e.b.split(':');
    ov.innerHTML = `<div class="karte einfuehrung"><div class="etikett">${L('EINFÜHRUNG | {a} VON {b}', { a: i + 1, b: EINFUEHRUNG.length })}</div>
      <div class="einf-bild">${art === 'sym' ? svg('sym_' + id, 72) : cvs(e.b, 88)}</div><h2>${L(e.t)}</h2><p>${L(e.p)}</p>
      <div class="einf-punkte">${EINFUEHRUNG.map((_, k) => `<i class="${k === i ? 'an' : ''}"></i>`).join('')}</div>
      <button class="knopf" data-e="weiter">${letzte ? L('Los geht\'s') : L('Weiter')}</button>${letzte ? '' : `<button class="knopf2" data-e="weg">${L('Überspringen')}</button>`}</div>`;
    malen(ov); ov.querySelector('[data-e="weiter"]').onclick = () => { ton('klick'); if (letzte) zu(); else { i++; zeige(); } };
    const w = ov.querySelector('[data-e="weg"]'); if (w) w.onclick = zu; ov.querySelector('[data-e="weiter"]').focus(); };
  zeige(); }

/* ---------- QR-Code-Erzeuger (Byte-Modus, Fehlerkorrektur L, Versionen 1 bis 40), selbst geschrieben, ohne fremde Dienste ---------- */
const QR_ECC = [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];
const QR_BLOECKE = [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25];
function qrRohModule(v) { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
const qrDaten = (v) => Math.floor(qrRohModule(v) / 8) - QR_ECC[v] * QR_BLOECKE[v];
function qrMal(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
function qrTeiler(g) { const r = new Array(g).fill(0); r[g - 1] = 1; let w = 1;
  for (let i = 0; i < g; i++) { for (let j = 0; j < g; j++) { r[j] = qrMal(r[j], w); if (j + 1 < g) r[j] ^= r[j + 1]; } w = qrMal(w, 2); } return r; }
function qrRest(d, t) { const r = t.map(() => 0); for (const b of d) { const f = b ^ r.shift(); r.push(0); t.forEach((c, i) => { r[i] ^= qrMal(c, f); }); } return r; }
/* liefert ein Raster (Array von Zeilen mit true = dunkel) */
function qrErzeugen(bytes) {
  let v = 1; for (; v <= 40; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= qrDaten(v) * 8) break; if (v > 40) throw new Error('zu lang');
  const bits = []; const put = (w, n) => { for (let i = n - 1; i >= 0; i--) bits.push((w >>> i) & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); for (const b of bytes) put(b, 8);
  const kap = qrDaten(v) * 8; put(0, Math.min(4, kap - bits.length)); while (bits.length % 8) bits.push(0);
  const daten = []; for (let i = 0; i < bits.length; i += 8) daten.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0xEC; daten.length < qrDaten(v); p ^= 0xEC ^ 0x11) daten.push(p);
  /* Fehlerkorrektur und Verschränkung */
  const nb = QR_BLOECKE[v], ecl = QR_ECC[v], roh = Math.floor(qrRohModule(v) / 8), kurz = nb - roh % nb, kl = Math.floor(roh / nb), teiler = qrTeiler(ecl), bl = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = daten.slice(k, k + kl - ecl + (i < kurz ? 0 : 1)); k += d.length; const e = qrRest(d, teiler); if (i < kurz) d.push(0); bl.push(d.concat(e)); }
  const alle = []; for (let i = 0; i < bl[0].length; i++) bl.forEach((b, j) => { if (i !== kl - ecl || j >= kurz) alle.push(b[i]); });
  const n = v * 4 + 17, m = [...Array(n)].map(() => new Array(n).fill(false)), fest = [...Array(n)].map(() => new Array(n).fill(false));
  const setze = (x, y, d) => { m[y][x] = d; fest[y][x] = true; };
  for (let i = 0; i < n; i++) { setze(6, i, i % 2 === 0); setze(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < n && y >= 0 && y < n) setze(x, y, d !== 2 && d !== 4); }
  if (v > 1) { const na = Math.floor(v / 7) + 2, schritt = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, pos = [6];
    for (let p = n - 7; pos.length < na; p -= schritt) pos.splice(1, 0, p);
    for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) { if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setze(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); } }
  const format = (maske) => { const d = (1 << 3) | maske; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, g = (i) => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) setze(8, i, g(i)); setze(8, 7, g(6)); setze(8, 8, g(7)); setze(7, 8, g(8)); for (let i = 9; i < 15; i++) setze(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) setze(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) setze(8, n - 15 + i, g(i)); setze(8, n - 8, true); };
  format(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (v << 12) | r;
    for (let i = 0; i < 18; i++) { const d = ((b >>> i) & 1) === 1, a = n - 11 + i % 3, c = Math.floor(i / 3); setze(a, c, d); setze(c, a, d); } }
  let i = 0; for (let re = n - 1; re >= 1; re -= 2) { if (re === 6) re = 5;
    for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) { const x = re - j, hoch = ((re + 1) & 2) === 0, y = hoch ? n - 1 - vert : vert;
      if (!fest[y][x] && i < alle.length * 8) { m[y][x] = ((alle[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
  const MASKEN = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  const maskiere = (k) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fest[y][x] && MASKEN[k](x, y)) m[y][x] = !m[y][x]; };
  /* vereinfachte Bewertung: lange Reihen, 2x2-Blöcke, Hell-Dunkel-Verhältnis */
  const wertung = () => { let p = 0, dunkel = 0;
    for (let y = 0; y < n; y++) { let lauf = 1, lauf2 = 1; for (let x = 0; x < n; x++) { if (m[y][x]) dunkel++;
      if (x) { if (m[y][x] === m[y][x - 1]) { lauf++; if (lauf === 5) p += 3; else if (lauf > 5) p++; } else lauf = 1;
        if (m[x][y] === m[x - 1][y]) { lauf2++; if (lauf2 === 5) p += 3; else if (lauf2 > 5) p++; } else lauf2 = 1; }
      if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3; } }
    return p + Math.floor(Math.abs(dunkel * 20 - n * n * 10) / (n * n)) * 10; };
  let beste = 0, bw = Infinity; for (let k = 0; k < 8; k++) { maskiere(k); format(k); const w = wertung(); if (w < bw) { bw = w; beste = k; } maskiere(k); }
  maskiere(beste); format(beste); return m; }
function qrMalen(c, raster, px) { const n = raster.length, rand = 4, z = Math.floor(px / (n + rand * 2)), g = (n + rand * 2) * z, x = c.getContext('2d');
  c.width = g; c.height = g; c.style.width = c.style.height = Math.min(px, g) + 'px'; x.fillStyle = '#fff'; x.fillRect(0, 0, g, g); x.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let k = 0; k < n; k++) if (raster[y][k]) x.fillRect((k + rand) * z, (y + rand) * z, z, z); }

/* ---------- Spielstand per QR übertragen ----------
   Der Stand reist komprimiert im Anker des Links (#bb=...). Der Anker wird nie an einen Server geschickt.
   Große Stände werden auf mehrere Codes verteilt; das Zielgerät sammelt die Teile und übernimmt erst, wenn alle da sind und die Prüfsumme passt. */
const QR_TEIL = 700;
const b64 = { hin: (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  her: (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)) };
async function packen(text) { const roh = new TextEncoder().encode(text);
  if (typeof CompressionStream === 'undefined') return 'r' + b64.hin(roh);
  const s = new Blob([roh]).stream().pipeThrough(new CompressionStream('deflate-raw')); return 'z' + b64.hin(new Uint8Array(await new Response(s).arrayBuffer())); }
async function entpacken(s) { const u8 = b64.her(s.slice(1)); if (s[0] === 'r') return new TextDecoder().decode(u8);
  const st = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return await new Response(st).text(); }
async function qrSenden() {
  speichern(); const daten = await packen(JSON.stringify(exportDaten())), id = Math.random().toString(36).slice(2, 7);
  const teile = []; for (let i = 0; i < daten.length; i += QR_TEIL) teile.push(daten.slice(i, i + QR_TEIL));
  const basis = location.origin + location.pathname, links = teile.map((t, i) => `${basis}#bb=${i + 1}.${teile.length}.${id}.${t}`);
  let i = 0; const ov = document.createElement('div'); ov.className = 'ueberlagerung'; document.body.appendChild(ov);
  const zeige = () => { ov.innerHTML = `<div class="karte qr-karte"><div class="etikett">${L('SPIELSTAND ÜBERTRAGEN')}</div>
      <h2>${teile.length > 1 ? L('Code {a} von {b}', { a: i + 1, b: teile.length }) : L('Code scannen')}</h2><canvas class="qr"></canvas>
      <p class="leer">${L('Scanne den Code mit der Kamera des anderen Geräts. Der Link öffnet BaseBug dort.')} ${teile.length > 1 ? L('Scanne alle Codes nacheinander, nach dem letzten wird der Spielstand übernommen.') : ''} ${L('Die Daten stehen nur im Link-Anker und gehen an keinen Server.')}</p>
      ${teile.length > 1 ? `<div class="qr-knoepfe"><button class="knopf2" data-q="zur" ${i ? '' : 'disabled'}>${L('Zurück')}</button><button class="knopf2" data-q="vor" ${i < teile.length - 1 ? '' : 'disabled'}>${L('Nächster Code')}</button></div>` : ''}
      <button class="knopf" data-q="zu">${L('Fertig')}</button></div>`;
    try { qrMalen(ov.querySelector('canvas'), qrErzeugen(new TextEncoder().encode(links[i])), Math.min(340, innerWidth - 64)); }
    catch (e) { ov.querySelector('canvas').replaceWith(Object.assign(document.createElement('p'), { textContent: L('Der Code konnte nicht erzeugt werden.') })); }
    const k = (q) => ov.querySelector(`[data-q="${q}"]`);
    k('zu').onclick = () => ov.remove(); if (k('zur')) { k('zur').onclick = () => { i--; zeige(); }; k('vor').onclick = () => { i++; zeige(); }; } };
  zeige(); }
/* Zielgerät: Teil aus dem Anker lesen, sammeln, bei Vollständigkeit prüfen und nach Rückfrage übernehmen */
async function qrEmpfangen() {
  const m = /^#bb=(\d+)\.(\d+)\.([a-z0-9]+)\.([A-Za-z0-9_-]+)$/.exec(location.hash); if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  const [, nr, anzahl, id, teil] = m; let s = {}; try { s = JSON.parse(localStorage.getItem('basebug.qr') || '{}'); } catch (e) {}
  if (s.id !== id) s = { id, n: +anzahl, t: {} }; s.t[nr] = teil; try { localStorage.setItem('basebug.qr', JSON.stringify(s)); } catch (e) {}
  const da = Object.keys(s.t).length;
  if (da < s.n) { melde(L('Teil {a} von {b} empfangen', { a: da, b: s.n }), L('Scanne jetzt die übrigen Codes. Der Spielstand wird übernommen, sobald alle Teile da sind.')); return; }
  localStorage.removeItem('basebug.qr');
  let j = null; try { j = JSON.parse(await entpacken(Array.from({ length: s.n }, (_, i) => s.t[i + 1]).join(''))); } catch (e) {}
  const p = j && importPruefen(j);
  if (p !== 'ok') { melde(L('Übertragung fehlgeschlagen'), L('Die Daten sind unvollständig oder wurden verändert. Der aktuelle Spielstand bleibt unverändert.')); return; }
  const neu = standReparieren(j.stand).stand;
  dialog(L('SPIELSTAND ÜBERTRAGEN'), L('Spielstand vom anderen Gerät übernehmen? Level {l}, Spielerstufe {s}, {b} Bits. Der Stand auf diesem Gerät wird ersetzt.', { l: neu.frei, s: neu.konto ? neu.konto.st : 1, b: zahl(neu.bits) }), L('Übernehmen'), () => {
    standUebernehmen(j.stand); speichern(); gewLv = Math.min(SP.frei, MAXLV); storeDauerAnwenden(); menueZeigen(); toast(L('Spielstand übernommen.')); }); }
addEventListener('hashchange', qrEmpfangen);
