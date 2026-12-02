/* BaseBug | Kampf: Turmwerte, Treffer, Spielschritt, Evolutionen, besiegte Bugs, Spezialfähigkeit des Helden.
   Wird nach spiel.js geladen und nutzt dessen globale Werte (S, PADS, Z ...). */
'use strict';
/* ---------- Kampf ---------- */
const buchFuer = (turm) => S && S.buch && Object.keys(S.buch).find((b) => BUECHER[b].turm === turm);
const hatBuch = (id) => !!(S && S.buch && id in S.buch);
const bv = (id, k) => BUECHER[id].v[k][S.buch[id]];
/* Werte eines Turms. t.lv/t.evo dürfen fehlen (dann gelten Stufe und Evolution der Turmart im Level). */
function turmWerte(t) { const a = TUERME[t.a], l = t.lv || tlv(t.a), evo = t.evo != null ? t.evo : istEvo(t.a), s = S.held.sudo > 0 ? 2 : 1, upd = S.held.update > 0 ? 1.4 : 1;
  let rw = a.rw ? a.rw + B('rw') + stufenSumme(t.a, 'rw', l) : 0; if (t.a === 'flak') rw += B('t_flak_extra');
  let atk = a.atk * S.turmBonus * (1 + B('tatk') / 100) * (1 + B('t_' + t.a + '_atk') / 100) * stufenFaktor(t.a, 'atk', l) * s;
  let rate = a.rate * (1 + B('trate') / 100) * stufenFaktor(t.a, 'rate', l) * s * upd * (S.overclock > 0 ? 1.5 : 1);
  /* Turm-Kombinationen mit festem Angriffsbonus */
  if (t.a === 'laser' && kombi('starkstrom')) atk *= 1.2;
  if ((t.a === 'kanone' || t.a === 'laser') && kombi('brennpunkt')) atk *= 1.15;
  if (evo) { if (t.a === 'pfeil') atk *= 2.5; if (t.a === 'kanone') { atk *= 1.8; rw += 1; } if (t.a === 'flak') atk *= 1.5; }
  if (t.a === 'pfeil' && hatBuch('scharf')) { rw = GANZE_KARTE; rate *= 1 + bv('scharf', 'rate') / 100; atk *= 1 + bv('scharf', 'atk') / 100; }
  if (t.a === 'flak' && hatBuch('radar')) { rw = GANZE_KARTE; atk *= 1 + bv('radar', 'atk') / 100; }
  if (t.a === 'laser' && hatBuch('orbital')) { rw = GANZE_KARTE; atk *= 1 + bv('orbital', 'atk') / 100; }
  if (t.a === 'kanone' && hatBuch('artillerie')) { rw += bv('artillerie', 'rw'); rate *= 1 + bv('artillerie', 'rate') / 100; }
  if (t.a === 'frost' && hatBuch('eiszeit')) rw += bv('eiszeit', 'rw');
  /* Paket 6: Berg (+Reichweite), Regen (-Reichweite), Nachbar-Synergien */
  if (rw && rw < GANZE_KARTE) { if (t.p != null && PADS[t.p] && PADS[t.p].berg && S.karte.gelaende) rw += GELAENDE.berg + B('berg');
    const wt = wetterJetzt(); if (wt && WETTER[wt].rw) rw = Math.max(1, rw - WETTER[wt].rw * (1 - Math.min(100, B('schirm')) / 100)); }
  if (t.synAtk) atk *= 1 + t.synAtk / 100 * (1 + B('team') / 100);
  if (t.synRate) rate *= 1 + t.synRate / 100 * (1 + B('team') / 100);
  return { atk, rate, rw }; }
/* quelle: 'held', 'turm:<art>', 'zauber' oder 'festung'. Zählt den Schaden je Quelle für die Auswertung. */
function schaden(b, d, quelle, dauer, krit) {
  if (b.hp <= 0) return;
  const typ = quelle && quelle.startsWith('turm:') ? quelle.slice(5) : null;
  if (S.ping > 0) d *= 1.4;
  if (typ === 'blitz' && b.lahm > 0 && kombi('leitfaehig')) d *= 1.3;
  if (typ === 'kanone' && b.lahm > 0 && kombi('eisbrecher')) d *= 1.25;
  if (typ === 'pfeil' && b.art === 'luft' && kombi('luftabwehr')) d *= 1.25;
  if (b.elite && B('kopfgeld')) d *= 1 + B('kopfgeld') / 100;
  if (b.schild > 0) { const ab = Math.min(b.schild, d); b.schild -= ab; d -= ab; }
  const echt = Math.min(Math.max(0, b.hp), d); b.hp -= d; b.treffT = 0.12; stat(quelle === 'held' ? 'dmg_held' : 'dmg_turm', Math.round(d));
  const k = typ || quelle || 'turm'; S.dmg[k] = (S.dmg[k] || 0) + echt;
  /* schwebende Schadenszahl: Einzeltreffer sofort, Dauerschaden (Laser, Gift, Brand) gesammelt */
  if (SP.opt.zahlen !== false && echt > 0.05) { if (dauer) b.zAcc = (b.zAcc || 0) + echt; else zahlZeigen(b, echt, krit, quelle === 'zauber'); }
}
function zahlZeigen(b, n, krit, zauber) { if (S.effekte.length > 220) return;
  S.effekte.push({ art: 'zahl', x: b.x + (Math.random() - 0.5) * 0.35, y: b.y - b.gr - 0.1, t: 0.8, w: zahlKurz(n), krit, zauber }); }
function ziel(x, y, rw, ziele, aus) { let z = null, best = -9;
  for (const b of S.bugs) { if (b.hp <= 0 || b.unten || b.tarn || (aus && aus.has(b)) || !ziele.includes(gruppe(b))) continue;
    if (Math.hypot(b.x - x, b.y - y) <= rw && b.y > best) { best = b.y; z = b; } }
  return z; }
function kette(von, z, atk, n, ziele, quelle, weite = 1.8) { const ge = new Set(); let akt = z;
  for (let i = 0; i < n && akt; i++) { ge.add(akt); schaden(akt, atk, quelle); S.effekte.push({ x: von.x, y: von.y, x2: akt.x, y2: akt.y, t: 0.18, art: 'blitz' }); von = akt;
    let nx = null, nb = weite; for (const b of S.bugs) { if (b.hp > 0 && !b.unten && !b.tarn && !ge.has(b) && ziele.includes(gruppe(b))) { const d = Math.hypot(b.x - akt.x, b.y - akt.y); if (d < nb) { nb = d; nx = b; } } } akt = nx; } }
function partikel(x, y, n, f, v = 2) { if (reduziert) return; if (LEISE) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (0.4 + Math.random());
  S.partikel.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0.5 + Math.random() * 0.3, f, gr: 0.05 + Math.random() * 0.06 }); } }

function schritt(dt) {
  S.t += dt; const h = S.held; if (S.gestartet && !S.ende) S.zeitLauf += dt; /* Spielzeit: Pausen zählen nicht, Tempo ist fair verrechnet */
  if (S.laeuft) { S.zeit += dt; while (S.spawn.length && S.spawn[0].t <= S.zeit) erzeuge(S.spawn.shift().a); }
  if (S.laeuft) stromDazu(stromRate() * dt);
  if (S.strom >= 3 && !S.tuerme.size && !SP.tipps.bauen) tutorial('bauen');
  stromZeigen();
  if (S.laeuft && h.cd > 0) h.cd -= dt;
  for (const k of ['schild', 'turbo', 'sudo', 'frost', 'schuss', 'fork', 'update']) if (h[k] > 0) h[k] -= dt;
  /* Patch heilt die Firewall nebenbei */
  const HDp = HELDEN[h.id]; if (HDp.regen && S.laeuft && S.hp > 0) S.hp = Math.min(S.hpMax, S.hp + HDp.regen * dt);
  if (S.frierT > 0) S.frierT -= dt; if (S.wackel > 0) S.wackel -= dt;
  taktikSchritt(dt);
  if (B('regen') && S.laeuft) S.hp = Math.min(S.hpMax, S.hp + B('regen') * dt);
  const lahmF = Math.max(0.15, 0.5 - (B('t_frost_extra') + stufenSumme('frost', 'lahm')) / 100);
  /* Bugs */
  for (const b of S.bugs) {
    b.phase += dt * 8; b.t += dt; b.lahm -= dt; b.stop -= dt; b.treffT -= dt; b.hpAnz += (b.hp - b.hpAnz) * Math.min(1, dt * 10);
    if (b.giftT > 0) { b.giftT -= dt; schaden(b, b.gift * dt, b.giftQ || 'turm', true); }
    if (b.zAcc) { b.zT = (b.zT || 0) - dt; if (b.zT <= 0) { zahlZeigen(b, b.zAcc, false, b.giftQ === 'zauber'); b.zAcc = 0; b.zT = 0.45; } }
    const gg = GEGNER[b.id];
    if (gg.boss) { b.ft += dt; b.ft2 += dt;
      if ((b.id === 'speicherleck' && b.ft > 3) || (b.id === 'kernel' && b.ft > 4)) { b.ft = 0; if (S.bugs.length < 60) erzeuge('mini', b.x, b.y, b); }
      if ((b.id === 'bluescreen' && b.ft2 > 7) || (b.id === 'kernel' && b.ft2 > 9)) { b.ft2 = 0; S.frierT = 1.5; S.effekte.push({ t: 0.6, art: 'blau' }); } }
    /* Hotfix heilt Nachbarn, Phantom wird kurz unsichtbar, Glitch stört den nächsten Turm */
    if (b.id === 'hotfix') { b.ft3 += dt; if (b.ft3 > 2.5) { b.ft3 = 0; let n = 0;
      for (const c of S.bugs) if (c !== b && c.hp > 0 && c.hp < c.max && Math.hypot(c.x - b.x, c.y - b.y) < 1.5) { c.hp = Math.min(c.max, c.hp + c.max * 0.15); n++; }
      if (n) S.effekte.push({ x: b.x, y: b.y, t: 0.5, art: 'heil' }); } }
    if (b.id === 'phantom') b.tarn = (b.t % 4) > 2.8 && b.y < WAND - 1;
    if (b.id === 'glitch') { b.ft3 += dt; if (b.ft3 > 5) { let best = null, bd = 1.8;
      for (const t of S.tuerme.values()) { const p = PADS[t.p], d = Math.hypot(p.x + 0.5 - b.x, p.y + 0.5 - b.y); if (d < bd) { bd = d; best = t; } }
      if (best) { b.ft3 = 0; best.stoer = 2; S.effekte.push({ x: PADS[best.p].x + 0.5, y: PADS[best.p].y + 0.2, t: 0.8, art: 'text', text: 'Glitch!' }); } } }
    if (h.frost > 0 || b.stop > 0 || S.eingefroren) continue;
    const v = b.v * (b.lahm > 0 ? lahmF : 1) * tempoGelaende(b) * FELD_TEMPO;
    if (b.id === 'ente') { b.x += b.dir * 0.9 * dt; if (b.x < 0.4 || b.x > 8.6) b.dir *= -1; b.y += 0.35 * FELD_TEMPO * dt;
      if (b.y > WAND - 1.2) { b.weg = true; S.effekte.push({ x: b.x, y: b.y, t: 0.9, art: 'text', text: 'Quak!' }); ton('quak'); } continue; }
    if (b.art === 'tunnel') b.unten = (b.t % 3.2) > 2.1 && b.y < WAND - 1;
    if (b.y < WAND - b.gr) {
      if (b.pfad) pfadSchritt(b, v * (b.unten ? 1.4 : 1) * dt * b.tempoPfad);
      else { b.y += v * dt;
        if (b.id === 'schleife') b.x = 4.5 + Math.sin(b.t * 1.1) * 3.8;
        else if (b.art === 'luft') b.x = b.wx + Math.sin(b.t * 2) * 0.45; }
    } else { b.unten = false; b.beiss += dt;
      if (B('dorn')) schaden(b, B('dorn') * dt, 'festung', true);
      if (b.beiss >= 1) { b.beiss = 0; if (h.schild <= 0 && !S.unverwundbar) { S.hp -= b.atk; S.schaden = true; S.wackel = 0.15; S.effekte.push({ x: b.x, y: WAND, t: 0.3, art: 'treffer' }); partikel(b.x, WAND, 4, F.fehler, 1.5); vib(30); } } }
  }
  /* Held */
  h.feuer -= dt;
  if (h.feuer <= 0) { const HD = HELDEN[h.id];
    /* Router nimmt zuerst Flieger ins Visier */
    const z = (HD.luftx && ziel(HELD_X, HELD_Y, 99, ['luft'])) || ziel(HELD_X, HELD_Y, 99, ['boden', 'luft']);
    if (z) { h.feuer = 1 / (h.rate * (1 + B('hrate') / 100) * (h.turbo > 0 ? 4 : 1)); h.schuss = 0.12;
      /* Thread: mehrere Ziele je Schuss, mit Fork doppelt so viele */
      const extra = HD.ziele ? HD.ziele * (h.fork > 0 ? 2 : 1) - 1 : 0;
      const schuesse = 1 + B('multi') + extra, ziele = [z]; const aus = new Set([z]);
      for (let i = 1; i < schuesse; i++) { const z2 = ziel(HELD_X, HELD_Y, 99, ['boden', 'luft'], aus); if (z2) { ziele.push(z2); aus.add(z2); } else if (i <= B('multi')) ziele.push(z); }
      for (const zz of ziele) {
        let atk = h.atk * (1 + B('hatk') / 100); const krit = Math.random() < h.krit + B('krit') / 100; if (krit) { atk *= 2 + B('kritx') / 100; stat('krit'); }
        if (HD.luftx && gruppe(zz) === 'luft') atk *= HD.luftx;
        if (HD.art === 'kette') kette({ x: HELD_X, y: HELD_Y - 0.4 }, zz, atk, HD.kette, ['boden', 'luft'], 'held');
        else S.schuesse.push({ x: HELD_X, y: HELD_Y - 0.4, z: zz, atk, fl: HD.fl, frost: HD.art === 'frost', gift: HD.gift || 0, v: 11, held: true, krit, spur: [] }); } } }
  /* Türme */
  for (const t of S.tuerme.values()) {
    const a = TUERME[t.a]; t.rueck = Math.max(0, (t.rueck || 0) - dt);
    if (t.a === 'mine') t.dreh = (t.dreh || 0) + dt * (S.laeuft ? 3.5 : 0.5);
    /* Kopf weich zum Ziel drehen (kürzester Weg) */
    if (t.ziel != null) { const d = ((t.ziel - (t.w || 0) + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; t.w = (t.w || 0) + d * Math.min(1, dt * 14); }
    if (!a.rw) continue; t.strahl = null; if (S.frierT > 0) continue; if (t.stoer > 0) { t.stoer -= dt; continue; }
    const w = turmWerte(t), p = PADS[t.p], tx = p.x + 0.5, ty = p.y + 0.5, sp = spezAktiv(t), evo = istEvo(t.a); t.cd -= dt;
    if (t.a === 'laser') { const ziele = [], aus = new Set();
      for (let i = 0; i < (evo ? 3 : 1); i++) { const z = ziel(tx, ty, w.rw, a.ziele, aus); if (!z) break; ziele.push(z); aus.add(z); }
      t.strahl = ziele.length ? ziele : null; if (!ziele.length) continue;
      t.ziel = Math.atan2(ziele[0].x - tx, -(ziele[0].y - ty));
      const brand = B('t_laser_extra');
      for (const z of ziele) {
        if (sp) { const dx = z.x - tx, dy = z.y - ty, l = Math.hypot(dx, dy) || 1;
          for (const b of S.bugs) { if (b.unten || b.tarn) continue; const q = ((b.x - tx) * dx + (b.y - ty) * dy) / l; if (q < 0 || q > w.rw) continue;
            if (Math.abs((b.x - tx) * dy - (b.y - ty) * dx) / l < 0.4) { schaden(b, w.atk * w.rate * dt, 'turm:laser', true); if (brand) { b.gift = Math.max(b.gift, w.atk * brand / 100); b.giftT = 3; b.giftQ = 'turm:laser'; } } } }
        else { schaden(z, w.atk * w.rate * dt, 'turm:laser', true); if (brand) { z.gift = Math.max(z.gift, w.atk * brand / 100); z.giftT = 3; z.giftQ = 'turm:laser'; } } }
      continue; }
    /* auch zwischen den Schüssen dem vordersten Ziel folgen, damit der Kopf nicht springt */
    if (t.cd > 0) { if (!reduziert) { const zv = ziel(tx, ty, w.rw, a.ziele); if (zv) t.ziel = Math.atan2(zv.x - tx, -(zv.y - ty)); } continue; }
    const z = ziel(tx, ty, w.rw, a.ziele); if (!z) continue; t.cd = 1 / w.rate; t.rueck = 0.12; t.ziel = Math.atan2(z.x - tx, -(z.y - ty));
    if (t.a === 'blitz') { kette({ x: tx, y: ty }, z, w.atk, (sp ? 5 : 3) + B('t_blitz_extra') + stufenSumme('blitz', 'kette') + (hatBuch('tesla') ? bv('tesla', 'spr') : 0) + (kombi('hochspannung') ? 1 : 0), a.ziele, 'turm:blitz', hatBuch('tesla') ? bv('tesla', 'weite') : 1.8); continue; }
    let fl = t.a === 'kanone' ? a.fl + B('t_kanone_extra') + stufenSumme('kanone', 'fl') + (hatBuch('artillerie') ? bv('artillerie', 'fl') : 0) : (t.a === 'flak' && sp ? 0.8 : 0);
    if (t.a === 'kanone' && evo) fl *= 2;
    const mx = tx + Math.sin(t.ziel) * 0.4, my = ty - Math.cos(t.ziel) * 0.4; /* Geschoss startet an der Mündung */
    const schuss = (zz) => S.schuesse.push({ x: mx, y: my, z: zz, atk: w.atk, fl, flZiele: a.ziele, frost: t.a === 'frost', eiszeit: t.a === 'frost' && hatBuch('eiszeit'), eis: t.a === 'frost' && sp,
      gift: t.a === 'pfeil' ? B('t_pfeil_extra') : 0, brand: t.a === 'kanone' && sp, v: t.a === 'kanone' ? 6 : 10, a: t.a, evo, spur: [] });
    schuss(z);
    /* weitere Ziele: Schütze mit Doppelschuss (2) oder als Scharfschütze (3), Flak als Abwehrschirm (alle Flieger in Reichweite) */
    const mehr = t.a === 'pfeil' ? (evo ? 2 : sp ? 1 : 0) : t.a === 'flak' && evo ? 7 : 0;
    if (mehr) { const aus = new Set([z]); for (let i = 0; i < mehr; i++) { const z2 = ziel(tx, ty, w.rw, a.ziele, aus); if (!z2) break; aus.add(z2); schuss(z2); } }
  }
  evoWirkung(dt);
  /* Geschosse */
  for (const s of S.schuesse) { const dx = s.z.x - s.x, dy = s.z.y - s.y, d = Math.hypot(dx, dy); const q = s.held ? 'held' : 'turm:' + s.a;
    if (d < 0.2 || (s.z.hp <= 0 && d < 0.6) || s.z.weg) { s.weg = true;
      if (s.z.unten || s.z.tarn) continue;
      if (s.fl) { for (const b of S.bugs) if (!b.unten && Math.hypot(b.x - s.z.x, b.y - s.z.y) <= s.fl && (!s.flZiele || s.flZiele.includes(gruppe(b)))) schaden(b, s.atk, q);
        S.effekte.push({ x: s.z.x, y: s.z.y, t: 0.4, art: 'boom', r: s.fl }); partikel(s.z.x, s.z.y, 6, F.akzent, 2.5);
        if (s.brand) S.feuer.push({ x: s.z.x, y: s.z.y, t: 2, atk: s.atk * 0.4, q: 'turm:kanone' }); }
      else { schaden(s.z, s.atk, q, false, s.krit); partikel(s.z.x, s.z.y, 2, s.frost ? F.eisblau : F.akzent, 1.2);
        if (s.frost) { s.z.lahm = 1.6; if (s.eis && Math.random() < 0.2) s.z.stop = 1;
          if (s.eiszeit) { for (const b of S.bugs) if (Math.hypot(b.x - s.z.x, b.y - s.z.y) < bv('eiszeit', 'fl')) b.lahm = 1.6; S.effekte.push({ x: s.z.x, y: s.z.y, t: 0.35, art: 'boom', r: bv('eiszeit', 'fl') }); } }
        if (s.gift) { s.z.gift = Math.max(s.z.gift, s.atk * s.gift / 100); s.z.giftT = 3; s.z.giftQ = q; } }
      if (s.krit) S.effekte.push({ x: s.z.x, y: s.z.y - 0.3, t: 0.6, art: 'text', text: 'Krit!' });
      continue; }
    s.spur.push([s.x, s.y]); if (s.spur.length > 4) s.spur.shift();
    s.x += dx / d * s.v * dt; s.y += dy / d * s.v * dt; }
  S.schuesse = S.schuesse.filter((s) => !s.weg);
  for (const f of S.feuer) { f.t -= dt; for (const b of S.bugs) if (b.art !== 'luft' && !b.unten && Math.hypot(b.x - f.x, b.y - f.y) < (f.r || 0.7)) schaden(b, f.atk * dt, f.q || 'turm', true); }
  S.feuer = S.feuer.filter((f) => f.t > 0);
  for (const p of S.partikel) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; } S.partikel = S.partikel.filter((p) => p.t > 0);
  for (const b of S.bugs) if (b.hp <= 0 && !b.tot) besiegt(b);
  S.bugs = S.bugs.filter((b) => !b.tot && !b.weg);
  for (const e of S.effekte) e.t -= dt; S.effekte = S.effekte.filter((e) => e.t > 0);
  if (S.hp <= 0 && !S.ende) { if (!S.wiederOffen) niederlage(); }
  else if (S.laeuft && !S.spawn.length && !S.bugs.length && !S.ende) welleFertig();
  if (S.autoT > 0 && !S.laeuft) { S.autoT -= dt; if (S.autoT <= 0 && SP.opt.auto) starteWelle(); }
}
/* Flächenwirkung evolvierter Türme: einmal je Turmart, solange eine Welle läuft und Bugs da sind */
function evoWirkung(dt) {
  if (!S.laeuft || S.frierT > 0) return;
  for (const a of ['frost', 'blitz']) { if (!istEvo(a)) continue;
    let turm = null; for (const t of S.tuerme.values()) if (t.a === a) { turm = t; break; } if (!turm) continue;
    S.evoT[a] = (S.evoT[a] ?? EVOS[a].cd) - dt; if (S.evoT[a] > 0) continue;
    const ziele = S.bugs.filter((b) => b.hp > 0 && !b.unten && !b.tarn && b.id !== 'ente'); if (!ziele.length) { S.evoT[a] = 0; continue; }
    S.evoT[a] = EVOS[a].cd;
    if (a === 'frost') { for (const b of ziele) { b.stop = Math.max(b.stop, 1.5); b.lahm = Math.max(b.lahm, 3); }
      S.effekte.push({ t: 0.7, art: 'eis' }); S.effekte.push({ t: 1.2, art: 'ansage', text: 'Permafrost!', hell: true }); ton('faehig'); }
    if (a === 'blitz') { const w = turmWerte(turm); ziele.sort((x, y) => y.y - x.y);
      for (const b of ziele.slice(0, 8)) { schaden(b, w.atk * 3, 'turm:blitz'); S.effekte.push({ x: b.x + (Math.random() - 0.5), y: -0.5, x2: b.x, y2: b.y, t: 0.3, art: 'blitz' }); partikel(b.x, b.y, 5, F.akzent, 2.5); }
      S.effekte.push({ t: 0.25, art: 'licht' }); S.wackel = 0.2; ton('treffer'); } } }
/* Bugs folgen dem Weg von Wegpunkt zu Wegpunkt (Feldmitte + eigener kleiner Versatz) */
function pfadSchritt(b, s) {
  for (let n = 0; s > 0 && n < 8; n++) { const p = b.pfad[b.wi]; if (!p) { b.y += s; return; }
    const tx = p[0] + 0.5 + b.off, ty = p[1] + 0.5 + b.off * 0.6, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
    if (d <= s) { b.x = tx; b.y = ty; s -= d; b.wi++; } else { b.x += dx / d * s; b.y += dy / d * s; s = 0; } } }
function besiegt(b) {
  b.tot = true; const gg = GEGNER[b.id], L = S.info.L, w = S.welle;
  S.kills++;
  stat('kills'); if (b.art === 'luft') stat('kills_luft');
  if (gg.boss) stat('bosse'); if (b.id === 'ente') { stat('enten'); erfolg('ente'); ton('quak'); }
  SP.gesehen.gegner[b.id] = 1; fotoChance(b);
  partikel(b.x, b.y, gg.boss ? 24 : 8, b.id === 'virus' || gg.boss ? F.akzent : F.text, gg.boss ? 4 : 2.2);
  /* Erfahrung */
  S.ep += (EP[b.id] || 1) * (1 + B('xp') / 100) * (b.elite ? ELITE.ep : 1);
  while (S.ep >= epZiel(S.stufe)) { S.ep -= epZiel(S.stufe); S.stufe++; S.aufstiege++; ton('drop'); tutorial('aufstieg');
    S.effekte.push({ t: 1.6, art: 'ansage', text: 'Aufstieg!', hell: true }); anzeige(); }
  if (b.id === 'virus') { erzeuge('mini', b.x - 0.2, b.y, b); erzeuge('mini', b.x + 0.2, b.y, b); }
  if (gg.boss) { S.effekte.push({ x: b.x, y: b.y, t: 0.8, art: 'boom', r: 1.5 }); S.wackel = 0.4; vib(120); }
  /* Drops */
  const hfBonus = S.info.hf != null ? 0.5 : 0;
  let bits = 0, rar = null;
  if (b.id === 'ente') { bits = 30 + L * 2; rar = Math.max(1, rollRar(0.6 + hfBonus)); }
  else if (gg.boss) { if (Math.random() < AKKU.boss) akkuDazu(1, b.x, b.y); bits =Math.round((20 + L * 3) * (w >= 10 ? 2 : 1) * (b.levelboss ? 2 : 1)); const ch = Math.max(b.levelboss ? 0.6 : 0, { 5: 0.3, 10: 0.65, 15: 0.5, 20: 1 }[w] || 0.3);
    if (Math.random() < ch) rar = rollRar((w >= 10 ? 1 : 0.5) + hfBonus); }
  else { if (Math.random() < 0.08) bits = 2 + Math.ceil(L / 2); if (Math.random() < 0.006) rar = Math.min(1, rollRar(0));
    if (Math.random() < AKKU.chance * akkuFaktor()) akkuDazu(1, b.x, b.y);
    if (Math.random() < 0.04 && S.kaffee < S.kaffeeMax) { S.kaffee++; S.effekte.push({ x: b.x, y: b.y - 0.2, t: 1.2, art: 'text', text: '+1 Kaffee' }); S.effekte.push({ x: b.x, y: b.y, t: 0.7, art: 'kflug' }); } }
  if (b.elite) { bits = Math.max(bits, 3 + Math.ceil(L / 2)) * ELITE.bits; if (rar == null && Math.random() < 0.25) rar = Math.min(2, rollRar(0.5)); }
  if (bits) bits = Math.round(bits * wetterBits());
  if (bits) { S.beute.bits += bits; S.effekte.push({ x: b.x, y: b.y + 0.4, t: 1.1, art: 'text', text: '+' + bits + ' Bits' }); ton('muenze'); }
  if (rar != null) { const it = neuesItem(rar); S.beute.items.push(it); S.effekte.push({ x: b.x, y: b.y - 0.5, t: 1.5, art: 'text', text: RAR[rar].n + '!' }); ton('drop'); vib(60); }
}
function faehigkeit() { const h = S.held; if (h.cd > 0 || !S.laeuft) return; h.cd = cdMax(); S.faehigGenutzt = true; stat('faehig');
  if (h.id === 'bit') { S.hp = Math.min(S.hpMax, S.hp + S.hpMax * 0.3); h.schild = 3; }
  if (h.id === 'pixel') h.turbo = 5;
  if (h.id === 'cache') h.frost = 3;
  if (h.id === 'root') h.sudo = 6;
  const hatk = h.atk * (1 + B('hatk') / 100);
  if (h.id === 'proxy') { h.schild = 5; S.hp = Math.min(S.hpMax, S.hp + S.hpMax * 0.15); S.effekte.push({ t: 1.2, art: 'ansage', text: L('Umleitung!'), hell: true }); }
  if (h.id === 'thread') h.fork = 8;
  if (h.id === 'patch') { S.hp = Math.min(S.hpMax, S.hp + S.hpMax * 0.25); h.update = 6; S.heilT = 0.9; }
  if (h.id === 'router') { for (const b of S.bugs) { if (b.unten || b.hp <= 0) continue; schaden(b, hatk * (b.art === 'luft' ? 8 : 2), 'held');
      S.effekte.push({ x: HELD_X, y: HELD_Y - 0.4, x2: b.x, y2: b.y, t: 0.25, art: 'blitz' }); } }
  if (h.id === 'daemon') { const vorn = S.bugs.filter((b) => !b.unten && b.art !== 'luft' && b.hp > 0).sort((a, b) => b.y - a.y).slice(0, 4);
    for (const b of vorn) { const y = Math.min(WAND - 0.8, b.y + 0.8); S.feuer.push({ x: b.x, y, t: 8, atk: hatk * 3, r: 0.6, q: 'held', falle: true }); S.effekte.push({ x: b.x, y, t: 0.5, art: 'boom', r: 0.6 }); } }
  if (h.id === 'byte') { let best = null, bn = -1; for (const b of S.bugs) { if (b.unten) continue; let n = 0; for (const c of S.bugs) if (Math.hypot(b.x - c.x, b.y - c.y) < 1.8) n++; if (n > bn) { bn = n; best = b; } }
    if (best) { const x = best.x, y = best.y; for (const b of S.bugs) if (!b.unten && Math.hypot(b.x - x, b.y - y) < 1.8) schaden(b, h.atk * (1 + B('hatk') / 100) * 10, 'held');
      S.effekte.push({ x, y, t: 0.6, art: 'boom', r: 1.8 }); partikel(x, y, 20, F.akzent, 4); S.wackel = 0.3; } }
  S.effekte.push({ t: 0.5, art: 'licht' }); ton('faehig'); vib(40); anzeige(); }
$('faehig').onclick = faehigkeit;
/* Info zur Fähigkeit: Maus darüber, Fokus oder lange drücken */
(() => { const f = $('faehig'), tp = $('faehig-tipp'); let tm = null;
  const an = () => { tp.hidden = false; }, aus = () => { tp.hidden = true; clearTimeout(tm); };
  f.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') an(); });
  f.addEventListener('pointerleave', aus); f.addEventListener('focus', an); f.addEventListener('blur', aus);
  f.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') tm = setTimeout(an, 350); });
  f.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') { clearTimeout(tm); setTimeout(() => { tp.hidden = true; }, 1600); } });
  f.addEventListener('contextmenu', (e) => e.preventDefault()); })();
