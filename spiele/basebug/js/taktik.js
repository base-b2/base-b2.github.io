/* BaseBug | Taktik im Level: Startwahl und gezogene Türme, Zauber, Wiederbeleben, Wellenvorschau,
   Turm-Kombinationen und die Schadensauswertung am Levelende. Wird nach kampf.js geladen. */
'use strict';

/* ---------- Startwahl: 1 aus 3 zufälligen Türmen ---------- */
function startwahlZeigen() {
  if (!S || window.BALANCE_LAEUFT) return; geistAufraeumen();
  const moeglich = Object.keys(TUERME).filter(turmMoeglich), angebot = [];
  while (angebot.length < ZIEHEN.start && moeglich.length) angebot.push(moeglich.splice(Math.random() * moeglich.length | 0, 1)[0]);
  if (angebot.length <= 1) { S.pool = angebot; leisteZeigen(); return; }
  const w = $('wahl'); w.innerHTML = '';
  $('wahl-et').textContent = 'LEVELSTART | ERSTER TURM'; $('wahl-h').textContent = 'Womit fängst du an?';
  for (const a of angebot) { const t = TUERME[a], b = document.createElement('button'), wt = a === 'mine' ? null : turmWerte({ a });
    b.className = 'karte-wahl s0';
    b.innerHTML = `<span class="karte-bild">${svg('turm_' + a, 40)}</span><span class="karte-text"><span class="seltenheit">TURM | ${kosten(a)} STROM</span><b>${t.n}</b><span>${t.info}</span>` +
      `<span class="stapel">${wt ? 'Atk. ' + wt.atk.toFixed(0) + ' | Rate ' + wt.rate.toFixed(1) + '/s | Reichw. ' + wt.rw.toFixed(1) : '+' + zk(generatorLeistung()) + ' Strom/s'}</span></span>`;
    b.onclick = () => { S.pool = [a]; $('ov-wahl').hidden = true; $('wahl-spaeter').hidden = false; ton('klick'); leisteZeigen(); tutorial('ziehen'); anzeige(); };
    w.appendChild(b); }
  $('wahl-spaeter').hidden = true; malen(w); $('ov-wahl').hidden = false;
}

/* ---------- Zauber ---------- */
const ZAUBER_BILD = {
  druckwelle: '<path d="M3 17c3-4 6-4 9 0s6 4 9 0"/><path d="M3 11c3-4 6-4 9 0s6 4 9 0"/><path d="M12 3v4M9 5l3-3 3 3"/>',
  feuerwelle: '<path d="M3 20c3-3 6-3 9 0s6 3 9 0"/><path d="M12 3c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1.5-3 1.5-5 1.5 1 2.5 2 2.5 3"/>',
  brandherd: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 2 3 4"/><circle cx="12" cy="21" r="1"/>',
  overclock: '<circle cx="12" cy="13" r="8"/><path d="M12 13l4-4"/><path d="M9 2h6"/>',
  gc: '<path d="M4 7h16"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/><path d="M10 11v6M14 11v6"/>',
  ping: '<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
};
const zauberSvg = (id, px = 22) => `<svg width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ZAUBER_BILD[id] || ''}</svg>`;
let zauberAlt = '';
function zauberLeiste() { if (!S) return; const l = $('zauberleiste');
  const k = S.zauber.map((id) => id + ':' + Math.ceil(S.zcd[id] || 0) + ':' + (S.strom >= ZAUBER[id].strom ? 1 : 0)).join('|') + S.ende + (S.zielZauber || '');
  if (k === zauberAlt) return; zauberAlt = k;
  /* die Leiste ist immer da (auch ohne Zauber), freie Plätze zeigen „+ Zauber“ */
  if (l.hidden) { l.hidden = false; setTimeout(groesse, 0); }
  l.innerHTML = S.zauber.map((id) => { const z = ZAUBER[id], cd = S.zcd[id] || 0, bereit = cd <= 0 && S.strom >= z.strom, zielt = S.zielZauber === id;
    return `<button class="zauber${bereit ? ' bereit' : ''}${zielt ? ' zielt' : ''}" data-z="${id}" title="${z.n}: ${z.t}" aria-pressed="${zielt}" aria-label="Zauber ${z.n}, ${z.strom} Strom" ${bereit || zielt ? '' : 'disabled'}>${zauberSvg(id)}<span>${zielt ? 'Ziel tippen' : z.n}</span><i class="z-kosten">${svg('sym_strom', 11)}${z.strom}</i>${cd > 0 ? `<i class="z-cd">${Math.ceil(cd)}</i>` : ''}</button>`; }).join('') +
    Array.from({ length: Math.max(0, ZIEHEN.maxZauber - S.zauber.length) }, () => '<button class="zauber leer" disabled title="Freier Platz: Zauber kommen als Aufstiegskarten"><span class="plus">+</span><span>Zauber</span></button>').join('');
  for (const b of l.querySelectorAll('[data-z]')) b.onclick = () => zauberWaehlen(b.dataset.z); }
/* vorderster Bug (am weitesten unten) */
const vordersterBug = () => S.bugs.filter((b) => b.hp > 0 && !b.unten && !b.tarn && b.id !== 'ente').sort((a, c) => c.y - a.y)[0];
const zauberBereit = (id) => S && !S.ende && S.zauber.includes(id) && (S.zcd[id] || 0) <= 0 && S.strom >= ZAUBER[id].strom;
/* Zauber antippen: Ziel-Zauber gehen in den Zielmodus (nochmal antippen bricht ab), alle anderen wirken sofort */
function zauberWaehlen(id) { if (!S) return;
  if (S.zielZauber === id) { S.zielZauber = null; S.zielHover = null; zauberAlt = ''; zauberLeiste(); return; }
  if (!zauberBereit(id)) return;
  if (ZAUBER[id].ziel) { S.zielZauber = id; blattZu(); S.effekte.push({ t: 1.2, art: 'ansage', text: 'Ziel auf dem Feld antippen', hell: true }); ton('klick'); zauberAlt = ''; zauberLeiste(); return; }
  zauberWirken(id); }
/* Ziel-Zauber auf ein Feld setzen (vom Spielfeld aus aufgerufen) */
function zauberZiel(x, y) { const id = S.zielZauber; S.zielZauber = null; S.zielHover = null;
  if (y < 0 || y > WAND) { zauberAlt = ''; zauberLeiste(); return; } zauberWirken(id, { x, y }); }
function zauberWirken(id, pos) {
  const z = ZAUBER[id]; if (!zauberBereit(id)) return;
  if (!pos && z.ziel) { const v = vordersterBug(); if (!v) return; pos = { x: v.x, y: v.y }; } /* ohne Ziel (z. B. Balance-Test): vorderster Bug */
  if (!z.ziel && !z.welle && id !== 'overclock' && !vordersterBug()) { S.effekte.push({ x: 4.5, y: 11, t: 0.9, art: 'text', text: 'Keine Bugs in Sicht' }); return; }
  S.strom -= z.strom; S.zcd[id] = z.cd; stat('zauber'); stat('zauber_' + id); ton('faehig'); vib(40);
  const L = S.info.L, staerke = 30 * Math.pow(WACHS.gegnerHpLevel, L - 1) * GEGNER_HP_MULT;
  /* Wellen rollen vom Helden (unten) bis zum Spawn (oben) und treffen jeden Bug einmal */
  if (z.welle) S.wellenZ.push({ art: id, y: WAND, v: 8, ge: new Set(), atk: staerke * 1.2 });
  if (id === 'brandherd') { for (let i = 0; i < 5; i++) { const w = i * 1.26; S.feuer.push({ x: pos.x + (i ? Math.cos(w) * 0.55 : 0), y: pos.y + (i ? Math.sin(w) * 0.55 : 0), t: 6, atk: staerke * 0.5, r: 0.6, q: 'zauber' }); } }
  if (id === 'overclock') S.overclock = 8;
  if (id === 'gc') { for (const b of S.bugs) if (!b.unten && Math.hypot(b.x - pos.x, b.y - pos.y) < z.r) schaden(b, b.max * (GEGNER[b.id].boss ? 0.08 : 0.25), 'zauber');
    S.effekte.push({ x: pos.x, y: pos.y, t: 0.7, art: 'boom', r: z.r }); partikel(pos.x, pos.y, 22, F.akzent, 4); S.wackel = 0.3; }
  if (id === 'ping') S.ping = 6;
  S.effekte.push({ t: 1.2, art: 'ansage', text: z.n + '!', hell: true });
  if (Object.keys(ZAUBER).every((k) => SP.stat['zauber_' + k])) erfolg('allezauber');
  zauberAlt = ''; zauberLeiste(); anzeige(); }
/* Wellen-Zauber bewegen und wirken lassen. Druckwelle: kleine Bugs 3 Felder zurück, normale 2, große und Bosse 1. */
function zauberWellen(dt) {
  for (const w of S.wellenZ) { w.y -= w.v * dt;
    for (const b of S.bugs) { if (b.hp <= 0 || w.ge.has(b) || b.y < w.y) continue; w.ge.add(b);
      if (w.art === 'druckwelle') { const gross = GEGNER[b.id].boss || b.gr >= 0.42, klein = b.gr < 0.33; zurueckSchieben(b, gross ? 1 : klein ? 3 : 2); b.stop = Math.max(b.stop, 0.5); }
      if (w.art === 'feuerwelle') { schaden(b, w.atk, 'zauber'); b.gift = Math.max(b.gift, w.atk * 0.25); b.giftT = 3; b.giftQ = 'zauber'; b.brennt = 3; } } }
  S.wellenZ = S.wellenZ.filter((w) => w.y > -1.5); }
function wellenZeichnen() { if (!S || !S.wellenZ.length) return;
  for (const w of S.wellenZ) { const y = w.y * Z, h = Z * 0.7, gr = g.createLinearGradient(0, y - h, 0, y + h * 0.4), feuer = w.art === 'feuerwelle';
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, feuer ? 'rgba(242,158,76,.75)' : 'rgba(127,227,255,.7)'); gr.addColorStop(1, feuer ? 'rgba(224,86,107,.9)' : 'rgba(76,141,242,.85)');
    g.fillStyle = gr; g.fillRect(0, y - h, W * Z, h * 1.4);
    g.strokeStyle = feuer ? '#F7C948' : '#fff'; g.lineWidth = 2; g.beginPath();
    for (let x = 0; x <= W * Z; x += Z / 4) g.lineTo(x, y + Math.sin(x / Z * 3 + S.t * 10) * Z * 0.06); g.stroke(); } }
/* Zielvorschau für Ziel-Zauber (Maus) */
function zielZeichnen() { if (!S || !S.zielZauber) return; const z = ZAUBER[S.zielZauber], h = S.zielHover;
  g.globalAlpha = 0.12 + 0.06 * Math.sin(S.t * 6); g.fillStyle = F.akzent; g.fillRect(0, 0, W * Z, WAND * Z); g.globalAlpha = 1;
  if (h) { g.globalAlpha = 0.25; kreis(g, h.x * Z, h.y * Z, z.r * Z, z === ZAUBER.brandherd ? GP.orange : GP.violett); g.globalAlpha = 1;
    g.strokeStyle = '#fff'; g.setLineDash([5, 4]); g.lineWidth = 2; g.beginPath(); g.arc(h.x * Z, h.y * Z, z.r * Z, 0, 7); g.stroke(); g.setLineDash([]); } }/* Bugs ein Stück zurück auf ihrem Weg (Flieger nach oben) */
function zurueckSchieben(b, s) {
  if (!b.pfad) { b.y = Math.max(-0.5, b.y - s); return; }
  for (let n = 0; s > 0 && n < 12; n++) { if (b.wi <= 1) { b.y = Math.max(-0.5, b.y - s); return; } const p = b.pfad[b.wi - 1];
    const tx = p[0] + 0.5 + b.off, ty = p[1] + 0.5 + b.off * 0.6, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
    if (d <= s) { b.x = tx; b.y = ty; s -= d; b.wi--; } else { b.x += dx / d * s; b.y += dy / d * s; s = 0; } } }
/* jeden Spielschritt: Abklingzeiten und Zauberwirkungen herunterzählen */
function taktikSchritt(dt) {
  for (const id in S.zcd) if (S.zcd[id] > 0) S.zcd[id] -= dt;
  if (S.overclock > 0) S.overclock -= dt; if (S.ping > 0) S.ping -= dt; zauberWellen(dt); }

/* ---------- Turm-Kombinationen ---------- */
const kombi = (id) => !!(S && S.kombis && S.kombis.has(id));
function kombisPruefen() { if (!S) return; nachbarPruefen(); const da = new Set([...S.tuerme.values()].map((t) => t.a)), neu = new Set();
  for (const id in KOMBIS) if (KOMBIS[id].a.every((a) => da.has(a))) neu.add(id);
  for (const id of neu) if (!S.kombis.has(id)) { S.effekte.push({ t: 1.8, art: 'ansage', text: 'Kombi: ' + KOMBIS[id].n + '!', hell: true }); tutorial('kombi'); stat('kombi'); }
  S.kombis = neu; if (neu.size >= 3) erfolg('kombi3'); boniZeigen(); }
const kombiHtml = () => [...(S.kombis || [])].map((id) => `<span class="chip kombi-chip" title="${KOMBIS[id].t}"><b>${KOMBIS[id].n}</b><i>${KOMBIS[id].t}</i></span>`).join('');

/* ---------- Wiederbeleben: bis zu dreimal, der erste Versuch gratis ---------- */
const wiederMax = () => (S.info.endlos ? 1 : WIEDER.kosten.length);
function niederlage() {
  const n = S.wiederbelebt, kosten = WIEDER.kosten[n];
  if (window.BALANCE_LAEUFT || n >= wiederMax()) { S.ende = true; levelEnde(false); return; }
  S.wiederOffen = true; S.pause = true; geistAufraeumen(); tutorial('wieder');
  $('wieder-et').textContent = 'FIREWALL GEFALLEN | VERSUCH ' + (n + 1) + ' VON ' + wiederMax();
  $('wieder-p').textContent = 'Die Firewall kommt mit ' + Math.round(WIEDER.hp * 100) + ' % HP zurück, alle Bugs werden ' + WIEDER.zurueck + ' Felder zurückgeschoben und ' + WIEDER.betaeubt + ' s festgehalten.' +
    (kosten ? ' Kostet ' + kosten + ' Bits, du hast ' + Math.floor(SP.bits).toLocaleString('de-DE') + '.' : ' Dieser Versuch ist gratis.');
  $('wieder-ja').innerHTML = kosten ? 'Wiederbeleben | ' + kosten + ' Bits' : 'Gratis wiederbeleben';
  $('wieder-ja').disabled = SP.bits < kosten;
  $('ov-wieder').hidden = false; }
$('wieder-ja').onclick = () => { const kosten = WIEDER.kosten[S.wiederbelebt]; if (kosten && !bitsWeg(kosten)) return;
  S.wiederbelebt++; S.wiederOffen = false; S.pause = false; $('ov-wieder').hidden = true; stat('wiederbelebt');
  S.hp = Math.round(S.hpMax * WIEDER.hp);
  for (const b of S.bugs) { zurueckSchieben(b, WIEDER.zurueck); b.stop = Math.max(b.stop, WIEDER.betaeubt); b.beiss = 0; }
  S.effekte.push({ t: 1.6, art: 'ansage', text: 'Neustart der Firewall!', hell: true }); S.effekte.push({ t: 0.6, art: 'licht' });
  partikel(4.5, WAND, 30, F.erfolg, 4); ton('sieg'); speichern(); anzeige(); };
$('wieder-nein').onclick = () => { $('ov-wieder').hidden = true; S.wiederOffen = false; S.pause = false; S.ende = true; levelEnde(false); };

/* ---------- Wellenvorschau ---------- */
let vorschauAlt = '';
function vorschauZeigen() { if (!S) return; const el = $('welle-vorschau');
  const w = S.laeuft ? S.welle + 1 : S.welle;
  if (S.ende || istFinale(S.welle) && S.laeuft || w > S.info.wellen) { if (vorschauAlt !== '-') { el.innerHTML = ''; vorschauAlt = '-'; } return; }
  const k = w + ':' + S.laeuft; if (k === vorschauAlt) return; vorschauAlt = k;
  const n = {}; for (const a of wellenListe(w)) { const id = a.replace('LB:', ''); n[id] = (n[id] || 0) + 1; }
  const lb = wellenListe(w).find((a) => a.startsWith('LB:'));
  el.innerHTML = `<span class="etikett">${S.laeuft ? 'DANACH' : 'NÄCHSTE'} | WELLE ${w}${istFinale(w) ? ' | FINALE' : ''}</span>${wetterChip(w)}` +
    Object.entries(n).filter(([id]) => id !== 'ente').map(([id, z]) => `<span class="v-bug${GEGNER[id].boss ? ' boss' : ''}${lb && lb === 'LB:' + id ? ' lb' : ''}" title="${GEGNER[id].n}">${cvs('gegner:' + id, 18)}<b>${z}</b></span>`).join('');
  malen(el); }

/* ---------- Schadensauswertung am Levelende ---------- */
function schadenHtml() { const l = Object.entries(S.dmg || {}).filter(([, d]) => d >= 1).sort((a, b) => b[1] - a[1]); if (!l.length) return '';
  const max = l[0][1], summe = l.reduce((s, [, d]) => s + d, 0);
  const name = (k) => TUERME[k] ? TUERME[k].n : k === 'held' ? HELDEN[S.held.id].n : k === 'zauber' ? 'Zauber' : k === 'festung' ? 'Stromzaun' : 'Sonstiges';
  const bild = (k) => TUERME[k] ? svg('turm_' + k, 20) : k === 'held' ? svg('held_' + S.held.id, 20) : k === 'zauber' ? zauberSvg('ping', 18) : svg('sym_hp', 18);
  return `<span class="beute-titel etikett">SCHADEN JE QUELLE</span><span class="schaden-liste">${l.slice(0, 7).map(([k, d]) => `<span class="s-zeile"><span class="s-bild">${bild(k)}</span><span class="s-name">${name(k)}</span><span class="s-balken"><i style="width:${Math.max(3, d / max * 100)}%"></i></span><b>${Math.round(d / summe * 100)} %</b></span>`).join('')}</span>`; }
