/* BaseBug | Presenter-Modus (EN: Presenter Mode) für Vorführungen, z. B. im Unterricht.
   Aktivierung nur mit Code: PRESENTER_CODE unten eintragen (leer = Modus gesperrt).
   Im Modus: Banner, Sandbox-Spielstand (nichts wird gespeichert oder belohnt), alles freigeschaltet,
   Steuermenü im Level und Präsentationsansichten (großes Quiz, Wiki-Begriff im Vollbild, Binär-Klassenrunde). */
'use strict';
const PRESENTER_CODE = '';
window.PRESENTER_AKTIV = false;
function presenterFragen() {
  if (!PRESENTER_CODE) { melde(L('Presenter-Modus'), L('Es ist noch kein Code hinterlegt. Trage ihn in js/presenter.js bei PRESENTER_CODE ein.')); return; }
  const ov = document.createElement('div'); ov.className = 'ueberlagerung'; document.body.appendChild(ov);
  ov.innerHTML = `<div class="karte"><div class="etikett">${L('PRESENTER-MODUS')}</div><h2>${L('Code eingeben')}</h2>
    <p class="leer">${L('Im Presenter-Modus ist alles freigeschaltet. Nichts wird gespeichert oder belohnt, dein Spielstand bleibt unberührt.')}</p>
    <input class="eingabe" type="password" autocomplete="off" aria-label="${L('Code')}"><p class="leer fehler" hidden>${L('Falscher Code.')}</p>
    <button class="knopf" data-p="ok">${L('Starten')}</button><button class="knopf2" data-p="zu">${L('Abbrechen')}</button></div>`;
  const ein = ov.querySelector('input'); ein.focus();
  const ok = () => { if (ein.value === PRESENTER_CODE) { ov.remove(); presenterStart(); } else { ov.querySelector('.fehler').hidden = false; ein.select(); } };
  ov.querySelector('[data-p="ok"]').onclick = ok; ein.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
  ov.querySelector('[data-p="zu"]').onclick = () => ov.remove(); }
function presenterStart() {
  speichern(); window.PRESENTER_AKTIV = true;
  /* Sandbox: Kopie des Stands, dann alles freischalten. speichern() schreibt im Modus nichts. */
  SP = JSON.parse(JSON.stringify(SP));
  SP.frei = MAXLV; SP.konto = { st: 40, ep: 0 }; SP.bits = 999999; SP.daten = { n: 999, t: Date.now() };
  for (const h in HELDEN) SP.helden[h] = HELD_MAX;
  for (const g in GEGNER) SP.gesehen.gegner[g] = 1; for (const t in TUERME) SP.gesehen.tuerme[t] = 1;
  for (const id of fotoIds()) SP.fotos[id] = 1; for (let i = 0; i < 3; i++) SP.sterne[(i + 1) * 10] = SP.sterne[(i + 1) * 10] || 1;
  SP.tutorial = 1; gewLv = 1;
  const b = document.createElement('div'); b.id = 'presenter-banner'; b.className = 'presenter-banner';
  b.innerHTML = `<b>${L('PRESENTER-MODUS')}</b><span>${L('nichts wird gespeichert')}</span><button data-p="zeigen">${L('Präsentieren')}</button><button data-p="aus">${L('Beenden')}</button>`;
  document.body.appendChild(b); document.documentElement.classList.add('presenter');
  const st = document.createElement('button'); st.id = 'presenter-steuer'; st.className = 'presenter-steuer'; st.textContent = L('Steuerung'); st.onclick = presenterSteuerung; $('spiel').appendChild(st);
  b.querySelector('[data-p="aus"]').onclick = () => location.reload();
  b.querySelector('[data-p="zeigen"]').onclick = praesentationWahl;
  $('ov-opt').hidden = true; menueZeigen(); toast(L('Presenter-Modus aktiv')); }
/* Präsentationsansichten */
function praesentationWahl() {
  const ov = document.createElement('div'); ov.className = 'ueberlagerung'; document.body.appendChild(ov);
  ov.innerHTML = `<div class="karte"><div class="etikett">${L('PRÄSENTIEREN')}</div><h2>${L('Was möchtest du zeigen?')}</h2>
    <button class="knopf" data-w="quiz">${L('Großes Quiz')}</button><button class="knopf2" data-w="binaer">${L('Binär-Klassenrunde ohne Zeitlimit')}</button>
    <button class="knopf2" data-w="wiki">${L('Wiki-Begriff im Vollbild')}</button><button class="knopf2" data-w="zu">${L('Schließen')}</button></div>`;
  ov.querySelector('[data-w="quiz"]').onclick = () => { ov.remove(); quizZeigen(0, true); };
  ov.querySelector('[data-w="binaer"]').onclick = () => { ov.remove(); binaerStarten(true); };
  ov.querySelector('[data-w="wiki"]').onclick = () => { ov.remove(); tab = 'archiv'; unter.archiv = 'wiki'; menueZeigen(); toast(L('Begriff aufklappen und „Groß zeigen“ tippen.')); };
  ov.querySelector('[data-w="zu"]').onclick = () => ov.remove(); }
function wikiGross(id) { const e = WIKI.find((x) => x.id === id); if (!e) return; const t = wikiText(e);
  const ov = document.createElement('div'); ov.className = 'ueberlagerung praesentation'; document.body.appendChild(ov);
  ov.innerHTML = `<div class="karte wiki-gross" data-roh><div class="etikett">${L('WIKI')}</div><h2>${esc(t.n)}</h2><p>${esc(t.t)}</p><button class="knopf">${L('Schließen')}</button></div>`;
  ov.querySelector('button').onclick = () => ov.remove(); }
Object.assign(AKTION, { wikigross: (id) => wikiGross(id) });

/* Steuermenü im Level (nur im Presenter-Modus) */
const PRESENTER_TEMPO = [0.5, 1, 2, 3, 5];
function presenterSteuerung() {
  if (!window.PRESENTER_AKTIV || !S) return; S.pause = true;
  const ov = document.createElement('div'); ov.className = 'ueberlagerung'; document.body.appendChild(ov);
  const zeichne = () => { ov.innerHTML = `<div class="karte steuerung"><div class="etikett">${L('PRESENTER | STEUERUNG')}</div>
    <div class="steuer-raster">
      <button class="knopf2" data-s="auf">${L('Strom und HP auffüllen')}</button>
      <button class="knopf2" data-s="boss">${L('Zum nächsten Boss')}</button>
      <label>${L('Zu Welle')} <input class="eingabe" type="number" min="1" max="${S.info.wellen}" value="${S.welle}" data-s="welle"></label>
      <button class="knopf2" data-s="springen">${L('Springen')}</button>
      <label>${L('Gegner')} <select class="eingabe" data-s="art">${Object.keys(GEGNER).map((g) => `<option value="${g}">${esc(GEGNER[g].n)}</option>`).join('')}</select></label>
      <button class="knopf2" data-s="spawn">${L('Gegner erscheinen lassen')}</button>
      <button class="knopf2${S.eingefroren ? ' an' : ''}" data-s="frieren" aria-pressed="${!!S.eingefroren}">${L('Einfrieren')}</button>
      <button class="knopf2${S.unverwundbar ? ' an' : ''}" data-s="schutz" aria-pressed="${!!S.unverwundbar}">${L('Unverwundbar')}</button>
    </div><div class="etikett" style="margin-top:12px">${L('TEMPO')}</div><div class="segment">${PRESENTER_TEMPO.map((t) => `<button data-t="${t}" aria-selected="${SP.opt.tempo === t}">${zahlTempo(t)}x</button>`).join('')}</div>
    <button class="knopf" data-s="zu">${L('Weiter')}</button></div>`;
    const k = (s) => ov.querySelector(`[data-s="${s}"]`);
    k('auf').onclick = () => { S.strom = stromMax(); S.hp = S.hpMax; anzeige(); toast(L('Aufgefüllt')); };
    k('boss').onclick = () => { let w = S.welle + (S.laeuft ? 1 : 0); while (w % 5 && w < S.info.wellen) w++; springe(w); };
    k('springen').onclick = () => springe(+k('welle').value || S.welle);
    k('spawn').onclick = () => { if (!S.laeuft) S.laeuft = true; erzeuge(k('art').value); toast(L('Gegner unterwegs')); };
    k('frieren').onclick = () => { S.eingefroren = !S.eingefroren; zeichne(); };
    k('schutz').onclick = () => { S.unverwundbar = !S.unverwundbar; zeichne(); };
    for (const b of ov.querySelectorAll('[data-t]')) b.onclick = () => { SP.opt.tempo = +b.dataset.t; tempoZeigen(); zeichne(); };
    k('zu').onclick = () => { ov.remove(); S.pause = false; }; };
  const springe = (w) => { w = Math.max(1, Math.min(S.info.wellen, w)); S.spawn = []; S.bugs = []; S.laeuft = false; S.welle = w; anzeige(); vorschauZeigen(); toast(L('Welle {w} bereit', { w })); };
  zeichne(); }
const zahlTempo = (t) => String(t).replace('.', SPRACHE === 'en' ? '.' : ',');
