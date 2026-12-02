/* BaseBug | Kampf-Overlay unten: eine gemeinsame Kartenreihe für Türme und Zauber, Mauer-HP mit Spezialfähigkeit,
   große Strom-Anzeige mit Segmenten und Akku, LEVEL-UP-Sprechblase über dem Helden, Boss-Banner und kompakte Zahlen.
   Türme: aufs Feld ziehen oder antippen + Feld antippen. Zauber: auf einen Zielpunkt ziehen (Kreis zeigt die Wirkfläche)
   oder antippen. Langes Drücken (Handy) bzw. Darüberfahren (Maus) zeigt Werte und Beschreibung. */
'use strict';
const ART_TURM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V9l2-1V4h2v2h2V4h2v2h2V4h2v4l2 1v12h-5v-4a2 2 0 0 0-4 0v4z" fill="#fff" stroke="#1C2E4A" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const ART_ZAUBER = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="#fff" stroke="#1C2E4A" stroke-width="1.8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6" stroke="#1C2E4A" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="1.6" fill="#E0566B"/></svg>';
const KSTERN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.85 5.9 6.5.92-4.7 4.55 1.13 6.43L12 17.35l-5.78 3.05 1.13-6.43-4.7-4.55 6.5-.92z"/></svg>';

/* Kartenliste: Türme aus dem Pool und gezogene Zauber; häufig gespielte wandern nach links (abschaltbar) */
function kartenListe() { if (!S) return [];
  const l = (S.pool || []).map((id) => 't:' + id).concat((S.zauber || []).map((id) => 'z:' + id));
  if (SP.opt.kartenSort !== false) { const n = SP.karten || {}; l.sort((a, b) => (n[b] || 0) - (n[a] || 0)); }
  return l; }
function kartenGespielt(k) { SP.karten = SP.karten || {}; SP.karten[k] = Math.min(1e6, (SP.karten[k] || 0) + 1); }
let kartenAlt = '';
/* Reihe neu bauen, wenn sich die Karten ändern (sonst nur aktualisieren) */
function kartenZeigen(erzwingen) { if (!S) return; if (zug) { kartenMarkieren(); return; }
  const l = kartenListe(), key = l.join(',') + '|' + S.pool.map((a) => tlv(a) + (istEvo(a) ? 'e' : '')).join('');
  const reihe = $('kartenreihe');
  if (key !== kartenAlt || erzwingen || !reihe.children.length) { kartenAlt = key;
    reihe.innerHTML = l.map((k) => { const [art, id] = k.split(':');
      if (art === 't') { const t = TUERME[id], lv = tlv(id), evo = istEvo(id);
        return `<button class="kampfkarte kk-t${S.bauWahl === id ? ' gewaehlt' : ''}" data-k="${k}" aria-label="${esc(t.n)}, ${L('Stufe')} ${lv}, ${kosten(id)} ${L('Strom')}">
          <span class="kk-fuell"></span><span class="kk-bild">${svg('turm_' + id, 40)}</span><i class="kk-art">${ART_TURM}</i>
          <span class="kk-sterne${evo ? ' evo' : ''}">${evo ? '<b>EVO</b>' : KSTERN.repeat(lv)}</span><span class="kk-kosten">${svg('sym_strom', 11)}${kosten(id)}</span></button>`; }
      const z = ZAUBER[id];
      return `<button class="kampfkarte kk-z" data-k="${k}" aria-label="${L('Zauber')} ${esc(z.n)}, ${z.strom} ${L('Strom')}">
        <span class="kk-fuell"></span><span class="kk-bild kk-zauber">${zauberSvg(id, 30)}</span><i class="kk-art">${ART_ZAUBER}</i>
        <span class="kk-cd"></span><span class="kk-kosten">${svg('sym_strom', 11)}${z.strom}</span></button>`; }).join('');
    reihe.classList.toggle('viele', l.length > 6);
    for (const b of reihe.children) {
      const k = b.dataset.k;
      b.addEventListener('pointerdown', (e) => zugStart(e, k.slice(2), k[0] === 'z'));
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !zug) kartenInfo(k, b); });
      b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') kartenInfoWeg(); });
      b.addEventListener('contextmenu', (e) => e.preventDefault()); } }
  kartenAktualisieren(); bauTipp(); }
/* Kosten-Fortschritt (füllt sich von unten) und Abklingzeit, mehrmals pro Sekunde */
function kartenAktualisieren() { if (!S) return;
  for (const b of $('kartenreihe').children) { const [art, id] = b.dataset.k.split(':');
    const preis = art === 't' ? kosten(id) : ZAUBER[id].strom, q = Math.max(0, Math.min(1, S.strom / preis));
    const cd = art === 'z' ? Math.max(0, S.zcd[id] || 0) : 0, bereit = q >= 1 && cd <= 0;
    b.style.setProperty('--q', bereit ? 1 : cd > 0 ? 1 - cd / ZAUBER[id].cd : q);
    b.classList.toggle('zu-teuer', !bereit); b.classList.toggle('abklingen', cd > 0);
    b.classList.toggle('zielt', art === 'z' && S.zielZauber === id);
    if (art === 'z') b.querySelector('.kk-cd').textContent = cd > 0 ? Math.ceil(cd) : ''; } }
function kartenMarkieren() { for (const b of $('kartenreihe').children) b.classList.toggle('gewaehlt', !!S && b.dataset.k === 't:' + S.bauWahl); kartenAktualisieren(); }
/* Info zur Karte, ohne sie zu spielen */
function kartenInfo(k, b) { const [art, id] = k.split(':'), el = $('karten-info');
  if (art === 't') el.innerHTML = turmDaten(id);
  else { const z = ZAUBER[id], cd = Math.ceil(S.zcd[id] || 0);
    el.innerHTML = `<b>${esc(z.n)}</b> <span class="etikett">${L('ZAUBER')} | ${z.strom} ${L('STROM')} | ${z.cd} s</span> ${esc(z.t)}${cd > 0 ? '<br>' + L('Bereit in {n} s.', { n: cd }) : ''}`; }
  el.hidden = false; const r = b.getBoundingClientRect(), p = $('s-unten').getBoundingClientRect();
  el.style.setProperty('--x', Math.max(8, Math.min(p.width - el.offsetWidth - 8, r.left - p.left + r.width / 2 - el.offsetWidth / 2)) + 'px'); }
function kartenInfoWeg() { $('karten-info').hidden = true; }

/* ---------- Mauer-HP, Strom-Segmente, Spezialfähigkeit ---------- */
let panelAlt = '';
function panelAnzeigen() { if (!S) return;
  const q = Math.max(0, Math.min(1, S.hp / S.hpMax)), hp = Math.max(0, Math.ceil(S.hp));
  $('hp-i').style.width = q * 100 + '%'; $('mauer-hp').classList.toggle('knapp', q <= 0.35); $('mauer-hp').classList.toggle('schild', S.held.schild > 0);
  $('s-hp').textContent = hp + ' / ' + Math.round(S.hpMax); $('mauer-hp').setAttribute('aria-valuenow', hp); $('mauer-hp').setAttribute('aria-valuemax', Math.round(S.hpMax));
  const m = stromMax(), voll = Math.floor(S.strom), teil = S.strom - voll, key = m + ':' + voll;
  $('strom-zahl').textContent = voll; $('strom-gross').classList.toggle('voll', S.strom >= m);
  const seg = $('strom-seg');
  if (key !== panelAlt || seg.children.length !== m) { panelAlt = key; seg.style.setProperty('--n', m);
    seg.innerHTML = Array.from({ length: m }, (_, i) => `<i class="${i < voll ? 'an' : ''}"></i>`).join(''); }
  const lauf = seg.children[voll]; if (lauf) lauf.style.setProperty('--t', S.laeuft ? teil : 0);
  seg.classList.toggle('laedt', S.laeuft && S.strom < m); }
/* LEVEL-UP-Sprechblase über dem Helden */
function levelupZeigen() { const b = $('levelup'), n = S && !S.ende ? S.aufstiege : 0;
  if (b.hidden !== !n) b.hidden = !n; if (!n) return;
  const z = $('levelup-n'); z.hidden = n < 2; z.textContent = n;
  b.style.left = (cv.offsetLeft + FX + HELD_X * Z) + 'px'; b.style.top = (cv.offsetTop + FY + (WAND + 0.42) * Z) + 'px'; }
$('levelup').onclick = () => { ton('klick'); aufstiegZeigen(); };

/* ---------- Boss-Ankündigung: großes Banner mit trockener Warnung ---------- */
const BOSS_WARNUNG = {
  speicherleck: 'Belegt Speicher. Gibt nichts zurück.', schleife: 'Kommt immer wieder. Und wieder.', bluescreen: 'Bitte nicht neu starten. Zu spät.',
  kernel: 'Der Kern des Problems. Wörtlich.' };
let bossZeit = null;
function bossBanner(id, levelboss) { if (window.BALANCE_LAEUFT) return; const b = $('boss-banner');
  b.querySelector('small').textContent = levelboss ? L('LEVEL-BOSS') : L('BOSS'); $('boss-name').textContent = GEGNER[id].n; $('boss-warnung').textContent = L(BOSS_WARNUNG[id] || 'Wird ungemütlich.');
  b.hidden = false; b.classList.remove('an'); void b.offsetWidth; b.classList.add('an');
  if (!reduziert) S.wackel = Math.max(S.wackel, 0.45);
  clearTimeout(bossZeit); bossZeit = setTimeout(() => { b.hidden = true; }, 2600); }

/* kurzer Strom-Hinweis am Feld, solange eine zu teure Karte gewählt oder gezogen wird */
function stromKurz(preis) { const fehlt = preis - S.strom; if (fehlt <= 0) return '';
  if (preis > stromMax()) return L('Zu teuer'); return S.laeuft ? L('Strom in {n} s', { n: Math.ceil(fehlt / stromRate()) }) : L('Strom lädt in der Welle'); }
function kostenHinweisZeichnen() { if (!S || !S.hover || !S.bauWahl) return; const t = stromKurz(kosten(S.bauWahl)); if (!t) return;
  const h = S.hover, gr = Math.round(Z * 0.27); g.font = '700 ' + gr + 'px ' + '"JetBrains Mono", Consolas, monospace'; const bw = g.measureText(t).width + Z * 0.4;
  const x = Math.max(bw / 2 + 2, Math.min(W * Z - bw / 2 - 2, (h.x + 0.5) * Z)), y = Math.max(Z * 0.5, h.y * Z - Z * 0.2);
  rr(g, x - bw / 2, y - gr - 6, bw, gr + 12, 8, 'rgba(28,46,74,.92)'); text(t, x, y, gr, '#F7C948', true); }

/* ---------- kompakte Schadenszahlen: 56K, 1,2M ---------- */
function zahlKurz(n) { const k = SPRACHE === 'en' ? '.' : ',';
  if (n >= 1e6) return (Math.round(n / 1e5) / 10).toString().replace('.', k) + 'M';
  if (n >= 1e4) return Math.round(n / 1e3) + 'K';
  if (n >= 1e3) return (Math.round(n / 100) / 10).toString().replace('.', k) + 'K';
  return n >= 10 ? String(Math.round(n)) : (Math.round(n * 10) / 10).toString().replace('.', k); }
