/* BaseBug | Speicherstand, Ausrüstung, Aufgaben, Meilensteine, Erfolge. Alles nur im localStorage dieses Geräts. */
'use strict';
const SPEICHER = 'basebug.stand';
/* Hinweis aus dem Laden: '' | 'repariert' (auf letzten gültigen Stand zurückgesetzt) | 'bearbeitet' (Prüfsumme passt nicht) */
let STAND_HINWEIS = '';
function leererStand() {
  return {
    v: 1, bits: 0, frei: 1, sterne: {}, herausf: {}, garantie: {},
    helden: { bit: 1 }, held: 'bit',
    items: [], angelegt: { tastatur: null, maus: null, kopfhoerer: null, netzteil: null }, nid: 1,
    stat: {}, gesehen: { gegner: {}, tuerme: {} },
    meil: {}, erfolge: {}, tag: null,
    opt: { ton: true, vib: true, tempo: 1, auto: false, zahlen: true, farbenblind: false },
    konto: { st: 1, ep: 0 }, buchR: {}, buchAn: { off: null, def: null },
    kiste: [], etappen: {}, tipps: {}, daten: { n: DATENVOL.max, t: Date.now() }, herausf2: { datum: '', erledigt: {} },
    event: { woche: '', marken: 0 }, endlos: { best: 0, tag: '' }, mini: { datum: '', versuche: 0, best: 0 },
    woche: null, skins: {}, skin: '',
    /* seit dem großen Update (Dez. 2026) */
    wiki: {}, neuGesehen: {}, login: { datum: '', tag: 0 }, pass: { saison: '', ep: 0, frei: 0, prem: 0, premium: false },
    store: { kaeufe: {}, datum: '', gratis: {}, werbung: {}, ware: {} }, album: {}, fotos: {}, seiten: {}, talente: {}, probe: {},
    binaer: { datum: '', versuche: 0, best: 0 }, quiz: { richtig: 0, gesamt: 0 }, liste: [], tutorial: 0, karten: {}, bench: {},
  };
}
/* Zufalls-Set für Drops: exklusive Sets (Event-Shop) fallen nicht */
const zufallSet = () => { const k = Object.keys(SETS).filter((s) => !SETS[s].exklusiv); return k[Math.random() * k.length | 0]; };

/* Spielstand prüfen und reparieren: Jeder Wert wird gegen die Spieldaten geprüft, Ungültiges durch den
   Standardwert ersetzt oder verworfen. Gilt für den gespeicherten Stand, für Importe und für den Notfall-Knopf.
   Liefert { stand, korrigiert } (korrigiert = Anzahl der ersetzten oder verworfenen Einträge). */
function standReparieren(roh) {
  const s = leererStand(); let k = 0;
  const istObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  if (!istObj(roh)) return { stand: s, korrigiert: 1 };
  const obj = (v) => { if (v === undefined) return {}; if (istObj(v)) return v; k++; return {}; };
  const ganz = (v, min, max, def) => { const n = Number(v);
    if (v === undefined || v === null) return def;
    if (typeof v === 'boolean' || !Number.isFinite(n)) { k++; return def; }
    const r = Math.min(max, Math.max(min, Math.round(n))); if (r !== v) k++; return r; };
  const zahl = (v, min, max, def) => { const n = Number(v);
    if (v === undefined || v === null) return def;
    if (typeof v === 'boolean' || !Number.isFinite(n)) { k++; return def; }
    const r = Math.min(max, Math.max(min, n)); if (r !== v) k++; return r; };
  const wahr = (v, def) => { if (v === undefined) return def; if (typeof v === 'boolean') return v; k++; return !!v; };
  const jaNein = (v, def) => v === undefined ? def : !!v;

  s.bits = ganz(roh.bits, 0, 1e12, 0);
  s.frei = ganz(roh.frei, 1, MAXLV, 1);
  for (const [L, v] of Object.entries(obj(roh.sterne))) { const n = +L;
    if (!Number.isInteger(n) || n < 1 || n > MAXLV) { k++; continue; }
    const st = ganz(v, 0, 3, 0); if (st) s.sterne[n] = st; }
  /* Ein Level mit Sternen ist geschafft, das nächste muss also frei sein */
  for (const L in s.sterne) if (+L >= s.frei && +L < MAXLV) { s.frei = +L + 1; k++; }
  for (const [i, v] of Object.entries(obj(roh.herausf))) { if (['0', '1', '2'].includes(i)) { if (v) s.herausf[i] = 1; } else k++; }
  for (const [L, v] of Object.entries(obj(roh.garantie))) { const n = +L; if (n % 5 === 0 && n >= 5 && n <= MAXLV) { if (v) s.garantie[n] = 1; } else k++; }

  /* Helden: Bit ist immer dabei */
  for (const [id, v] of Object.entries(obj(roh.helden))) { if (!HELDEN[id]) { k++; continue; } const lv = ganz(v, 0, HELD_MAX, 0); if (lv) s.helden[id] = lv; }
  if (!s.helden.bit) { s.helden.bit = 1; k++; }
  if (roh.held !== undefined) { if (typeof roh.held === 'string' && s.helden[roh.held]) s.held = roh.held; else k++; }

  /* Ausrüstung */
  const ids = new Set(); let maxId = 0;
  if (roh.items !== undefined && !Array.isArray(roh.items)) k++;
  for (const it of Array.isArray(roh.items) ? roh.items : []) {
    if (!istObj(it) || !SLOTS[it.slot]) { k++; continue; }
    /* alte Stände (bis v0.33, ohne u): Mythisch (4) wird Legendär 2, Quanten (5) wird Quanten (4) */
    let r, u;
    if (it.u === undefined && Number.isInteger(it.r) && it.r >= 4) { r = it.r === 4 ? 3 : 4; u = it.r === 4 ? 2 : 0; }
    else { r = ganz(it.r, 0, RAR_MAX, 0); u = ganz(it.u, 0, RAR[r].unter, 0); }
    let id = Number.isInteger(it.id) && it.id > 0 && !ids.has(it.id) ? it.id : 0;
    if (!id) k++;
    const neu = { id, slot: it.slot, r, u, lv: ganz(it.lv, 1, RAR[r].max + 5 * u, 1), inv: ganz(it.inv, 0, 1e12, 0), ...(it.neu ? { neu: 1 } : {}),
      set: typeof it.set === 'string' && SETS[it.set] ? it.set : (it.set !== undefined && k++, zufallSet()) };
    if (id) { ids.add(id); maxId = Math.max(maxId, id); }
    s.items.push(neu);
  }
  for (const it of s.items) if (!it.id) { it.id = ++maxId; ids.add(it.id); }
  s.nid = Math.max(maxId + 1, ganz(roh.nid, 1, 1e12, 1));
  const ang = obj(roh.angelegt);
  for (const sl of Object.keys(s.angelegt)) { const v = ang[sl]; if (v == null) continue;
    const it = s.items.find((i) => i.id === v); if (it && it.slot === sl) s.angelegt[sl] = v; else k++; }

  /* Statistik und Sammlung */
  for (const [id, v] of Object.entries(obj(roh.stat))) { const n = zahl(v, 0, 1e15, null); if (n !== null) s.stat[id] = n; }
  const ges = obj(roh.gesehen);
  for (const [id, v] of Object.entries(obj(ges.gegner))) { if (GEGNER[id]) { if (v) s.gesehen.gegner[id] = 1; } else k++; }
  for (const [id, v] of Object.entries(obj(ges.tuerme))) { if (TUERME[id]) { if (v) s.gesehen.tuerme[id] = 1; } else k++; }
  const meil = obj(roh.meil);
  for (const m of MEILEN) { const st = ganz(meil[m.id], 0, m.s.length, 0); if (st) s.meil[m.id] = st; }
  for (const id in meil) if (!MEILEN.some((m) => m.id === id)) k++;
  for (const [id, v] of Object.entries(obj(roh.erfolge))) { if (!ERFOLGE.some((e) => e.id === id)) { k++; continue; }
    if (v) s.erfolge[id] = typeof v === 'number' && Number.isFinite(v) ? v : Date.now(); }

  /* Tagesaufgaben: Texte immer neu aus den Vorlagen bauen (nie Text aus der Datei übernehmen) */
  if (roh.tag != null) { const t = roh.tag, l = istObj(t) && Array.isArray(t.aufgaben) ? t.aufgaben : null;
    const ok = l && typeof t.datum === 'string' && l.length === 3 && l.every((a) => istObj(a) && AUFGABEN.some((x) => x.id === a.id));
    if (ok) s.tag = { datum: t.datum, bonus: jaNein(t.bonus, false), aufgaben: l.map((a) => { const vorl = AUFGABEN.find((x) => x.id === a.id);
      const ziel = ganz(a.ziel, 1, 1e6, vorl.z[0]);
      return { id: a.id, t: vorl.t.replace('{z}', ziel), ziel, fort: ganz(a.fort, 0, ziel, 0), b: vorl.b, abgeholt: jaNein(a.abgeholt, false) }; }) };
    else k++; }

  /* Einstellungen */
  const o = obj(roh.opt);
  s.opt = { ton: wahr(o.ton, true), vib: wahr(o.vib, true), tempo: TEMPO_STUFEN.includes(o.tempo) ? o.tempo : 1, auto: wahr(o.auto, false), zahlen: wahr(o.zahlen, true) };

  /* Spielerstufe: fehlt sie, wird sie später aus der Statistik nachgerechnet */
  if (istObj(roh.konto)) s.konto = { st: ganz(roh.konto.st, 1, 999, 1), ep: zahl(roh.konto.ep, 0, 1e15, 0) };
  else { if (roh.konto !== undefined) k++; s.konto = null; }

  /* Skill-Bücher (ältere Stände: buecher / buchAktiv) */
  if (istObj(roh.buchR)) { for (const [id, v] of Object.entries(roh.buchR)) { if (!BUECHER[id] || v == null) { if (!BUECHER[id]) k++; continue; } s.buchR[id] = ganz(v, 0, 3, 0); } }
  else { if (roh.buchR !== undefined) k++; for (const id in obj(roh.buecher)) if (BUECHER[id]) s.buchR[id] = 0; }
  const an = istObj(roh.buchAn) ? roh.buchAn : null;
  if (an) { for (const art of ['off', 'def']) { const id = an[art]; if (id == null) continue;
      if (typeof id === 'string' && BUECHER[id] && BUECHER[id].art === art && s.buchR[id] != null) s.buchAn[art] = id; else k++; } }
  else { if (roh.buchAn !== undefined) k++;
    for (const id of Array.isArray(roh.buchAktiv) ? roh.buchAktiv : []) if (BUECHER[id] && s.buchR[id] != null && !s.buchAn[BUECHER[id].art]) s.buchAn[BUECHER[id].art] = id; }
  /* Belohnungskiste: Texte werden beim Anzeigen maskiert, Teile nur als Platz/Seltenheit/Set gespeichert */
  if (roh.kiste !== undefined && !Array.isArray(roh.kiste)) k++;
  for (const e of (Array.isArray(roh.kiste) ? roh.kiste : []).slice(0, 60)) {
    if (!istObj(e)) { k++; continue; }
    const items = (Array.isArray(e.items) ? e.items : []).filter((i) => istObj(i) && SLOTS[i.slot] && SETS[i.set]).slice(0, 5).map((i) => ({ slot: i.slot, set: i.set, r: ganz(i.r, 0, RAR_MAX, 0) }));
    s.kiste.push({ q: String(e.q || 'Belohnung').slice(0, 60), bits: ganz(e.bits, 0, 1e7, 0), items }); }
  for (const [L, v] of Object.entries(obj(roh.etappen))) { const n = +L; if (Number.isInteger(n) && n >= 1 && n <= MAXLV) { const w = ganz(v, 0, 40, 0); if (w) s.etappen[n] = w; } else k++; }
  for (const [id, v] of Object.entries(obj(roh.tipps))) if (TIPPS[id] && v) s.tipps[id] = 1;
  const d = obj(roh.daten); s.daten = { n: ganz(d.n, 0, DATENVOL.max * 3, DATENVOL.max), t: zahl(d.t, 0, Date.now() + 60000, Date.now()) };
  const hf2 = obj(roh.herausf2); s.herausf2 = { datum: typeof hf2.datum === 'string' ? hf2.datum.slice(0, 12) : '', erledigt: {} };
  for (const [id, v] of Object.entries(obj(hf2.erledigt))) if (HERAUSF.stufen[id] && v) s.herausf2.erledigt[id] = 1;
  /* Event, Stresstest, Mini-Game, Wochenziele, Turm-Skins */
  const ev = obj(roh.event); s.event = { woche: typeof ev.woche === 'string' ? ev.woche.slice(0, 10) : '', marken: ganz(ev.marken, 0, 1e6, 0) };
  const en = obj(roh.endlos); s.endlos = { best: ganz(en.best, 0, 9999, 0), tag: typeof en.tag === 'string' ? en.tag.slice(0, 12) : '' };
  const mi = obj(roh.mini); s.mini = { datum: typeof mi.datum === 'string' ? mi.datum.slice(0, 12) : '', versuche: ganz(mi.versuche, 0, 99, 0), best: ganz(mi.best, 0, 9999, 0) };
  if (roh.woche != null) { const wo = obj(roh.woche), l = Array.isArray(wo.ziele) ? wo.ziele.filter((id) => WOCHENZIELE.some((z) => z.id === id)).slice(0, 3) : [];
    if (typeof wo.id === 'string' && l.length === 3) { s.woche = { id: wo.id.slice(0, 10), ziele: l, start: {}, abgeholt: {}, bonus: jaNein(wo.bonus, false) };
      for (const id of l) { s.woche.start[id] = zahl(obj(wo.start)[id], 0, 1e15, 0); if (obj(wo.abgeholt)[id]) s.woche.abgeholt[id] = 1; } } else k++; }
  for (const [id, v] of Object.entries(obj(roh.skins))) if (SKINS[id] && v) s.skins[id] = 1;
  s.skin = typeof roh.skin === 'string' && s.skins[roh.skin] ? roh.skin : '';
  /* seit dem großen Update: Wiki, Hinweise, Login-Kalender, Saison-Pass, Store, Album, Talente, Binär, Quiz, Bestenliste */
  const marken = (v, ok) => { const r = {}; for (const [id, x] of Object.entries(obj(v))) { if (ok(id)) { if (x) r[id] = typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.min(1e6, Math.round(x))) : 1; } else k++; } return r; };
  const text = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  s.wiki = marken(roh.wiki, (id) => typeof WIKI === 'undefined' || WIKI.some((e) => e.id === id));
  s.neuGesehen = marken(roh.neuGesehen, (id) => /^[a-z0-9_]{1,20}$/.test(id));
  const lo = obj(roh.login); s.login = { datum: text(lo.datum, 12), tag: ganz(lo.tag, 0, 6, 0) };
  const pa = obj(roh.pass); s.pass = { saison: text(pa.saison, 8), ep: ganz(pa.ep, 0, 1e7, 0), frei: ganz(pa.frei, 0, 99, 0), prem: ganz(pa.prem, 0, 99, 0), premium: jaNein(pa.premium, false) };
  const sto = obj(roh.store); s.store = { kaeufe: marken(sto.kaeufe, (id) => /^[a-z0-9_]{1,24}$/.test(id)), datum: text(sto.datum, 12),
    gratis: marken(sto.gratis, (id) => /^[a-z0-9_]{1,24}$/.test(id)), werbung: marken(sto.werbung, (id) => /^[a-z0-9_]{1,24}$/.test(id)), ware: marken(sto.ware, (id) => /^w\d$/.test(id)) };
  s.probe = marken(roh.probe, (id) => !!HELDEN[id]);
  s.album = marken(roh.album, (id) => !!GEGNER[id]);
  s.fotos = marken(roh.fotos, (id) => /^[a-z]+_\d$/.test(id) && !!GEGNER[id.split('_')[0]]);
  s.fotoBekannt = roh.fotoBekannt == null ? null : marken(roh.fotoBekannt, (id) => /^[a-z0-9_]{1,24}$/.test(id));
  s.fotoNeu = marken(roh.fotoNeu, (id) => /^[a-z0-9_]{1,24}$/.test(id));
  s.seiten = marken(roh.seiten, (id) => /^\d{1,2}$/.test(id));
  for (const [h, t] of Object.entries(obj(roh.talente))) { if (!HELDEN[h]) { k++; continue; } const r = {};
    for (const [st, w] of Object.entries(obj(t))) if (['10', '20', '30'].includes(st) && (w === 'a' || w === 'b')) r[st] = w; else k++; s.talente[h] = r; }
  const bi = obj(roh.binaer); s.binaer = { datum: text(bi.datum, 12), versuche: ganz(bi.versuche, 0, 99, 0), best: ganz(bi.best, 0, 9999, 0) };
  const qu = obj(roh.quiz); s.quiz = { richtig: ganz(qu.richtig, 0, 1e6, 0), gesamt: ganz(qu.gesamt, 0, 1e6, 0) };
  if (roh.liste !== undefined && !Array.isArray(roh.liste)) k++;
  s.liste = (Array.isArray(roh.liste) ? roh.liste : []).filter((e) => istObj(e) && typeof e.m === 'string' && /^[a-z0-9]{1,12}$/.test(e.m)).slice(0, 60)
    .map((e) => ({ m: e.m, w: ganz(e.w, 0, 1e9, 0), d: text(e.d, 12), h: typeof e.h === 'string' && HELDEN[e.h] ? e.h : 'bit' }));
  s.tutorial = ganz(roh.tutorial, 0, 99, 0);
  s.opt.farbenblind = wahr(o.farbenblind, false); s.opt.kartenSort = wahr(o.kartenSort, true); s.opt.laut = ganz(o.laut, 0, 100, 70);
  s.karten = marken(roh.karten, (id) => /^[tz]:[a-z]{2,14}$/.test(id));
  /* Benchmarks: je Level bzw. Härtetest Bestzeit (Sekunden Spielzeit) und erreichte Stufe 0 bis 3 */
  s.bench = {}; for (const [id, v] of Object.entries(obj(roh.bench))) { if (!/^(L([1-9]|[12]\d|30)|H[123])$/.test(id) || !istObj(v)) { k++; continue; }
    s.bench[id] = { best: zahl(v.best, 1, 1e6, 0) || 0, stufe: ganz(v.stufe, 0, 3, 0) }; }
  if (roh.bearbeitet) s.bearbeitet = true;
  return { stand: s, korrigiert: k };
}
/* Stand übernehmen und fehlende Spielerstufe aus der Statistik nachrechnen (ohne Bits nachzuzahlen) */
function standUebernehmen(roh) {
  const e = standReparieren(roh); SP = e.stand;
  if (!SP.konto) { SP.konto = { st: 1, ep: 0 }; let ep = 0;
    for (const k in KONTO_EP) ep += (SP.stat[k] || 0) * KONTO_EP[k];
    ep += Object.keys(SP.erfolge).length * 25; kontoEP(ep, true); }
  else kontoEP(0, true);
  return e.korrigiert;
}
let SP = leererStand();
/* Prüfsumme: erkennt von Hand veränderte Spielstände und Exportdateien. Kein echter Schutz (alles läuft im Browser),
   aber ein Hinweis, dass etwas nicht stimmt. Zwei verschränkte 32-Bit-Hashes (FNV-1a-Variante) über Salz + Text. */
const PRUEF_SALZ = 'BaseBug|Base B|v1';
function pruefsumme(text) { let a = 0x811c9dc5, b = 0x9e3779b9; const s = PRUEF_SALZ + text;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822519) ^ (b >>> 15); }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'); }
/* Speichern: Stand, Prüfsumme und eine Kopie als „letzter gültiger Stand“ */
function speichern() { if (window.PRESENTER_AKTIV) return; try { const j = JSON.stringify(SP), p = pruefsumme(j);
  localStorage.setItem(SPEICHER, j); localStorage.setItem(SPEICHER + '.pruef', p); localStorage.setItem(SPEICHER + '.gut', j); } catch (e) {} }

/* Meldungen, die das Menü anzeigt (Erfolge, Belohnungen) */
const MELDUNGEN = [];
/* feier = { art, ... }: statt eines einfachen Hinweises eine Belohnungs-Szene (feier.js) */
function melde(titel, text, feier) {
  if (feier && typeof feierDazu === 'function' && !window.BALANCE_LAEUFT) { feierDazu({ ...feier, titel, text }); if (!S) feierZeigen(); return; }
  MELDUNGEN.push({ titel, text }); if (typeof meldungZeigen === 'function') meldungZeigen(); }

/* Statistik und Tagesaufgaben zählen gemeinsam */
function stat(k, n = 1) {
  SP.stat[k] = (SP.stat[k] || 0) + n;
  if (KONTO_EP[k] && n > 0) kontoEP(KONTO_EP[k] * n);
  if (SP.tag) for (const a of SP.tag.aufgaben) if (a.id === k && !a.abgeholt) a.fort = Math.min(a.ziel, a.fort + n);
}
const statWert = (k) => k === 'sterne' ? Object.values(SP.sterne).reduce((a, b) => a + b, 0) : k === 'gold' ? Object.values(SP.bench || {}).filter((b) => b.stufe >= 3).length : (SP.stat[k] || 0);
function bitsDazu(n) { n = Math.round(n); SP.bits += n; stat('bits_ein', n); }
function bitsWeg(n) { if (SP.bits < n) return false; SP.bits -= n; stat('bits_aus', n); return true; }

/* Ausrüstung */
function neuesItem(r, slot, set) {
  const slots = Object.keys(SLOTS);
  const it = { id: SP.nid++, slot: slot || slots[Math.random() * slots.length | 0], r, u: 0, lv: 1, inv: 0, set: SETS[set] ? set : zufallSet() };
  it.neu = 1; SP.items.push(it); stat('items');
  /* im Menü gefeiert; Beute mitten im Level zeigt der Endbildschirm */
  if (typeof feierDazu === 'function' && (!S || S.ende)) feierDazu({ art: 'item', item: it });
  if (r >= 3) erfolg('legendaer');
  return it;
}
function rollRar(bonus) { const x = Math.random();
  if (x < 0.01 + bonus * 0.04) return 3; if (x < 0.07 + bonus * 0.12) return 2; if (x < 0.32 + bonus * 0.25) return 1; return 0; }
const itemName = (it) => SLOTS[it.slot].namen[it.r];
/* Unterstufen: Werte liegen zwischen zwei Hauptstufen (geometrisch), Höchststufe +5 je Unterstufe */
const rarM = (it) => { const u = it.u || 0, a = RAR[it.r].m, b = RAR[Math.min(RAR_MAX, it.r + 1)].m; return u ? a * Math.pow(b / a, u / 3) : a; };
const rarMax = (it) => RAR[it.r].max + 5 * (it.u || 0);
const rarName = (it) => L(RAR[it.r].n) + (it.u ? ' ' + it.u : '');
/* Rang über alle Stufen (0 bis 10): zum Sortieren und für Statistik */
const rarRang = (it) => [0, 1, 4, 7, 10][it.r] + (it.u || 0);
const itemWert = (it, lv = it.lv) => Math.round(SLOTS[it.slot].basis * rarM(it) * (1 + WACHS.item * (lv - 1)) * 10) / 10;
const itemKosten = (it) => Math.round(15 * (it.r + 1 + (it.u || 0) / 3) * Math.pow(1.18, it.lv - 1));
const itemZerlegen = (it) => { const q = it.r + 1 + (it.u || 0) / 3; return Math.round(8 * q * q + it.inv * 0.5); };
const itemById = (id) => SP.items.find((i) => i.id === id);
function ausrBonus() {
  const b = { tastatur: 0, maus: 0, kopfhoerer: 0, netzteil: 0 };
  for (const s in SP.angelegt) { const it = itemById(SP.angelegt[s]); if (it) b[s] = itemWert(it); }
  return b;
}
/* Zusatzboni, Sets, Fusion */
const angelegteItems = () => Object.values(SP.angelegt).map(itemById).filter(Boolean);
const nebenAnzahl = (r) => r >= RAR_MAX ? 5 : r;
const nebenBoni = (it) => ((NEBEN[it.slot] || {})[it.set] || []).slice(0, nebenAnzahl(it.r));
/* Set-Stufen der angelegten Teile: { gaming: 2, server: 4 } (nur Sets mit mindestens 2 Teilen). Quanten zählt doppelt. */
function setStufen() { const n = {}; for (const it of angelegteItems()) n[it.set] = (n[it.set] || 0) + (it.r >= RAR_MAX ? 2 : 1);
  const r = {}; for (const s in n) if (SETS[s] && n[s] >= 2) r[s] = n[s] >= 4 ? 4 : 2; return r; }
const setBonusText = (id) => `<b>Set ${SETS[id].n}:</b> 2 Teile: ${SETS[id].b2.t}. 4 Teile: ${SETS[id].b4.t}.`;
function aktivesSet() { const l = angelegteItems(); if (l.length < 4) return null; return l.every((i) => i.set === l[0].set) ? l[0].set : null; }
function ausrBoni() { const b = {}, add = (k, w) => { b[k] = (b[k] || 0) + w; };
  for (const it of angelegteItems()) for (const n of nebenBoni(it)) add(n.k, n.w);
  for (const [s, st] of Object.entries(setStufen())) { for (const k in SETS[s].b2.boni) add(k, SETS[s].b2.boni[k]); if (st >= 4) for (const k in SETS[s].b4.boni) add(k, SETS[s].b4.boni[k]); }
  if (typeof talentBoni === 'function') talentBoni(SP.held, add);
  if (typeof benchBoni === 'function') benchBoni(add);
  return b; }
function bonusText(k, w) { const u = UPGRADES.find((x) => x.id === k);
  return (u ? u.z : k) + ' ' + (u && u.neg ? '-' : '+') + (Math.round(w * 100) / 100).toLocaleString('de-DE') + (u && u.e ? ' ' + u.e : ''); }
/* Upcycling-Gruppen. Schlüssel:
   slot:0        Gewöhnlich -> Selten, 2 Teile, Set egal
   slot:r:in     innerhalb der Hauptstufe r (Unterstufe 0 oder 1 -> +1), 3 Teile, Set egal
   slot:r:set    Unterstufe 2 -> nächste Hauptstufe, 3 Teile mit gleichem Set */
const fusArt = (it) => it.r === 0 ? 'g' : it.r >= RAR_MAX ? null : (it.u || 0) < RAR[it.r].unter ? 'in' : 'auf';
const fusSchluessel = (it) => { const a = fusArt(it); return !a ? null : a === 'g' ? it.slot + ':0' : a === 'in' ? it.slot + ':' + it.r + ':in' : it.slot + ':' + it.r + ':' + it.set; };
const fusBedarfTeil = (it) => it.r === 0 ? FUSION_GEWOEHNLICH : fusArt(it) === 'in' ? FUSION_INNEN : FUSION_ANZAHL;
const fusBedarf = (gr) => fusBedarfTeil(gr[0]);
function fusionsGruppen() { const m = {};
  for (const it of SP.items) { const k = fusSchluessel(it); if (k) (m[k] = m[k] || []).push(it); }
  return Object.values(m).filter((l) => l.length >= fusBedarf(l)); }
/* Ergebnis eines Upcycles: { r, u } */
const fusZiel = (it) => (it.u || 0) < RAR[it.r].unter ? { r: it.r, u: (it.u || 0) + 1 } : { r: it.r + 1, u: 0 };
/* Hauptteil: gewählt, sonst das stärkste (höchste Unterstufe, höchste Stufe, meiste Bits) */
const fusStaerke = (a, b) => (b.u || 0) - (a.u || 0) || b.lv - a.lv || b.inv - a.inv;
function fusAuswahl(gruppe, haupt) {
  const sort = [...gruppe].sort(fusStaerke); const h = haupt && gruppe.includes(haupt) ? haupt : sort[0];
  /* verbraucht werden die schwächsten übrigen Teile, Event-Teile zuletzt */
  const rest = gruppe.filter((i) => i !== h).sort((a, b) => (SETS[a.set].exklusiv ? 1 : 0) - (SETS[b.set].exklusiv ? 1 : 0) || -fusStaerke(a, b));
  return { haupt: h, weg: rest.slice(0, fusBedarf(gruppe) - 1) }; }
/* Event-Teile, die verschwinden würden, obwohl das neue Teil ein anderes Set hat */
const fusWarnung = (gruppe, haupt) => { const a = fusAuswahl(gruppe, haupt); return a.weg.filter((i) => SETS[i.set].exklusiv && i.set !== a.haupt.set); };
function fusioniere(gruppe, haupt) {
  /* Das Hauptteil steigt auf (Platz, Set, Stufe und Bits bleiben), die anderen werden verbraucht; 50 % ihrer Bits gibt es zurück */
  const { haupt: h, weg } = fusAuswahl(gruppe, haupt);
  const rueck = Math.round(weg.reduce((s, i) => s + i.inv, 0) * 0.5);
  const ids = new Set(weg.map((i) => i.id));
  for (const sl in SP.angelegt) if (ids.has(SP.angelegt[sl])) SP.angelegt[sl] = h.id; /* gleicher Platz: das Hauptteil rückt nach */
  SP.items = SP.items.filter((i) => !ids.has(i.id));
  const vorher = { r: h.r, u: h.u || 0 }, z = fusZiel(h); h.r = z.r; h.u = z.u; h.neu = 1;
  stat('fusionen'); stat('fus_' + rarRang(h));
  if (typeof feierDazu === 'function') feierDazu({ art: 'item', item: h });
  if (rueck) bitsDazu(rueck);
  return { neu: h, rueck, vorher, weg };
}
function heldWerte(id = SP.held) {
  const h = HELDEN[id], lv = SP.helden[id] || 1, b = ausrBonus();
  return { lv, atk: h.atk * Math.pow(WACHS.held, lv - 1) * (1 + b.tastatur / 100), rate: h.rate * (1 + b.maus / 100), krit: h.krit };
}
function kampfkraft() {
  const h = heldWerte(), b = ausrBonus();
  return Math.round((h.atk * h.rate * (1 + h.krit) * 10 + FIREWALL_HP + b.netzteil + b.kopfhoerer * 4) * (1 + Object.keys(ausrBoni()).length * 0.03) * (1 + Object.values(setStufen()).reduce((s, st) => s + (st >= 4 ? 0.12 : 0.05), 0)));
}

/* Belohnungen vergeben: { bits, item: Seltenheit } -> Text */
function belohne(bel) {
  const t = [];
  if (bel.bits) { bitsDazu(bel.bits); t.push('+' + bel.bits + ' Bits'); }
  if (bel.item != null) { const it = neuesItem(bel.item); t.push(RAR[it.r].n + ': ' + itemName(it)); }
  return t.join(' | ');
}
const belohnungText = (bel) => [bel.bits ? bel.bits + ' Bits' : '', bel.item != null ? 'Ausrüstung (' + RAR[bel.item].n + ')' : '', bel.boni ? 'dauerhaft ' + Object.entries(bel.boni).map(([k, w]) => bonusText(k, w)).join(', ') : ''].filter(Boolean).join(' + ');

/* Erfolge */
function erfolg(id) {
  if (SP.erfolge[id]) return;
  const e = ERFOLGE.find((x) => x.id === id); if (!e) return;
  SP.erfolge[id] = Date.now(); bitsDazu(e.b); kontoEP(25); melde('Erfolg: ' + e.n, e.t + ' | +' + e.b + ' Bits', { art: 'erfolg' });
}
/* Meilensteine: nächste offene Stufe */
function meilStufe(m) { return SP.meil[m.id] || 0; }
function meilAbholbar(m) { const s = meilStufe(m); return s < m.s.length && statWert(m.id) >= m.s[s][0]; }

/* Tagesaufgaben: drei pro Tag, aus dem Datum ausgewählt */
function heute() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function tagPruefen() {
  const h = heute(); if (SP.tag && SP.tag.datum === h) return;
  let s = 0; for (const c of h) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const zufall = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  const pool = [...AUFGABEN], wahl = [];
  while (wahl.length < 3) wahl.push(pool.splice(zufall() * pool.length | 0, 1)[0]);
  SP.tag = { datum: h, bonus: false, aufgaben: wahl.map((a) => {
    const z = Math.round(a.z[0] + (a.z[1] - a.z[0]) * zufall());
    return { id: a.id, t: a.t.replace('{z}', z), ziel: z, fort: 0, b: a.b, abgeholt: false }; }) };
  speichern();
}
function offeneBelohnungen() {
  tagPruefen(); let n = 0;
  for (const a of SP.tag.aufgaben) if (a.fort >= a.ziel && !a.abgeholt) n++;
  if (!SP.tag.bonus && SP.tag.aufgaben.every((a) => a.abgeholt)) n++;
  for (const m of MEILEN) if (meilAbholbar(m)) n++;
  wochePruefen(); for (const id of SP.woche.ziele) { const z = WOCHENZIELE.find((x) => x.id === id); if (!SP.woche.abgeholt[id] && wocheFort(id) >= z.z) n++; }
  if (!SP.woche.bonus && SP.woche.ziele.every((id) => SP.woche.abgeholt[id])) n++;
  return n;
}

/* ---------- Spielerstufe ---------- */
function kontoEP(n, still) {
  if (!SP.konto) SP.konto = { st: 1, ep: 0 };
  SP.konto.ep += n; if (!still && n > 0 && typeof passEP === 'function') passEP(n);
  while (SP.konto.ep >= kontoZiel(SP.konto.st)) {
    SP.konto.ep -= kontoZiel(SP.konto.st); SP.konto.st++;
    if (still) continue;
    const st = SP.konto.st, b = KONTO[st] || {};
    datenAuffuellen();
    const txt = [belohne({ bits: kontoBits(st), item: b.item })].concat(kontoText(b, true), ['Datenvolumen aufgefüllt']).filter(Boolean).join(' | ');
    melde('Spielerstufe ' + st + (rang(st) !== rang(st - 1) ? ' | ' + rang(st) : ''), txt, { art: 'stufe', stufe: st });
    if (st >= 10) erfolg('befoerdert');
  }
}
const rang = (st) => RAENGE.filter(([a]) => st >= a).pop()[1];
function kontoWert(k) { let s = 0; for (const st in KONTO) if (+st <= SP.konto.st && typeof KONTO[st][k] === 'number') s += KONTO[st][k]; return s; }
function turmAb(id) { if (TURM_START.includes(id)) return 1; for (const st in KONTO) if (KONTO[st].turm === id) return +st; return 1; }
const turmFrei = (id) => SP.konto.st >= turmAb(id);
function kontoText(b, ohneItem) { const t = [];
  if (b.turm) t.push('Neuer Turm: ' + TUERME[b.turm].n);
  if (b.startstrom) t.push('Start-Strom +' + b.startstrom);
  if (b.kaffee) t.push('Kaffee-Vorrat +' + b.kaffee);
  if (b.reroll) t.push('Karten neu ziehen: +1 gratis pro Level');
  if (b.bitsPlus) t.push('Bits aus Leveln +' + b.bitsPlus + ' %');
  if (b.festung) t.push('Firewall +' + b.festung + ' % HP');
  if (b.buch) t.push('Zweiter Platz für Skill-Bücher');
  if (b.aufstieg) t.push('Level startet mit einem Aufstieg');
  if (b.item != null && !ohneItem) t.push('Ausrüstung (' + RAR[b.item].n + ')');
  return t; }
/* Gespeicherten Stand laden. Unlesbare Daten werden nicht überschrieben, sondern vorher gesichert. */
(() => { let roh = null, text = null;
  try { text = localStorage.getItem(SPEICHER); roh = text ? JSON.parse(text) : null; } catch (e) { roh = undefined; }
  /* Prüfsumme: passt sie nicht, wurde der Stand verändert. Dann den letzten gültigen Stand nehmen, sonst als „bearbeitet“ markieren.
     Ältere Stände ohne Prüfsumme werden einfach übernommen und ab jetzt geschützt. */
  let bearbeitet = false;
  try { const p = localStorage.getItem(SPEICHER + '.pruef'); if (text && p && pruefsumme(text) !== p) {
    const gut = localStorage.getItem(SPEICHER + '.gut'); if (gut && pruefsumme(gut) === p) { roh = JSON.parse(gut); STAND_HINWEIS = 'repariert'; } else bearbeitet = true; } } catch (e) {}
  if (roh === undefined || (roh && roh.v !== 1)) { try { localStorage.setItem(SPEICHER + '.defekt', text); } catch (e) {} roh = null; }
  if (roh) standUebernehmen(roh); if (bearbeitet) { SP.bearbeitet = true; STAND_HINWEIS = 'bearbeitet'; } speichern(); })();

/* Skill-Bücher: SP.buchR[id] = Seltenheit (gekauft), SP.buchAn = { off, def } */
const buchFrei = (id) => !BUECHER[id].turm || turmFrei(BUECHER[id].turm);
const buchAufKosten = (id) => Math.round(BUECHER[id].preis * BUCH_AUF[SP.buchR[id]]);

/* ---------- Belohnungskiste: Belohnungen aus Leveln und Etappen, abholen im Menü unter „Spielen“ ---------- */
function kisteDazu(q, bits, items = []) {
  if (!bits && !items.length) return;
  SP.kiste.push({ q, bits: Math.round(bits), items }); if (SP.kiste.length > 60) SP.kiste.splice(0, SP.kiste.length - 60); speichern(); }
/* ein Teil für die Kiste auswürfeln (Platz und Set zufällig, wenn nicht angegeben) */
const kisteTeil = (r, slot) => ({ slot: slot || Object.keys(SLOTS)[Math.random() * 4 | 0], set: zufallSet(), r });
function kisteAbholen() {
  let bits = 0, items = 0;
  for (const e of SP.kiste) { if (e.bits) { bitsDazu(e.bits); bits += e.bits; }
    for (const i of e.items) { neuesItem(i.r, i.slot, i.set); items++; } }
  SP.kiste = []; speichern(); return { bits, items }; }

/* ---------- Datenvolumen ---------- */
function datenAktualisieren() { const d = SP.daten, jetzt = Date.now(), takt = DATENVOL.minuten * 60000;
  if (d.n >= DATENVOL.max) { d.t = jetzt; return; }
  const plus = Math.floor((jetzt - d.t) / takt); if (plus > 0) { d.n = Math.min(DATENVOL.max, d.n + plus); d.t = d.n >= DATENVOL.max ? jetzt : d.t + plus * takt; } }
/* Millisekunden bis zur nächsten Einheit (0, wenn voll) */
function datenNaechste() { datenAktualisieren(); return SP.daten.n >= DATENVOL.max ? 0 : Math.max(0, SP.daten.t + DATENVOL.minuten * 60000 - Date.now()); }
function datenAbziehen(n) { datenAktualisieren(); if (SP.daten.n < n) return false; if (SP.daten.n >= DATENVOL.max) SP.daten.t = Date.now(); SP.daten.n -= n; speichern(); return true; }
function datenAuffuellen() { datenAktualisieren(); SP.daten.n = Math.max(SP.daten.n, DATENVOL.max); SP.daten.t = Date.now(); }

/* ---------- Wochen (ISO-Kalenderwoche, z. B. 2026-W48) ---------- */
function wocheId(d = new Date()) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), tag = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - tag); const j = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return t.getUTCFullYear() + '-W' + String(Math.ceil(((t - j) / 86400000 + 1) / 7)).padStart(2, '0'); }
/* Event-Marken gelten nur in der laufenden Woche */
function eventPruefen() { const w = wocheId(); if (SP.event.woche !== w) SP.event = { woche: w, marken: 0 }; }
/* Wochenziele: jede Woche drei aus der Liste, Fortschritt = Statistik seit Wochenbeginn */
function wochePruefen() { const w = wocheId(); if (SP.woche && SP.woche.id === w) return;
  let s = 3; for (const c of w) s = (s * 31 + c.charCodeAt(0)) >>> 0; const z = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  const pool = WOCHENZIELE.map((x) => x.id), ziele = []; while (ziele.length < 3) ziele.push(pool.splice(z() * pool.length | 0, 1)[0]);
  SP.woche = { id: w, ziele, start: Object.fromEntries(ziele.map((id) => [id, SP.stat[id] || 0])), abgeholt: {}, bonus: false }; speichern(); }
const wocheFort = (id) => Math.max(0, (SP.stat[id] || 0) - (SP.woche.start[id] || 0));
/* Turm-Skins: ein aktives Komplett-Set schaltet den Skin frei */
function skinsPruefen() { const s = aktivesSet(); if (s && SKINS[s] && !SP.skins[s]) { SP.skins[s] = 1; if (!SP.skin) SP.skin = s; melde('Turm-Skin freigeschaltet', 'Set ' + SETS[s].n + ': Deine Türme können jetzt im ' + SKINS[s].n + '-Look bauen. Auswahl im Tab „Ausrüstung“.'); } }
