/* BaseBug | English. Spieldaten werden beim Start direkt übersetzt (nur wenn Englisch gewählt ist),
   Oberflächentexte laufen über EN (ganzer Text, auch Muster mit {platzhaltern}) und EN_TEIL (Satzteile).
   Humor-Regel: Beschreibungen trocken, mit eigenen englischen Witzen. Anleitungen, Werte und Warnungen sachlich. */
'use strict';
(() => {
if (SPRACHE !== 'en') return;
/* übernimmt die englischen Werte in die Datenobjekte und merkt sich jedes Paar Deutsch -> Englisch */
function mischen(ziel, quelle) {
  for (const k of Object.keys(quelle)) {
    const q = quelle[k], z = ziel[k];
    if (q && typeof q === 'object' && z && typeof z === 'object') mischen(z, q);
    else { if (typeof z === 'string' && typeof q === 'string' && EN[z] == null) EN[z] = q; ziel[k] = q; } } }
const D = {
  KAPITEL: [{ n: 'Green Valley' }, { n: 'Silicon Coast' }, { n: 'Data Mountains' }],
  HERAUSF: { stufen: { leicht: { n: 'Easy' }, mittel: { n: 'Medium' }, schwer: { n: 'Hard' } } },
  REGELN: {
    nur3: { n: 'Only 3 tower types', t: 'Only three random tower types are available today.' },
    ohneLieblings: { n: 'No Cannon, no Laser', t: 'Cannon and Laser stay in storage today.' },
    luftangriff: { n: 'Air Raid', t: 'More fliers than usual.' },
    eilig: { n: 'In a Hurry', t: 'All bugs move 25 % faster.' },
    teuer: { n: 'Power Saving Mode', t: 'Towers cost 1 more power, but power charges 30 % faster.' },
    koffeinfrei: { n: 'Decaf', t: 'No coffee in this level.' } },
  EVENT: { shop: [
    { n: 'Hackathon Part (Epic)', t: 'A gear part from the exclusive Hackathon set, slot of your choice.' },
    { n: 'Data Volume +15', t: 'Refills your data volume by 15 units (even beyond the maximum).' },
    { n: '300 Bits', t: 'Bits for heroes, gear and books.' }] },
  WOCHENZIELE: [{ t: 'Clear {z} levels' }, { t: 'Defeat {z} bosses' }, { t: 'Complete {z} daily challenges' }, { t: 'Start {z} waves early' },
    { t: 'Defeat {z} bugs' }, { t: 'Upcycle {z} times' }, { t: 'Upgrade towers {z} times' }],
  SKINS: { buero: { n: 'Office' } },
  ZAUBER: {
    druckwelle: { n: 'Shockwave', t: 'A wave rolls from the hero to the spawn: small bugs fly back 3 tiles, normal ones 2, large ones and bosses 1.' },
    feuerwelle: { n: 'Fire Wave', t: 'A wall of fire rolls from the hero to the spawn: damage to every bug plus 3 s of burning.' },
    brandherd: { n: 'Hotspot', t: 'Sets a spot on the field on fire for 6 s. Tap the target yourself.' },
    gc: { n: 'Garbage Collector', t: 'Cleans up a spot: 25 % of max. HP as damage (bosses 8 %). Tap the target yourself.' },
    overclock: { n: 'Overclock', t: 'All towers fire 50 % faster for 8 s.' },
    ping: { n: 'Ping', t: 'All bugs take 40 % more damage for 6 s.' } },
  KOMBIS: {
    leitfaehig: { n: 'Conductive', t: 'Lightning deals 30 % more damage to slowed bugs.' },
    eisbrecher: { n: 'Icebreaker', t: 'Cannon deals 25 % more damage to slowed bugs.' },
    luftabwehr: { n: 'Air Defense', t: 'Archer deals 25 % more damage to fliers.' },
    starkstrom: { n: 'High Current', t: 'Laser +20 % attack.' },
    hochspannung: { n: 'High Voltage', t: 'Chain lightning hits one more enemy.' },
    brennpunkt: { n: 'Focal Point', t: 'Cannon and Laser +15 % attack each.' } },
  TIPPS: {
    start: 'Power only charges during a wave. Start the first wave, then you can build towers.',
    ziehen: 'More towers and spells come as level-up cards. At most 5 tower types and 3 spells per level, different ones every attempt.',
    zauber: 'Spells cost power and have a cooldown. Tap the icon at the bottom. Hotspot and Garbage Collector are then placed on the field by you.',
    kombi: 'Tower combo active! Certain pairs of tower types boost each other.',
    wieder: 'The firewall has fallen. You can continue up to three times, the first attempt is free.',
    bauen: 'Enough power! Drag a tower from the bar at the bottom onto a free tile.',
    aufstieg: 'Level-up! Tap the level-up button when you want to pick an upgrade. Later is fine too.',
    karten: 'Tower cards raise all towers of one type by one level. From level 5 an evolution can appear.',
    frueh: 'You can pull in the next wave at any time. The earlier, the more bonus power you get (at most three waves ahead).',
    akku: 'A battery! Tap the battery button at the bottom when you need 3 power fast.',
    levelboss: 'Finale! The level boss is stronger than all others. Defeat it to clear the level.',
    evo: 'Level 5 reached: from now on a rare evolution card for this tower can appear on level-ups.',
    gelaende: 'New: terrain! Towers on mountains (grey tiles with peaks) get more range, bugs walk slower on sand, only fliers come over water.',
    wetter: 'New: weather! Every wave has its own weather, shown in the preview at the top. Rain lowers range, storm speeds up fliers, sunshine brings more Bits.',
    synergie: 'New: synergies! Certain towers placed right next to each other boost one another. A glowing line shows the link.',
    elite: 'New: elite bugs! Bugs with a crown take more hits but drop much more loot.' },
  HELDEN: {
    bit: { artT: 'Single shot', f: { n: 'Ctrl + Z', t: 'Repairs 30 % of the firewall and blocks all damage for 3 s.' },
      info: 'The original. Either on or off. Mostly on.' },
    pixel: { artT: 'Rapid fire', f: { n: 'Turbo', t: 'Fires four times as fast for 5 s.' }, info: 'Tiny, fast, one espresso past reasonable.' },
    byte: { artT: 'Area damage', f: { n: 'Bomb', t: 'Ten times the damage right in the densest group.' }, info: 'Eight bits, one shared opinion: boom.' },
    cache: { artT: 'Slows', f: { n: 'Freeze', t: 'All bugs stand still for 3 s.' }, info: 'Remembers everything. Clearing it fixes most problems, apparently.' },
    root: { artT: 'Chain lightning: hits 3 enemies in a row', f: { n: 'sudo', t: 'All towers get double attack and double fire rate for 6 s.' },
      info: 'Has all the permissions. Never reads the warnings.' },
    proxy: { artT: 'Single shot', f: { n: 'Redirect', t: 'Shield for 5 s: no damage to the firewall. Plus 15 % repair.' }, info: 'Stands between you and the internet. Takes everything, passes on only the good stuff.' },
    thread: { artT: 'Hits 3 targets at once', f: { n: 'Fork', t: 'Twice as many targets per shot for 8 s.' }, info: 'Does three things at once. Usually even the right ones.' },
    router: { artT: 'Fliers first, 2.5x damage to fliers', f: { n: 'Broadcast', t: 'Hits every bug on the map: fliers with eight times, all others with double attack.' }, info: 'Sends every packet to the right address. Moths get express delivery.' },
    daemon: { artT: 'Poison shot: 60 % damage per second for 3 s', f: { n: 'Cron job', t: 'Places a trap in front of the four foremost ground bugs (8 s, triple attack per second).' }, info: 'Runs in the background. Nobody knows exactly what it does, but it works.' },
    patch: { artT: 'Single shot, repairs the firewall by 1 HP/s', f: { n: 'Update', t: 'Repairs 25 % of the firewall, all towers fire 40 % faster for 6 s.' }, info: 'Always arrives on Tuesdays. Fixes what others broke.' } },
  TUERME: {
    pfeil: { n: 'Archer', info: 'Fast single shots.', spez: 'Double shot: hits two targets.' },
    kanone: { n: 'Cannon', info: 'Area damage, ground targets only.', spez: 'Burn: the ground keeps burning for 2 s.' },
    frost: { n: 'Frost', info: 'Slows by 50 %.', spez: 'Ice block: 20 % chance of a 1 s freeze.' },
    flak: { n: 'Flak', info: 'Shoots fliers out of the sky, air targets only.', spez: 'Shrapnel: area damage in the air.' },
    blitz: { n: 'Lightning', info: 'Chain lightning: hits three enemies in a row.', spez: 'Overvoltage: chain lightning hits five enemies.' },
    laser: { n: 'Laser', info: 'Continuous beam, attack per second.', spez: 'Pierce: hits everything along the line.' },
    mine: { n: 'Generator', info: 'Power charges faster during waves.', spez: 'Overcharge: bugs drop batteries 50 % more often.' } },
  STUFE_NAMEN: { atk: 'attack', rate: 'fire rate', rw: 'range', fl: 'blast radius', kette: 'chain target', lahm: 'slow', gen: 'charge rate' },
  EVOS: {
    pfeil: { n: 'Sniper', t: 'Shoots three targets at once, +150 % attack.' },
    kanone: { n: 'Mortar', t: 'Double blast radius, +80 % attack, +1 range.' },
    frost: { n: 'Permafrost', t: 'Every 12 s, freezes all bugs on the whole map for 1.5 s.' },
    flak: { n: 'Defense Shield', t: 'Every salvo hits all fliers in range, +50 % attack.' },
    blitz: { n: 'Thunderstorm', t: 'Every 8 s, lightning strikes up to eight bugs anywhere on the map (triple attack).' },
    laser: { n: 'Prism', t: 'Three beams at once on different targets.' },
    mine: { n: 'Power Plant', t: 'Double charge rate and power cap +3.' } },
  GEGNER: {
    bug: { n: 'Crawler', faeh: 'None. Comes in hordes.', info: 'The common bug. Marked "won\'t fix" since forever.' },
    kaefer: { n: 'Armor Beetle', faeh: 'Lots of HP, slow.', info: 'Cannot be rushed. Cannot be patched either.' },
    motte: { n: 'Moth', faeh: 'Flies: the cannon can\'t hit it.', info: 'The first actual bug in history was a moth. It still brings it up at parties.' },
    wurm: { n: 'Worm', faeh: 'Keeps burrowing and cannot be attacked while underground.', info: 'Spreads itself. Never asks for permission.' },
    virus: { n: 'Virus', faeh: 'Splits into two mini bugs when defeated.', info: 'Do not forward to ten friends.' },
    schild: { n: 'Shield Bug', faeh: 'Carries a shield with 50 % extra HP.', info: 'Has its own firewall. A tiny one, but it is very proud of it.' },
    hotfix: { n: 'Hotfix', faeh: 'Heals nearby bugs by 15 % every 2.5 s.', info: 'Deployed on a Friday at 5 pm. Somehow still running.' },
    phantom: { n: 'Phantom', faeh: 'Turns invisible for a moment every 4 s and cannot be hit then.', info: 'Works on my machine. Vanishes on yours.' },
    glitch: { n: 'Glitch', faeh: 'Disrupts the nearest tower in range for 2 s every 5 s.', info: 'Cannot be reproduced. Is definitely there.' },
    mini: { n: 'Mini Bug', faeh: 'Fast and small.', info: 'Spawned from a virus. Feels underestimated.' },
    ente: { n: 'Rubber Duck', faeh: 'Shows up rarely and waddles off if you let it. Always drops something.',
      info: 'The best debugger in the world. Listens, says nothing, squeaks occasionally.' },
    speicherleck: { n: 'Memory Leak', faeh: 'Drops a mini bug every 3 s.', info: 'Never gets smaller. Everything else just gets fuller.' },
    schleife: { n: 'Infinite Loop', faeh: 'Flies across the whole field in wavy lines.', info: 'while (true) { annoy(); }' },
    bluescreen: { n: 'Bluescreen', faeh: 'Freezes all towers for 1.5 s every 7 s.', info: ':( Your PC ran into a problem. The problem is this boss.' },
    kernel: { n: 'Kernel Panic', faeh: 'Drops mini bugs and freezes towers. Trials only.', info: 'The final boss. Nobody knows who compiled it.' } },
  SLOTS: {
    tastatur: { n: 'Keyboard', stat: 'Hero attack', namen: ['Membrane Keyboard', 'Mechanical Keyboard', 'RGB Keyboard', 'All-Caps Keyboard', 'Quantum Keyboard'] },
    maus: { n: 'Mouse', stat: 'Hero fire rate', namen: ['Ball Mouse', 'Optical Mouse', 'Precision Mouse', '42-Button Mouse', 'Quantum Mouse'] },
    kopfhoerer: { n: 'Headphones', stat: 'Tower attack', namen: ['Earplugs', 'Headset', 'Studio Headphones', 'Noise Cancelling Deluxe', 'Quantum Headphones'] },
    netzteil: { n: 'Power Supply', stat: 'Firewall HP', namen: ['Power Strip', '300 W PSU', '850 W PSU', 'UPS with Backup Power', 'Quantum Battery'] } },
  SETS: {
    buero: { n: 'Office', b2: { t: 'Power charges 12 % faster, experience +8 %' }, b4: { t: 'additionally power charges 18 % faster, experience +10 %, power cap +2' } },
    gaming: { b2: { t: 'Hero attack +12 %' }, b4: { t: 'additionally hero attack +15 %, hero fire rate +20 %, crit. chance +5 %' } },
    server: { b2: { t: 'Attack of all towers +10 %' }, b4: { t: 'additionally attack of all towers +12 %, fire rate +15 %, range +0.2' } },
    retro: { b2: { t: 'Max. firewall HP +15 %' }, b4: { t: 'additionally max. HP +15 %, self-repair 1.5 HP/s, power fence 4/s' } },
    hackathon: { b2: { t: 'Power charges 10 % faster, attack of all towers +8 %' }, b4: { t: 'additionally power charges 12 % faster, tower and hero attack +12 % each' } } },
  RAR: [{ n: 'Common' }, { n: 'Rare' }, { n: 'Epic' }, { n: 'Legendary' }, { n: 'Quantum' }],
  SELTEN: [{ n: 'Common' }, { n: 'Rare' }, { n: 'Epic' }, { n: 'Legendary' }],
  UPGRADES: [
    { n: 'Hero Spirit', z: 'Hero attack' }, { n: 'Rapid Fire', z: 'Hero fire rate' }, { n: 'Lucky Hit', z: 'Crit. chance' },
    { n: 'Bullseye', z: 'Crit. damage (base 200 %)' }, { n: 'Second Run', z: 'Extra hero projectiles' }, { n: 'Short Fuse', z: 'Special ability cooldown' },
    { n: 'Sharper Bits', z: 'Attack of all towers' }, { n: 'Overclocked', z: 'Fire rate of all towers' }, { n: 'Far Sight', z: 'Range of all towers' },
    { n: 'Fast Charge', z: 'Power charges faster' }, { n: 'Bigger Battery', z: 'Power cap' }, { n: 'Learning Curve', z: 'Experience per bug' },
    { n: 'New Power Supply', z: 'Max. firewall HP' }, { n: 'Self-Repair', z: 'Firewall heals HP per second' }, { n: 'Power Fence', z: 'Damage/s to bugs at the firewall' },
    { n: 'Repair', z: 'Heal firewall now (% of max. HP)' }, { n: 'Backup Power', z: 'Power now' },
    { n: 'Mountaineer', z: 'Extra range on mountains' }, { n: 'Umbrella', z: 'Less range lost in rain' }, { n: 'Teamwork', z: 'Strength of neighbour synergies' }, { n: 'Bounty Hunter', z: 'Damage against elite bugs' }],
  WETTER: { klar: { n: 'Clear', t: 'No weather effect.' }, regen: { n: 'Rain', t: 'Range of all towers -0.4.' }, sturm: { n: 'Storm', t: 'Fliers are 40 % faster.' }, sonne: { n: 'Sunshine', t: 'Bugs drop 50 % more Bits.' } },
  NACHBAR: [{ n: 'Shock Frost', t: 'Frost and Lightning side by side: both +20 % attack.' }, { n: 'Plasma', t: 'Cannon and Laser side by side: both +20 % attack.' },
    { n: 'Barrage', t: 'Archer and Flak side by side: both +20 % attack.' }, { n: 'Shatter Frost', t: 'Frost and Cannon side by side: both +20 % attack.' },
    { n: 'Storm Laser', t: 'Lightning and Laser side by side: both +20 % attack.' }, { n: 'Overvoltage', t: 'Generator next to a tower: that tower fires 15 % faster.' }],
  TURM_EXTRA: {
    pfeil: { n: 'Poison Arrows', z: 'Poison: damage/s for 3 s (% of attack)' }, kanone: { n: 'Cluster Bomb', z: 'Blast radius' },
    frost: { n: 'Cold Snap', z: 'Extra slow' }, flak: { n: 'Radar', z: 'Flak range' },
    blitz: { n: 'Overload', z: 'Extra enemies hit per chain lightning' }, laser: { n: 'Magnifier', z: 'Burn: damage/s for 3 s (% of attack)' },
    mine: { n: 'High Voltage', z: 'Extra power/s per generator' } },
  AUFGABEN: [{ t: 'Defeat {z} bugs' }, { t: 'Clear {z} levels' }, { t: 'Build {z} towers' }, { t: 'Use your special ability {z} times' },
    { t: 'Defeat {z} bosses' }, { t: 'Defeat {z} fliers' }, { t: 'Upgrade towers {z} times' }, { t: 'Survive {z} waves' }],
  MEILEN: [{ n: 'Exterminator', t: 'Defeat bugs' }, { n: 'Progress', t: 'Clear levels' }, { n: 'Boss Hunter', t: 'Defeat bosses' },
    { n: 'Star Collector', t: 'Collect stars' }, { n: 'Master Builder', t: 'Build towers' }, { n: 'Fly Swatter', t: 'Defeat fliers' },
    { n: 'Duck Whisperer', t: 'Defeat rubber ducks' }, { n: 'Tinkerer', t: 'Upgrade gear' }, { n: 'Dutiful', t: 'Complete daily tasks' }, { n: 'Benchmark Collector', t: 'Gold benchmarks' }],
  ERFOLGE: [
    { n: 'Hello World', t: 'Clear the first level.' }, { n: 'Compiled Without Errors', t: 'Clear a level without damage to the firewall.' },
    { n: 'Penny Pincher', t: 'Clear a level with at most three towers.' }, { n: 'Manual Mode', t: 'Clear a level without the special ability.' },
    { n: 'Just Ducky', t: 'Defeat a rubber duck.' }, { n: 'Fully Upgraded', t: 'Bring a tower to level 5.' },
    { n: 'Time Lapse', t: 'Clear a level at triple speed or faster.' }, { n: 'The Answer', t: 'Spend 42 power in one level.' },
    { n: 'Evolution', t: 'Evolve a tower.' }, { n: 'No Reboot Required', t: 'Clear a level from level 20 on without a revive.' },
    { n: 'Sorcerer\'s Apprentice', t: 'Cast every spell at least once.' }, { n: 'Teamwork', t: 'Have three tower combos active at once in a level.' },
    { n: 'Resilient', t: 'Reach wave 30 in the Stress Test.' }, { n: 'Rechargeable', t: 'Use 10 batteries in total.' },
    { n: 'Hackathon Winner', t: 'Win an event level.' }, { n: 'Bug Hunter', t: 'Score 30 points in the Debugging mini-game.' },
    { n: 'Well Equipped', t: 'Fill all four gear slots.' }, { n: 'Upcycled', t: 'Upcycle gear for the first time. Three old ones make a new one.' },
    { n: 'Full Set', t: 'Equip four parts of the same set.' }, { n: 'Legendary', t: 'Find a legendary gear part.' },
    { n: 'Second Edition', t: 'Upcycle a part to Rare 2.' }, { n: 'Director\'s Cut', t: 'Upcycle a part to Epic 2.' }, { n: 'Remastered', t: 'Upcycle a part to Legendary 2.' },
    { n: 'Superposition', t: 'Make a Quantum part. There and not there at the same time.' },
    { n: 'Full House', t: 'Unlock all heroes.' },
    { n: 'Man in the Middle', t: 'Unlock Proxy.' }, { n: 'Multitasking', t: 'Unlock Thread.' }, { n: 'Connection Established', t: 'Unlock Router.' },
    { n: 'Background Process', t: 'Unlock Daemon.' }, { n: 'Patch Tuesday', t: 'Unlock Patch.' }, { n: 'Fully Trained', t: 'Bring a hero to the highest level.' }, { t: 'Reach wave 11 in a Trial.' }, { n: 'Trial Passed', t: 'Clear a Trial.' },
    { n: 'Promoted', t: 'Reach player level 10.' }, { n: 'Completed', t: 'Clear level 30.' }, { n: 'Paparazzi', t: 'Collect ten snapshots.' }, { n: 'Overclocked', t: 'Get your first gold benchmark.' }, { n: 'Overclocker', t: 'Clear all ten levels of a chapter with a gold benchmark.' }],
  STATS: [[0, 'Bugs defeated'], [0, 'Bosses defeated'], [0, 'Fliers defeated'], [0, 'Rubber ducks defeated'], [0, 'Levels cleared'], [0, 'Levels lost'],
    [0, 'Waves survived'], [0, 'Trials cleared'], [0, 'Towers built'], [0, 'Towers upgraded'], [0, 'Towers sold'], [0, 'Power charged'], [0, 'Evolutions'],
    [0, 'Waves started early'], [0, 'Hero damage'], [0, 'Tower damage'], [0, 'Critical hits'], [0, 'Abilities used'], [0, 'Bits earned'], [0, 'Bits spent'],
    [0, 'Gear found'], [0, 'Gear upgraded'], [0, 'Gear salvaged'], [0, 'Upcycles'], [0, 'Daily tasks completed'], [0, 'Play time']],
  RAENGE: [[0, 'Intern'], [0, 'Junior Dev'], [0, 'Developer'], [0, 'Senior Dev'], [0, 'Architect'], [0, 'CTO'], [0, 'Legend']],
  BUECHER: { scharf: { n: 'Sniper Handbook' }, radar: { n: 'Radar Textbook' }, orbital: { n: 'Orbital Laser for Beginners' }, artillerie: { n: 'Artillery Primer' },
    eiszeit: { n: 'Ice Age Almanac' }, tesla: { n: 'Tesla\'s Diary' }, zinseszins: { n: 'Generator Handbook' }, katalog: { n: 'Battery Catalog' },
    bollwerk: { n: 'Bulwark Blueprint' }, kochbuch: { n: 'Coffee Cookbook' }, startkapital: { n: 'Power Bank Guide' }, wartung: { n: 'Maintenance Booklet' } },
  ARTN: { off: 'Offensive', def: 'Defensive' },
};
/* Arrays mit [Schlüssel, Text]: nur den Text ersetzen */
for (const name of ['STATS', 'RAENGE']) D[name] = D[name].map(([, t]) => ({ 1: t }));
const ZIELE = { KAPITEL, HERAUSF, REGELN, EVENT, WOCHENZIELE, SKINS, ZAUBER, KOMBIS, TIPPS, HELDEN, TUERME, STUFE_NAMEN, EVOS, GEGNER, SLOTS, SETS, RAR, SELTEN,
  UPGRADES, TURM_EXTRA, AUFGABEN, MEILEN, ERFOLGE, STATS, RAENGE, BUECHER, ARTN, WETTER, NACHBAR };
for (const k of Object.keys(D)) mischen(ZIELE[k], D[k]);

/* Texte, die in den Daten als Funktion stehen */
const zk = (v) => String(v);
const B = BUECHER;
B.scharf.t = (r, v) => `Archer: range across the whole map${v.rate[r] ? ', fire rate ' + bp(v.rate[r]) + ' %' : ''}${v.atk[r] ? ', attack ' + bp(v.atk[r]) + ' %' : ''}.`;
B.radar.t = (r, v) => `Flak: range across the whole map${v.atk[r] ? ', attack ' + bp(v.atk[r]) + ' %' : ''}.`;
B.orbital.t = (r, v) => `Laser: range across the whole map${v.atk[r] ? ', attack ' + bp(v.atk[r]) + ' %' : ''}.`;
B.artillerie.t = (r, v) => `Cannon: range ${bp(v.rw[r])}, blast radius ${bp(v.fl[r])}${v.rate[r] ? ', fire rate ' + bp(v.rate[r]) + ' %' : ''}.`;
B.eiszeit.t = (r, v) => `Frost: range ${bp(v.rw[r])}, hits slow all bugs within ${bp(v.fl[r]).slice(1)}.`;
B.tesla.t = (r, v) => `Lightning: chain lightning hits ${v.spr[r]} more enemies and reaches enemies up to ${zk(v.weite[r])} tiles away.`;
B.zinseszins.t = (r, v) => `Generator: ${bp(v.gen[r])} % charge rate.`;
B.katalog.t = (r, v) => `Power cap ${bp(v.smax[r])}.`;
B.bollwerk.t = (r, v) => `Firewall ${bp(v.hp[r])} % max. HP.`;
B.kochbuch.t = (r, v) => `Coffee supply ${bp(v.tasse[r])}, one cup heals ${v.heil[r]} %.`;
B.startkapital.t = (r, v) => `Starting power ${bp(v.strom[r])}.`;
B.wartung.t = (r, v) => `Firewall heals ${zk(v.regen[r])} HP per second.`;
})();

/* Stufentext der Türme (ersetzt die deutsche Fassung aus daten.js) */
if (SPRACHE === 'en') window.stufeText = function (a, st) { const s = TURM_STUFEN[a][st - 2]; if (!s) return '';
  return Object.entries(s).map(([k, v]) => k === 'spez' ? 'Special ability: ' + TUERME[a].spez
    : '+' + v + (['atk', 'rate', 'gen', 'lahm'].includes(k) ? ' %' : '') + ' ' + STUFE_NAMEN[k]).join(', '); };

/* Oberfläche: ganze Texte und Muster */
Object.assign(EN, {
  'BaseBug | Base B': 'BaseBug | Base B',
  /* Hauptmenü und Reiter */
  'Spielen': 'Play', 'Helden': 'Heroes', 'Ausrüstung': 'Gear', 'Aufgaben': 'Tasks', 'Archiv': 'Archive', 'Store': 'Store', 'Menü': 'Menu',
  'Einstellungen': 'Settings', 'EINSTELLUNGEN': 'SETTINGS', 'Optionen': 'Options', 'Töne': 'Sound', 'Vibration': 'Vibration', 'Schadenszahlen': 'Damage numbers',
  'Dunkelmodus': 'Dark mode', 'Infos': 'Info', 'Info': 'Info', 'Fertig': 'Done', 'Schließen': 'Close', 'Zurück': 'Back', 'Weiter': 'Continue', 'Nochmal': 'Retry',
  'Spielstand exportieren': 'Export save', 'Spielstand importieren': 'Import save', 'Spielstand löschen': 'Delete save', 'Spielstand reparieren': 'Repair save',
  'Einstellungen öffnen': 'Open settings',
  'Der Spielstand liegt nur auf diesem Gerät. Kein Konto, kein Server, kein Tracking. Zum Sichern oder für ein anderes Gerät: exportieren und dort wieder importieren.':
    'Your save lives on this device only. No account, no server, no tracking. To back it up or move to another device: export it here and import it there.',
  'Wirklich alles löschen?': 'Really delete everything?', 'Wirklich zerlegen?': 'Really salvage?', 'Ersetzt den aktuellen Stand. Datei wählen?': 'This replaces your current save. Choose a file?',
  '✓ Spielstand gespeichert.': '✓ Save exported.',
  '✗ Die Datei ist kein gültiges JSON. Der aktuelle Spielstand bleibt unverändert.': '✗ The file is not valid JSON. Your current save stays unchanged.',
  '✗ Die Datei wurde verändert (Prüfsumme passt nicht). Der aktuelle Spielstand bleibt unverändert.': '✗ The file was modified (checksum does not match). Your current save stays unchanged.',
  '✗ Diese Datei ist kein BaseBug-Spielstand. Der aktuelle Spielstand bleibt unverändert.': '✗ This file is not a BaseBug save. Your current save stays unchanged.',
  'Der gespeicherte Spielstand passt nicht zu seiner Prüfsumme. Er wird weiter geladen und in den Infos als „bearbeitet“ markiert.':
    'The stored save does not match its checksum. It is still loaded and marked as "edited" in the info section.',
  'Der gespeicherte Spielstand wurde von außen verändert. Der letzte gültige Stand ist wieder geladen.': 'The stored save was modified from outside. The last valid save has been restored.',
  'Der Spielstand enthält ungültige Werte. Tipp: Im Menü „Spielstand reparieren“ oder einen anderen Stand importieren.':
    'The save contains invalid values. Tip: use "Repair save" in the menu or import another save.',
  'Es wurde nichts Ungültiges gefunden.': 'Nothing invalid was found.',
  'BaseBug: Menü konnte nicht angezeigt werden': 'BaseBug: the menu could not be displayed',
  'Im Level ist ein Fehler aufgetreten. Dein Spielstand ist sicher, gefundene Beute bleibt erhalten.': 'An error occurred in the level. Your save is safe and any loot you found is kept.',
  'FEHLER IM SPIELSTAND': 'SAVE ERROR', 'Da ist ein Bug im Speicher.': 'There is a bug in the save.',
  'Der Spielstand enthält Werte, mit denen das Menü nicht umgehen kann. Reparieren ersetzt nur die ungültigen Einträge, der Rest bleibt erhalten.':
    'The save contains values the menu cannot handle. Repairing only replaces the invalid entries, everything else is kept.',
  'Noch nicht (beim nächsten Start)': 'Not yet (on next start)', 'bearbeitet': 'edited', 'Prüfsumme in Ordnung': 'checksum OK',
  /* Hilfe und Tasten */
  'TASTENKÜRZEL': 'KEYBOARD SHORTCUTS', 'Tastenkürzel': 'Keyboard shortcuts', 'Tastenkürzel:': 'Keyboard shortcuts:', 'Leertaste': 'Space', 'Entf': 'Del', 'Esc': 'Esc', 'bis': 'to',
  'Welle starten': 'Start wave', 'Spezialfähigkeit': 'Special ability', 'Kaffee trinken': 'Drink coffee', 'Batterie nutzen (+3 Strom)': 'Use battery (+3 power)',
  'Aufstieg: Verbesserung wählen': 'Level-up: choose an upgrade', 'Auto-Start an/aus': 'Auto start on/off', 'Tempo, beim Aufstieg: Karte wählen': 'Speed, on level-up: choose card',
  'Gewählten Turm verschieben': 'Move selected tower', 'Gewählten Turm verkaufen': 'Sell selected tower', 'Pause': 'Pause', 'PAUSE': 'PAUSE',
  'Auswahl aufheben, sonst Pause': 'Clear selection, otherwise pause', 'Diese Hilfe': 'This help', 'Verstanden': 'Got it', 'drücken.': '.',
  'Turm aus der Leiste unten auf ein freies Feld ziehen oder Turm anklicken und dann ein Feld. Gebaute Türme anklicken zum Verschieben oder Verkaufen. Strom lädt während der Wellen, Turmstufen gibt es über Aufstiegskarten.':
    'Drag a tower from the bar at the bottom onto a free tile, or click a tower and then a tile. Click built towers to move or sell them. Power charges during waves, tower levels come from level-up cards.',
  /* Spielfeld */
  'Welle 1 starten': 'Start wave 1', 'Welle {n} starten': 'Start wave {n}', 'Welle läuft ...': 'Wave running ...', 'Welle {a}/{b}': 'Wave {a}/{b}', 'LEVEL 1': 'LEVEL 1',
  'Aufstieg': 'Level-up', 'Aufstieg!': 'Level-up!', 'Krit!': 'Crit!', 'Quak!': 'Quack!', 'Glitch!': 'Glitch!', 'Permafrost!': 'Permafrost!', '+1 Kaffee': '+1 coffee', '+1 Batterie': '+1 battery',
  'Verbesserung wählen': 'Choose an upgrade', 'Später wählen': 'Choose later', 'AKTIVE BONI': 'ACTIVE BONUSES', 'Aktive Verbesserungen': 'Active upgrades',
  'Noch keine Boni. Aufstiege bringen Verbesserungen.': 'No bonuses yet. Level-ups bring upgrades.',
  'Kurz durchatmen.': 'Take a breather.', 'Die Bugs warten. Höflich.': 'The bugs are waiting. Politely.', 'Aufgeben': 'Give up', 'Level verlassen': 'Leave level',
  'LEVEL GESCHAFFT': 'LEVEL CLEARED', 'WELLE GESCHAFFT': 'WAVE CLEARED', 'FIREWALL GEFALLEN': 'FIREWALL DOWN', 'Noch nicht aufgeben?': 'Not giving up yet?',
  'Gefundene Beute bleibt erhalten.': 'Any loot you found is kept.', 'Wiederbeleben': 'Revive', 'Sauber.': 'Clean.', 'Gut': 'Good', 'NEU': 'NEW',
  'Bauen': 'Build', 'BAUEN': 'BUILD', 'Turm bauen': 'Build tower', 'Verkaufen': 'Sell', 'Verschieben': 'Move', 'Verkaufen (Entf)': 'Sell (Del)', 'Verschieben (V)': 'Move (V)',
  'Bauen und Infos': 'Build and info', 'Spielfeld': 'Playing field', 'Geschwindigkeit': 'Speed', 'Vollbild': 'Fullscreen', 'Nächste Welle automatisch starten': 'Start next wave automatically',
  'Batterie nutzen: +3 Strom': 'Use battery: +3 power', 'Türme: auf ein Feld ziehen oder antippen': 'Towers: drag onto a tile or tap', 'Zurück zu den Spielen von Base B': 'Back to the Base B games',
  'Datenvolumen': 'Data volume', 'Spielerstufe': 'Player level', 'Zug': 'Move', 'Auto': 'Auto', 'Optionen ': 'Options',
  'Strom lädt nur während einer Welle.': 'Power only charges during a wave.', 'Welle starten: Strom lädt während der Welle.': 'Start the wave: power charges during the wave.',
  'Dann Türme aus der Leiste aufs Feld ziehen.': 'Then drag towers from the bar onto the field.', 'lädt in Welle': 'charges in wave',
  'Turm antippen, um zu sehen, was er kann.': 'Tap a tower to see what it can do.', 'Spezialfähigkeit aktiv': 'Special ability active',
  'Freier Platz: weitere Türme kommen als Aufstiegskarten': 'Free slot: more towers come as level-up cards',
  'Freier Platz: Zauber kommen als Aufstiegskarten': 'Free slot: spells come as level-up cards', 'Ziel tippen': 'Tap target', '+ Zauber': '+ Spell',
  'Etappe geschafft | Belohnung im Menü': 'Checkpoint reached | reward in the menu', 'Auf ein freies Feld ziehen oder Feld antippen.': 'Drag onto a free tile or tap a tile.',
  '✗ Zu wenig Strom': '✗ Not enough power', '✗ Mehr als die Strom-Obergrenze.': '✗ More than the power cap.', 'Neustart der Firewall!': 'Firewall rebooted!',
  'Womit fängst du an?': 'What do you start with?', 'LEVELSTART | ERSTER TURM': 'LEVEL START | FIRST TOWER', 'TÜRME': 'TOWERS', 'Alle Türme': 'All towers', 'Karte': 'Card',
  'Belohnung liegt im Menü unter „Spielen“ zum Abholen bereit': 'Reward is waiting for you in the menu under "Play"',
  'Gilt für {a} und alle neuen': 'Applies to {a} and all new ones', 'den gebauten': 'the built one', 'alle {n} gebauten': 'all {n} built ones',
  'Noch keiner gebaut | gilt für alle neuen': 'None built yet | applies to all new ones', '{n}x gewählt': 'picked {n}x',
  'Abklingzeit {n} s. Lädt während der Wellen.': 'Cooldown {n} s. Charges during waves.', 'Kommt als seltene Aufstiegskarte.': 'Comes as a rare level-up card.',
  'Strom lädt während der Wellen schneller.': 'Power charges faster during waves.',
  /* Ende eines Levels */
  'Bugs besiegt': 'bugs defeated', 'Stufe erreicht': 'level reached', 'Wellen überstanden': 'waves survived', 'neuer Rekord!': 'new record!', 'Rekord': 'record', 'wiederbelebt': 'revived',
  'Event-Marken (jetzt {n})': 'event tokens (now {n})', 'BEUTE': 'LOOT', 'SCHADEN JE QUELLE': 'DAMAGE BY SOURCE',
  /* Level-Auswahl */
  'Level zurück': 'Previous level', 'Level weiter': 'Next level', '{a} von 3 Sternen': '{a} of 3 stars', 'BOSS ALLE 5 WELLEN': 'BOSS EVERY 5 WAVES',
  'Erstbelohnung': 'First-clear reward', 'Belohnung': 'Reward', 'Höchstes Level': 'Highest level',
  'Belohnungen abholbereit': 'Rewards ready to claim', 'Belohnungen bereit': 'Rewards ready', 'Alle abholen': 'Claim all', 'Abholen': 'Claim',
  'Eintrag': 'entry', 'Einträge': 'entries', 'Neue Ausrüstung': 'New gear', 'Datenvolumen aufgefüllt': 'Data volume refilled',
  'Ein Aufstieg der Spielerstufe füllt es ganz auf.': 'A player level-up refills it completely.',
  'Du hast {n} von {m} Einheiten. Ein Level oder eine Herausforderung kostet {k}.': 'You have {n} of {m} units. A level or a challenge costs {k}.',
  'Nächste Einheit in {a}, voll in {b}.': 'Next unit in {a}, full in {b}.', 'Datenvolumen: nächste Einheit in {a}': 'Data volume: next unit in {a}',
  /* Aufgaben, Herausforderungen, Event, Extras */
  'AUFGABEN': 'TASKS', 'Zu tun': 'To do', 'Täglich': 'Daily', 'Wöchentlich': 'Weekly', 'Meilensteine': 'Milestones', 'Erfolge': 'Achievements', 'Statistik': 'Statistics',
  'Alle drei erledigt': 'All three done', 'Neue Aufgaben gibt es jeden Tag ab Mitternacht.': 'New tasks arrive every day at midnight.',
  'Neue Wochenziele gibt es jeden Montag. Woche {w}.': 'New weekly goals every Monday. Week {w}.', 'Bonus: 50 Bits + Ausrüstung (Selten)': 'Bonus: 50 Bits + gear (Rare)',
  '50 Bits + Ausrüstung (Selten)': '50 Bits + gear (Rare)', '✓ erledigt': '✓ done',
  'Bonus: {b} Bits + Ausrüstung ({r})': 'Bonus: {b} Bits + gear ({r})',
  '{n} von {m} freigeschaltet.': '{n} of {m} unlocked.',
  'TÄGLICHE HERAUSFORDERUNG | {k}': 'DAILY CHALLENGE | {k}',
  '{w} Wellen, Level {l}. Jede Stufe gibt einmal am Tag die volle Belohnung, Wiederholungen bringen 20 % der Bits.':
    '{w} waves, level {l}. Each difficulty gives the full reward once a day, repeats give 20 % of the Bits.',
  'WOCHEN-EVENT | {w}': 'WEEKLY EVENT | {w}', '{m} Marken': '{m} tokens', 'Event spielen': 'Play event', 'Event-Shop': 'Event shop', 'EVENT-SHOP': 'EVENT SHOP',
  '{w} Wellen mit der Regel': '{w} waves with the rule', 'Kaufen | {p} Marken': 'Buy | {p} tokens', 'Abbrechen': 'Cancel', 'Du hast {m} Marken.': 'You have {m} tokens.',
  'Du hast {m} Marken. Dir fehlen {f}.': 'You have {m} tokens. You need {f} more.',
  'HÄRTETESTS | 20 WELLEN, 4 BOSSE': 'TRIALS | 20 WAVES, 4 BOSSES', 'Härtetest': 'Trial', 'Härtetest {n}: {k}': 'Trial {n}: {k}', 'Start': 'Start',
  'STRESSTEST': 'STRESS TEST', 'Wellen ohne Ende': 'Endless waves', 'Starten': 'Start', 'MINI-GAME': 'MINI-GAME', 'Debugging': 'Debugging', 'Morgen wieder': 'Back tomorrow',
  'Heutige Belohnung schon erhalten.': 'Today\'s reward already received.', 'Rekord: Welle {w}.': 'Record: wave {w}.', 'Heute: {n} Bits je Welle.': 'Today: {n} Bits per wave.',
  'Bugs antippen, Features in Ruhe lassen. Noch {r} von {m} Versuchen heute. Bestwert: {b}.': 'Tap bugs, leave features alone. {r} of {m} tries left today. Best: {b}.',
  'Bugs antippen (+1). Die Gummiente ist ein Feature: nicht antippen (-2).': 'Tap bugs (+1). The rubber duck is a feature: don\'t tap it (-2).',
  'MINI-GAME | DEBUGGING': 'MINI-GAME | DEBUGGING', 'MINI-GAME | ERGEBNIS': 'MINI-GAME | RESULT', 'Punkte': 'Points', 'Zeit': 'Time', '{p} Punkte': '{p} points', '{p} Punkte | Rekord!': '{p} points | Record!',
  'Diesmal keine Bits.': 'No Bits this time.', '+{b} Bits liegen unter „Spielen“ zum Abholen bereit.': '+{b} Bits are waiting for you under "Play".',
  /* Helden und Ausrüstung */
  'HELDEN': 'HEROES', 'Wer jagt die Bugs?': 'Who hunts the bugs?', 'GESPERRT': 'LOCKED', 'Atk.': 'Atk.', 'Feuerrate': 'Fire rate', 'Krit.': 'Crit.', 'Angriff': 'Attack',
  '{n} % (doppelter Schaden)': '{n} % (double damage)', 'Einsetzen': 'Select', 'Freischalten | {p} Bits': 'Unlock | {p} Bits', 'Verbessern | {p} Bits': 'Upgrade | {p} Bits',
  'Höchste Stufe': 'Max level', 'Höchste Stufe erreicht.': 'Max level reached.', 'Anlegen': 'Equip', 'Ablegen': 'Unequip', 'Zerlegen | +{b} Bits': 'Salvage | +{b} Bits',
  'AUSRÜSTUNG': 'GEAR', 'Kampfkraft {n}': 'Power rating {n}', 'SETS': 'SETS', 'TURM-SKINS': 'TOWER SKINS', 'Standard': 'Default', 'ZUSATZBONI IM LEVEL': 'EXTRA BONUSES IN LEVEL',
  'INVENTAR | {n} TEILE': 'INVENTORY | {n} PARTS', 'SELTENHEITS-BONI': 'RARITY BONUSES', 'ZUSATZBONI': 'EXTRA BONUSES', 'Set': 'Set',
  '{n} gleiche Teile (gleicher Platz, gleiche Seltenheit) lassen sich zur nächsten Seltenheit upcyceln.': '{n} identical parts (same slot, same rarity) can be upcycled to the next rarity.',
  'Die schwächsten Teile werden zuerst verwendet, 50 % der investierten Bits gibt es zurück.': 'The weakest parts are used first, 50 % of the invested Bits are refunded.',
  'Lege vier Teile desselben Sets an, um das passende Aussehen für deine Türme freizuschalten.': 'Equip four parts of the same set to unlock the matching look for your towers.',
  'Noch leer. Bosse, Gummienten und jedes fünfte Level lassen Ausrüstung fallen.': 'Still empty. Bosses, rubber ducks and every fifth level drop gear.',
  'Seltene, epische und legendäre Teile bringen Zusatzboni. Vier Teile desselben Sets bringen einen Set-Bonus.': 'Rare, epic and legendary parts bring extra bonuses. Four parts of the same set bring a set bonus.',
  'Upcyceln': 'Upcycle', 'UPCYCLING | {n} MÖGLICH': 'UPCYCLING | {n} POSSIBLE', 'ERGEBNIS-SET': 'RESULT SET', 'Alles upcyceln | {n} Upcycles': 'Upcycle all | {n} upcycles',
  'Nichts mehr zu upcyceln.': 'Nothing left to upcycle.', 'Upcyceln ({a}/{b})': 'Upcycle ({a}/{b})', '{n} Stück': '{n} pcs',
  'Neue Stufe mit gemischten Sets: Bitte bei den markierten Zeilen das Ergebnis-Set wählen und dann erneut „Alles upcyceln“ tippen.':
    'New tier with mixed sets: choose the result set in the marked rows, then tap "Upcycle all" again.',
  'SKILL-BÜCHER': 'SKILL BOOKS', 'Bibliothek': 'Library', 'Buch wählen': 'Choose book', 'OFFENSIV': 'OFFENSIVE', 'DEFENSIV': 'DEFENSIVE',
  'Pro Level ein offensives und ein defensives Buch. Einmal gekauft, gehört es dir. Mit Bits zu höherer Seltenheit aufwerten.':
    'One offensive and one defensive book per level. Once bought, it is yours. Upgrade to a higher rarity with Bits.',
  /* Spielerstufe und Archiv */
  'SPIELERSTUFE': 'PLAYER LEVEL', '{a} / {b} EP bis Stufe {c}': '{a} / {b} XP to level {c}',
  'EP gibt es für Bugs (1), Wellen (5), Bosse (25), Gummienten (20), geschaffte Level (40 + 5 je Levelnummer), Tagesaufgaben (30), Upcycles (10) und Erfolge (25).':
    'XP comes from bugs (1), waves (5), bosses (25), rubber ducks (20), cleared levels (40 + 5 per level number), daily tasks (30), upcycles (10) and achievements (25).',
  'ARCHIV': 'ARCHIVE', 'Enzyklopädie': 'Encyclopedia', 'Gegner': 'Enemies', 'Türme': 'Towers', 'Zauber': 'Spell', 'Wiki': 'Wiki', 'Fähigkeit': 'Ability',
  '+9 % HP je Level, +7 % je Welle': '+9 % HP per level, +7 % per wave', ' KB, nur auf diesem Gerät': ' KB, on this device only',
});
/* Satzteile: greifen, wenn kein ganzer Text passt (z. B. bei zusammengesetzten Anzeigen) */
Object.assign(EN_TEIL, {
  'Stufe': 'Level', 'STUFE': 'LEVEL', 'St.': 'Lv.', 'Welle': 'Wave', 'WELLE': 'WAVE', 'Wellen': 'waves', 'WELLEN': 'WAVES', 'Strom': 'power', 'STROM': 'POWER',
  'Strom/s': 'power/s', 'Türme': 'towers', 'TÜRME': 'TOWERS', 'Turm': 'Tower', 'TURM': 'TOWER', 'Ausrüstung': 'gear', 'AUSRÜSTUNG': 'GEAR',
  'Belohnung': 'Reward', 'Abholen': 'Claim', 'Verbessern': 'Upgrade', 'Zerlegen': 'Salvage', 'Freischalten': 'Unlock', 'Bauen': 'Build', 'Verkaufen': 'Sell',
  'Neu ziehen': 'Reroll', 'gratis': 'free', 'Weiter': 'Continue', 'Marken': 'tokens', 'Spielerstufe': 'player level', 'ab Spielerstufe': 'from player level',
  'Datenvolumen': 'Data volume', 'Boden': 'Ground', 'Luft': 'Air', 'Ziele': 'Targets', 'Reichw.': 'Range', 'Rate': 'Rate', 'ganze Karte': 'whole map', 'Dauerstrahl': 'Continuous beam',
  'Abklingzeit': 'Cooldown', 'Härtetest': 'Trial', 'HÄRTETEST': 'TRIAL', 'Herausforderung': 'Challenge', 'Etappe': 'Checkpoint', 'Level-Boss': 'Level boss', 'FINALE': 'FINALE',
  'DANACH': 'AFTER THAT', 'NÄCHSTE': 'NEXT', 'Trostpreis': 'Consolation prize', 'abgebrochen': 'aborted', 'davon Ausrüstung': 'including gear', 'noch ca.': 'approx.',
  'NOCH': 'LEFT', 'heute aus': 'off today', 'lädt während der nächsten Welle': 'charges during the next wave', 'Nächste Welle in': 'Next wave in',
  'früher starten': 'start early', 'jetzt': 'now', 'Batterie': 'battery', 'Bits (du hast': 'Bits (you have', 'übrig)': 'left)', 'wählen': 'choose',
  'Aktiv:': 'Active:', 'Evolution möglich:': 'Evolution possible:', 'Skill-Buch:': 'Skill book:', 'Aufstiegskarte': 'level-up card', 'Spezialfähigkeit:': 'Special ability:',
  'je Generator': 'per generator', 'während der Wellen': 'during waves', 'Kombi': 'Combo', 'Zauber': 'Spell', 'Firewall': 'Firewall', 'GEFALLEN': 'DOWN', 'VERSUCH': 'ATTEMPT',
  'Wiederbeleben': 'Revive', 'HP zurück, alle Bugs werden': 'HP restored, all bugs are pushed back', 'Felder zurückgeschoben und': 'tiles and stunned for', 'Bits, du hast': 'Bits, you have',
  'AUFSTIEG': 'LEVEL-UP', 'Spielfeld': 'Playing field', 'Herausforderung (': 'Challenge (', 'aktiv': 'active', 'gesperrt': 'locked', 'Gesperrt': 'Locked',
  'ca.': 'approx.', 'garantiert': 'guaranteed', 'Ausrüstungsteil': 'gear part', 'Teile': 'parts', 'Teil': 'part', 'Seltenheit': 'rarity', 'Stück': 'pcs',
  'Wiederholung': 'Repeat', 'Geschafft': 'Cleared', 'legendäre': 'legendary', 'epische': 'epic', 'Spielstand geladen': 'Save loaded', 'ungültige Einträge wurden': 'invalid entries were',
  'ungültiger Eintrag wurde': 'invalid entry was', 'repariert': 'repaired', 'Bits aus Leveln': 'Bits from levels', 'Kaffee-Vorrat': 'Coffee supply', 'Start-Strom': 'Starting power',
  'Karten neu ziehen: +1 gratis pro Level': 'Reroll cards: +1 free per level', 'Zweiter Platz für Skill-Bücher': 'Second slot for skill books',
  'Deine Türme können jetzt im': 'your towers can now be built in the', '-Look bauen. Auswahl im Tab „Ausrüstung“.': ' look. Choose it in the "Gear" tab.',
  'Abholbereit': 'Ready to claim', 'ABHOLBEREIT': 'READY TO CLAIM', 'aktiv ': 'active ', 'EPISCH': 'EPIC', 'SET': 'SET', 'Bonus': 'Bonus', 'Wellen früher starten': 'waves started early',
  'Stufe 4:': 'Level 4:', 'Kosten': 'Cost', 'erhalten': 'received', 'Tägliche Aufgaben': 'Daily tasks', 'je Welle': 'per wave', 'je Level': 'per level', 'je Stufe': 'per level',
  'und': 'and', 'von': 'of', 'mit': 'with', 'für': 'for', 'oder': 'or', 'pro': 'per', 'je': 'per', 'ab': 'from', 'alle': 'all', 'Alle': 'All', 'Neu': 'New', 'neu': 'new',
  'Gummiente': 'Rubber duck', 'Gummienten': 'rubber ducks', 'Flieger': 'fliers', 'Bosse': 'bosses', 'Sterne': 'stars', 'Sekunden': 'seconds', 'Minuten': 'minutes',
  'gewählt': 'picked', 'erreicht': 'reached', 'besiegt': 'defeated', 'geschafft': 'cleared', 'verloren': 'lost', 'Erfahrung': 'experience', 'Angriff': 'attack', 'Reichweite': 'range',
});
/* Oberfläche, zweiter Teil: zusammengesetzte Anzeigen im Level, Menü und Archiv */
Object.assign(EN, {
  'Schneller spielen': 'Play faster', 'OK': 'OK', 'Datenvolumen ist voll': 'Data volume is full', 'voll': 'full', 'Strom': 'Power', 'Strom ist voll': 'Power is full',
  '{r} | {a} / {b} EP': '{r} | {a} / {b} XP', 'KAPITEL {n}': 'CHAPTER {n}', '{n} WELLEN | BOSS ALLE 5 WELLEN': '{n} WAVES | BOSS EVERY 5 WAVES',
  'Erstbelohnung: ca. {n} Bits': 'First-clear reward: approx. {n} Bits', 'Belohnung: ca. {n} Bits': 'Reward: approx. {n} Bits',
  'Erstbelohnung: ca. {n} Bits + garantiert Ausrüstung ({r})': 'First-clear reward: approx. {n} Bits + guaranteed gear ({r})',
  'Belohnung: ca. {n} Bits + garantiert Ausrüstung ({r})': 'Reward: approx. {n} Bits + guaranteed gear ({r})',
  'Nächste Freischaltung bei Spielerstufe {n}: {x}': 'Next unlock at player level {n}: {x}', 'Neuer Turm: {t}': 'New tower: {t}', 'Neuer Turm': 'New tower',
  'Start-Strom +{n}': 'Starting power +{n}', 'Kaffee-Vorrat +{n}': 'Coffee supply +{n}', 'Bits aus Leveln +{n} %': 'Bits from levels +{n} %', 'Firewall +{n} % HP': 'Firewall +{n} % HP',
  'Level startet mit einem Aufstieg': 'Levels start with a level-up', 'Ausrüstung ({r})': 'Gear ({r})', '{z}: Ausrüstung ({r})': '{z}: gear ({r})',
  'TÜRME HEUTE': 'TOWERS TODAY', 'Turm-Skin freigeschaltet': 'Tower skin unlocked',
  'Set {s}: Deine Türme können jetzt im {k}-Look bauen. Auswahl im Tab „Ausrüstung“.': 'Set {s}: your towers can now be built in the {k} look. Choose it in the "Gear" tab.',
  ': {r} Jeder Sieg bringt {a} Marken, Niederlagen {b} je Welle. Marken verfallen am Ende der Woche.': ': {r} Every win brings {a} tokens, every loss {b} per wave. Tokens expire at the end of the week.',
  'Rekord: Welle {w}. Heute: {n} Bits je Welle.': 'Record: wave {w}. Today: {n} Bits per wave.', 'Rekord: Welle {w}. Heutige Belohnung schon erhalten.': 'Record: wave {w}. Today\'s reward already received.',
  'Ab Level {n} geschafft': 'Requires level {n} cleared', 'Belohnung: {b} Bits + epische Ausrüstung': 'Reward: {b} Bits + epic gear', 'Belohnung: {b} Bits + legendäre Ausrüstung': 'Reward: {b} Bits + legendary gear',
  'Geschafft ✓ | Wiederholung: {b} Bits + Ausrüstung': 'Cleared ✓ | Repeat: {b} Bits + gear', 'gesperrt': 'locked',
  'Stufe {n} | aktiv': 'Level {n} | active', 'Stufe {n}': 'Level {n}', 'STUFE {a} / {b}': 'LEVEL {a} / {b}', '{t} Abklingzeit {n} s.': '{t} Cooldown {n} s.', 'Meilen': 'Milestones',
  '{n} (+10 % je Stufe)': '{n} (+10 % per level)', 'Freischalten': 'Unlock', 'von Anfang an': 'from the start', 'Noch nicht freigeschaltet.': 'Not unlocked yet.', 'TURM': 'TOWER',
  'Noch nie gebaut.': 'Never built yet.', 'Ab Spielerstufe {n}.': 'From player level {n}.', 'Noch nicht besiegt.': 'Not defeated yet.', 'Sterne': 'Stars', 'Helden freigeschaltet': 'Heroes unlocked',
  'Kampfkraft': 'Power rating', 'Gegner entdeckt': 'Enemies discovered', 'Wird ab Spielerstufe {n} freigeschaltet.': 'Unlocks at player level {n}.',
  /* Level */
  'Welle {a}': 'Wave {a}', 'Welle {a} | Boss': 'Wave {a} | Boss', 'Welle {a} | Level-Boss': 'Wave {a} | Level boss', '{w} starten': 'Start {w}', 'Finale {n}': 'Finale {n}', 'Boss-Welle {n}': 'Boss wave {n}',
  '{w} jetzt': '{w} now', 'früher starten | +{n} Batterie': 'start early | +{n} battery', 'Nächste Welle in {n} s': 'Next wave in {n} s',
  'Aufstieg: {n} Verbesserung wählen': 'Level-up: choose {n} upgrade', 'Aufstieg: {n} Verbesserungen wählen': 'Level-up: choose {n} upgrades', 'Stufe {n} | {a}/{b} EP': 'Level {n} | {a}/{b} XP',
  'Spielfeld | Strom {a}': 'Playing field | power {a}', '{t} | Stufe {n}': '{t} | Level {n}', 'Evolution: {n}': 'Evolution: {n}', '{t}: {x}': '{t}: {x}',
  '{t} {s} Strom.': '{t} {s} power.', 'Zauber: {n}': 'Spell: {n}', '{t} {s} Strom, {c} s Abklingzeit.': '{t} {s} power, {c} s cooldown.',
  'AUFSTIEG | STUFE {n}': 'LEVEL-UP | LEVEL {n}', 'AUFSTIEG | STUFE {n} | NOCH {m} DANACH': 'LEVEL-UP | LEVEL {n} | {m} MORE AFTER THIS', 'Turmstufe': 'Tower level', 'Held': 'Hero', 'Erfahrung': 'Experience',
  'Neu ziehen | gratis ({n} übrig)': 'Reroll | free ({n} left)', 'Neu ziehen | {k} Bits (du hast {m})': 'Reroll | {k} Bits (you have {m})', 'Zu wenig Bits': 'Not enough Bits',
  '{t}: Stufe {n}': '{t}: level {n}', 'Level {l} | Etappe Welle {w}': 'Level {l} | checkpoint wave {w}', 'Welle {n} geschafft': 'Wave {n} cleared',
  'Stresstest': 'Stress Test', 'Herausforderung ({s})': 'Challenge ({s})', 'Härtetest {n}': 'Trial {n}', 'Tagesbelohnung': 'Daily reward', 'Garantiert': 'Guaranteed', 'Gefunden': 'Found',
  '{n} geschafft': '{n} cleared', '{n} | Trostpreis': '{n} | consolation prize', '{n} | abgebrochen': '{n} | aborted', 'Herausforderung': 'Challenge',
  '{n} BEENDET': '{n} ENDED', '{n} GESCHAFFT': '{n} CLEARED', '{n} VERLOREN': '{n} LOST', 'Stresstest beendet.': 'Stress test over.', 'Fehlerfrei kompiliert.': 'Compiled without errors.',
  'Geschafft.': 'Done.', 'Bluescreen.': 'Bluescreen.', 'Wellen': 'waves', 'Weiter | Level {n}': 'Continue | Level {n}', 'Weiter | Härtetest {n}': 'Continue | Trial {n}', 'Nochmal versuchen': 'Try again',
  '{t}, Stufe {n}, {s} Strom. Auf ein Feld ziehen oder antippen.': '{t}, level {n}, {s} power. Drag onto a tile or tap.', '{t}, ab Spielerstufe {n}': '{t}, from player level {n}',
  '{t} | ab Spielerstufe {n}': '{t} | from player level {n}', 'heute aus': 'off today', 'St. {n}': 'Lv. {n}', 'ab St. {n}': 'from Lv. {n}',
  '✗ Zu wenig Strom | noch ca. {n} s.': '✗ Not enough power | approx. {n} s to go.', '✗ Zu wenig Strom | lädt während der nächsten Welle.': '✗ Not enough power | charges during the next wave.',
  'Zu wenig Strom': 'Not enough power', '+{n} Strom/s je Generator': '+{n} power/s per generator', '+{n} Strom/s während der Wellen.': '+{n} power/s during waves.', '+{n} Strom/s': '+{n} power/s',
  'Firewall ist voll': 'Firewall is full', 'Kein Kaffee': 'No coffee', 'Bauen | {n} Strom': 'Build | {n} power', 'Verkaufen | +{n} Strom': 'Sell | +{n} power', '{t} | Stufe {n} ': '{t} | Level {n}',
  'STUFE {n} | {s} STROM': 'LEVEL {n} | {s} POWER', 'TURM | {s} STROM': 'TOWER | {s} POWER', 'Stufe {n} (Aufstiegskarte):': 'Level {n} (level-up card):',
  'Aktiv:': 'Active:', 'Stufe 4:': 'Level 4:', 'Evolution:': 'Evolution:', 'Evolution möglich:': 'Evolution possible:', 'Skill-Buch:': 'Skill book:', 'Dauerstrahl': 'Continuous beam',
  'Turm aus der Leiste unten auf ein Feld ziehen.': 'Drag a tower from the bar at the bottom onto a tile.', 'Kaffeetasse antippen: heilt die Firewall.': 'Tap the coffee cup: heals the firewall.',
  '+1 in {n} s': '+1 in {n} s', '+{n} Bits': '+{n} Bits', '+{n} HP': '+{n} HP', '{r}!': '{r}!',
  'FIREWALL GEFALLEN | VERSUCH {n} VON {m}': 'FIREWALL DOWN | ATTEMPT {n} OF {m}',
  'Die Firewall kommt mit {h} % HP zurück, alle Bugs werden {f} Felder zurückgeschoben und {s} s festgehalten. Dieser Versuch ist gratis.':
    'The firewall comes back with {h} % HP, all bugs are pushed back {f} tiles and held for {s} s. This attempt is free.',
  'Die Firewall kommt mit {h} % HP zurück, alle Bugs werden {f} Felder zurückgeschoben und {s} s festgehalten. Kostet {k} Bits, du hast {m}.':
    'The firewall comes back with {h} % HP, all bugs are pushed back {f} tiles and held for {s} s. Costs {k} Bits, you have {m}.',
  'Wiederbeleben | {k} Bits': 'Revive | {k} Bits', 'Gratis wiederbeleben': 'Revive for free', 'Zauber {n}, {s} Strom': 'Spell {n}, {s} power', '{n}: {t}': '{n}: {t}',
  'NÄCHSTE | WELLE {w}': 'NEXT | WAVE {w}', 'DANACH | WELLE {w}': 'AFTER THAT | WAVE {w}', 'NÄCHSTE | WELLE {w} | FINALE': 'NEXT | WAVE {w} | FINALE', 'DANACH | WELLE {w} | FINALE': 'AFTER THAT | WAVE {w} | FINALE',
  'Atk. {a} | Rate {r}/s | Reichw. {w}': 'Atk. {a} | Rate {r}/s | Range {w}', 'Ziele: {z}': 'Targets: {z}', 'Kombi {n}': 'Combo {n}', 'Set {n}': 'Set {n}', 'Set {n} {a}/4': 'Set {n} {a}/4',
  '{t} Stufe {n}': '{t} level {n}', 'Stresstest | Welle {n}': 'Stress Test | wave {n}',
});
/* Großes Update (Dez. 2026): Aufgaben-Kacheln, Store, Pass, Wiki, Album, Minispiele, Einführung, QR, Presenter */
Object.assign(EN, {
  'Sprache / Language': 'Language / Sprache', 'Deutsch': 'Deutsch', 'English': 'English', 'Farbenblind-Modus': 'Colour-blind mode',
  'Per QR-Code auf ein anderes Gerät': 'Move to another device via QR code', 'Einführung ansehen': 'Show introduction', 'Presenter-Modus': 'Presenter Mode', 'PRESENTER-MODUS': 'PRESENTER MODE',
  'Album': 'Album', 'Store': 'Store', 'STORE': 'STORE', 'Angebote': 'Offers', 'Übersicht': 'Overview', 'neu': 'new', 'Ansehen': 'View', 'NEU FREIGESCHALTET': 'NEWLY UNLOCKED',
  'Minispiele': 'Mini-games', 'Härtetests': 'Trials', 'Wochen-Event': 'Weekly event', 'ab Spielerstufe {n}': 'from player level {n}', '{n} gibt es {a}.': '{n} is available {a}.',
  'Level {n} geschafft': 'level {n} cleared', 'Empfohlene Kampfkraft {a} | deine: {b}': 'Recommended power rating {a} | yours: {b}',
  /* Kacheln */
  'Tägliche Belohnung': 'Daily reward', 'Tägliche Aufgaben': 'Daily tasks', 'Wochenziele': 'Weekly goals', 'Meilensteine': 'Milestones', 'Saison-Pass': 'Season Pass', 'Event': 'Event',
  'Minispiel Debugging': 'Mini-game Debugging', 'Minispiel Binär': 'Mini-game Binary', 'Stresstest': 'Stress Test',
  'Tag {n} bereit': 'Day {n} ready', 'Morgen: Tag {n}': 'Tomorrow: day {n}', '{a} von 3 erledigt': '{a} of 3 done', 'Belohnung bereit': 'Reward ready', '{a} Stufen erreicht': '{a} tiers reached',
  '{a} von {b}': '{a} of {b}', '{a} von {b} Versuchen frei': '{a} of {b} tries left', 'Rekord: Welle {w}': 'Record: wave {w}', '{n} Marken': '{n} tokens',
  'Jede Welle wird stärker. Einmal am Tag gibt es Bits für die erreichte Welle.': 'Every wave gets stronger. Once a day you get Bits for the wave you reach.',
  /* Login-Kalender */
  'Jeden Tag gibt es die nächste Belohnung, auch wenn du einen Tag auslässt. Tag 7 ist ein episches Ausrüstungsteil, danach beginnt die Woche von vorn.':
    'Every day brings the next reward, even if you skip a day. Day 7 is an epic gear part, then the week starts over.',
  'Tag {n}': 'Day {n}', 'Tag {n} abholen': 'Claim day {n}', 'Datenvolumen +{n}': 'Data volume +{n}',
  /* Wiki */
  '{a} von {b} Begriffen gelesen. Beim ersten Lesen gibt es {c} Bits, jeder fünfte Begriff bringt zusätzlich {d} Datenvolumen.':
    '{a} of {b} terms read. Reading a term for the first time gives {c} Bits, every fifth term also gives {d} data volume.',
  'Noch nicht entdeckt. Der Begriff erscheint, sobald er dir im Spiel begegnet.': 'Not discovered yet. The term appears once you encounter it in the game.',
  'Mehr auf Wikipedia': 'More on Wikipedia', 'Groß zeigen': 'Show large', '{n} Begriffe gelesen: Datenvolumen +{d}': '{n} terms read: data volume +{d}', 'WIKI': 'WIKI',
  /* Store */
  'TESTPHASE': 'TEST PHASE', 'Alles gratis, nichts wird bezahlt.': 'Everything is free, nothing is charged.', 'GRATIS HEUTE': 'FREE TODAY', 'VIDEO ANSEHEN': 'WATCH VIDEO', 'PAKETE': 'BUNDLES',
  'Video': 'Video', 'DAUERHAFT': 'PERMANENT', '{a} von {b} heute': '{a} of {b} today', 'Käufe wiederherstellen': 'Restore purchases', 'Gratis erhalten': 'Get for free', 'Erhalten: {n}': 'Received: {n}',
  'Alle Pakete haben einen festen, sichtbaren Inhalt. Es gibt keine Zufallskisten. Wiederherstellen gilt nur für dauerhafte Käufe.':
    'All bundles have fixed, visible contents. There are no random boxes. Restoring only applies to permanent purchases.',
  '{n} für {p}. In der Testphase ist alles gratis, nichts wird bezahlt. Paket erhalten?': '{n} for {p}. During the test phase everything is free and nothing is charged. Get the bundle?',
  'Schon gekauft.': 'Already purchased.', 'Premium ist für diese Saison schon aktiv.': 'Premium is already active for this season.',
  'Hier liefe ein Video.': 'A video would play here.', 'In der Testphase gibt es keine Werbung. Die Belohnung kommt trotzdem.': 'There are no ads during the test phase. You get the reward anyway.',
  'Wiederhergestellt: {n}.': 'Restored: {n}.', 'Keine dauerhaften Käufe gefunden. Nur dauerhafte Käufe lassen sich wiederherstellen.': 'No permanent purchases found. Only permanent purchases can be restored.',
  'Startpaket': 'Starter Bundle', 'Einmal je Spielstand. 1.000 Bits, ein episches Ausrüstungsteil und 20 Datenvolumen.': 'Once per save. 1,000 Bits, one epic gear part and 20 data volume.',
  'Bit-Beutel': 'Bit Pouch', '500 Bits.': '500 Bits.', 'Bit-Truhe': 'Bit Chest', '3.000 Bits.': '3,000 Bits.', 'Datenpaket': 'Data Pack', '60 Datenvolumen, auch über das Maximum hinaus.': '60 data volume, even beyond the maximum.',
  'Großer Speicher': 'Big Storage', 'Dauerhaft: maximales Datenvolumen +10.': 'Permanent: maximum data volume +10.', 'Saison-Pass Premium': 'Season Pass Premium',
  'Schaltet die Premium-Reihe des aktuellen Saison-Passes frei. Gilt bis zum Monatsende.': 'Unlocks the premium row of the current Season Pass. Valid until the end of the month.',
  /* Saison-Pass */
  'Saison {s}, endet in {t} Tagen. Pass-EP gibt es für alles, was auch Spieler-EP bringt.': 'Season {s}, ends in {t} days. Pass XP comes from everything that also gives player XP.',
  'Noch {n} EP bis Stufe {s}': '{n} XP to tier {s}', 'Premium aktiv': 'Premium active', 'Premium freischalten': 'Unlock Premium', 'Gratis': 'Free', 'Premium': 'Premium', 'Stufe {a} von {b}': 'Tier {a} of {b}',
  /* Album, Schnappschüsse, Talente */
  'Ein Sticker kommt beim ersten Sieg über eine Gegnerart dazu. Volle Seiten bringen einen Bonus.': 'You get a sticker the first time you defeat an enemy type. Full pages give a bonus.',
  'Krabbelzeug': 'Creepy Crawlies', 'Spezialisten': 'Specialists', 'Chefetage': 'Executive Floor', 'Seitenbonus': 'Page bonus', 'SCHNAPPSCHÜSSE | {a} VON {b}': 'SNAPSHOTS | {a} OF {b}',
  'Bugs machen gern Selfies. Manchmal lassen sie eins fallen, Bosse öfter. Spätestens nach {n} Siegen über eine Art ist ein Foto sicher (Bosse nach {b}).':
    'Bugs love selfies. Sometimes they drop one, bosses more often. After {n} wins against one type a photo is guaranteed (bosses after {b}).',
  /* Fotoalbum */
  'Fotos': 'Photos', 'Fotoalbum': 'Photo album', 'GEGNER': 'ENEMIES', 'MAKROAUFNAHMEN': 'MACRO SHOTS', 'MAKROAUFNAHME': 'MACRO SHOT', 'FOTO DES TAGES': 'PHOTO OF THE DAY', 'NEUES FOTO': 'NEW PHOTO',
  'Makro': 'Macro', 'Fällt im Kampf': 'Drops in battle', 'Beide Selfies: {n}': 'Both selfies: {n}', '{n} auf Stufe {s}': '{n} at level {s}', '{n} {z}-mal bauen': 'Build {n} {z} times',
  '{a} von {b} Fotos gesammelt.': '{a} of {b} photos collected.', '{a} von {b} Fotos': '{a} of {b} photos', '{n} neu': '{n} new',
  'Noch keine Fotos. Bugs lassen im Kampf manchmal ein Selfie fallen.': 'No photos yet. Bugs sometimes drop a selfie in battle.',
  'Hohe Auflösung. Antippen und mit der Lupe ganz nah heran. Kommen, wenn beide Selfies einer Art gesammelt sind.': 'High resolution. Tap and use the magnifier to get really close. Unlocked once you have both selfies of a type.',
  'Kommen mit der Heldenstufe ({a} und {b}).': 'Unlocked with hero level ({a} and {b}).', 'Kommen, wenn ein Turm oft gebaut wird ({a}- und {b}-mal).': 'Unlocked by building a tower often ({a} and {b} times).',
  'Voriges Foto': 'Previous photo', 'Nächstes Foto': 'Next photo', 'Lupe': 'Magnifier', 'Ganzes Bild': 'Whole picture',
  'Schnappschuss!': 'Snapshot!', 'TALENTE': 'TALENTS', 'Zielwasser': 'Steady Aim', 'Schneller Finger': 'Quick Finger', 'Glückspilz': 'Lucky Charm', 'Kurze Pause': 'Short Break',
  'Teamplayer': 'Team Player', 'Dickes Fell': 'Thick Skin', 'Talente gibt es ab Heldenstufe 10. Die Wahl lässt sich jederzeit kostenlos ändern.': 'Talents unlock at hero level 10. You can change your pick any time for free.',
  'Die Wahl lässt sich jederzeit kostenlos ändern.': 'You can change your pick any time for free.',
  /* Binär und Quiz */
  'Binär': 'Binary', 'Zehn Runden Binärzahlen: Bits antippen, bis die Zahl stimmt, oder die passende Dezimalzahl wählen. {s} Sekunden Zeit, je richtiger Antwort {b} Bits.':
    'Ten rounds of binary: tap bits until the number matches, or pick the matching decimal number. {s} seconds, {b} Bits per correct answer.',
  'Noch {r} von {m} Versuchen heute. Bestwert: {b}.': '{r} of {m} tries left today. Best: {b}.', 'Klassenrunde ohne Zeitlimit': 'Class round without time limit',
  'MINISPIEL | BINÄR': 'MINI-GAME | BINARY', 'MINISPIEL | ERGEBNIS': 'MINI-GAME | RESULT', 'Runde': 'Round', 'Richtig': 'Correct', 'KLASSENRUNDE': 'CLASS ROUND', '{n} von {m} richtig': '{n} of {m} correct',
  'Binär: {n} richtig': 'Binary: {n} correct', 'Rekord!': 'Record!', 'Bonus: Datenvolumen +{n}.': 'Bonus: data volume +{n}.', 'Ab {n} richtigen Antworten gibt es Datenvolumen dazu.': 'From {n} correct answers you also get data volume.',
  'Stelle {z} ein': 'Set {z}', 'Prüfen': 'Check', 'Welche Zahl ist das?': 'Which number is this?',
  'QUIZ': 'QUIZ', 'QUIZ-BONUS | +{n} START-STROM': 'QUIZ BONUS | +{n} STARTING POWER', 'Lösung zeigen': 'Show answer', 'Nächste Frage': 'Next question', 'Überspringen': 'Skip',
  'Richtig! Du startest mit {n} Strom mehr.': 'Correct! You start with {n} extra power.', 'Leider falsch. Das Level startet ohne Bonus.': 'Not quite. The level starts without a bonus.',
  /* Bestenliste, Einführung */
  'BESTENLISTE | NUR DIESES GERÄT': 'LEADERBOARD | THIS DEVICE ONLY', 'Noch keine Einträge.': 'No entries yet.',
  'EINFÜHRUNG | {a} VON {b}': 'INTRODUCTION | {a} OF {b}', 'Los geht\'s': 'Let\'s go',
  'Bugs greifen an': 'Bugs attack', 'Von oben krabbeln Bugs auf deine Firewall zu. Hält sie nicht, ist das Level verloren.': 'Bugs crawl down towards your firewall. If it falls, the level is lost.',
  'Türme bauen': 'Build towers', 'Zieh einen Turm aus der Leiste unten auf ein freies Feld. Türme schießen von selbst.': 'Drag a tower from the bar at the bottom onto a free tile. Towers shoot on their own.',
  'Strom laden': 'Charge power', 'Türme kosten Strom. Strom lädt nur, solange eine Welle läuft. Also: erste Welle starten, dann bauen.': 'Towers cost power. Power only charges while a wave is running. So: start the first wave, then build.',
  'Aufstiege und Karten': 'Level-ups and cards', 'Besiegte Bugs bringen Erfahrung. Bei jedem Aufstieg wählst du eine Karte: neue Türme, Zauber oder Verbesserungen.': 'Defeated bugs give experience. On every level-up you pick a card: new towers, spells or upgrades.',
  'Nach dem Level': 'After the level', 'Bits und Ausrüstung machen deinen Helden stärker. Mit der Spielerstufe schaltest du nach und nach mehr frei.': 'Bits and gear make your hero stronger. Your player level unlocks more over time.',
  /* QR-Übertragung */
  'SPIELSTAND ÜBERTRAGEN': 'TRANSFER SAVE', 'Code {a} von {b}': 'Code {a} of {b}', 'Code scannen': 'Scan the code', 'Nächster Code': 'Next code',
  'Scanne den Code mit der Kamera des anderen Geräts. Der Link öffnet BaseBug dort.': 'Scan the code with the other device\'s camera. The link opens BaseBug there.',
  'Scanne alle Codes nacheinander, nach dem letzten wird der Spielstand übernommen.': 'Scan all codes one after another, the save is transferred after the last one.',
  'Die Daten stehen nur im Link-Anker und gehen an keinen Server.': 'The data lives only in the link anchor and is never sent to a server.',
  'Der Code konnte nicht erzeugt werden.': 'The code could not be created.', 'Teil {a} von {b} empfangen': 'Received part {a} of {b}',
  'Scanne jetzt die übrigen Codes. Der Spielstand wird übernommen, sobald alle Teile da sind.': 'Now scan the remaining codes. The save is transferred once all parts are here.',
  'Übertragung fehlgeschlagen': 'Transfer failed', 'Die Daten sind unvollständig oder wurden verändert. Der aktuelle Spielstand bleibt unverändert.': 'The data is incomplete or was modified. Your current save stays unchanged.',
  'Spielstand vom anderen Gerät übernehmen? Level {l}, Spielerstufe {s}, {b} Bits. Der Stand auf diesem Gerät wird ersetzt.': 'Take over the save from the other device? Level {l}, player level {s}, {b} Bits. The save on this device will be replaced.',
  'Übernehmen': 'Take over', 'Spielstand übernommen.': 'Save transferred.',
  /* Presenter */
  'Es ist noch kein Code hinterlegt. Trage ihn in js/presenter.js bei PRESENTER_CODE ein.': 'No code has been set yet. Enter it in js/presenter.js at PRESENTER_CODE.',
  'Code eingeben': 'Enter code', 'Code': 'Code', 'Falscher Code.': 'Wrong code.', 'Im Presenter-Modus ist alles freigeschaltet. Nichts wird gespeichert oder belohnt, dein Spielstand bleibt unberührt.':
    'In Presenter Mode everything is unlocked. Nothing is saved or rewarded, your save stays untouched.',
  'nichts wird gespeichert': 'nothing is saved', 'Präsentieren': 'Present', 'Beenden': 'Exit', 'Presenter-Modus aktiv': 'Presenter Mode active', 'PRÄSENTIEREN': 'PRESENT',
  'Was möchtest du zeigen?': 'What would you like to show?', 'Großes Quiz': 'Big quiz', 'Binär-Klassenrunde ohne Zeitlimit': 'Binary class round without time limit', 'Wiki-Begriff im Vollbild': 'Wiki term in full screen',
  'Begriff aufklappen und „Groß zeigen“ tippen.': 'Open a term and tap "Show large".', 'Steuerung': 'Controls', 'PRESENTER | STEUERUNG': 'PRESENTER | CONTROLS',
  'Strom und HP auffüllen': 'Refill power and HP', 'Zum nächsten Boss': 'Jump to next boss', 'Zu Welle': 'To wave', 'Springen': 'Jump','Gegner erscheinen lassen': 'Spawn enemy',
  'Einfrieren': 'Freeze', 'Unverwundbar': 'Invulnerable', 'TEMPO': 'SPEED', 'Aufgefüllt': 'Refilled', 'Gegner unterwegs': 'Enemy on its way', 'Welle {w} bereit': 'Wave {w} ready',
  /* Paket 6 im Level */
  'Synergie: {n}!': 'Synergy: {n}!',
  '{n} KB, nur auf diesem Gerät | Prüfsumme in Ordnung': '{n} KB, on this device only | checksum OK', '{n} KB, nur auf diesem Gerät | bearbeitet': '{n} KB, on this device only | edited',
  /* Meldungen aus dem Menü */
  'Erfolg: {n}': 'Achievement: {n}', 'Belohnungen abgeholt': 'Rewards claimed', 'Neuer Held': 'New hero', '{n} ist jetzt im Team.': '{n} has joined the team.', 'Kein Teil': 'No part',
  'Für {s} hast du noch nichts gefunden.': 'You have not found anything for {s} yet.', 'Gekauft': 'Purchased', 'Wochenbonus': 'Weekly bonus', 'Spielstand repariert': 'Save repaired',
  'Zu wenig Datenvolumen': 'Not enough data volume', 'Level startet nicht': 'Level does not start', 'Level abgebrochen': 'Level aborted', 'Spielstand wiederhergestellt': 'Save restored',
  'Spielstand bearbeitet': 'Save edited', 'Tagesaufgabe: {t}': 'Daily task: {t}', 'Tagesbonus: alle drei erledigt': 'Daily bonus: all three done', 'Spielerstufe {n}': 'Player level {n}',
  '+{b} Bits und {n} Ausrüstungsteil.': '+{b} Bits and {n} gear part.', '+{b} Bits und {n} Ausrüstungsteile.': '+{b} Bits and {n} gear parts.', 'Das Volumen ist voll.': 'Your data volume is full.',
  'Du hast {n} von {m} Einheiten. Ein Level oder eine Herausforderung kostet {k}. Das Volumen ist voll. Ein Aufstieg der Spielerstufe füllt es ganz auf.':
    'You have {n} of {m} units. A level or a challenge costs {k}. Your data volume is full. A player level-up refills it completely.',
  'Du hast {n} von {m} Einheiten. Ein Level oder eine Herausforderung kostet {k}. Nächste Einheit in {a}, voll in {b}. Ein Aufstieg der Spielerstufe füllt es ganz auf.':
    'You have {n} of {m} units. A level or a challenge costs {k}. Next unit in {a}, full in {b}. A player level-up refills it completely.',
  'Daten': 'Data', 'Infos': 'Info', 'Version': 'Version', 'Stand': 'Build date', 'Spielstand': 'Save', 'Speicherort': 'Storage', 'Offline spielbar': 'Playable offline', 'Ja': 'Yes', 'Nein': 'No',
  'Wird geladen ...': 'Loading ...', 'HELD': 'HERO', 'BODEN': 'GROUND', 'LUFT': 'AIR', 'UNTERGRUND': 'UNDERGROUND', 'SPEZIAL': 'SPECIAL', 'EASTER EGG': 'EASTER EGG', 'Ladung': 'Charge',
  'Freigeschaltet': 'Unlocked', 'Kosten': 'Cost', 'Reichweite': 'Range', 'Tempo': 'Speed', 'Wachstum': 'Growth', 'Ab Level': 'From level', '{n} je Biss': '{n} per bite', 'Statistik': 'Statistics',
  'Alle Türme': 'All towers', 'Evolution': 'Evolution',
});
/* Update Dez. 2026 (v0.31): Feiern, Kampf-Overlay, Wellen vorziehen, Benchmarks */
Object.assign(EN, {
  '{a} von {b} | Antippen für weiter': '{a} of {b} | tap to continue', 'Alles eingesammelt': 'All collected', 'Alles überspringen': 'Skip all', 'Antippen zum Schließen': 'Tap to close',
  'ERFOLG': 'ACHIEVEMENT', 'ERHALTEN': 'RECEIVED', 'ERHALTEN | {n}': 'RECEIVED | {n}', 'HÄRTETEST GESCHAFFT': 'TRIAL CLEARED', 'KAPITEL GESCHAFFT': 'CHAPTER CLEARED',
  'NEUE BESTZEIT': 'NEW BEST TIME', 'NEUER HELD': 'NEW HERO', 'SAISON-PASS': 'SEASON PASS', 'Stufe {n} erreicht': 'Tier {n} reached', 'Die Belohnungen liegen im Saison-Pass bereit.': 'Your rewards are waiting in the Season Pass.',
  'Weiter geht es in {k}.': 'Next stop: {k}.', 'Alle 30 Level geschafft.': 'All 30 levels cleared.', 'Härtetest {n}': 'Trial {n}',
  'Debugging und Binär: kurze Runden für Bits und Datenvolumen.': 'Debugging and Binary: short rounds for Bits and data volume.', 'Wellen ohne Ende, jede stärker als die letzte.': 'Endless waves, each one stronger than the last.',
  'Schwere Prüfungen mit eigenen Belohnungen, je nach geschafftem Kapitel.': 'Tough trials with their own rewards, one per cleared chapter.', 'Jede Woche ein Hackathon mit eigenem Shop.': 'A hackathon every week, with its own shop.',
  /* Kampf-Overlay */
  'Türme und Zauber: aufs Feld ziehen oder antippen': 'Towers and spells: drag onto the field or tap', 'ZAUBER': 'SPELL', 'Bereit in {n} s.': 'Ready in {n} s.', 'Strom': 'Power',
  'LEVEL-BOSS': 'LEVEL BOSS', 'BOSS': 'BOSS', 'LEVEL-UP': 'LEVEL-UP', 'Häufige Karten nach links': 'Move frequent cards to the left', 'Auto-Start (A)': 'Auto start (A)',
  'Aufstieg: Verbesserung wählen (L)': 'Level-up: choose an upgrade (L)',
  'Belegt Speicher. Gibt nichts zurück.': 'Takes memory. Gives nothing back.', 'Kommt immer wieder. Und wieder.': 'Keeps coming back. And back.',
  'Bitte nicht neu starten. Zu spät.': 'Please do not restart. Too late.', 'Der Kern des Problems. Wörtlich.': 'The core of the problem. Literally.', 'Wird ungemütlich.': 'This will get uncomfortable.',
  'Welle {w}': 'Wave {w}', 'Finale läuft': 'Finale running', 'max. {n} im Voraus': 'max. {n} ahead', 'Boss: erst aufräumen': 'Boss: clear up first', '+{n} Strom': '+{n} power',
  /* Benchmarks */
  'BENCHMARK': 'BENCHMARK', 'Bronze': 'Bronze', 'Silber': 'Silver', 'Gold': 'Gold', 'Benchmark-Zielzeiten': 'Benchmark target times', 'Bestzeit {t}': 'Best time {t}', 'Noch keine Bestzeit': 'No best time yet',
  'Vorher: {t}': 'Before: {t}', 'BENCHMARK-BONI': 'BENCHMARK BONUSES', 'Noch keine. Gold-Benchmarks sammeln und in den Meilensteinen abholen.': 'None yet. Collect gold benchmarks and claim them in the milestones.',
  'Nächster Bonus bei {n} Gold-Benchmarks: {b}.': 'Next bonus at {n} gold benchmarks: {b}.', 'ZEIT': 'TIME', 'Kein Benchmark': 'No benchmark', 'Neue Bestzeit!': 'New best time!', 'Erste Bestzeit': 'First best time',
  'Bestzeit {t} | {s} unter {z}': 'Best time {t} | {s} under {z}', 'Neue Bestzeit! | {s} unter {z}': 'New best time! | {s} under {z}', 'Erste Bestzeit | {s} unter {z}': 'First best time | {s} under {z}',
  'Schaden': 'damage', '{n} Schaden': '{n} damage', 'MVP': 'MVP', 'BESTZEITEN': 'BEST TIMES', 'Benchmarks Gold': 'Gold benchmarks', 'Benchmarks Silber': 'Silver benchmarks', 'Benchmarks Bronze': 'Bronze benchmarks',
  'dauerhaft {x}': 'permanent {x}', 'Zu teuer': 'Too expensive', 'Strom in {n} s': 'Power in {n} s', 'Strom lädt in der Welle': 'Power charges during the wave',
  'Gold {g} | Silber {s} | Bronze {b}': 'Gold {g} | Silver {s} | Bronze {b}', 'HÄRTETESTS': 'TRIALS', 'Benchmarks': 'Benchmarks', 'Lautstärke': 'Volume', '{z}: dauerhaft {x}': '{z}: permanent {x}',
  /* v0.33: Skill-Bücher ab Level 7, Store, Feiern */
  'ab Level {n}': 'from level {n}', 'Zur Bibliothek': 'To the library', 'Skill-Bücher': 'Skill books', 'Neues Skill-Buch': 'New skill book',
  'Tipp: Ein Skill-Buch macht einen Turm deutlich stärker. Pro Level passen ein offensives und ein defensives.': 'Tip: a skill book makes a tower much stronger. Each level fits one offensive and one defensive book.',
  'Tipp: Ein anderes Skill-Buch passt vielleicht besser zu diesem Level.': 'Tip: another skill book might suit this level better.',
  'Pro Level ein offensives und ein defensives Buch. Sie machen Türme stärker oder helfen der Firewall. Geschenk zum Start: {b}.': 'One offensive and one defensive book per level. They make towers stronger or help the firewall. Starter gift: {b}.',
  'Helden-Paket': 'Hero bundle', 'Der nächste Held, den Sie noch nicht haben, dazu 300 Bits.': 'The next hero you do not have yet, plus 300 Bits.',
  'Buch-Paket': 'Book bundle', 'Die zwei günstigsten Skill-Bücher, die Ihnen noch fehlen. 20 % billiger als einzeln.': 'The two cheapest skill books you are missing. 20 % cheaper than buying them one by one.',
  'Set-Paket': 'Set bundle', 'Vier seltene Teile aus dem Set der Woche, eins für jeden Platz.': 'Four rare parts from the set of the week, one for each slot.',
  'Einmal je Spielstand.': 'Once per save.', '{s} ({r}), Set {set}': '{s} ({r}), set {set}', 'Held {n}': 'Hero {n}', 'Kaufen': 'Buy', '{n} für {p} Bits?': '{n} for {p} Bits?',
  'Zu wenig Bits.': 'Not enough Bits.', 'AUSRÜSTUNG DES TAGES': 'GEAR OF THE DAY', 'Neue Auswahl in {n} Std.': 'New selection in {n} h.', 'EINMALIG': 'ONCE', 'Inhalt': 'Contents',
  'Alle Pakete haben einen festen, sichtbaren Inhalt. Es gibt keine Zufallskisten. Event-Sets gibt es nur in Events. Wiederherstellen gilt nur für dauerhafte Käufe.': 'Every bundle has fixed, visible contents. There are no random boxes. Event sets only come from events. Restore only applies to permanent purchases.',
  'LEVEL-BELOHNUNGEN': 'LEVEL REWARDS', 'Zu finden unter {o}': 'Find it under {o}', '{n} Ausrüstung': '{n} gear', '{n} Belohnungen': '{n} rewards',
  'Ausrüstung → Inventar': 'Gear → Inventory', 'Spielen → Skill-Bücher': 'Play → Skill books', 'Aufgaben → Erfolge': 'Tasks → Achievements', 'Aufgaben → Saison-Pass': 'Tasks → Season pass',
  'Archiv → Fotos': 'Archive → Photos', 'Archiv → Album': 'Archive → Album', 'Archiv → Wiki': 'Archive → Wiki', 'Archiv → Türme': 'Archive → Towers', 'Archiv → Benchmarks': 'Archive → Benchmarks',
  'Archiv → Statistik': 'Archive → Statistics', 'Spielen → Level-Auswahl': 'Play → Level select', 'Bits oben im Menü': 'Bits at the top of the menu',
  /* v0.34: Stufen, Upcycling, Helden */
  '2 Teile, Set egal': '2 parts, any set', 'Neue Hauptstufe: gleiches Set, gleiche Stufe': 'New main tier: same set, same tier', '2 Teile derselben Hauptstufe, Set egal': '2 parts of the same main tier, any set',
  'HAUPTTEIL | ERGEBNIS-SET': 'MAIN PART | RESULT SET', 'Achtung: Ein Event-Teil würde verbraucht.': 'Careful: an event part would be used up.',
  'Das Hauptteil steigt auf und behält Stufe, Set und Bits. Die anderen Teile werden verbraucht, 50 % ihrer Bits gibt es zurück. Event-Teile werden nie automatisch verbraucht.': 'The main part moves up and keeps its level, set and Bits. The other parts are used up, you get 50 % of their Bits back. Event parts are never used up automatically.',
  'Event-Teil': 'Event part', 'Trotzdem upcyceln': 'Upcycle anyway',
  '{t} (Set {s}) würde verbraucht. Das neue Teil hat Set {z} und bekommt damit einen anderen Set-Bonus. Event-Teile gibt es nur in Events. Trotzdem upcyceln?': '{t} (set {s}) would be used up. The new part has set {z} and therefore a different set bonus. Event parts only come from events. Upcycle anyway?',
  'Neue Stufe mit gemischten Sets: Bitte bei den markierten Zeilen das Ergebnis-Set wählen und dann erneut „Alles upcyceln“ tippen.': 'New tier with mixed sets: please pick the result set in the marked rows, then tap "Upcycle all" again.',
  'Zeilen, in denen ein Event-Teil verbraucht würde, bitte einzeln upcyceln.': 'Rows that would use up an event part have to be upcycled one by one.',
  'Upcyceln immer mit gleichem Platz: 2 gewöhnliche Teile ergeben ein seltenes. Innerhalb einer Hauptstufe (z. B. Selten → Selten 1 → Selten 2) reichen 2 Teile, das Set ist egal. Für die nächste Hauptstufe braucht es 3 Teile mit gleichem Set und gleicher Stufe. Quanten gibt es nur aus Legendär 2.': 'Upcycling always needs the same slot: 2 common parts make a rare one. Within a main tier (e.g. Rare → Rare 1 → Rare 2) 2 parts are enough, any set. The next main tier needs 3 parts with the same set and tier. Quantum only comes from Legendary 2.',
  'Quanten zählt im Set als zwei Teile.': 'Quantum counts as two parts in a set.', 'Als Hauptteil upcyceln': 'Upcycle as main part',
  'Upcyceln zu {z}: {a} / {b} passende Teile': 'Upcycle to {z}: {a} / {b} matching parts', 'gleicher Platz': 'same slot', 'gleicher Platz, gleiche Hauptstufe': 'same slot, same main tier',
  'gleicher Platz, gleiches Set, gleiche Stufe': 'same slot, same set, same tier', 'AUSRÜSTUNGS-SETS': 'GEAR SETS', 'Nur in Events und Sonderbelohnungen. Nicht im Store.': 'Only from events and special rewards. Not in the store.',
  'Set-Paket (Bits)': 'Set bundle (Bits)', 'Wie das Set-Paket, nur für Bits. Ein Ziel für viele Wochen.': 'Like the set bundle, but for Bits. A goal for many weeks.',
  'Nach Rolle filtern': 'Filter by role', 'Alle': 'All', 'Probespiel schon genutzt.': 'Free trial already used.', 'Einmal gratis ausprobieren': 'Try once for free',
  'Probespiel': 'Free trial', 'Los': 'Go', 'Probespiel: {n}': 'Free trial: {n}',
  '{n} spielt einmal gratis mit, im Level {l}. Danach ist das Probespiel für {n} verbraucht.': '{n} joins once for free, in level {l}. After that the free trial for {n} is used up.',
  'Rolle': 'Role', 'Allrounder': 'All-rounder', 'Einzelziel': 'Single target', 'Fläche': 'Area', 'Kontrolle': 'Control', 'Unterstützung': 'Support', 'Verteidigung': 'Defense',
  'Mehrfachziel': 'Multi-target', 'Luftabwehr': 'Anti-air', 'Fallen': 'Traps', 'Heilung': 'Healing', 'Umleitung!': 'Redirect!',
  'Hält alles ein bisschen aus.': 'Handles a bit of everything.', 'Viel Schaden auf ein Ziel.': 'Lots of damage on one target.', 'Schaden an Gruppen.': 'Damage to groups.',
  'Bremst Bugs aus.': 'Slows bugs down.', 'Macht die Türme stärker.': 'Makes towers stronger.', 'Schützt die Firewall.': 'Protects the firewall.',
  'Trifft mehrere Bugs auf einmal.': 'Hits several bugs at once.', 'Holt Flieger vom Himmel.': 'Takes fliers out of the sky.', 'Legt Fallen auf den Weg.': 'Places traps on the path.', 'Repariert die Firewall.': 'Repairs the firewall.',
  'Datenvolumen oben im Menü': 'Data volume at the top of the menu', 'Spielerstufe oben im Menü': 'Player level at the top of the menu', 'Belohnungen abholbereit': 'Rewards ready to claim',
});
if (SPRACHE === 'en') spracheStart();
