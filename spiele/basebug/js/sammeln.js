/* BaseBug | Minispiel Binär, Quiz-Bonus vor einem Level, Helden-Talente und Sammelalbum mit Schnappschüssen. */
'use strict';

/* ---------- Minispiel Binär: 10 Runden, abwechselnd „Zahl einstellen“ und „Welche Zahl ist das?“ ---------- */
const BINAER = { versuche: 3, runden: 10, zeit: 60, bitsJeRichtig: 3, datenAb: 8, datenPlus: 5 };
function binaerPruefen() { if (SP.binaer.datum !== heute()) SP.binaer = { datum: heute(), versuche: 0, best: SP.binaer.best }; }
function binaerHtml() { binaerPruefen(); const rest = BINAER.versuche - SP.binaer.versuche;
  return `<div class="extra-karte gross"><b>${L('Binär')}</b><p>${L('Zehn Runden Binärzahlen: Bits antippen, bis die Zahl stimmt, oder die passende Dezimalzahl wählen. {s} Sekunden Zeit, je richtiger Antwort {b} Bits.', { s: BINAER.zeit, b: BINAER.bitsJeRichtig })}</p>
    <p>${L('Noch {r} von {m} Versuchen heute. Bestwert: {b}.', { r: rest, m: BINAER.versuche, b: SP.binaer.best })}</p>
    <button class="knopf" data-akt="binaer" ${rest > 0 ? '' : 'disabled'}>${rest > 0 ? L('Spielen') : L('Morgen wieder')}</button>
    ${window.PRESENTER_AKTIV ? `<button class="knopf2" data-akt="binaerklasse">${L('Klassenrunde ohne Zeitlimit')}</button>` : ''}</div>`; }
/* klasse = Präsentationsansicht: groß, ohne Zeitlimit, ohne Belohnung */
function binaerStarten(klasse) {
  if (!klasse) { binaerPruefen(); if (SP.binaer.versuche >= BINAER.versuche) return; SP.binaer.versuche++; speichern(); }
  const ov = document.createElement('div'); ov.className = 'ueberlagerung' + (klasse ? ' praesentation' : ''); document.body.appendChild(ov);
  let runde = 0, richtig = 0, zeit = BINAER.zeit, uhr = null, fertig = false;
  const stellen = () => (runde < 4 ? 4 : runde < 8 ? 5 : 6);
  const kopf = () => `<div class="etikett">${L('MINISPIEL | BINÄR')}</div><div class="mini-kopf"><span>${L('Runde')} <b>${runde + 1}/${BINAER.runden}</b></span><span>${L('Richtig')} <b>${richtig}</b></span>${klasse ? '' : `<span>${L('Zeit')} <b id="bin-z">${zeit}</b> s</span>`}</div>`;
  const ende = () => { if (fertig) return; fertig = true; clearInterval(uhr);
    if (klasse) { ov.querySelector('.karte').innerHTML = `<div class="etikett">${L('KLASSENRUNDE')}</div><h2>${L('{n} von {m} richtig', { n: richtig, m: BINAER.runden })}</h2><button class="knopf" data-b="zu">${L('Schließen')}</button>`; }
    else { const bits = richtig * BINAER.bitsJeRichtig, rekord = richtig > SP.binaer.best; if (rekord) SP.binaer.best = richtig; stat('binaer'); bestenEintrag('binaer', richtig);
      if (bits) kisteDazu(L('Binär: {n} richtig', { n: richtig }), bits); if (richtig >= BINAER.datenAb) { datenAktualisieren(); SP.daten.n += BINAER.datenPlus; } passEP(richtig * 3); speichern();
      ov.querySelector('.karte').innerHTML = `<div class="etikett">${L('MINISPIEL | ERGEBNIS')}</div><h2>${L('{n} von {m} richtig', { n: richtig, m: BINAER.runden })}${rekord ? ' | ' + L('Rekord!') : ''}</h2>
        <p>${bits ? L('+{b} Bits liegen unter „Spielen“ zum Abholen bereit.', { b: bits }) : L('Diesmal keine Bits.')} ${richtig >= BINAER.datenAb ? L('Bonus: Datenvolumen +{n}.', { n: BINAER.datenPlus }) : L('Ab {n} richtigen Antworten gibt es Datenvolumen dazu.', { n: BINAER.datenAb })}</p>
        <button class="knopf" data-b="zu">${L('Zurück')}</button>`; }
    ov.querySelector('[data-b="zu"]').onclick = () => { ov.remove(); menueZeigen(); }; };
  const weiter = (ok) => { if (ok) { richtig++; ton('muenze'); } else ton('treffer'); runde++; if (runde >= BINAER.runden) ende(); else setTimeout(zeige, ok ? 350 : 900); };
  const zeige = () => { if (fertig) return; const n = stellen(), max = 2 ** n - 1, ziel = 1 + (Math.random() * max | 0);
    const k = ov.querySelector('.karte') || Object.assign(document.createElement('div'), { className: 'karte binaer' }); if (!k.isConnected) ov.appendChild(k);
    if (runde % 2 === 0) { /* Zahl einstellen */
      const bits = new Array(n).fill(0);
      k.innerHTML = kopf() + `<h2>${L('Stelle {z} ein', { z: ziel })}</h2><div class="bin-reihe">${bits.map((_, i) => `<button class="bin-bit" data-i="${i}"><b>0</b><small>${2 ** (n - 1 - i)}</small></button>`).join('')}</div>
        <p class="bin-summe">= <b id="bin-s">0</b></p><button class="knopf" data-b="ok">${L('Prüfen')}</button>`;
      const summe = () => bits.reduce((s, b, i) => s + b * 2 ** (n - 1 - i), 0);
      for (const b of k.querySelectorAll('.bin-bit')) b.onclick = () => { const i = +b.dataset.i; bits[i] ^= 1; b.classList.toggle('an', !!bits[i]); b.querySelector('b').textContent = bits[i]; k.querySelector('#bin-s').textContent = summe(); ton('klick'); };
      k.querySelector('[data-b="ok"]').onclick = () => { const ok = summe() === ziel; k.querySelector('.bin-summe').classList.add(ok ? 'richtig' : 'falsch'); weiter(ok); };
    } else { /* Dezimalzahl wählen */
      const opts = new Set([ziel]); while (opts.size < 4) { const x = Math.max(1, Math.min(max, ziel + ((Math.random() * 9 | 0) - 4) || 1)); opts.add(x); if (opts.size < 4 && Math.random() < 0.3) opts.add(1 + (Math.random() * max | 0)); }
      const liste = [...opts].slice(0, 4).sort(() => Math.random() - 0.5);
      k.innerHTML = kopf() + `<h2>${L('Welche Zahl ist das?')}</h2><p class="bin-zahl">${ziel.toString(2).padStart(n, '0')}</p><div class="quiz-wahl">${liste.map((x) => `<button class="knopf2" data-x="${x}">${x}</button>`).join('')}</div>`;
      for (const b of k.querySelectorAll('[data-x]')) b.onclick = () => { const ok = +b.dataset.x === ziel; b.classList.add(ok ? 'richtig' : 'falsch');
        if (!ok) k.querySelector(`[data-x="${ziel}"]`).classList.add('richtig'); for (const x of k.querySelectorAll('[data-x]')) x.disabled = true; weiter(ok); }; } };
  ov.innerHTML = '<div class="karte binaer"></div>'; zeige();
  if (!klasse) uhr = setInterval(() => { zeit--; const z = ov.querySelector('#bin-z'); if (z) z.textContent = zeit; if (zeit <= 0) ende(); }, 1000); }

/* ---------- Quiz-Bonus vor einem Level: eine Frage, richtig = +2 Start-Strom ---------- */
const QUIZ_BONUS = { strom: 2, ab: 3 };
const QUIZ = [
  { de: ['Wie viele Bits hat ein Byte?', '8', '10', '16'], en: ['How many bits are in a byte?', '8', '10', '16'] },
  { de: ['Was ist 1011 als Dezimalzahl?', '11', '13', '9'], en: ['What is 1011 in decimal?', '11', '13', '9'] },
  { de: ['Was macht Strg + Z?', 'Rückgängig', 'Speichern', 'Kopieren'], en: ['What does Ctrl + Z do?', 'Undo', 'Save', 'Copy'] },
  { de: ['Was war der „erste echte Bug“ 1947?', 'Eine Motte', 'Ein Käfer', 'Eine Spinne'], en: ['What was the "first actual bug" in 1947?', 'A moth', 'A beetle', 'A spider'] },
  { de: ['Wem erklärt man beim Gummienten-Debugging den Code?', 'Einer Gummiente', 'Dem Chef', 'Dem Compiler'], en: ['Who do you explain your code to in rubber duck debugging?', 'A rubber duck', 'Your boss', 'The compiler'] },
  { de: ['Welches Konto hat unter Linux alle Rechte?', 'root', 'admin', 'guest'], en: ['Which account has all permissions on Linux?', 'root', 'admin', 'guest'] },
  { de: ['Was ist ein Cache?', 'Ein schneller Zwischenspeicher', 'Ein Virus', 'Ein Kabel'], en: ['What is a cache?', 'Fast temporary storage', 'A virus', 'A cable'] },
  { de: ['Was verbreitet sich selbstständig über Netzwerke?', 'Ein Wurm', 'Ein Pixel', 'Ein Router'], en: ['What spreads across networks on its own?', 'A worm', 'A pixel', 'A router'] },
  { de: ['Was übersetzt Quelltext in Maschinencode?', 'Ein Compiler', 'Eine Firewall', 'Ein Server'], en: ['What translates source code into machine code?', 'A compiler', 'A firewall', 'A server'] },
  { de: ['Was prüft eine Firewall?', 'Den Datenverkehr', 'Die Bildschirmhelligkeit', 'Den Akkustand'], en: ['What does a firewall check?', 'Network traffic', 'Screen brightness', 'Battery level'] },
  { de: ['Was ist ein Speicherleck?', 'Belegter Speicher wird nie freigegeben', 'Ein kaputtes Kabel', 'Ein voller Papierkorb'], en: ['What is a memory leak?', 'Memory that is never freed', 'A broken cable', 'A full recycle bin'] },
  { de: ['Wie viele Ziffern hat das Binärsystem?', '2', '8', '10'], en: ['How many digits does binary use?', '2', '8', '10'] },
  { de: ['Was ist die Cloud eigentlich?', 'Der Computer von jemand anderem', 'Ein Wetterdienst', 'Ein Bildschirmschoner'], en: ['What is the cloud, really?', 'Someone else\'s computer', 'A weather service', 'A screensaver'] },
  { de: ['Was zeigt Windows nach einem schweren Systemfehler?', 'Einen Bluescreen', 'Einen Greenscreen', 'Ein Feuerwerk'], en: ['What does Windows show after a critical system error?', 'A bluescreen', 'A greenscreen', 'Fireworks'] },
  { de: ['Was ist ein Hotfix?', 'Eine schnelle Fehlerkorrektur', 'Ein heißer Prozessor', 'Ein Kaffeerezept'], en: ['What is a hotfix?', 'A quick bug fix', 'A hot processor', 'A coffee recipe'] },
  { de: ['Was misst Ping?', 'Die Antwortzeit im Netzwerk', 'Die Lautstärke', 'Die Akkulaufzeit'], en: ['What does ping measure?', 'Network response time', 'Volume', 'Battery life'] },
  { de: ['Was ist 2 hoch 10?', '1.024', '1.000', '2.048'], en: ['What is 2 to the power of 10?', '1,024', '1,000', '2,048'] },
  { de: ['Was gibt das erste Programm vieler Leute aus?', 'Hallo Welt', 'Tschüss Welt', '404'], en: ['What does many people\'s first program print?', 'Hello World', 'Goodbye World', '404'] },
  { de: ['Was macht ein Garbage Collector?', 'Gibt ungenutzten Speicher frei', 'Leert den Papierkorb im Büro', 'Löscht alle Dateien'], en: ['What does a garbage collector do?', 'Frees unused memory', 'Empties the office bin', 'Deletes all files'] },
  { de: ['Was ist eine Endlosschleife?', 'Eine Schleife ohne Ende', 'Ein langes Kabel', 'Ein Spielmodus'], en: ['What is an infinite loop?', 'A loop that never ends', 'A long cable', 'A game mode'] },
  { de: ['Was ist ein Pixel?', 'Ein einzelner Bildpunkt', 'Ein kleiner Bug', 'Eine Taste'], en: ['What is a pixel?', 'A single picture element', 'A small bug', 'A key'] },
  { de: ['Was leitet Daten zwischen Netzwerken weiter?', 'Ein Router', 'Ein Drucker', 'Eine Maus'], en: ['What forwards data between networks?', 'A router', 'A printer', 'A mouse'] },
];
let quizLetzte = -1;
function quizVorLevel(info) {
  if (window.PRESENTER_AKTIV || SP.konto.st < QUIZ_BONUS.ab) { levelStarten(info); return; }
  let i; do { i = Math.random() * QUIZ.length | 0; } while (i === quizLetzte && QUIZ.length > 1); quizLetzte = i;
  quizZeigen(i, false, (ok) => { info.quiz = ok; levelStarten(info); }); }
/* gross = Präsentationsansicht mit „Lösung zeigen“ */
function quizZeigen(i, gross, fertig) {
  const q = QUIZ[i][SPRACHE] || QUIZ[i].de, opts = [1, 2, 3].sort(() => Math.random() - 0.5);
  const ov = document.createElement('div'); ov.className = 'ueberlagerung' + (gross ? ' praesentation' : ''); document.body.appendChild(ov);
  ov.innerHTML = `<div class="karte quiz"><div class="etikett">${gross ? L('QUIZ') : L('QUIZ-BONUS | +{n} START-STROM', { n: QUIZ_BONUS.strom })}</div><h2>${esc(q[0])}</h2>
    <div class="quiz-wahl">${opts.map((o) => `<button class="knopf2" data-o="${o}">${esc(q[o])}</button>`).join('')}</div>
    ${gross ? `<button class="knopf" data-q="loesung">${L('Lösung zeigen')}</button><button class="knopf2" data-q="neu">${L('Nächste Frage')}</button><button class="knopf2" data-q="zu">${L('Schließen')}</button>`
      : `<button class="knopf2" data-q="weg">${L('Überspringen')}</button>`}</div>`;
  const zeigeLoesung = () => { for (const b of ov.querySelectorAll('[data-o]')) { b.disabled = true; if (b.dataset.o === '1') b.classList.add('richtig'); } };
  for (const b of ov.querySelectorAll('[data-o]')) b.onclick = () => { const ok = b.dataset.o === '1'; if (!ok) b.classList.add('falsch'); zeigeLoesung(); ton(ok ? 'muenze' : 'treffer');
    if (gross) return; SP.quiz.gesamt++; if (ok) { SP.quiz.richtig++; passEP(5); } speichern();
    const t = document.createElement('p'); t.className = 'quiz-ergebnis ' + (ok ? 'richtig' : 'falsch'); t.textContent = ok ? L('Richtig! Du startest mit {n} Strom mehr.', { n: QUIZ_BONUS.strom }) : L('Leider falsch. Das Level startet ohne Bonus.');
    ov.querySelector('.quiz-wahl').after(t); setTimeout(() => { ov.remove(); fertig(ok); }, ok ? 1100 : 1700); };
  const k = (id) => ov.querySelector(`[data-q="${id}"]`);
  if (gross) { k('loesung').onclick = zeigeLoesung; k('neu').onclick = () => { ov.remove(); quizZeigen((i + 1) % QUIZ.length, true); }; k('zu').onclick = () => ov.remove(); }
  else k('weg').onclick = () => { ov.remove(); fertig(false); }; }

/* ---------- Helden-Talente: bei Heldenstufe 10, 20 und 30 je eine Wahl aus zwei (jederzeit umstellbar) ---------- */
const TALENTE = {
  10: { a: { n: 'Zielwasser', k: 'hatk', w: 10 }, b: { n: 'Schneller Finger', k: 'hrate', w: 10 } },
  20: { a: { n: 'Glückspilz', k: 'krit', w: 5 }, b: { n: 'Kurze Pause', k: 'cd', w: 15 } },
  30: { a: { n: 'Teamplayer', k: 'tatk', w: 8 }, b: { n: 'Dickes Fell', k: 'hpmax', w: 15 } },
};
function talentBoni(held, add) { const t = SP.talente[held] || {}, lv = SP.helden[held] || 0;
  for (const st in TALENTE) if (lv >= +st && t[st]) { const x = TALENTE[st][t[st]]; add(x.k, x.w); } }
function talenteHtml(id) { const lv = SP.helden[id] || 0, t = SP.talente[id] || {};
  return `<div class="etikett" style="margin-top:16px;text-align:left">${L('TALENTE')}</div><div class="talente">` + Object.entries(TALENTE).map(([st, p]) => {
    const frei = lv >= +st;
    return `<div class="talent-zeile${frei ? '' : ' gesperrt'}"><span class="orden">${st}</span>${['a', 'b'].map((w) => `<button class="talent${t[st] === w ? ' an' : ''}" data-akt="talent" data-wert="${id}:${st}:${w}" ${frei ? '' : 'disabled'} aria-pressed="${t[st] === w}">
      <b>${L(p[w].n)}</b><small>${bonusText(p[w].k, p[w].w)}</small></button>`).join('')}</div>`; }).join('') +
    `</div><p class="leer">${lv < 10 ? L('Talente gibt es ab Heldenstufe 10. Die Wahl lässt sich jederzeit kostenlos ändern.') : L('Die Wahl lässt sich jederzeit kostenlos ändern.')}</p>`; }
Object.assign(AKTION, {
  binaer: () => binaerStarten(false), binaerklasse: () => binaerStarten(true),
  talent: (w) => { const [h, st, x] = w.split(':'); if ((SP.helden[h] || 0) < +st) return; (SP.talente[h] = SP.talente[h] || {})[st] = x; ton('bau'); speichern(); menueZeigen(); },
  seite: (n, btn) => albumSeiteAbholen(+n, btn),
  foto: (id) => fotoGross(id),
});

/* ---------- Sammelalbum: Sticker (erster Sieg über eine Gegnerart), Seitenbonus und Schnappschüsse ---------- */
const ALBUM_SEITEN = [
  { n: 'Krabbelzeug', g: ['bug', 'kaefer', 'mini', 'wurm', 'ente'], bel: { bits: 200 } },
  { n: 'Spezialisten', g: ['motte', 'virus', 'schild', 'hotfix', 'phantom', 'glitch'], bel: { bits: 300, item: 1 } },
  { n: 'Chefetage', g: ['speicherleck', 'schleife', 'bluescreen', 'kernel'], bel: { bits: 500, item: 2 } },
];
/* Schnappschüsse: je Gegner zwei Selfies. Drop: 2 % (Bosse 15 %), spätestens nach 40 Siegen (Bosse 4) ohne Foto garantiert. */
const FOTO = { chance: 0.02, boss: 0.15, garantie: 40, garantieBoss: 4, paparazzi: 10 };
const FOTOS = {
  bug: [{ a: 'brille', de: 'Montag. Wieder in Produktion.', en: 'Monday. Back in production.' }, { a: 'hut', de: 'Seit 2009 als „wird nicht behoben“ markiert. Party!', en: 'Marked "won\'t fix" since 2009. Party!' }],
  kaefer: [{ a: 'kaffee', de: 'Erst mal Kaffee. Dann vielleicht laufen.', en: 'Coffee first. Walking later. Maybe.' }, { a: 'krone', de: 'König der Langsamkeit.', en: 'King of taking it slow.' }],
  motte: [{ a: 'brille', de: 'Historisch bedeutsam. Und gut gelaunt.', en: 'Historically significant. Also, cute.' }, { a: 'herz', de: 'Liebt Licht. Und Relais.', en: 'Loves lamps. And relays.' }],
  wurm: [{ a: 'hut', de: 'Grüße aus dem Netzwerk!', en: 'Greetings from your network!' }, { a: 'kopfhoerer', de: 'Kriecht nur mit Musik.', en: 'Only crawls with music on.' }],
  virus: [{ a: 'brille', de: 'Bitte an zehn Freunde weiterleiten.', en: 'Please forward to ten friends.' }, { a: 'herz', de: 'Ich bin ganz harmlos. Ehrlich.', en: 'I am totally harmless. Promise.' }],
  schild: [{ a: 'krone', de: 'Meine Firewall, mein Schloss.', en: 'My firewall, my castle.' }, { a: 'kaffee', de: 'Pause hinter dem Schild.', en: 'Break time behind the shield.' }],
  hotfix: [{ a: 'kaffee', de: 'Freitag, 17 Uhr. Schnell noch live.', en: 'Friday, 5 pm. Just one quick deploy.' }, { a: 'hut', de: 'Hält. Irgendwie.', en: 'Holds. Somehow.' }],
  phantom: [{ a: 'brille', de: 'Auf meinem Rechner läuft alles.', en: 'Works on my machine.' }, { a: 'herz', de: 'Dieses Foto gibt es gar nicht.', en: 'This photo does not exist.' }],
  glitch: [{ a: 'kopfhoerer', de: 'Kann ich nicht nachstellen.', en: 'Cannot reproduce.' }, { a: 'krone', de: 'Feature, kein Fehler.', en: 'It\'s a feature.' }],
  mini: [{ a: 'hut', de: 'Klein, aber im Team.', en: 'Small, but part of the team.' }, { a: 'herz', de: 'Hat sich selbst geteilt. Stolz.', en: 'Split itself. Very proud.' }],
  ente: [{ a: 'brille', de: 'Hört zu. Sagt nichts.', en: 'Listens. Says nothing.' }, { a: 'krone', de: 'Beste Debuggerin der Welt.', en: 'World\'s best debugger.' }],
  speicherleck: [{ a: 'kaffee', de: 'Noch ein Byte geht immer.', en: 'Always room for one more byte.' }, { a: 'hut', de: 'Wächst über sich hinaus.', en: 'Outgrowing everything.' }],
  schleife: [{ a: 'kopfhoerer', de: 'Dieses Lied läuft in Dauerschleife.', en: 'This song is on repeat. Forever.' }, { a: 'brille', de: 'Gleich zurück. Gleich zurück. Gleich ...', en: 'Be right back. Be right back. Be ...' }],
  bluescreen: [{ a: 'brille', de: 'Ein Problem ist aufgetreten: zu cool.', en: 'Your PC ran into a problem: too cool.' }, { a: 'kaffee', de: 'Neustart nach dem Kaffee.', en: 'Rebooting after coffee.' }],
  kernel: [{ a: 'krone', de: 'Wer hat mich kompiliert?', en: 'Who compiled me?' }, { a: 'kopfhoerer', de: 'Panik? Ich? Niemals.', en: 'Panic? Me? Never.' }],
};
const fotoIds = () => Object.keys(FOTOS).flatMap((g) => [g + '_0', g + '_1']);
/* nach jedem Sieg über einen Gegner aufgerufen (kampf.js) */
function fotoChance(b) {
  if (window.PRESENTER_AKTIV || !FOTOS[b.id]) return; const gg = GEGNER[b.id], offen = [0, 1].filter((i) => !SP.fotos[b.id + '_' + i]); if (!offen.length) return;
  const z = (SP.album[b.id] || 0) + 1, garantie = gg.boss ? FOTO.garantieBoss : FOTO.garantie;
  if (z >= garantie || Math.random() < (gg.boss ? FOTO.boss : FOTO.chance)) {
    const i = offen[Math.random() * offen.length | 0]; SP.fotos[b.id + '_' + i] = 1; SP.album[b.id] = 0;
    S.effekte.push({ x: b.x, y: b.y - 0.6, t: 1.6, art: 'text', text: L('Schnappschuss!') }); ton('drop');
    if (Object.keys(SP.fotos).length >= FOTO.paparazzi) erfolg('paparazzi'); }
  else SP.album[b.id] = z; }
/* Selfie zeichnen: Hintergrund, Gegner leicht schräg, Accessoire, Selfie-Arm */
const FOTO_HG = ['#CFE8F5', '#F8E3C8', '#E2D8F5', '#D6EFD8', '#F5D3D8'];
function fotoMalen(x, id, s) {
  const [g, i] = id.split('_'), f = FOTOS[g][+i], gg = GEGNER[g], h = (g.length * 7 + +i * 3) % FOTO_HG.length;
  x.fillStyle = FOTO_HG[h]; x.fillRect(0, 0, s, s);
  x.fillStyle = 'rgba(255,255,255,.45)'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(s * ((k * 37 + h * 11) % 100) / 100, s * ((k * 53 + 20) % 100) / 100, s * 0.05, 0, 7); x.fill(); }
  x.save(); x.translate(s / 2, s * 0.55); x.rotate((+i ? 1 : -1) * 0.12);
  const gr = s * (gg.boss ? 0.62 : 0.55); bild(x, gg.bild, -gr / 2, -gr / 2, gr, false, null, GEGNER_FARBE[g]);
  /* Accessoire relativ zur Figur */
  const T = '#1C2E4A', w = gr;
  x.lineWidth = Math.max(2, s * 0.018); x.strokeStyle = T;
  if (f.a === 'brille') { x.fillStyle = T; for (const d of [-1, 1]) { x.beginPath(); x.roundRect(d * w * 0.2 - w * 0.13, -w * 0.12, w * 0.26, w * 0.15, w * 0.05); x.fill(); } x.beginPath(); x.moveTo(-w * 0.07, -w * 0.06); x.lineTo(w * 0.07, -w * 0.06); x.stroke(); }
  if (f.a === 'hut') { x.fillStyle = '#E0566B'; x.beginPath(); x.moveTo(-w * 0.16, -w * 0.42); x.lineTo(w * 0.16, -w * 0.42); x.lineTo(0, -w * 0.82); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#F7C948'; x.beginPath(); x.arc(0, -w * 0.84, w * 0.06, 0, 7); x.fill(); }
  if (f.a === 'krone') { x.fillStyle = '#F7C948'; x.beginPath(); x.moveTo(-w * 0.22, -w * 0.4); x.lineTo(-w * 0.24, -w * 0.66); x.lineTo(-w * 0.1, -w * 0.52); x.lineTo(0, -w * 0.7); x.lineTo(w * 0.1, -w * 0.52); x.lineTo(w * 0.24, -w * 0.66); x.lineTo(w * 0.22, -w * 0.4); x.closePath(); x.fill(); x.stroke(); }
  if (f.a === 'kopfhoerer') { x.lineWidth = s * 0.03; x.beginPath(); x.arc(0, -w * 0.1, w * 0.46, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); x.fillStyle = '#8E6CF2'; for (const d of [-1, 1]) { x.beginPath(); x.roundRect(d * w * 0.46 - w * 0.08, -w * 0.18, w * 0.16, w * 0.26, w * 0.06); x.fill(); } }
  if (f.a === 'kaffee') { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(w * 0.32, w * 0.05, w * 0.22, w * 0.26, w * 0.04); x.fill(); x.stroke(); x.fillStyle = '#8A5A3B'; x.fillRect(w * 0.35, w * 0.08, w * 0.16, w * 0.06); x.beginPath(); x.arc(w * 0.56, w * 0.18, w * 0.06, -1.4, 1.4); x.stroke(); }
  if (f.a === 'herz') { x.fillStyle = '#E0566B'; const hx = w * 0.42, hy = -w * 0.42, r = w * 0.09; x.beginPath(); x.moveTo(hx, hy + r * 1.6); x.bezierCurveTo(hx - r * 2.2, hy + r * 0.2, hx - r, hy - r * 1.4, hx, hy - r * 0.3); x.bezierCurveTo(hx + r, hy - r * 1.4, hx + r * 2.2, hy + r * 0.2, hx, hy + r * 1.6); x.fill(); }
  x.restore();
  /* Selfie-Arm unten rechts */
  x.strokeStyle = '#1C2E4A'; x.lineWidth = s * 0.035; x.lineCap = 'round'; x.beginPath(); x.moveTo(s * 0.62, s * 0.78); x.lineTo(s * 0.88, s * 0.97); x.stroke(); }
const fotoText = (id) => { const [g, i] = id.split('_'); return FOTOS[g][+i][SPRACHE] || FOTOS[g][+i].de; };
/* Album-Ansicht im Archiv */
function albumHtml() {
  const fotos = fotoIds(), hat = fotos.filter((id) => SP.fotos[id]).length;
  let s = `<p class="leer">${L('Ein Sticker kommt beim ersten Sieg über eine Gegnerart dazu. Volle Seiten bringen einen Bonus.')}</p>`;
  ALBUM_SEITEN.forEach((p, n) => { const da = p.g.filter((g) => SP.gesehen.gegner[g]).length, voll = da === p.g.length, geholt = SP.seiten[n];
    s += `<div class="album-seite${voll ? ' voll' : ''}"><div class="album-kopf"><b>${L(p.n)}</b><span class="etikett">${da} / ${p.g.length}</span></div><div class="sticker-raster">` +
      p.g.map((g) => SP.gesehen.gegner[g] ? `<span class="sticker" title="${esc(GEGNER[g].n)}">${cvs('gegner:' + g, 44)}<small>${esc(GEGNER[g].n)}</small></span>` : `<span class="sticker leer">${cvs('gegner:' + g, 44, true)}<small>???</small></span>`).join('') +
      `</div><div class="album-fuss"><span>${L('Seitenbonus')}: ${inhaltText(p.bel)}</span>${geholt ? '<span class="ok">✓</span>' : `<button class="knopf-klein" data-akt="seite" data-wert="${n}" ${voll ? '' : 'disabled'}>${L('Abholen')}</button>`}</div></div>`; });
  s += `<div class="etikett" style="margin-top:16px">${L('SCHNAPPSCHÜSSE | {a} VON {b}', { a: hat, b: fotos.length })}</div>
    <p class="leer">${L('Bugs machen gern Selfies. Manchmal lassen sie eins fallen, Bosse öfter. Spätestens nach {n} Siegen über eine Art ist ein Foto sicher (Bosse nach {b}).', { n: FOTO.garantie, b: FOTO.garantieBoss })}</p><div class="foto-raster">`;
  for (const id of fotos) { const da = SP.fotos[id];
    s += da ? `<button class="foto" data-akt="foto" data-wert="${id}"><canvas data-foto="${id}" width="200" height="200"></canvas><small>${esc(fotoText(id))}</small></button>`
      : `<span class="foto verdeckt"><canvas data-foto="${id}" data-blur="1" width="200" height="200"></canvas><small>???</small></span>`; }
  return s + '</div>'; }
function fotosMalen(root) { for (const c of root.querySelectorAll('canvas[data-foto]')) { const x = c.getContext('2d'); fotoMalen(x, c.dataset.foto, c.width); if (c.dataset.blur) c.classList.add('blur'); } }
function albumSeiteAbholen(n, btn) { const p = ALBUM_SEITEN[n]; if (!p || SP.seiten[n] || !p.g.every((g) => SP.gesehen.gegner[g])) return;
  SP.seiten[n] = 1; const e = inhaltGeben(p.bel); ton('drop'); speichern(); flieg(btn.getBoundingClientRect(), e.bits, e.items); menueZeigen(); }
function fotoGross(id) { if (!SP.fotos[id] && !window.PRESENTER_AKTIV) return; const ov = document.createElement('div'); ov.className = 'ueberlagerung';
  ov.innerHTML = `<div class="karte foto-gross"><canvas width="560" height="560"></canvas><p>${esc(fotoText(id))}</p><button class="knopf">${L('Schließen')}</button></div>`;
  document.body.appendChild(ov); fotoMalen(ov.querySelector('canvas').getContext('2d'), id, 560); ov.querySelector('button').onclick = () => ov.remove(); }
