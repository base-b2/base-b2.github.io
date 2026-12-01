/* BaseBug | Sprachen. Deutsch ist die Grundsprache, der deutsche Text ist zugleich der Schlüssel.
   Alle englischen Texte liegen in texte-en.js (EN = ganze Texte, Muster mit {platzhaltern}, EN_TEIL = Satzteile).
   Ausgabe: L('Welle {n}', { n: 3 }) im Code; Texte im HTML, auf dem Canvas und in Dialogen übersetzt die Sprachschicht
   unten automatisch über dieselben Schlüssel. Fehlt ein englischer Text, bleibt der deutsche stehen. */
'use strict';
const SPRACHE_SPEICHER = 'basebug.sprache';
/* Gerätesprache beim ersten Start: Deutsch bei de-*, sonst Englisch. Umschalten in den Einstellungen. */
const SPRACHE = (() => { try { const s = localStorage.getItem(SPRACHE_SPEICHER); if (s === 'de' || s === 'en') return s; } catch (e) {}
  return /^de\b/i.test(navigator.language || '') ? 'de' : 'en'; })();
document.documentElement.lang = SPRACHE;
const EN = {}, EN_TEIL = {};
let enMuster = null, enTeilRe = null;
const enCache = new Map(), enFertig = new Set();
/* Fehlende Übersetzungen sammeln (Konsole: [...L_FEHLT]) */
const L_FEHLT = new Set(), L_ROH = new Set();
/* Prüfmodus (?sprachpruefung): sammelt alle Texte ohne ganze Übersetzung in L_ROH */
const L_PRUEF = /[?&]sprachpruefung\b/.test(location.search);

function L(de, p) {
  let s = SPRACHE === 'en' ? uebersetze(de) : de;
  if (p) s = s.replace(/\{(\w+)\}/g, (m, k) => (p[k] != null ? (SPRACHE === 'en' ? zahlEn(String(p[k])) : p[k]) : m));
  if (SPRACHE === 'en') enFertig.add(s);
  return s; }
/* Text je Sprache aus einem Objekt { de, en } */
const LT = (o) => (o == null ? '' : typeof o === 'string' ? L(o) : o[SPRACHE] || o.de || '');
function spracheSetzen(s) { try { localStorage.setItem(SPRACHE_SPEICHER, s); } catch (e) {} location.reload(); }

/* deutsche Zahlenschreibweise in englische (1,5 -> 1.5 | 1.000 -> 1,000) */
function zahlEn(s) {
  /* nur eindeutig deutsche Schreibweisen: Tausenderpunkte und Dezimalkomma mit 1 bis 2 Stellen (1,000 bleibt englisch) */
  return s.replace(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+,\d{1,2}(?!\d)/g, (z) => z.replace(/[.,]/g, (c) => (c === '.' ? ',' : '.'))); }
const esRe = (s) => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
function enAufbauen() {
  enMuster = [];
  for (const k of Object.keys(EN)) if (k.includes('{')) {
    const namen = [];
    const re = '^' + esRe(k).replace(/\\?\{(\w+)\\?\}/g, (m, n) => { namen.push(n); return '([\\s\\S]+?)'; }) + '$';
    enMuster.push([new RegExp(re), EN[k], namen, k.replace(/\{\w+\}/g, '').length]); }
  /* genaueste Muster zuerst: die mit dem meisten festen Text */
  enMuster.sort((a, b) => b[3] - a[3]);
  const teile = Object.keys(EN_TEIL).sort((a, b) => b.length - a.length).map(esRe);
  enTeilRe = teile.length ? new RegExp('(^|[^A-Za-zÄÖÜäöüß])(' + teile.join('|') + ')(?=$|[^A-Za-zÄÖÜäöüß])', 'g') : null; }
/* Kern: ganzer Text, dann Muster, dann Satzteile */
function uebersetzeKern(t, tiefe) {
  if (EN[t] != null) return EN[t];
  if (!/[A-Za-zÄÖÜäöüß]{2}/.test(t)) return zahlEn(t);
  for (const [re, ziel, namen] of enMuster) {
    const m = re.exec(t); if (!m) continue;
    return ziel.replace(/\{(\w+)\}/g, (x, n) => { const i = namen.indexOf(n); return i < 0 ? x : tiefe < 2 ? uebersetzeKern(m[i + 1], tiefe + 1) : m[i + 1]; }); }
  let r = t;
  if (L_PRUEF) L_ROH.add(t);
  if (enTeilRe) r = r.replace(enTeilRe, (x, vor, w) => vor + EN_TEIL[w]);
  r = zahlEn(r);
  if (/[äöüßÄÖÜ]|\b(und|der|die|das|mit|nicht|noch|für|wird|sind|ist|ein|eine|auf|bei)\b/.test(r)) L_FEHLT.add(t);
  return r; }
function uebersetze(s) {
  if (SPRACHE !== 'en' || s == null) return s;
  s = String(s);
  if (enFertig.has(s)) return s;
  let r = enCache.get(s);
  if (r != null) return r;
  if (!enMuster) enAufbauen();
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
  r = m[2] ? m[1] + uebersetzeKern(m[2], 0) + m[3] : s;
  if (enCache.size > 4000) { enCache.clear(); enFertig.clear(); }
  enCache.set(s, r); enFertig.add(r);
  return r; }

/* Sprachschicht: übersetzt Textknoten und Attribute, sobald sie im Dokument erscheinen */
const L_ATTR = ['aria-label', 'title', 'placeholder'];
function knotenUebersetzen(n) {
  if (n.nodeType === 3) { const p = n.parentNode; if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || (p.closest && p.closest('[data-roh]'))) return;
    const v = n.nodeValue, u = uebersetze(v); if (u !== v) n.nodeValue = u; return; }
  if (n.nodeType !== 1 || n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE' || n.hasAttribute('data-roh')) return;
  for (const a of L_ATTR) if (n.hasAttribute(a)) { const v = n.getAttribute(a), u = uebersetze(v); if (u !== v) n.setAttribute(a, u); }
  for (let c = n.firstChild; c; c = c.nextSibling) knotenUebersetzen(c); }
if (SPRACHE === 'en') {
  const beobachter = new MutationObserver((liste) => {
    for (const m of liste) {
      if (m.type === 'characterData') knotenUebersetzen(m.target);
      else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName), u = v == null ? v : uebersetze(v); if (u !== v) m.target.setAttribute(m.attributeName, u); }
      else for (const n of m.addedNodes) knotenUebersetzen(n); } });
  /* startet am Ende von texte-en.js, wenn alle Übersetzungen geladen sind */
  window.spracheStart = () => { enAufbauen(); enCache.clear(); enFertig.clear();
    knotenUebersetzen(document.body); document.title = uebersetze(document.title);
    beobachter.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: L_ATTR }); };
  /* Canvas-Texte und Dialoge */
  const C = CanvasRenderingContext2D.prototype;
  for (const f of ['fillText', 'strokeText', 'measureText']) { const alt = C[f]; C[f] = function (t, ...r) { return alt.call(this, uebersetze(t), ...r); }; }
  for (const f of ['alert', 'confirm', 'prompt']) { const alt = window[f].bind(window); window[f] = (t, ...r) => alt(uebersetze(t), ...r); }
}
