/* BaseBug | Belohnungen feiern: Enthüllung mit Strahlen, Konfetti, Ton und Vibration; je wertvoller, desto größer.
   Alles, was gefeiert werden soll, kommt mit feierDazu({ art, ... }) in die Warteschlange und wird im Menü
   (oder auf dem Endbildschirm eines Levels) nacheinander gezeigt: Antippen = weiter, „Alles überspringen“ = Übersicht.
   art: item | stufe | erfolg | frei | inhalt | kapitel | haerte | pass | kauf | benchmark | rekord | upcycle
   Bei „Bewegung reduzieren“ nur ruhiges Einblenden (keine Strahlen, kein Blitz, kein Wackeln, kein Konfetti). */
'use strict';
const FEIER = [];
let feierLaeuft = false;
const FEIER_FARBE = { bronze: '#C98A4B', silber: '#9FB0C2', gold: '#F7C948', violett: '#8E6CF2', blau: '#4C8DF2', gruen: '#3FB984', bordeaux: '#C0566B' };
function feierDazu(e) {
  if (window.BALANCE_LAEUFT) return;
  /* mehrere Saison-Pass-Stufen auf einmal: nur die höchste zeigen */
  if (e.art === 'pass') { const alt = FEIER.find((x) => x.art === 'pass'); if (alt) { alt.stufe = Math.max(alt.stufe, e.stufe); return; } }
  FEIER.push(e); }
/* Startet die Szene, wenn gerade nichts anderes läuft (nicht mitten im Level, nicht während des Upcyclings) */
function feierZeigen() {
  if (feierLaeuft || !FEIER.length || (S && !S.ende)) return;
  if (typeof fusLaeuft !== 'undefined' && (fusLaeuft || fusAktiv)) return;
  /* Teile, die inzwischen weiter-upgecycelt wurden, gibt es nicht mehr: nicht zeigen */
  const liste = FEIER.splice(0).filter((e) => e.art !== 'item' || itemById(e.item.id));
  if (!liste.length) return;
  feierLaeuft = true;
  feierAblauf(liste).catch((f) => console.error('BaseBug: Feier', f)).finally(() => { feierLaeuft = false; if (!S) menueZeigen(); else if (typeof meldungZeigen === 'function') meldungZeigen(); }); }

/* Darstellung je Art: Farbe, Größe (1 klein, 2 groß, 3 legendär), Symbol, Etikett, Titel, Text */
const POKAL = '<svg viewBox="0 0 24 24" width="96" height="96" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/></svg>';
const STERN_GROSS = '<svg viewBox="0 0 24 24" width="104" height="104" aria-hidden="true"><path fill="currentColor" d="M12 2.6l2.85 5.9 6.5.92-4.7 4.55 1.13 6.43L12 17.35l-5.78 3.05 1.13-6.43-4.7-4.55 6.5-.92z"/></svg>';
const UHR = '<svg viewBox="0 0 24 24" width="96" height="96" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 13V9M9 2h6M12 2v3M19 6l1.5-1.5"/></svg>';
function feierBild(e) {
  if (e.art === 'item') { const it = e.item, sl = SLOTS[it.slot];
    return { f: RAR_FARBE[it.r], g: it.r >= 3 ? 3 : it.r >= 2 ? 2 : 1, kiste: it.r >= 2, ico: svg('item_' + it.slot + '_' + it.set, 112), et: RAR[it.r].n.toUpperCase() + ' | ' + sl.n.toUpperCase(),
      t: itemName(it), p: `<span class="feier-werte">${esc(sl.stat)} +${fmt(itemWert(it))}${sl.einh ? ' ' + sl.einh : ''} | Set ${esc(SETS[it.set].n)}</span>`, klein: svg('item_' + it.slot + '_' + it.set, 40) }; }
  if (e.art === 'stufe') return { f: FEIER_FARBE.violett, g: 2, ico: `<span class="feier-zahl">${e.stufe}</span>`, et: L('SPIELERSTUFE'), t: e.titel, p: esc(e.text || ''), klein: `<span class="feier-zahl klein">${e.stufe}</span>` };
  if (e.art === 'erfolg') return { f: FEIER_FARBE.gold, g: 2, ico: `<span class="feier-ico" style="color:#F7C948">${POKAL}</span>`, et: L('ERFOLG'), t: e.titel.replace(/^Erfolg: /, ''), p: esc(e.text || ''), klein: `<span class="feier-ico mini" style="color:#F7C948">${POKAL}</span>` };
  if (e.art === 'frei' && e.held) return { f: FEIER_FARBE.blau, g: 2, kiste: false, ico: svg('held_' + e.held, 112), et: L('NEUER HELD'), t: HELDEN[e.held].n, p: esc(HELDEN[e.held].info), klein: svg('held_' + e.held, 40) };
  if (e.art === 'inhalt' || e.art === 'frei') return { f: FEIER_FARBE.gruen, g: 1, ico: `<span class="feier-ico" style="color:#3FB984">${STERN_GROSS}</span>`, et: L('NEU FREIGESCHALTET'), t: e.titel, p: esc(e.text || ''), klein: `<span class="feier-ico mini" style="color:#3FB984">${STERN_GROSS}</span>`, aktion: e.aktion };
  if (e.art === 'kapitel') return { f: FEIER_FARBE.gold, g: 3, kiste: true, ico: `<span class="feier-ico" style="color:#F7C948">${STERN_GROSS}</span>`, et: L('KAPITEL GESCHAFFT'), t: e.titel, p: esc(e.text || ''), klein: `<span class="feier-ico mini" style="color:#F7C948">${STERN_GROSS}</span>` };
  if (e.art === 'haerte') return { f: FEIER_FARBE.bordeaux, g: 3, kiste: true, ico: `<span class="feier-ico" style="color:#F7C948">${POKAL}</span>`, et: L('HÄRTETEST GESCHAFFT'), t: e.titel, p: esc(e.text || ''), klein: `<span class="feier-ico mini" style="color:#F7C948">${POKAL}</span>` };
  if (e.art === 'pass') return { f: '#F29E4C', g: 1, ico: `<span class="feier-zahl pass">${e.stufe}</span>`, et: L('SAISON-PASS'), t: L('Stufe {n} erreicht', { n: e.stufe }), p: L('Die Belohnungen liegen im Saison-Pass bereit.'), klein: `<span class="feier-zahl klein pass">${e.stufe}</span>` };
  if (e.art === 'kauf') return { f: FEIER_FARBE.blau, g: 1, ico: `<span class="feier-ico" style="color:#4C8DF2">${svg('sym_bits', 96)}</span>`, et: L('ERHALTEN'), t: e.titel, p: esc(e.text || ''), klein: svg('sym_bits', 36) };
  if (e.art === 'benchmark') { const f = FEIER_FARBE[e.stufe];
    return { f, g: e.stufe === 'gold' ? 3 : 2, kiste: e.stufe === 'gold', ico: `<span class="feier-medaille" style="--mf:${f}">${STERN_GROSS}</span>`, et: L('BENCHMARK'), t: L(BENCH_NAME[e.stufe]) + ' | ' + e.titel, p: esc(e.text || ''), klein: `<span class="feier-medaille mini" style="--mf:${f}">${STERN_GROSS}</span>` }; }
  if (e.art === 'foto') { const f = fotoInfo(e.id), m = f.gr === 'makro';
    return { f: m ? FEIER_FARBE.violett : FEIER_FARBE.blau, g: m ? 2 : 1, ico: `<span class="feier-foto"><canvas data-foto="${e.id}" width="${m ? 520 : 360}" height="${m ? 520 : 360}"></canvas></span>`,
      et: m ? L('MAKROAUFNAHME') : L('NEUES FOTO'), t: fotoTitel(f), p: esc(fotoUnterschrift(e.id)), klein: `<canvas class="feier-foto-mini" data-foto="${e.id}" width="80" height="80"></canvas>` }; }
  if (e.art === 'rekord') return { f: FEIER_FARBE.gruen, g: 1, ico: `<span class="feier-ico" style="color:#3FB984">${UHR}</span>`, et: L('NEUE BESTZEIT'), t: e.titel, p: esc(e.text || ''), klein: `<span class="feier-ico mini" style="color:#3FB984">${UHR}</span>` };
  return { f: FEIER_FARBE.blau, g: 1, ico: svg('sym_bits', 96), et: '', t: e.titel || '', p: esc(e.text || ''), klein: svg('sym_bits', 36) }; }

const KISTE_SVG = (f) => `<svg viewBox="0 0 120 100" width="150" height="125" aria-hidden="true">
  <g class="kiste-koerper"><rect x="12" y="44" width="96" height="50" rx="8" fill="#8A5A3B" stroke="#1C2E4A" stroke-width="4"/><rect x="12" y="58" width="96" height="8" fill="${f}"/><rect x="52" y="52" width="16" height="20" rx="3" fill="#F7C948" stroke="#1C2E4A" stroke-width="3"/></g>
  <g class="kiste-deckel"><path d="M10 46 Q10 18 60 18 Q110 18 110 46 Z" fill="#A8734C" stroke="#1C2E4A" stroke-width="4" stroke-linejoin="round"/><rect x="54" y="18" width="12" height="28" fill="${f}"/></g></svg>`;

const feierPause = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function feierAblauf(liste) {
  const ov = document.createElement('div'); ov.className = 'feier' + (reduziert ? ' ruhig' : ''); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  ov.innerHTML = `<div class="feier-blitz"></div><div class="feier-buehne" aria-live="polite"></div><div class="feier-fuss"><span class="feier-hinweis"></span><button class="knopf2 feier-skip">${L('Alles überspringen')}</button></div>`;
  document.body.appendChild(ov); geistAufraeumen();
  let skip = false, weiter = null;
  const tippen = new Promise(() => {});
  ov.querySelector('.feier-skip').onclick = (ev) => { ev.stopPropagation(); skip = true; if (weiter) weiter(); };
  ov.querySelector('.feier-skip').hidden = liste.length < 2;
  ov.addEventListener('click', () => { if (weiter) weiter(); });
  const warteTipp = () => new Promise((ok) => { weiter = () => { weiter = null; ok(); }; });
  const buehne = ov.querySelector('.feier-buehne');
  for (let i = 0; i < liste.length && !skip; i++) {
    const e = liste[i], d = feierBild(e);
    ov.querySelector('.feier-hinweis').textContent = liste.length > 1 ? L('{a} von {b} | Antippen für weiter', { a: i + 1, b: liste.length }) : L('Antippen zum Schließen');
    /* Kiste: erscheint, wackelt, springt auf, Inhalt fliegt heraus */
    if (d.kiste && !reduziert) { buehne.innerHTML = `<div class="kiste-gross" style="--fc:${d.f}">${KISTE_SVG(d.f)}</div>`; ton('kiste');
      const k = buehne.querySelector('.kiste-gross'), ab = new Promise((ok) => { weiter = () => { weiter = null; ok(); }; });
      await Promise.race([feierPause(1250), ab]); weiter = null; if (skip) break;
      k.classList.add('auf'); ton('tusch'); await feierPause(380); }
    buehne.innerHTML = `<div class="feier-karte g${d.g}" style="--fc:${d.f}">
      <div class="feier-strahlen"></div><div class="feier-ding">${d.ico}</div>
      <div class="etikett feier-et">${esc(d.et)}</div><h2>${esc(d.t)}</h2><p>${d.p}</p>
      ${d.aktion ? `<button class="knopf feier-aktion">${esc(d.aktion.text)}</button>` : ''}</div>`;
    fotosMalen(buehne);
    if (d.aktion) buehne.querySelector('.feier-aktion').onclick = (ev) => { ev.stopPropagation(); skip = true; ov.remove(); d.aktion.fn(); };
    if (!reduziert) { if (d.g >= 3) { ov.querySelector('.feier-blitz').classList.remove('an'); void ov.offsetWidth; ov.querySelector('.feier-blitz').classList.add('an'); } konfetti(buehne, d.g >= 3 ? 70 : d.g >= 2 ? 40 : 18, d.f); }
    ton(d.g >= 3 ? 'fanfare_lang' : d.g >= 2 ? 'fanfare' : 'drop'); vib(d.g >= 3 ? [60, 40, 60, 40, 120] : d.g >= 2 ? [50, 30, 80] : 40);
    await Promise.race([warteTipp(), feierPause(d.g >= 3 ? 6000 : d.g >= 2 ? 4500 : 2200)]); weiter = null;
    if (!ov.isConnected) return; }
  if (!ov.isConnected) return;
  /* Übersicht aller erhaltenen Dinge (bei mehreren Belohnungen oder nach dem Überspringen) */
  if (liste.length > 1) {
    ov.querySelector('.feier-fuss').hidden = true;
    buehne.innerHTML = `<div class="feier-karte uebersicht"><div class="etikett">${L('ERHALTEN | {n}', { n: liste.length })}</div><h2>${L('Alles eingesammelt')}</h2>
      <div class="feier-liste">${liste.map((e) => { const d = feierBild(e); return `<div class="feier-eintrag" style="--fc:${d.f}">${d.klein}<span><small>${esc(d.et)}</small><b>${esc(d.t)}</b></span></div>`; }).join('')}</div>
      <button class="knopf feier-fertig">${L('Fertig')}</button></div>`;
    fotosMalen(buehne);
    ton('sieg'); await new Promise((ok) => { buehne.querySelector('.feier-fertig').onclick = (ev) => { ev.stopPropagation(); ok(); }; }); }
  ov.classList.add('weg'); await feierPause(reduziert ? 0 : 220); ov.remove(); }
/* Konfetti als kleine Plättchen (nur ohne „Bewegung reduzieren“, auf langsamen Geräten weniger) */
function konfetti(root, n, f) { if (reduziert) return; if (LEISE) n = Math.ceil(n / 3);
  const farben = [f, '#F7C948', '#4C8DF2', '#E0566B', '#3FB984', '#FFFFFF'];
  for (let i = 0; i < n; i++) { const p = document.createElement('i'); p.className = 'konfetti'; p.style.background = farben[i % farben.length];
    const w = Math.random() * Math.PI * 2, r = 120 + Math.random() * 220; root.appendChild(p);
    p.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: `translate(${Math.cos(w) * r}px,${Math.sin(w) * r - 80}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${Math.cos(w) * r * 1.1}px,${Math.sin(w) * r + 160}px) rotate(${Math.random() * 1080}deg)`, opacity: 0 }], { duration: 1400 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).onfinish = () => p.remove(); } }
