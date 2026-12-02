/* BaseBug | Spieldaten: alle Basiswerte an einer Stelle, damit sich das Balancing leicht anpassen lässt. */
'use strict';
const SPIEL = 'basebug';
/* Build-Version: bei jeder Änderung zusammen mit VERSION in sw.js hochzählen (sw.js basebug-v34 = Spiel v0.34) */
const SPIEL_VERSION = '0.34', SPIEL_STAND = '02.12.2026';
const MAXLV = 30;
const KAPITEL = [
  { n: 'Grünes Tal', k: 'k1' },
  { n: 'Silizium-Küste', k: 'k2' },
  { n: 'Datenberge', k: 'k3' },
];
/* Wachstum je Stufe (proportional, wie in vielen Spielen) */
const WACHS = {
  held: 1.10,        // Helden-Angriff je Heldenstufe
  turm: 1.35,        // Turm-Angriff je Turmstufe im Level
  gegnerHpLevel: 1.09, gegnerHpWelle: 1.07,
  gegnerAtkLevel: 1.06, gegnerAtkWelle: 1.04,
  item: 0.12,        // +12 % vom Grundwert je Ausrüstungsstufe
};
/* Karten neu ziehen beim Aufstieg: so oft gratis pro Level (plus Bonus aus der Spielerstufe),
   danach kostet es Bits, jedes Mal doppelt so viel: 25, 50, 100, 200 ... */
const NEU_ZIEHEN = { gratis: 2, bits: 25, faktor: 2 };
/* Länge der Wellen: Faktor auf die Zahl der Bugs je Welle (1 = ursprünglich, z. B. 7 bis 28 Bugs). */
const WELLEN_LAENGE = 1.5;
/* Bis zu diesem Level zeigt das Spielfeld vor der ersten Welle Einstiegshinweise */
const HINWEIS_BIS_LEVEL = 3;
/* Tempostufen (Knopf schaltet reihum, Tasten 1 bis 4). Vor der Veröffentlichung ggf. auf [1, 2, 3] zurück. */
const TEMPO_STUFEN = [1, 2, 5, 10];
const MAX_TEMPO = Math.max(...TEMPO_STUFEN);
/* Wellen je Level: start im ersten Level, +1 alle jeLevel Level, höchstens max.
   endStaerke: so stark wie früher Welle Nr. X ist die letzte Welle (das Wachstum verteilt sich auf alle Wellen). */
const WELLEN = { start: 12, jeLevel: 3, max: 20, endStaerke: 16 };
/* Grund-HP aller Gegner (nach dem Balance-Test vom 30.11.2026 von 1 auf 1,4 erhöht) */
const GEGNER_HP_MULT = 1.4;
const wellenZahl = (L) => Math.min(WELLEN.max, WELLEN.start + Math.floor((L - 1) / WELLEN.jeLevel));
/* Datenvolumen: Kontingent zum Spielen. Füllt sich langsam von selbst (1 Einheit alle minuten Minuten) bis max.
   Ein Level oder eine Herausforderung kostet kosten. Ein Aufstieg der Spielerstufe füllt es ganz auf. */
const DATENVOL = { max: 30, kosten: 5, minuten: 6 };
/* Etappen: alle jeWellen Wellen gibt es (einmal je Level) eine Belohnung, auch wenn man das Level danach verliert */
const ETAPPE = { jeWellen: 5, bits: (L, w) => 10 + L * 2 + w, item: (L, w) => (w === 10 ? (L >= 10 ? 1 : 0) : null) };
/* Tägliche Herausforderung: jeden Tag eine Karte mit Sonderregeln, drei Schwierigkeiten (je einmal am Tag belohnt) */
const HERAUSF = {
  wellen: 12,
  stufen: {
    leicht: { n: 'Leicht', mult: 0.9, bits: 60, item: [0, 1] },
    mittel: { n: 'Mittel', mult: 1.25, bits: 130, item: [1, 2] },
    schwer: { n: 'Schwer', mult: 1.7, bits: 240, item: [2, 3] },
  },
};
/* Sonderregeln: je Tag eine Turm-Regel und eine Zusatzregel */
const REGELN = {
  nur3: { n: 'Nur 3 Turmarten', t: 'Heute stehen nur drei zufällige Turmarten zur Verfügung.', art: 'turm' },
  ohneLieblings: { n: 'Ohne Kanone und Laser', t: 'Kanone und Laser bleiben heute im Lager.', art: 'turm', ohne: ['kanone', 'laser'] },
  luftangriff: { n: 'Luftangriff', t: 'Mehr Flieger als sonst.', art: 'extra' },
  eilig: { n: 'Eilig', t: 'Alle Bugs laufen 25 % schneller.', art: 'extra' },
  teuer: { n: 'Stromsparmodus', t: 'Türme kosten 1 Strom mehr, Strom lädt dafür 30 % schneller.', art: 'extra' },
  koffeinfrei: { n: 'Koffeinfrei', t: 'Kein Kaffee in diesem Level.', art: 'extra' },
};
/* Wochen-Event „Hackathon“: eine Woche lang ein Event-Level mit wechselnder Regel. Siege bringen Event-Marken,
   die im Event-Shop gegen das exklusive Hackathon-Set und andere Dinge getauscht werden. Marken verfallen am Wochenende. */
const EVENT = { n: 'Hackathon', wellen: 15, marken: { sieg: 30, jeWelle: 2 },
  shop: [
    { id: 'teil', n: 'Hackathon-Teil (Episch)', t: 'Ein Ausrüstungsteil aus dem exklusiven Hackathon-Set, Platz nach Wahl.', preis: 120 },
    { id: 'daten', n: 'Datenvolumen +15', t: 'Füllt dein Datenvolumen um 15 Einheiten auf (auch über das Maximum).', preis: 40 },
    { id: 'bits', n: '300 Bits', t: 'Bits für Helden, Ausrüstung und Bücher.', preis: 50 },
  ] };
/* Endlos-Modus „Stresstest“: Wellen ohne Ende, jede Welle stärker. Einmal am Tag gibt es Bits für die erreichte Welle. */
const ENDLOS = { bitsJeWelle: 8, maxBits: 600 };
/* Mini-Game „Debugging“: Bugs in Codezeilen antippen, bevor sie verschwinden. */
const MINI = { dauer: 20, versuche: 3, bitsJePunkt: 2, datenAb: 20, datenPlus: 5, sicht: 1.2 };
/* Wöchentliche Ziele: drei größere Ziele je Woche (Zählung über die Statistik ab Wochenbeginn) */
const WOCHENZIELE = [
  { id: 'siege', t: '{z} Level schaffen', z: 12, b: 200 },
  { id: 'bosse', t: '{z} Bosse besiegen', z: 20, b: 200 },
  { id: 'herausf', t: '{z} tägliche Herausforderungen schaffen', z: 4, b: 250 },
  { id: 'frueh', t: '{z} Wellen früher starten', z: 25, b: 150 },
  { id: 'kills', t: '{z} Bugs besiegen', z: 3000, b: 200 },
  { id: 'fusionen', t: '{z}-mal upcyceln', z: 3, b: 150 },
  { id: 'ausgebaut', t: 'Türme {z}-mal aufwerten', z: 25, b: 150 },
];
const WOCHE_BONUS = { bits: 300, item: 2 };
/* Turm-Skins: ein komplettes Set (vier Teile) schaltet das passende Aussehen für die Türme dauerhaft frei */
const SKINS = {
  buero: { n: 'Büro', platte: '#F4F6F9', rand: '#C8CFDA', bolzen: '#8A93A3' },
  gaming: { n: 'Gaming', platte: '#2A2F38', rand: '#E0566B', bolzen: '#3FB984', rgb: true },
  server: { n: 'Server', platte: '#2E4468', rand: '#2EC4B6', bolzen: '#2EC4B6' },
  retro: { n: 'Retro', platte: '#EADFC4', rand: '#A8845A', bolzen: '#8A5A3B' },
  hackathon: { n: 'Hackathon', platte: '#3A2E6B', rand: '#F7C948', bolzen: '#F7C948' },
};
/* Türme und Zauber pro Level: zu Beginn 1 aus 3 zufälligen Türmen, weitere kommen als Aufstiegskarten. */
const ZIEHEN = { start: 3, maxTuerme: 5, maxZauber: 3, neuTurmGewicht: 2.2, zauberGewicht: 1.3 };
/* Zauber: kosten Strom und haben eine Abklingzeit (Sekunden). Sie wirken sofort und zielen selbst. */
const ZAUBER = {
  druckwelle: { n: 'Druckwelle', t: 'Eine Welle rollt vom Helden bis zum Spawn: kleine Bugs fliegen 3 Felder zurück, normale 2, große und Bosse 1.', strom: 4, cd: 25, welle: true },
  feuerwelle: { n: 'Feuerwelle', t: 'Eine Feuerwand rollt vom Helden bis zum Spawn: Schaden für jeden Bug und 3 s Brand.', strom: 5, cd: 22, welle: true },
  brandherd: { n: 'Brandherd', t: 'Setzt eine Stelle auf dem Feld 6 s in Brand. Ziel selbst antippen.', strom: 3, cd: 18, ziel: true, r: 1.1 },
  gc: { n: 'Garbage Collector', t: 'Räumt eine Stelle auf: 25 % der max. HP als Schaden (Bosse 8 %). Ziel selbst antippen.', strom: 5, cd: 25, ziel: true, r: 1.8 },
  overclock: { n: 'Overclock', t: 'Alle Türme feuern 8 s lang 50 % schneller.', strom: 4, cd: 30 },
  ping: { n: 'Ping', t: 'Alle Bugs nehmen 6 s lang 40 % mehr Schaden.', strom: 3, cd: 20 },
};
/* Wiederbeleben nach einer Niederlage: Kosten in Bits je Versuch (der erste gratis). Im Stresstest nur der Gratis-Versuch. */
const WIEDER = { kosten: [0, 100, 250], hp: 0.5, zurueck: 3, betaeubt: 2 };
/* Turm-Kombinationen: wirken, solange beide Turmarten im Level stehen */
const KOMBIS = {
  leitfaehig: { n: 'Leitfähig', a: ['frost', 'blitz'], t: 'Blitz macht 30 % mehr Schaden an verlangsamten Bugs.' },
  eisbrecher: { n: 'Eisbrecher', a: ['frost', 'kanone'], t: 'Kanone macht 25 % mehr Schaden an verlangsamten Bugs.' },
  luftabwehr: { n: 'Luftabwehr', a: ['flak', 'pfeil'], t: 'Schütze macht 25 % mehr Schaden an Fliegern.' },
  starkstrom: { n: 'Starkstrom', a: ['laser', 'mine'], t: 'Laser +20 % Angriff.' },
  hochspannung: { n: 'Hochspannung', a: ['blitz', 'mine'], t: 'Kettenblitz trifft einen Gegner mehr.' },
  brennpunkt: { n: 'Brennpunkt', a: ['kanone', 'laser'], t: 'Kanone und Laser je +15 % Angriff.' },
};
/* Einführung: Tipps erscheinen je einmal, wenn die Situation zum ersten Mal eintritt */
const TIPPS = {
  start: 'Strom lädt nur während einer Welle. Starte die erste Welle, dann kannst du Türme bauen.',
  ziehen: 'Weitere Türme und Zauber gibt es als Aufstiegskarten. Höchstens 5 Turmarten und 3 Zauber pro Level, bei jedem Versuch andere.',
  zauber: 'Zauber kosten Strom und haben eine Abklingzeit. Tippe unten auf das Symbol. Brandherd und Garbage Collector setzt du danach selbst aufs Feld.',
  kombi: 'Turm-Kombination aktiv! Bestimmte Paare von Turmarten stärken sich gegenseitig.',
  wieder: 'Die Firewall ist gefallen. Du kannst bis zu dreimal weitermachen, der erste Versuch ist gratis.',
  bauen: 'Genug Strom! Zieh einen Turm aus der Leiste unten auf ein freies Feld.',
  aufstieg: 'Aufstieg! Tippe auf den Aufstieg-Knopf, wenn du eine Verbesserung wählen willst. Das darf auch später sein.',
  karten: 'Turmkarten heben alle Türme einer Art um eine Stufe. Ab Stufe 5 kann eine Evolution erscheinen.',
  frueh: 'Du kannst die nächste Welle jederzeit dazuholen. Je früher, desto mehr Strom gibt es als Bonus (höchstens drei Wellen im Voraus).',
  akku: 'Eine Batterie! Tippe unten auf den Akku-Knopf, wenn du schnell 3 Strom brauchst.',
  levelboss: 'Finale! Der Level-Boss ist stärker als alle anderen. Besiege ihn, um das Level abzuschließen.',
  evo: 'Stufe 5 erreicht: Ab jetzt kann bei Aufstiegen eine seltene Evolutionskarte für diesen Turm erscheinen.',
  gelaende: 'Neu: Gelände! Türme auf Bergen (graue Felder mit Gipfel) haben mehr Reichweite, auf Sand laufen Bugs langsamer, über Wasser kommen nur Flieger.',
  wetter: 'Neu: Wetter! Jede Welle hat ihr eigenes Wetter, die Vorschau oben zeigt es an. Regen senkt die Reichweite, Sturm macht Flieger schneller, Sonne bringt mehr Bits.',
  synergie: 'Neu: Synergien! Bestimmte Türme direkt nebeneinander stärken sich gegenseitig. Eine leuchtende Linie zeigt die Verbindung.',
  elite: 'Neu: Elite-Bugs! Bugs mit Krone halten mehr aus, lassen dafür deutlich mehr Beute fallen.',
};
/* Anlauf: weil jedes Level mit 0 Strom startet, sind die ersten Wellen schwächer (Faktor auf HP und Anzahl)
   und die Bugs kommen langsamer, damit Zeit zum Aufladen und Bauen bleibt. Index 0 = Welle 1. */
const ANLAUF = { hp: [0.35, 0.45, 0.6, 0.75, 0.9], anzahl: [0.55, 0.7, 0.8, 0.9, 1], abstand: [1.7, 1.5, 1.3, 1.15, 1.05] };
/* Level-Boss in der letzten Welle: Faktoren auf HP, Angriff, Tempo und Größe eines normalen Bosses */
const LEVELBOSS = { hp: 2.0, atk: 1.5, tempo: 0.85, groesse: 1.3 };
/* Früher starten: Strom-Bonus, wenn die nächste Welle startet, solange noch Bugs unterwegs sind */
/* Wellen vorziehen: Strom-Bonus je vorgezogener Welle (min, wenn kaum noch etwas übrig ist, max direkt nach dem Start),
   höchstens maxVoraus Wellen im Voraus; vor einer Boss-Welle nur mit höchstens bossRest (mindestens bossMin Bugs) übrig */
const FRUEH_BONUS = { min: 1, max: 4 };
const FRUEH = { maxVoraus: 3, bossRest: 0.25, bossMin: 3 };
/* Batterie-Packs: Bugs lassen sie manchmal fallen (Bosse öfter). Vorrat bis max, Antippen gibt strom. */
const AKKU = { max: 3, strom: 3, chance: 0.012, boss: 0.3, generator: 1.5 };
const BOSSMULT = { 5: 0.7, 10: 1.0, 15: 1.25, 20: 1.6 };
const FIREWALL_HP = 250;          // Grund-HP der Mauer
const KAFFEE_MAX = 3, KAFFEE_HEIL = 0.25;  // Kaffee: Tasse antippen heilt 25 %
const HAERTE = { mult: 1.5, empfohlen: [550, 1300, 2800] };

/* Bilder: 9x9 bzw. 7x7, T Text, A Akzent, G Grund, E Eisblau, L Lavendel, P Aprikose */
const HELDEN = {
  bit: { n: 'Bit', preis: 0, rolle: 'Allrounder', atk: 8, rate: 1.5, krit: 0.05, art: 'einzel', artT: 'Einzelschuss',
    f: { n: 'Strg + Z', t: 'Repariert 30 % der Firewall und blockt 3 s jeden Schaden.', cd: 25 },
    info: 'Das Original. Solide, zuverlässig, etwas stur.',
    bild: ['.TT..AAA.', '.TT......', '.TT......', '.TTTTTTT.', '.TTGTTGT.', '.TTTTTTT.', '.TTTTTTT.', '..T...T..', '..T...T..'] },
  pixel: { n: 'Pixel', preis: 300, rolle: 'Einzelziel', atk: 3.5, rate: 4.5, krit: 0.08, art: 'einzel', artT: 'Schnellfeuer',
    f: { n: 'Turbo', t: 'Feuert 5 s lang viermal so schnell.', cd: 20 },
    info: 'Klein, schnell, hat zu viel Kaffee getrunken.',
    bild: ['....A....', '....T....', '..TTTTT..', '..TGTGT..', '..TTTTT..', '..TTATT..', '..TTTTT..', '...T.T...', '...T.T...'] },
  byte: { n: 'Byte', preis: 600, rolle: 'Fläche', atk: 14, rate: 0.75, krit: 0.05, art: 'flaeche', fl: 0.8, artT: 'Flächenschaden',
    f: { n: 'Bombe', t: 'Zehnfacher Schaden mitten in der dichtesten Gruppe.', cd: 18 },
    info: 'Acht Bits, ein Gedanke: Bumm.',
    bild: ['.........', '.TTTTTTT.', 'TTGTTTGTT', 'TTTTTTTTT', 'TATATATAT', 'TTTTTTTTT', '.TTTTTTT.', '.T.....T.', '.T.....T.'] },
  cache: { n: 'Cache', preis: 1000, rolle: 'Kontrolle', atk: 6, rate: 1.4, krit: 0.05, art: 'frost', artT: 'Verlangsamt',
    f: { n: 'Einfrieren', t: 'Alle Bugs stehen 3 s still.', cd: 24 },
    info: 'Merkt sich alles. Vor allem, wo die Bugs sind.',
    bild: ['.LLLLLLL.', '.LTTTTTL.', '..TTTTT..', '..TGTGT..', '..TTTTT..', '.TTTTTTT.', '.TTTTTTT.', '..T...T..', '..T...T..'] },
  root: { n: 'Root', preis: 1600, rolle: 'Unterstützung', atk: 7, rate: 1.1, krit: 0.1, art: 'kette', kette: 3, artT: 'Kettenblitz: trifft 3 Gegner nacheinander',
    f: { n: 'sudo', t: 'Alle Türme 6 s mit doppeltem Angriff und doppelter Feuerrate.', cd: 30 },
    info: 'Hat alle Rechte. Nutzt sie auch.',
    bild: ['.A.A.A.A.', '.AAAAAAA.', '.TTTTTTT.', '.TGTTTGT.', '.TTTTTTT.', '.TTAAATT.', '.TTTTTTT.', '..T...T..', '.TT...TT.'] },
  /* v0.34: fünf neue Helden, je mit klarer Rolle (neu34 = eigener Erfolg beim Freischalten) */
  proxy: { n: 'Proxy', preis: 2000, rolle: 'Verteidigung', neu34: true, atk: 9, rate: 1.2, krit: 0.05, art: 'einzel', artT: 'Einzelschuss',
    f: { n: 'Umleitung', t: 'Schild für 5 s: kein Schaden an der Firewall. Dazu 15 % Reparatur.', cd: 28 },
    info: 'Steht zwischen dir und dem Internet. Nimmt alles an, gibt nur das Gute weiter.',
    bild: ['...AAA...', '..TTTTT..', '.TTGTGTT.', '.TTTTTTT.', 'AATTTTTT.', 'AATTTTTT.', '.TTTTTTT.', '..T...T..', '..T...T..'] },
  thread: { n: 'Thread', preis: 2400, rolle: 'Mehrfachziel', neu34: true, atk: 4, rate: 1.5, krit: 0.06, art: 'einzel', ziele: 3, artT: 'Trifft 3 Ziele gleichzeitig',
    f: { n: 'Fork', t: '8 s lang doppelt so viele Ziele je Schuss.', cd: 24 },
    info: 'Macht drei Dinge gleichzeitig. Meistens sogar die richtigen.',
    bild: ['A..A..A..', '.T.T.T...', '..TTTTT..', '..TGTGT..', '..TTTTT..', '..TTTTT..', '..TTTTT..', '...T.T...', '...T.T...'] },
  router: { n: 'Router', preis: 2800, rolle: 'Luftabwehr', neu34: true, atk: 7, rate: 1.4, krit: 0.05, art: 'einzel', luftx: 2.5, artT: 'Flieger zuerst, 2,5-facher Schaden an Fliegern',
    f: { n: 'Broadcast', t: 'Trifft alle Bugs auf der Karte: Flieger mit achtfachem, alle anderen mit doppeltem Angriff.', cd: 20 },
    info: 'Schickt jedes Paket an die richtige Adresse. Die Motten bekommen Sonderzustellung.',
    bild: ['.A.....A.', '.T.....T.', '.TTTTTTT.', '.TGTTTGT.', '.TTTTTTT.', '.TATATAT.', '.TTTTTTT.', '..T...T..', '..T...T..'] },
  daemon: { n: 'Daemon', preis: 3400, rolle: 'Fallen', neu34: true, atk: 5, rate: 1.3, krit: 0.05, art: 'einzel', gift: 60, artT: 'Giftschuss: 60 % Schaden pro Sekunde für 3 s',
    f: { n: 'Cronjob', t: 'Legt vor die vier vordersten Bodenbugs je eine Falle (8 s, dreifacher Angriff pro Sekunde).', cd: 22 },
    info: 'Läuft im Hintergrund. Niemand weiß genau, was er tut, aber es funktioniert.',
    bild: ['.A.....A.', '.AT...TA.', '.TTTTTTT.', '.TATTTAT.', '.TTTTTTT.', '.TTTTTTT.', '.TTTTTTTA', '..T...T.A', '..T...T..'] },
  patch: { n: 'Patch', preis: 4000, rolle: 'Heilung', neu34: true, atk: 6, rate: 1.3, krit: 0.05, art: 'einzel', regen: 1, artT: 'Einzelschuss, repariert die Firewall um 1 HP/s',
    f: { n: 'Update', t: 'Repariert 25 % der Firewall, alle Türme feuern 6 s lang 40 % schneller.', cd: 26 },
    info: 'Kommt immer dienstags. Repariert, was andere kaputt gemacht haben.',
    bild: ['..TTTTT..', '.TTAAATT.', '.TAAAAAT.', '.TTAAATT.', '.TGTTTGT.', '.TTTTTTT.', '.TTTTTTT.', '..T...T..', '..T...T..'] },
};
const HELD_ROLLEN = { Allrounder: 'Hält alles ein bisschen aus.', Einzelziel: 'Viel Schaden auf ein Ziel.', 'Fläche': 'Schaden an Gruppen.', Kontrolle: 'Bremst Bugs aus.',
  'Unterstützung': 'Macht die Türme stärker.', Verteidigung: 'Schützt die Firewall.', Mehrfachziel: 'Trifft mehrere Bugs auf einmal.', Luftabwehr: 'Holt Flieger vom Himmel.',
  Fallen: 'Legt Fallen auf den Weg.', Heilung: 'Repariert die Firewall.' };
const HELD_MAX = 30;
const heldKosten = (lv) => Math.round(30 * Math.pow(1.22, lv - 1));

/* Türme. s = Kosten in Strom. Stufen gibt es nur über Aufstiegskarten (TURM_STUFEN), sie gelten für alle Türme einer Art. */
const TUERME = {
  pfeil: { n: 'Schütze', s: 3, atk: 9, rate: 1.6, rw: 2.6, ziele: ['boden', 'luft'], farbe: 'eisblau',
    info: 'Schnelle Einzelschüsse.', spez: 'Doppelschuss: trifft zwei Ziele.' },
  kanone: { n: 'Kanone', s: 5, atk: 24, rate: 0.55, rw: 2.3, fl: 0.9, ziele: ['boden'], farbe: 'aprikose',
    info: 'Flächenschaden, nur Bodenziele.', spez: 'Brand: der Boden brennt 2 s nach.' },
  frost: { n: 'Frost', s: 3, atk: 3, rate: 1.1, rw: 2.2, ziele: ['boden', 'luft'], farbe: 'lavendel',
    info: 'Verlangsamt um 50 %.', spez: 'Eisblock: 20 % Chance auf 1 s Stillstand.' },
  flak: { n: 'Flak', s: 4, atk: 15, rate: 1.8, rw: 3.0, ziele: ['luft'], farbe: 'eisblau',
    info: 'Holt Flieger vom Himmel, nur Luftziele.', spez: 'Splitter: Flächenschaden in der Luft.' },
  blitz: { n: 'Blitz', s: 6, atk: 13, rate: 0.8, rw: 2.4, kette: 3, ziele: ['boden', 'luft'], farbe: 'lavendel',
    info: 'Kettenblitz: trifft drei Gegner nacheinander.', spez: 'Überspannung: Kettenblitz trifft fünf Gegner.' },
  laser: { n: 'Laser', s: 7, atk: 30, rate: 1, rw: 3.4, ziele: ['boden', 'luft'], farbe: 'lavendel',
    info: 'Dauerstrahl, Angriff pro Sekunde.', spez: 'Durchbohren: trifft alles auf der Linie.' },
  mine: { n: 'Generator', s: 4, atk: 0, rate: 0, rw: 0, ziele: [], farbe: 'aprikose',
    info: 'Strom lädt während der Wellen schneller.', spez: 'Überladung: Bugs lassen 50 % öfter Batterien fallen.' },
};
const TURM_MAX = 5;

/* Strom: Bau-Währung im Level. Lädt nur, solange eine Welle läuft, und ist gedeckelt.
   laden/gen = Strom pro Sekunde (nach einer Welle gibt es keinen Strom geschenkt, dafür Batterie-Drops), verkauf = Anteil beim Verkaufen. */
const STROM = { max: 10, start: 0, laden: 0.22, gen: 0.05, verkauf: 0.5 };

/* Turmstufen 2 bis 5 (Index 0 = Stufe 2). Jede Stufe hebt einen Wert deutlich an.
   atk/rate/gen in %, rw/fl/kette/lahm absolut, spez = Spezialfähigkeit des Turms wird aktiv. */
const TURM_STUFEN = {
  pfeil: [{ atk: 50 }, { rate: 40 }, { spez: true }, { atk: 60, rw: 0.4 }],
  kanone: [{ atk: 50 }, { fl: 0.3 }, { spez: true }, { atk: 70 }],
  frost: [{ lahm: 10 }, { rw: 0.6 }, { spez: true }, { rate: 50 }],
  flak: [{ atk: 50 }, { rw: 0.8 }, { spez: true }, { rate: 50 }],
  blitz: [{ atk: 50 }, { kette: 1 }, { spez: true }, { atk: 60 }],
  laser: [{ atk: 40 }, { rw: 0.6 }, { spez: true }, { atk: 60 }],
  mine: [{ gen: 50 }, { gen: 50 }, { spez: true }, { gen: 100 }],
};
/* Seltenheit der Stufenkarten (Stufe 2, 3, 4, 5) */
const STUFE_SELTEN = [0, 0, 1, 2];
const STUFE_NAMEN = { atk: 'Angriff', rate: 'Feuerrate', rw: 'Reichweite', fl: 'Explosionsradius', kette: 'Kettenziel', lahm: 'Verlangsamung', gen: 'Ladeleistung' };
function stufeText(a, st) { const s = TURM_STUFEN[a][st - 2]; if (!s) return '';
  return Object.entries(s).map(([k, v]) => k === 'spez' ? 'Spezialfähigkeit: ' + TUERME[a].spez
    : '+' + String(v).replace('.', ',') + (['atk', 'rate', 'gen', 'lahm'].includes(k) ? ' %' : '') + ' ' + STUFE_NAMEN[k]).join(', '); }

/* Evolution: ab Stufe 5 kann beim Aufstieg eine seltene Evolutionskarte erscheinen (nur bei epischen Zügen).
   cd = Abklingzeit der Flächenwirkung in Sekunden (gilt einmal je Turmart). */
const EVOS = {
  pfeil: { n: 'Scharfschütze', t: 'Schießt auf drei Ziele gleichzeitig, +150 % Angriff.' },
  kanone: { n: 'Mörser', t: 'Doppelter Explosionsradius, +80 % Angriff, +1 Reichweite.' },
  frost: { n: 'Permafrost', t: 'Friert alle 12 s alle Bugs auf der ganzen Karte für 1,5 s ein.', cd: 12 },
  flak: { n: 'Abwehrschirm', t: 'Jede Salve trifft alle Flieger in Reichweite, +50 % Angriff.' },
  blitz: { n: 'Gewitter', t: 'Alle 8 s schlagen Blitze in bis zu acht Bugs auf der ganzen Karte ein (dreifacher Angriff).', cd: 8 },
  laser: { n: 'Prisma', t: 'Drei Strahlen gleichzeitig auf verschiedene Ziele.' },
  mine: { n: 'Kraftwerk', t: 'Doppelte Ladeleistung und Strom-Obergrenze +3.' },
};

/* Gegner. art: boden | luft | tunnel | spezial | boss | ei */
const GEGNER = {
  bug: { n: 'Krabbler', art: 'boden', hp: 20, atk: 5, v: 0.8, gr: 0.32, ab: 1,
    faeh: 'Keine. Kommt in Massen.', info: 'Der gewöhnliche Bug. Steht in jedem Ticket.',
    bild: ['.T...T.', '..TTT..', 'TTTTTTT', '.TGTGT.', 'TTTTTTT', '.TTTTT.', 'T.....T'] },
  kaefer: { n: 'Panzerkäfer', art: 'boden', hp: 80, atk: 12, v: 0.45, gr: 0.42, ab: 4,
    faeh: 'Viel HP, langsam.', info: 'Lässt sich nicht hetzen. Auch nicht reparieren.',
    bild: ['..TTT..', '.TTTTT.', 'TTTATTT', 'TGTATGT', 'TTTATTT', '.TTTTT.', 'T.T.T.T'] },
  motte: { n: 'Motte', art: 'luft', hp: 14, atk: 4, v: 1.2, gr: 0.32, ab: 2,
    faeh: 'Fliegt: die Kanone trifft sie nicht.', info: 'Der erste echte Bug der Geschichte war eine Motte. Sie ist stolz darauf.',
    bild: ['T.....T', 'TT...TT', 'TTTGTTT', 'ETTTTTE', 'EETTTEE', '.E.T.E.', '...T...'] },
  wurm: { n: 'Wurm', art: 'tunnel', hp: 26, atk: 6, v: 0.9, gr: 0.3, ab: 3,
    faeh: 'Gräbt sich immer wieder ein und ist dann nicht angreifbar.', info: 'Kommt durch jede Hintertür.',
    bild: ['..TTT..', '.TGTGT.', '.TTTTT.', '..TTT..', '.TTT...', 'TTT....', 'TT.....'] },
  virus: { n: 'Virus', art: 'spezial', hp: 28, atk: 5, v: 0.7, gr: 0.34, ab: 6,
    faeh: 'Teilt sich beim Besiegen in zwei Mini-Bugs.', info: 'Weiterleiten auf eigene Gefahr.',
    bild: ['A..A..A', '.AAAAA.', '.AGAGA.', 'AAAAAAA', '.AAAAA.', '.A.A.A.', 'A.....A'] },
  schild: { n: 'Schildwanze', art: 'spezial', hp: 34, atk: 7, v: 0.65, gr: 0.36, ab: 8,
    faeh: 'Trägt einen Schild mit 50 % Extra-HP.', info: 'Hat eine Firewall. Eine kleine.',
    bild: ['EEEEEEE', 'ETTTTTE', 'ETGTGTE', 'ETTTTTE', 'ETTTTTE', '.T...T.', 'T.....T'] },
  /* Neue Gegner für längere Level: kommen erst in der zweiten Levelhälfte (spaet) */
  hotfix: { n: 'Hotfix', art: 'spezial', hp: 30, atk: 5, v: 0.7, gr: 0.34, ab: 12, spaet: true,
    faeh: 'Heilt alle 2,5 s Bugs in der Nähe um 15 %.', info: 'Schnell drübergebügelt. Hält erstaunlich lange.',
    bild: ['..TTT..', '.TTATT.', 'TTAAATT', 'TTTATTT', '.TGTGT.', '.TTTTT.', 'T.....T'] },
  phantom: { n: 'Phantom', art: 'spezial', hp: 26, atk: 6, v: 0.95, gr: 0.32, ab: 16, spaet: true,
    faeh: 'Wird alle 4 s kurz unsichtbar und kann dann nicht getroffen werden.', info: 'Tritt nur auf, wenn niemand hinschaut. Also immer.',
    bild: ['..TTT..', '.TTTTT.', 'TGTTTGT', 'TTTTTTT', 'TTTTTTT', 'TTTTTTT', 'T.T.T.T'] },
  glitch: { n: 'Glitch', art: 'spezial', hp: 36, atk: 7, v: 0.8, gr: 0.34, ab: 20, spaet: true,
    faeh: 'Stört alle 5 s den nächsten Turm in Reichweite für 2 s.', info: 'Lässt sich nicht reproduzieren. Ist aber da.',
    bild: ['T.T.T.T', '.TTATT.', 'TTGTGTT', 'ATTTTTA', 'TTTTTTT', '.TATAT.', 'T.....T'] },
  mini: { n: 'Mini-Bug', art: 'boden', hp: 8, atk: 2, v: 1.2, gr: 0.22, ab: 6,
    faeh: 'Schnell und klein.', info: 'Entsteht aus einem Virus. Fühlt sich unterschätzt.',
    bild: ['.T...T.', '..TTT..', '.TTTTT.', '.TGTGT.', '.TTTTT.', '..TTT..', '.T...T.'] },
  ente: { n: 'Gummiente', art: 'ei', hp: 1, atk: 0, v: 0.6, gr: 0.38, ab: 1,
    faeh: 'Taucht selten auf, watschelt weg, wenn man sie lässt. Droppt immer etwas.',
    info: 'Der beste Debugger der Welt. Hört zu, sagt nichts, quietscht manchmal.',
    bild: ['..AAA..', '.AAGAT.', '.AAAATT', '..AAA..', 'AAAAAA.', 'AAAAAA.', '.AAAA..'] },
  speicherleck: { n: 'Speicherleck', art: 'boss', hp: 320, atk: 20, v: 0.3, gr: 0.6, ab: 5, boss: true,
    faeh: 'Verliert alle 3 s einen Mini-Bug.', info: 'Wird mit der Zeit nicht kleiner. Nur alles andere voller.',
    bild: ['..AAAAA..', '.AAAAAAA.', 'AAGAAAGAA', 'AAAAAAAAA', 'AATTTTTAA', 'AAAAAAAAA', '.AAAAAAA.', '.A..A..A.', '.A.....A.'] },
  schleife: { n: 'Endlosschleife', art: 'luft', hp: 240, atk: 15, v: 0.5, gr: 0.55, ab: 5, boss: true,
    faeh: 'Fliegt in Schlangenlinien über das ganze Feld.', info: 'while (true) { nerven(); }',
    bild: ['...TTT...', '..T...T..', '.T.GTG.T.', 'T...T...T', '.T.....T.', '..TTATT..', '...T.T...', '..T...T..', '...TTT...'] },
  bluescreen: { n: 'Bluescreen', art: 'boss', hp: 620, atk: 35, v: 0.25, gr: 0.65, ab: 10, boss: true,
    faeh: 'Friert alle 7 s sämtliche Türme für 1,5 s ein.', info: 'Ein Problem ist aufgetreten. Es ist dieser Boss.',
    bild: ['EEEEEEEEE', 'ETTTTTTTE', 'ETGTTTGTE', 'ETTTTTTTE', 'ETTTTTTTE', 'ETTGGGTTE', 'EEEEEEEEE', '...TTT...', '.TTTTTTT.'] },
  kernel: { n: 'Kernel Panic', art: 'boss', hp: 900, atk: 50, v: 0.22, gr: 0.7, ab: 99, boss: true,
    faeh: 'Verliert Mini-Bugs und friert Türme ein. Nur im Härtetest.', info: 'Der Endgegner. Niemand weiß, wer ihn kompiliert hat.',
    bild: ['A.AAAAA.A', '.AAAAAAA.', 'AAGAAAGAA', 'AAAAAAAAA', 'AATATATAA', 'AAAAAAAAA', '.AAAAAAA.', 'A.A...A.A', 'A.......A'] },
};

/* Ausrüstung */
const SLOTS = {
  tastatur: { n: 'Tastatur', stat: 'Helden-Angriff', basis: 8, einh: '%',
    bild: ['.......', 'TTTTTTT', 'TGTGTGT', 'TTTTTTT', 'TGTTTGT', 'TTTTTTT', '.......'],
    namen: ['Folientastatur', 'Mechanische Tastatur', 'RGB-Tastatur', 'Tastatur mit Kapitälchen', 'Quantentastatur'] },
  maus: { n: 'Maus', stat: 'Helden-Feuerrate', basis: 6, einh: '%',
    bild: ['...T...', '..TTT..', '.TTATT.', '.TTTTT.', '.TTTTT.', '.TTTTT.', '..TTT..'],
    namen: ['Kugelmaus', 'Optische Maus', 'Präzisionsmaus', 'Maus mit 42 Tasten', 'Quantenmaus'] },
  kopfhoerer: { n: 'Kopfhörer', stat: 'Turm-Angriff', basis: 6, einh: '%',
    bild: ['..TTT..', '.T...T.', 'T.....T', 'T.....T', 'TT...TT', 'TT...TT', '.......'],
    namen: ['Ohrstöpsel', 'Headset', 'Studio-Kopfhörer', 'Noise-Cancelling Deluxe', 'Quanten-Kopfhörer'] },
  netzteil: { n: 'Netzteil', stat: 'Firewall HP', basis: 20, einh: '',
    bild: ['.TTTTT.', '.T...T.', '.T.A.T.', '.T.A.T.', '.TTTTT.', '...T...', '..TTT..'],
    namen: ['Steckdosenleiste', 'Netzteil 300 W', 'Netzteil 850 W', 'USV mit Notstrom', 'Quantenbatterie'] },
};
/* Sets: ab 2 angelegten Teilen desselben Sets gilt die erste Stufe, mit allen 4 Teilen zusätzlich die zweite.
   Schlüssel wie bei den Verbesserungen. exklusiv = fällt nicht zufällig (nur Event-Shop). */
const SETS = {
  buero: { n: 'Büro', f: '#4C8DF2',
    b2: { t: 'Strom lädt 12 % schneller, Erfahrung +8 %', boni: { sladen: 12, xp: 8 } },
    b4: { t: 'zusätzlich Strom lädt 18 % schneller, Erfahrung +10 %, Strom-Obergrenze +2', boni: { sladen: 18, xp: 10, smax: 2 } } },
  gaming: { n: 'Gaming', f: '#E0566B',
    b2: { t: 'Helden-Angriff +12 %', boni: { hatk: 12 } },
    b4: { t: 'zusätzlich Helden-Angriff +15 %, Helden-Feuerrate +20 %, Krit.-Chance +5 %', boni: { hatk: 15, hrate: 20, krit: 5 } } },
  server: { n: 'Server', f: '#2EC4B6',
    b2: { t: 'Angriff aller Türme +10 %', boni: { tatk: 10 } },
    b4: { t: 'zusätzlich Angriff aller Türme +12 %, Feuerrate +15 %, Reichweite +0,2', boni: { tatk: 12, trate: 15, rw: 0.2 } } },
  retro: { n: 'Retro', f: '#F29E4C',
    b2: { t: 'Max. HP der Firewall +15 %', boni: { hpmax: 15 } },
    b4: { t: 'zusätzlich Max. HP +15 %, Selbstheilung 1,5 HP/s, Stromzaun 4/s', boni: { hpmax: 15, regen: 1.5, dorn: 4 } } },
  hackathon: { n: 'Hackathon', f: '#8E6CF2', exklusiv: true,
    b2: { t: 'Strom lädt 10 % schneller, Angriff aller Türme +8 %', boni: { sladen: 10, tatk: 8 } },
    b4: { t: 'zusätzlich Strom lädt 12 % schneller, Turm- und Helden-Angriff je +12 %', boni: { sladen: 12, tatk: 12, hatk: 12 } } },
};/* Zusatzboni je Platz und Set: ein Teil der Seltenheit r hat die ersten r Boni
   (Selten 1, Episch 2, Legendär 3, Quanten alle 5; Unterstufen ändern daran nichts). Schlüssel wie bei den Verbesserungen.
   Büro: Strom und Erfahrung | Gaming: Held | Server: Türme | Retro: Firewall */
const NEBEN = {
  tastatur: {
    buero: [{ k: 'xp', w: 10 }, { k: 'sladen', w: 8 }, { k: 'smax', w: 1 }, { k: 'xp', w: 15 }, { k: 'sladen', w: 15 }],
    gaming: [{ k: 'krit', w: 3 }, { k: 'kritx', w: 25 }, { k: 'hatk', w: 8 }, { k: 'krit', w: 5 }, { k: 'multi', w: 1 }],
    server: [{ k: 'tatk', w: 5 }, { k: 'trate', w: 4 }, { k: 'rw', w: 0.15 }, { k: 'tatk', w: 8 }, { k: 'trate', w: 8 }],
    retro: [{ k: 'hpmax', w: 5 }, { k: 'regen', w: 0.4 }, { k: 'dorn', w: 3 }, { k: 'hpmax', w: 8 }, { k: 'regen', w: 0.8 }],
    hackathon: [{ k: 'sladen', w: 8 }, { k: 'hatk', w: 6 }, { k: 'tatk', w: 6 }, { k: 'krit', w: 4 }, { k: 'smax', w: 2 }],
  },
  maus: {
    buero: [{ k: 'cd', w: 4 }, { k: 'sladen', w: 6 }, { k: 'xp', w: 10 }, { k: 'cd', w: 6 }, { k: 'smax', w: 1 }],
    gaming: [{ k: 'hrate', w: 6 }, { k: 'krit', w: 3 }, { k: 'hrate', w: 8 }, { k: 'kritx', w: 30 }, { k: 'hrate', w: 12 }],
    server: [{ k: 'trate', w: 4 }, { k: 'rw', w: 0.1 }, { k: 'trate', w: 6 }, { k: 'tatk', w: 6 }, { k: 'rw', w: 0.2 }],
    retro: [{ k: 'regen', w: 0.3 }, { k: 'cd', w: 4 }, { k: 'hpmax', w: 5 }, { k: 'dorn', w: 3 }, { k: 'regen', w: 0.6 }],
    hackathon: [{ k: 'hrate', w: 6 }, { k: 'trate', w: 5 }, { k: 'sladen', w: 8 }, { k: 'cd', w: 6 }, { k: 'hrate', w: 10 }],
  },
  kopfhoerer: {
    buero: [{ k: 'sladen', w: 8 }, { k: 'xp', w: 8 }, { k: 'smax', w: 1 }, { k: 'sladen', w: 10 }, { k: 'xp', w: 15 }],
    gaming: [{ k: 'hatk', w: 6 }, { k: 'krit', w: 2 }, { k: 'hrate', w: 6 }, { k: 'kritx', w: 25 }, { k: 'hatk', w: 10 }],
    server: [{ k: 'rw', w: 0.15 }, { k: 'trate', w: 5 }, { k: 'tatk', w: 5 }, { k: 'rw', w: 0.2 }, { k: 'trate', w: 8 }],
    retro: [{ k: 'dorn', w: 3 }, { k: 'hpmax', w: 5 }, { k: 'regen', w: 0.4 }, { k: 'dorn', w: 5 }, { k: 'hpmax', w: 10 }],
    hackathon: [{ k: 'tatk', w: 6 }, { k: 'rw', w: 0.15 }, { k: 'sladen', w: 8 }, { k: 'tatk', w: 8 }, { k: 'smax', w: 2 }],
  },
  netzteil: {
    buero: [{ k: 'smax', w: 1 }, { k: 'sladen', w: 8 }, { k: 'xp', w: 8 }, { k: 'smax', w: 1 }, { k: 'sladen', w: 12 }],
    gaming: [{ k: 'hatk', w: 5 }, { k: 'hrate', w: 5 }, { k: 'krit', w: 3 }, { k: 'kritx', w: 30 }, { k: 'hatk', w: 10 }],
    server: [{ k: 'tatk', w: 5 }, { k: 'trate', w: 4 }, { k: 'rw', w: 0.15 }, { k: 'tatk', w: 8 }, { k: 'trate', w: 8 }],
    retro: [{ k: 'regen', w: 0.5 }, { k: 'dorn', w: 4 }, { k: 'hpmax', w: 10 }, { k: 'regen', w: 1 }, { k: 'hpmax', w: 15 }],
    hackathon: [{ k: 'smax', w: 1 }, { k: 'sladen', w: 10 }, { k: 'hpmax', w: 8 }, { k: 'tatk', w: 8 }, { k: 'sladen', w: 15 }],
  },
};
/* Upcycling (v0.34): Gewöhnlich -> Selten mit 2 Teilen. Innerhalb einer Hauptstufe (Selten -> Selten 1 -> Selten 2)
   2 Teile desselben Platzes, Set egal. In die nächste Hauptstufe (Selten 2 -> Episch, ..., Legendär 2 -> Quanten)
   3 Teile mit gleichem Platz, gleichem Set und gleicher Stufe. Das Hauptteil wird aufgewertet, die anderen verbraucht. */
const FUSION_ANZAHL = 3, FUSION_GEWOEHNLICH = 2, FUSION_INNEN = 2;
/* Hauptstufen der Ausrüstung. unter = Zahl der Unterstufen (Selten 1, Selten 2). Quanten gibt es nur aus Legendär 2.
   Zusatzboni hängen an der Hauptstufe; Quanten hat alle fünf und zählt im Set als zwei Teile. */
const RAR = [
  { n: 'Gewöhnlich', m: 1, max: 10, unter: 0 },
  { n: 'Selten', m: 1.8, max: 20, unter: 2 },
  { n: 'Episch', m: 3, max: 30, unter: 2 },
  { n: 'Legendär', m: 5, max: 40, unter: 2 },
  { n: 'Quanten', m: 12, max: 60, unter: 0 },
];
const RAR_MAX = RAR.length - 1;
/* Erfahrung je besiegtem Gegner */
const EP = { bug: 1, kaefer: 3, motte: 1, wurm: 2, virus: 2, schild: 2, mini: 0.5, hotfix: 3, phantom: 3, glitch: 3, ente: 6, speicherleck: 15, schleife: 15, bluescreen: 25, kernel: 40 };
/* EP bis zum nächsten Aufstieg im Level (früher 6 + 4 je Stufe) */
const epZiel = (stufe) => 8 + 7 * (stufe - 1);

/* Verbesserungen beim Aufstieg im Level. v = Wert je Seltenheit, Werte stapeln sich.
   pool: false = kommt nicht als Karte, nur über Ausrüstung und Sets (Text wird trotzdem gebraucht). */
const SELTEN = [
  { n: 'Gewöhnlich', w: 60 }, { n: 'Selten', w: 28 }, { n: 'Episch', w: 10 }, { n: 'Legendär', w: 2 },
];
const UPGRADES = [
  { id: 'hatk', n: 'Heldenmut', z: 'Helden-Angriff', v: [10, 18, 30, 50], e: '%' },
  { id: 'hrate', n: 'Schnellfeuer', z: 'Helden-Feuerrate', v: [8, 14, 24, 40], e: '%' },
  { id: 'krit', n: 'Glückstreffer', z: 'Krit.-Chance', v: [3, 6, 10, 16], e: '%', max: 60 },
  { id: 'kritx', n: 'Volltreffer', z: 'Krit.-Schaden (Basis 200 %)', v: [20, 40, 70, 120], e: '%', pool: false },
  { id: 'multi', n: 'Zweiter Lauf', z: 'Extra-Geschosse des Helden', v: [0, 0, 1, 1], e: '', minR: 2, max: 3 },
  { id: 'cd', n: 'Kurzer Draht', z: 'Abklingzeit der Spezialfähigkeit', v: [8, 14, 22, 35], e: '%', neg: true, max: 70, pool: false },
  { id: 'tatk', n: 'Schärfere Bits', z: 'Angriff aller Türme', v: [8, 14, 24, 40], e: '%' },
  { id: 'trate', n: 'Übertaktet', z: 'Feuerrate aller Türme', v: [6, 11, 18, 30], e: '%' },
  { id: 'rw', n: 'Weitblick', z: 'Reichweite aller Türme', v: [0.15, 0.3, 0.5, 0.8], e: '', pool: false },
  { id: 'sladen', n: 'Schnellladung', z: 'Strom lädt schneller', v: [10, 18, 30, 50], e: '%' },
  { id: 'smax', n: 'Größerer Akku', z: 'Strom-Obergrenze', v: [1, 2, 3, 5], e: '', max: 15 },
  { id: 'xp', n: 'Lernkurve', z: 'Erfahrung pro Bug', v: [10, 18, 30, 50], e: '%', pool: false },
  { id: 'hpmax', n: 'Neues Netzteil', z: 'Max. HP der Firewall', v: [10, 18, 30, 50], e: '%' },
  { id: 'regen', n: 'Selbstheilung', z: 'Firewall heilt HP pro Sekunde', v: [0.5, 1, 1.8, 3], e: '', pool: false },
  { id: 'dorn', n: 'Stromzaun', z: 'Schaden/s an Bugs an der Firewall', v: [3, 6, 10, 18], e: '', pool: false },
  { id: 'heal', n: 'Reparatur', z: 'Firewall sofort heilen (% der max. HP)', v: [20, 35, 55, 100], e: '%', einmal: true },
  { id: 'spende', n: 'Notstrom', z: 'Strom sofort', v: [3, 5, 8, 10], e: '', einmal: true },
  /* nur, wenn das passende Merkmal im Level aktiv ist (feat) */
  { id: 'berg', n: 'Bergsteiger', z: 'Zusätzliche Reichweite auf Bergen', v: [0.2, 0.3, 0.45, 0.7], e: '', feat: 'gelaende' },
  { id: 'schirm', n: 'Regenschirm', z: 'Weniger Reichweitenverlust bei Regen', v: [30, 50, 75, 100], e: '%', feat: 'wetter', max: 100 },
  { id: 'team', n: 'Teamwork', z: 'Stärke der Nachbar-Synergien', v: [15, 25, 40, 60], e: '%', feat: 'synergie' },
  { id: 'kopfgeld', n: 'Kopfgeldjäger', z: 'Schaden gegen Elite-Bugs', v: [15, 25, 40, 60], e: '%', feat: 'elite' },
];
/* Ab der 2. Welt (Paket 6): Gelände, Wetter, Nachbar-Synergien und Elite-Bugs, je ab diesem Level.
   Im jeweiligen Einführungslevel bringt der erste Aufstieg sicher die passende Karte (nur beim ersten Durchgang).
   Härtetests und Stresstest haben alles von Anfang an. */
const FEATURE_AB = { gelaende: 11, wetter: 14, synergie: 17, elite: 20 };
const GELAENDE = { berg: 0.8, sand: 0.7 };
const WETTER = {
  klar: { n: 'Klar', t: 'Kein Wetter-Effekt.' },
  regen: { n: 'Regen', t: 'Reichweite aller Türme -0,4.', rw: 0.4 },
  sturm: { n: 'Sturm', t: 'Flieger sind 40 % schneller.', luft: 1.4 },
  sonne: { n: 'Sonne', t: 'Bugs lassen 50 % mehr Bits fallen.', bits: 1.5 },
};
/* Nachbar-Synergien: zwei Türme direkt nebeneinander (auch schräg). '*' = jede andere Turmart. */
const NACHBAR = [
  { id: 'schockfrost', n: 'Schockfrost', a: ['frost', 'blitz'], atk: 20, t: 'Frost und Blitz nebeneinander: beide +20 % Angriff.' },
  { id: 'plasma', n: 'Plasma', a: ['kanone', 'laser'], atk: 20, t: 'Kanone und Laser nebeneinander: beide +20 % Angriff.' },
  { id: 'sperrfeuer', n: 'Sperrfeuer', a: ['pfeil', 'flak'], atk: 20, t: 'Schütze und Flak nebeneinander: beide +20 % Angriff.' },
  { id: 'splitterfrost', n: 'Splitterfrost', a: ['frost', 'kanone'], atk: 20, t: 'Frost und Kanone nebeneinander: beide +20 % Angriff.' },
  { id: 'gewitterlaser', n: 'Gewitterlaser', a: ['blitz', 'laser'], atk: 20, t: 'Blitz und Laser nebeneinander: beide +20 % Angriff.' },
  { id: 'ueberspannung', n: 'Überspannung', a: ['mine', '*'], rate: 15, t: 'Generator neben einem Turm: dieser Turm feuert 15 % schneller.' },
];
const ELITE = { chance: 0.06, hp: 1.8, atk: 1.3, bits: 3, ep: 2 };
/* Für wen gilt eine Verbesserung (Etikett auf der Karte) */
const FUER = { hatk: 'HELD', hrate: 'HELD', krit: 'HELD', kritx: 'HELD', multi: 'HELD', cd: 'HELD',
  tatk: 'ALLE TÜRME', trate: 'ALLE TÜRME', rw: 'ALLE TÜRME', berg: 'ALLE TÜRME', schirm: 'ALLE TÜRME', team: 'ALLE TÜRME', kopfgeld: 'ALLE TÜRME',
  sladen: 'STROM', smax: 'STROM', spende: 'STROM', xp: 'ERFAHRUNG', hpmax: 'FIREWALL', regen: 'FIREWALL', dorn: 'FIREWALL', heal: 'FIREWALL' };
/* Zusatzkarten für Turmarten, die im Level gebaut wurden (ab Episch) */
const TURM_EXTRA = {
  pfeil: { n: 'Giftpfeile', z: 'Gift: Schaden/s für 3 s (% vom Angriff)', v: [0, 0, 40, 70], e: '%' },
  kanone: { n: 'Splitterbombe', z: 'Explosionsradius', v: [0, 0, 0.3, 0.5], e: '' },
  frost: { n: 'Kältewelle', z: 'Zusätzliche Verlangsamung', v: [0, 0, 10, 20], e: '%', max: 35 },
  flak: { n: 'Radar', z: 'Reichweite der Flak', v: [0, 0, 0.6, 1], e: '' },
  blitz: { n: 'Überladung', z: 'Zusätzlich getroffene Gegner pro Kettenblitz', v: [0, 0, 1, 2], e: '' },
  laser: { n: 'Brennglas', z: 'Brand: Schaden/s für 3 s (% vom Angriff)', v: [0, 0, 25, 45], e: '%' },
  mine: { n: 'Hochspannung', z: 'Zusätzlicher Strom/s je Generator', v: [0, 0, 0.05, 0.1], e: '' },
};

/* Tägliche Aufgaben (id = Statistik-Schlüssel) */
const AUFGABEN = [
  { id: 'kills', t: '{z} Bugs besiegen', z: [120, 220], b: 50 },
  { id: 'siege', t: '{z} Level schaffen', z: [2, 3], b: 60 },
  { id: 'gebaut', t: '{z} Türme bauen', z: [15, 30], b: 40 },
  { id: 'faehig', t: 'Spezialfähigkeit {z}-mal einsetzen', z: [5, 10], b: 40 },
  { id: 'bosse', t: '{z} Bosse besiegen', z: [2, 4], b: 60 },
  { id: 'kills_luft', t: '{z} Flieger besiegen', z: [30, 60], b: 50 },
  { id: 'ausgebaut', t: 'Türme {z}-mal aufwerten', z: [3, 6], b: 40 },
  { id: 'wellen', t: '{z} Wellen überstehen', z: [15, 30], b: 50 },
];

/* Meilensteine: Stufen [Ziel, Belohnung]; item = Seltenheit */
const MEILEN = [
  { id: 'kills', n: 'Kammerjäger', t: 'Bugs besiegen', s: [[100, { bits: 50 }], [1000, { bits: 200 }], [5000, { item: 2 }], [20000, { item: 3 }]] },
  { id: 'siege', n: 'Fortschritt', t: 'Level schaffen', s: [[5, { bits: 80 }], [15, { bits: 250 }], [30, { item: 2 }], [60, { item: 3 }]] },
  { id: 'bosse', n: 'Bossjäger', t: 'Bosse besiegen', s: [[3, { bits: 60 }], [15, { bits: 250 }], [40, { item: 2 }], [100, { item: 3 }]] },
  { id: 'sterne', n: 'Sternensammler', t: 'Sterne sammeln', s: [[15, { bits: 100 }], [45, { bits: 300 }], [90, { item: 3 }]] },
  { id: 'gebaut', n: 'Baumeister', t: 'Türme bauen', s: [[25, { bits: 40 }], [150, { bits: 150 }], [600, { item: 1 }], [2000, { item: 2 }]] },
  { id: 'kills_luft', n: 'Fliegenklatsche', t: 'Flieger besiegen', s: [[50, { bits: 40 }], [500, { bits: 200 }], [2000, { item: 2 }]] },
  { id: 'enten', n: 'Entenflüsterer', t: 'Gummienten besiegen', s: [[1, { bits: 50 }], [5, { item: 1 }], [15, { item: 2 }], [40, { item: 3 }]] },
  { id: 'itemauf', n: 'Schrauber', t: 'Ausrüstung verbessern', s: [[10, { bits: 60 }], [50, { bits: 250 }], [200, { item: 2 }]] },
  { id: 'aufgaben', n: 'Pflichtbewusst', t: 'Tägliche Aufgaben erledigen', s: [[5, { bits: 60 }], [30, { bits: 250 }], [100, { item: 3 }]] },
  /* Sammel-Reihe der Benchmarks: boni = dauerhafter Bonus nach dem Abholen (benchmark.js) */
  { id: 'gold', n: 'Benchmark-Sammler', t: 'Gold-Benchmarks', s: [[1, { bits: 100 }], [5, { boni: { hatk: 5 } }], [10, { bits: 500 }], [15, { boni: { tatk: 5 } }], [25, { item: 3 }], [33, { boni: { hatk: 5, sladen: 5 } }]] },
];

/* Erfolge (einmalig) */
const ERFOLGE = [
  { id: 'erster', n: 'Hallo Welt', t: 'Das erste Level schaffen.', b: 20 },
  { id: 'fehlerfrei', n: 'Fehlerfrei kompiliert', t: 'Ein Level ohne Schaden an der Firewall schaffen.', b: 80 },
  { id: 'sparfuchs', n: 'Sparfuchs', t: 'Ein Level mit höchstens drei Türmen schaffen.', b: 80 },
  { id: 'handbetrieb', n: 'Handbetrieb', t: 'Ein Level ohne Spezialfähigkeit schaffen.', b: 50 },
  { id: 'ente', n: 'Quietschfidel', t: 'Eine Gummiente besiegen.', b: 50 },
  { id: 'stufe5', n: 'Voll ausgebaut', t: 'Einen Turm auf Stufe 5 bringen.', b: 40 },
  { id: 'zeitraffer', n: 'Zeitraffer', t: 'Ein Level auf mindestens dreifacher Geschwindigkeit schaffen.', b: 40 },
  { id: 'g42', n: 'Die Antwort', t: 'In einem Level 42 Strom verbauen.', b: 42 },
  { id: 'evo', n: 'Evolution', t: 'Einen Turm evolvieren.', b: 100 },
  { id: 'ohnewieder', n: 'Kein Neustart nötig', t: 'Ein Level ab Level 20 ohne Wiederbelebung schaffen.', b: 150 },
  { id: 'allezauber', n: 'Zauberlehrling', t: 'Jeden Zauber mindestens einmal wirken.', b: 120 },
  { id: 'kombi3', n: 'Teamwork', t: 'Drei Turm-Kombinationen in einem Level gleichzeitig aktiv haben.', b: 100 },
  { id: 'stress30', n: 'Belastbar', t: 'Im Stresstest Welle 30 erreichen.', b: 200 },
  { id: 'akku10', n: 'Wiederaufladbar', t: 'Insgesamt 10 Batterien nutzen.', b: 50 },
  { id: 'event1', n: 'Hackathon-Sieger', t: 'Ein Event-Level gewinnen.', b: 80 },
  { id: 'mini30', n: 'Bugjäger', t: 'Im Mini-Game Debugging 30 Punkte schaffen.', b: 80 },
  { id: 'voll', n: 'Gut gerüstet', t: 'Alle vier Ausrüstungsplätze belegen.', b: 60 },
  { id: 'fusion', n: 'Upgecycelt', t: 'Zum ersten Mal Ausrüstung upcyceln. Aus drei alten mach ein neues.', b: 40 },
  { id: 'set', n: 'Komplett im Set', t: 'Vier Teile desselben Sets anlegen.', b: 120 },
  { id: 'legendaer', n: 'Legendär', t: 'Ein legendäres Ausrüstungsteil finden.', b: 150 },
  { id: 'selten2', n: 'Zweite Ausgabe', t: 'Ein Teil auf Selten 2 upcyceln.', b: 60 },
  { id: 'episch2', n: 'Director\'s Cut', t: 'Ein Teil auf Episch 2 upcyceln.', b: 150 },
  { id: 'legendaer2', n: 'Remastered', t: 'Ein Teil auf Legendär 2 upcyceln.', b: 300 },
  { id: 'quanten', n: 'Überlagerung', t: 'Ein Quanten-Teil herstellen. Gleichzeitig da und nicht da.', b: 600 },
  { id: 'alleh', n: 'Vollzählig', t: 'Alle Helden freischalten.', b: 300 },
  { id: 'held_proxy', n: 'Zwischengeschaltet', t: 'Proxy freischalten.', b: 100 },
  { id: 'held_thread', n: 'Multitasking', t: 'Thread freischalten.', b: 100 },
  { id: 'held_router', n: 'Verbindung hergestellt', t: 'Router freischalten.', b: 100 },
  { id: 'held_daemon', n: 'Hintergrundprozess', t: 'Daemon freischalten.', b: 100 },
  { id: 'held_patch', n: 'Patchday', t: 'Patch freischalten.', b: 100 },
  { id: 'heldmax', n: 'Ausgelernt', t: 'Einen Helden auf die höchste Stufe bringen.', b: 400 },
  { id: 'b11', n: '1011₂', t: 'Im Härtetest Welle 11 erreichen.', b: 110 },
  { id: 'haerte', n: 'Härtetest bestanden', t: 'Einen Härtetest schaffen.', b: 200 },
  { id: 'befoerdert', n: 'Befördert', t: 'Spielerstufe 10 erreichen.', b: 150 },
  { id: 'kapitel', n: 'Durchgespielt', t: 'Level 30 schaffen.', b: 500 },
  { id: 'paparazzi', n: 'Paparazzi', t: 'Zehn Schnappschüsse sammeln.', b: 150 },
  { id: 'uebertaktet', n: 'Übertaktet', t: 'Den ersten Gold-Benchmark holen.', b: 100 },
  { id: 'overclocker', n: 'Overclocker', t: 'Alle zehn Level eines Kapitels mit Gold-Benchmark schaffen.', b: 400 },
];

/* Statistik: Schlüssel und Beschriftung */
const STATS = [
  ['kills', 'Bugs besiegt'], ['bosse', 'Bosse besiegt'], ['kills_luft', 'Flieger besiegt'], ['enten', 'Gummienten besiegt'],
  ['siege', 'Level geschafft'], ['niederlagen', 'Level verloren'], ['wellen', 'Wellen überstanden'], ['hf', 'Härtetests geschafft'],
  ['gebaut', 'Türme gebaut'], ['ausgebaut', 'Türme aufgewertet'], ['verkauft', 'Türme verkauft'], ['strom', 'Strom geladen'], ['evos', 'Evolutionen'],
  ['frueh', 'Wellen früher gestartet'], ['dmg_held', 'Schaden durch Helden'], ['dmg_turm', 'Schaden durch Türme'], ['krit', 'Kritische Treffer'], ['faehig', 'Fähigkeiten eingesetzt'],
  ['bits_ein', 'Bits verdient'], ['bits_aus', 'Bits ausgegeben'], ['items', 'Ausrüstung gefunden'], ['itemauf', 'Ausrüstung verbessert'],
  ['zerlegt', 'Ausrüstung zerlegt'], ['fusionen', 'Upcycles'], ['aufgaben', 'Tägliche Aufgaben erledigt'], ['zeit', 'Spielzeit'],
];

/* Spielerstufe (Konto): Erfahrung aus allem, was man tut. Jede Stufe bringt Bits, manche schalten etwas frei. */
const KONTO_EP = { kills: 1, wellen: 5, bosse: 25, siege: 40, aufgaben: 30, fusionen: 10, enten: 20 };
/* langsamer seit dem großen Update (Dez. 2026), per ?balance abgestimmt (nur Level gezählt):
   Stufe 6 nach Level 4 (Minispiele), 10 nach Level 8 (Stresstest), 14 nach Level 13 (Härtetests), 18 nach Level 22 (Event).
   Aufgaben, Erfolge und Minispiele bringen in echt zusätzliche EP, dann geht es entsprechend schneller. */
const kontoZiel = (st) => Math.round(300 * Math.pow(1.13, st - 1));
const kontoBits = (st) => 40 + st * 10;
const RAENGE = [[1, 'Praktikant:in'], [5, 'Junior-Dev'], [10, 'Entwickler:in'], [15, 'Senior-Dev'], [20, 'Architekt:in'], [30, 'CTO'], [40, 'Legende']];
const TURM_START = ['pfeil', 'kanone'];
const KONTO = {
  2: { turm: 'frost' }, 3: { turm: 'flak' }, 4: { turm: 'mine' }, 5: { startstrom: 1 }, 6: { turm: 'blitz' }, 7: { kaffee: 1 },
  8: { turm: 'laser' }, 9: { item: 1 }, 10: { reroll: 1 }, 11: { bitsPlus: 10 }, 12: { reroll: 1 }, 13: { item: 1 }, 14: { startstrom: 1 },
  15: { item: 2 }, 16: { festung: 10 }, 17: { bitsPlus: 10 }, 18: { startstrom: 1 }, 19: { item: 2 }, 20: { kaffee: 1, item: 3 },
  22: { festung: 10 }, 24: { reroll: 1 }, 25: { item: 3 }, 27: { bitsPlus: 15 }, 30: { aufstieg: 1, item: 3 }, 35: { festung: 15 }, 40: { item: 3, bitsPlus: 15 },
};

/* Skill-Bücher: je ein offensives und ein defensives Buch pro Level. Werte je Seltenheit [Gewöhnlich, Selten, Episch, Legendär].
   Reichweite 20 = ganze Karte. Aufwerten kostet Bits: Preis x BUCH_AUF[r]. */
const bp = (v) => (v > 0 ? '+' : '') + String(v).replace('.', ',');
const BUECHER = {
  scharf: { art: 'off', n: 'Scharfschützen-Handbuch', turm: 'pfeil', preis: 300, v: { rate: [-25, -15, -5, 0], atk: [0, 0, 10, 25] },
    t: (r, v) => `Schütze: Reichweite über die ganze Karte${v.rate[r] ? ', Feuerrate ' + bp(v.rate[r]) + ' %' : ''}${v.atk[r] ? ', Angriff ' + bp(v.atk[r]) + ' %' : ''}.` },
  radar: { art: 'off', n: 'Radar-Lehrbuch', turm: 'flak', preis: 400, v: { atk: [0, 10, 25, 50] },
    t: (r, v) => `Flak: Reichweite über die ganze Karte${v.atk[r] ? ', Angriff ' + bp(v.atk[r]) + ' %' : ''}.` },
  orbital: { art: 'off', n: 'Orbit-Laser für Anfänger', turm: 'laser', preis: 800, v: { atk: [-20, -10, 0, 15] },
    t: (r, v) => `Laser: Reichweite über die ganze Karte${v.atk[r] ? ', Angriff ' + bp(v.atk[r]) + ' %' : ''}.` },
  artillerie: { art: 'off', n: 'Artillerie-Fibel', turm: 'kanone', preis: 450, v: { rw: [2, 3, 4, 5], fl: [0.2, 0.3, 0.4, 0.6], rate: [-20, -15, -10, 0] },
    t: (r, v) => `Kanone: Reichweite ${bp(v.rw[r])}, Explosionsradius ${bp(v.fl[r])}${v.rate[r] ? ', Feuerrate ' + bp(v.rate[r]) + ' %' : ''}.` },
  eiszeit: { art: 'off', n: 'Eiszeit-Almanach', turm: 'frost', preis: 350, v: { rw: [0.5, 1, 1.5, 2], fl: [0.7, 1, 1.3, 1.6] },
    t: (r, v) => `Frost: Reichweite ${bp(v.rw[r])}, Treffer verlangsamen alle Bugs im Umkreis von ${bp(v.fl[r]).slice(1)}.` },
  tesla: { art: 'off', n: 'Tesla-Tagebuch', turm: 'blitz', preis: 600, v: { spr: [1, 2, 3, 4], weite: [2.3, 2.8, 3.2, 3.6] },
    t: (r, v) => `Blitz: Kettenblitz trifft ${v.spr[r]} Gegner mehr und erreicht Gegner bis ${String(v.weite[r]).replace('.', ',')} Felder entfernt.` },
  zinseszins: { art: 'def', n: 'Generator-Handbuch', turm: 'mine', preis: 500, v: { gen: [30, 50, 75, 100] },
    t: (r, v) => `Generator: ${bp(v.gen[r])} % Ladeleistung.` },
  katalog: { art: 'def', n: 'Akku-Katalog', preis: 350, sym: 'sym_strom', v: { smax: [1, 2, 3, 4] },
    t: (r, v) => `Strom-Obergrenze ${bp(v.smax[r])}.` },
  bollwerk: { art: 'def', n: 'Bauplan Bollwerk', preis: 400, sym: 'sym_hp', v: { hp: [10, 20, 30, 45] },
    t: (r, v) => `Firewall ${bp(v.hp[r])} % max. HP.` },
  kochbuch: { art: 'def', n: 'Kaffee-Kochbuch', preis: 300, sym: 'sym_kaffee', v: { tasse: [1, 1, 2, 2], heil: [25, 30, 35, 45] },
    t: (r, v) => `Kaffee-Vorrat ${bp(v.tasse[r])}, eine Tasse heilt ${v.heil[r]} %.` },
  startkapital: { art: 'def', n: 'Powerbank-Ratgeber', preis: 300, sym: 'sym_strom', v: { strom: [2, 3, 4, 6] },
    t: (r, v) => `Start-Strom ${bp(v.strom[r])}.` },
  wartung: { art: 'def', n: 'Wartungsheft', preis: 450, sym: 'sym_hp', v: { regen: [0.5, 1, 1.5, 2.5] },
    t: (r, v) => `Firewall heilt ${String(v.regen[r]).replace('.', ',')} HP pro Sekunde.` },
};
const BUCH_AUF = [1.5, 3, 6];
/* Skill-Bücher gibt es ab Level 7. Geprüft mit ?balance (v0.33, 02.12.2026): Ohne Bücher schafft der Balance-Bot
   Level 1-7 mit 100 % HP und scheitert ab Level 8 (Welle 14-16). Mit zwei Büchern (Scharfschützen-Handbuch, Bollwerk)
   schafft er Level 8, 9, 11, 12 und 13. Die Bücher kommen also genau ein Level vor dem Sprung. Zum Start gibt es den
   Powerbank-Ratgeber geschenkt (wirkt sofort, braucht keinen Turm). */
const BUCH_AB_LEVEL = 7, BUCH_GESCHENK = 'startkapital';
const buchText = (id, r) => BUECHER[id].t(r, BUECHER[id].v);
const GANZE_KARTE = 20;
const ARTN = { off: 'Offensiv', def: 'Defensiv' };
