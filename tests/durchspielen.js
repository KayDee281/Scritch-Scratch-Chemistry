/* Spielt das ganze Spiel über die echte Oberfläche durch: node tests/durchspielen.js [Bildordner] [Anteil richtiger Entscheidungen] [handy]
   Von der leeren Kasse bis alle Themen gemeistert sind, mit Fehlern, Geräten, Upgrades und Neuladen zwischendurch. */
'use strict';
const { chromium } = require('playwright'), assert = require('node:assert/strict'), path = require('path');
const ordner = process.argv[2] !== '-' && process.argv[2], koennen = Number(process.argv[3] || .92), klein = process.argv[4] === 'handy';
const seite = 'file://' + path.join(__dirname, '..', 'index.html');

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: klein ? { width: 390, height: 844 } : { width: 1280, height: 720 } }), fehler = []; p.setDefaultTimeout(8000);
  p.on('pageerror', e => fehler.push(e.message)); p.on('console', m => m.type() === 'error' && fehler.push(m.text()));
  p.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) fehler.push('Aufruf ins Internet: ' + r.url()); });
  await p.addInitScript({ path: path.join(__dirname, 'helfer.js') });
  await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { const alt = RL.aufgabe; RL.aufgabe = (a, f) => { window.aktuell = a; return alt(a, f); }; }));
  const zaehl = { lose: 0, teller: 0, bonus: 0, daneben: 0, karten: 0, jackpots: 0, gelernt: 0 }, frei = [];
  const laden = async () => { await p.goto(seite); await p.evaluate(() => document.fonts.ready); };
  const st = () => p.evaluate(() => ({ taler: STAND.stand.taler, themen: RL.themen.filter(t => LOSE[t.id]).map((t, i) => ({ id: t.id, frei: !i || STAND.istFrei(t.id), preis: REGELN.stufe(i).preis, kostet: REGELN.stufe(i).frei, lern: STAND.lernstand(t.id) })), geraete: Object.keys(REGELN.GERAETE).filter(g => STAND.geraet(g) === undefined).map(g => [g, REGELN.GERAETE[g]]) }));
  const foto = async n => { if (ordner) await p.screenshot({ path: path.join(ordner, 'spiel-' + n + '.png') }); };
  const zettel = t => p.locator('.zettel .knopf', { hasText: t });
  async function lesen() {
    for (;;) {
      const k = p.locator('.blatt .denken .knopf'); if (await k.count()) { await k.click(); zaehl.karten++; }
      const w = p.locator('.blatt footer .knopf:not(.leise)'), fertig = await w.textContent() === 'Fertig'; await w.click(); if (fertig) return;
    }
  }
  async function bonus() {
    for (let i = 0; i < 12; i++) {
      const gut = Math.random() < koennen; zaehl.bonus++;
      await p.evaluate(g => loesen(aktuell, document.querySelector('.aufgabe'), g), gut);
      if (await p.locator('.jackpot').count()) return true;
      if (gut) { if (zaehl.bonus < 4) await foto('bonus' + zaehl.bonus); await p.locator('.blatt footer .knopf', { hasText: 'Weiter' }).click(); return false; }
      zaehl.daneben++; await p.locator('.blatt footer .knopf', { hasText: 'Neue Aufgabe' }).click();
    }
    throw Error('Bonusaufgabe klappt nie');
  }
  async function spuelen() {
    await p.waitForTimeout(400); // der Teller rutscht noch herein
    const r = await p.locator('.spueltisch').boundingBox(), v = (await st()).taler;
    await p.mouse.move(r.x + r.width / 2, r.y + r.height * .06); await p.mouse.down();
    for (let k = 0; k <= 22 && (await st()).taler === v; k++) await p.mouse.move(r.x + r.width * (k % 2 ? .04 : .96), r.y + r.height * (.04 + k * .043), { steps: 5 });
    await p.mouse.up(); zaehl.teller++; assert.equal((await st()).taler, v + 3); await p.waitForTimeout(1100);
  }
  async function rubbeln() {
    const l = await p.evaluate(() => { const l = RL.grossesLos(), r = l.folie.getBoundingClientRect(); return { x: r.left, y: r.top, s: r.width / 120, f: l.felder.map((f, i) => { const k = REGELN.kasten(l.art, i); return { gut: f.ding.gut, k }; }) }; });
    for (const [i, f] of l.f.entries()) {
      if ((Math.random() < koennen) !== f.gut) continue;
      const [a, b, c, d] = f.k; await p.mouse.move(l.x + (a + c) / 2 * l.s, l.y + (b + d) / 2 * l.s); await p.mouse.down(); // in der Mitte ansetzen, daneben würde man das Los ziehen
      for (let k = 0, y = b; y <= d + 4; y += 3.5, k++) { await p.mouse.move(l.x + (k % 2 ? a : c) * l.s, l.y + y * l.s, { steps: 4 }); if (await p.evaluate(i => { const l = RL.grossesLos(); return !l || l.felder[i].offen; }, i)) break; }
      await p.mouse.up(); if (!await p.evaluate(() => !!RL.grossesLos())) break;
    }
    await p.waitForTimeout(60);
  }

  try {
  const beginn = Date.now(); let ende = false, schritte = 0;
  await laden(); while (!/Alles klar/.test(await p.textContent('.zettel'))) await zettel('Weiter').click(); await zettel('Alles klar').click(); await foto('anfang');
  await zettel('Erste Erklärung lesen').click(); await lesen();
  while (!ende) {
    assert.ok(++schritte < 900, 'kommt nicht ans Ende'); assert.deepEqual(fehler, []); if (schritte % 10 === 0) console.log(Math.round((Date.now() - beginn) / 1000) + ' s', JSON.stringify(zaehl), 'frei:', frei.length + 1);
    if (schritte % 23 === 0) { const v = await st(); await laden(); assert.deepEqual(await st(), v, 'Neuladen ändert nichts'); }
    const s = await st(), naechst = s.themen.find(t => !t.frei);
    const davor = naechst && s.themen[s.themen.indexOf(naechst) - 1];
    if (naechst && s.taler >= naechst.kostet && davor.lern.stufe >= 2) {
      await p.click(`.los[data-id="${naechst.id}"]`); await zettel('Freischalten').click(); frei.push(naechst.id + ' nach ' + zaehl.lose); await foto('frei-' + frei.length);
      if (await zettel('Erklärung lesen').count()) { await zettel('Erklärung lesen').click(); await lesen(); }
      continue;
    }
    if (s.geraete[0] && s.taler > s.geraete[0][1] * (naechst ? 3 : 1)) { await p.click('#r-geraete'); await p.click(`.geraet[data-id="${s.geraete[0][0]}"]`); if (await p.locator('.blatt').count()) { await foto('geraet-' + s.geraete[0][0]); await p.keyboard.press('Escape'); } await p.click('#r-lose'); continue; }
    // Alles frei: Themen mit der niedrigsten Stufe. Sonst das teuerste Los, das man bezahlen kann.
    const kann = s.themen.filter(t => t.frei && t.preis <= s.taler), los = naechst ? (kann.includes(davor) && davor.lern.stufe < 2 ? davor : kann.at(-1)) : kann.sort((a, b) => a.lern.stufe - b.lern.stufe)[0];
    if (!los) { await p.click('.los:has-text("Teller waschen")'); await spuelen(); continue; }
    await p.click(`.los[data-id="${los.id}"]`); await p.evaluate(() => Promise.all(document.querySelector('.rubbellos:not(.klein)').getAnimations().map(a => a.finished))); zaehl.lose++; if (zaehl.lose % 20 === 5) await foto('los' + zaehl.lose);
    if (await p.locator('.werkzeug[aria-label="Detektor"]:not(.leer):visible').count()) await p.keyboard.press('d');
    await rubbeln(); if (await p.evaluate(() => !!RL.grossesLos())) await p.waitForTimeout(950);
    if (await p.evaluate(() => !!RL.grossesLos())) { const auf = await p.evaluate(() => RL.grossesLos().felder.every(f => f.offen)); if (auf) await p.waitForFunction(() => !RL.grossesLos()); else await p.click('.d-eimer'); }
    if (await p.locator('.jackpot').count()) { zaehl.jackpots++; await p.waitForSelector('.jackpot.bereit'); await p.click('.jackpot .knopf'); }
    const t = await p.textContent('.zettel'); if (process.env.LAUT) console.log(los.id, t.slice(0, 90)); if (/alte Fehler|alten Fehler/.test(t)) { zaehl.gelernt++; if (zaehl.gelernt === 1) await foto('fehler-weg'); }
    if (await zettel('Bonusaufgabe').count()) { await zettel('Bonusaufgabe').click(); ende = await bonus(); }
  }
  await p.waitForTimeout(1500); await foto('ende'); assert.match(await p.textContent('.jackpot'), /Alle 10 Themen/); await p.waitForSelector('.jackpot.bereit'); await p.keyboard.press('Enter');
  assert.equal(await p.locator('.jackpot, .blatt').count(), 0); await p.click('.d-heft'); assert.match(await p.textContent('.blatt'), /Gemeistert: 10 von 10/); await foto('heft'); await p.keyboard.press('Escape');
  assert.deepEqual(fehler, []);
  console.log('Durchgespielt in', Math.round((Date.now() - beginn) / 1000), 's.', JSON.stringify(zaehl));
  console.log('Freigeschaltet:', frei.join(', ') + ' Losen. Für einen Menschen etwa', Math.round((zaehl.lose * 28 + zaehl.bonus * 25 + zaehl.karten * 13 + zaehl.teller * 10) / 60), 'Minuten bis alles gemeistert ist. Taler am Ende:', (await st()).taler);
  } catch (e) { await foto('fehler'); console.log('Letzter Text:', await p.evaluate(() => (document.querySelector('.blatt, .zettel, .los-text') || document.body).textContent.slice(0, 200)), JSON.stringify(zaehl), fehler); throw e; }
  await b.close();
})().catch(e => { console.error('FEHLER', e); process.exit(1); });
