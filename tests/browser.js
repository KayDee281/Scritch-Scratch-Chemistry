/* Spielt jedes Los in fünf Bildschirmgrößen durch, mehrere gleichzeitig. Braucht Playwright: node tests/browser.js [Ordner für Bilder] [Lose, z. B. pse,teller] */
'use strict';
const { chromium } = require('playwright'), assert = require('node:assert/strict'), path = require('path'), os = require('os');
const seite = 'file://' + path.join(__dirname, '..', 'index.html'), ordner = process.argv[2];
const GROESSEN = { handy: [390, 844], kleinesHandy: [320, 568], handyQuer: [844, 390], tablet: [820, 1180], pc: [1344, 756] };

const zahl = t => Number(t.replace(/\D/g, ''));

async function pruefen(browser, id, name, [width, height]) {
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: name !== 'pc' }), p = await c.newPage(), fehler = []; p.setDefaultTimeout(6000);
  p.on('pageerror', e => fehler.push(e.message)); p.on('console', m => m.type() === 'error' && fehler.push(m.text()));
  await p.goto(seite);
  await p.evaluate(() => localStorage.setItem('rubbellabor.v1', JSON.stringify({ taler: 5000, frei: RL.themen.map(t => t.id) }))); await p.reload(); await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.title(), 'Scritch Scratch Chemistry');
  const PLAETZE = await p.evaluate(id => LOSE[id].plaetze, id);
  const st = await p.evaluate(id => REGELN.stufe(RL.themen.findIndex(t => t.id === id)), id), nach = 5000 - st.preis;
  const taler = async () => zahl(await p.textContent('#taler b')), foto = n => ordner && p.screenshot({ path: path.join(ordner, id + '-' + name + n + '.png') });
  // Ohne Super Jackpot, damit immer ein falsches Feld dabei ist. Der hat einen eigenen Test.
  const auflegen = async () => { await p.evaluate(() => { REGELN.JACKPOT.anteil = 0; }); await p.click(`.los[data-id="${id}"]`); await p.waitForTimeout(350); };
  const formeln = () => p.evaluate(() => RL.grossesLos().felder.map(f => (RL.grossesLos().v.vorgabe || RL.grossesLos().v.aufgabe) + f.ding.f));
  await foto('-start');
  await auflegen();
  const r = await p.locator('.folie').boundingBox(), s = r.width / 120;
  assert.ok(r.x >= 0 && r.y >= -10 && r.x + r.width <= width && r.y + r.height <= height + 10, 'Los passt ins Bild');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nichts ragt seitlich heraus');

  // Jeder Text und jede Formel passt in ihr Feld
  assert.deepEqual(await p.evaluate(id => {
    const t = document.querySelector('.los-text'), alt = t.innerHTML, f = document.querySelector('.los-formel'), altF = f.innerHTML, s = document.querySelector('.folie').getBoundingClientRect().width / 120, zu = [];
    const breit = 2 * (LOSE[id].radius[0] || LOSE[id].radius);
    const passt = (html, was) => { RL.hinweis(html); if (t.scrollHeight > t.clientHeight + 1) zu.push('Text ' + was + ' ' + t.scrollHeight + '/' + t.clientHeight); };
    const alle = LOSE[id].varianten || [LOSE[id]], klasse = f.className;
    alle.forEach((v, i) => passt('<b>Ring, ring!</b> ' + RL.fmt(v.tipp), 'Tipp ' + i));
    for (const d of alle.flatMap(v => v.dinge)) {
      passt(RL.fmt(d.text), d.f); f.className = 'los-formel ' + (d.symbol ? 'paar ' : '') + (d.klasse || '');
      f.innerHTML = d.schild || (d.symbol ? `<b>${d.symbol}</b><span>${d.name}</span>` : RL.formel(d.f)); if (f.offsetWidth > breit * s) zu.push('Formel ' + d.f + ' ' + (f.offsetWidth / s).toFixed(1));
      if (LOSE[id].radius[1] && f.offsetHeight > 2 * LOSE[id].radius[1] * s) zu.push('zu hoch ' + d.f);
    }
    RL.hinweis(alt); f.innerHTML = altF; f.className = klasse;
    for (const q of ['.los-titel', '.los-aufgabe', '.los-bonus', '.los-vorgabe']) { const e = document.querySelector(q); if (e) { const b = document.createRange(); b.selectNodeContents(e); if (b.getBoundingClientRect().width > (q === '.los-bonus' ? 19 : 112) * s) zu.push('zu breit ' + q); } }
    return zu;
  }, id), []);

  // Zeile für Zeile durch das Feld, immer innerhalb seiner Form. Beim Anrubbeln nur das obere Stück.
  const rubbeln = async (i, ganz) => {
    const weg = await p.evaluate(([id, i]) => { const a = LOSE[id], [x0, y0, x1, y1] = REGELN.kasten(a, i), w = []; for (let y = y0 + 1.5; y < y1; y += 3) { const xs = []; for (let x = x0; x <= x1; x++) if (REGELN.abstand(a, i, x, y) <= 0) xs.push(x); if (xs.length) w.push(...(w.length % 4 ? [[xs[xs.length - 1], y], [xs[0], y]] : [[xs[0], y], [xs[xs.length - 1], y]])); } return w; }, [id, i]);
    const [erster, ...rest] = (ganz ? weg : weg.slice(0, 4)).map(([x, y]) => [r.x + x * s, r.y + y * s]);
    await p.mouse.move(...erster); await p.mouse.down(); for (const w of rest) await p.mouse.move(...w, { steps: 4 }); await p.mouse.up();
  };
  const erste = await formeln(), istGut = await p.evaluate(() => RL.grossesLos().felder.map(f => f.ding.gut));
  const alleFelder = PLAETZE.map((_, i) => i), gut = alleFelder.filter(i => istGut[i]), schlecht = alleFelder.filter(i => !istGut[i]);

  await rubbeln(schlecht[0], false); assert.equal(await taler(), nach, 'Anrubbeln kostet nichts');
  await rubbeln(gut[0], true); assert.equal(await taler(), nach + st.richtig);
  assert.equal(await p.locator('.los-formel.gut, .los-formel.schlecht').count(), 0, 'keine farbige Hinterlegung');
  await foto('-los');
  await p.click('.d-telefon'); assert.match(await p.textContent('.los-text'), /Ring, ring/);
  if (name === 'handy') { // Fehler machen, dann das Los in den Eimer ziehen
    await rubbeln(schlecht[0], true); assert.equal(await taler(), nach + st.richtig + st.falsch);
    const e = await p.locator('.d-eimer').boundingBox();
    await p.mouse.move(r.x + 60 * s, r.y + 15 * s); await p.mouse.down(); await p.mouse.move(e.x + e.width / 2, e.y + e.height / 3, { steps: 8 }); await p.mouse.up();
    assert.match(await p.textContent('.zettel'), gut.length > 1 ? /Übersehen/ : /Geschafft/);
  } else {
    for (const i of gut.slice(1)) await rubbeln(i, true);
    await p.click('.d-eimer');
    assert.match(await p.textContent('.zettel'), gut.length === 1 ? /Niete/ : /Perfekt|Glückslos/); assert.equal(await taler(), nach + gut.length * st.richtig + (gut.length > 1 ? st.perfekt : 0));
  }
  await p.waitForTimeout(750); assert.equal(await p.locator('.rubbellos').count(), 0); await foto('-zettel');

  // Nach dem Neuladen: Taler noch da, die nächsten Lose bringen nur Neues
  const vorher = await taler(), alle = [...erste];
  for (let i = 0; i < 4; i++) { await p.reload(); assert.equal(await taler(), vorher); await auflegen(); alle.push(...await formeln()); }
  // Reicht der Vorrat für fünf Lose, wiederholt sich nichts. Sonst (Nichtmetalle) liegen mindestens zwei andere Lose dazwischen.
  const knapp = await p.evaluate(([id, n]) => (LOSE[id].varianten || [LOSE[id]]).some(v => [true, false].some(g => v.dinge.filter(d => d.gut === g).length < 5 * (n - 1))) && !LOSE[id].varianten, [id, PLAETZE.length]);
  if (!knapp) assert.equal(new Set(alle).size, 5 * PLAETZE.length, 'fünf Lose ohne Wiederholung');
  else for (let i = 0; i < 3; i++) assert.equal(new Set(alle.slice(i * PLAETZE.length, (i + 3) * PLAETZE.length)).size, 3 * PLAETZE.length, 'drei Lose hintereinander ohne Wiederholung');

  // Mehrere Lose: kaufen, wechseln, verschieben, voller Tisch
  for (let i = 0; i < 7; i++) { await p.click(`.los[data-id="${id}"]`); }
  assert.equal(await p.locator('.rubbellos').count(), 6); assert.match(await p.textContent('.rubbellos:not(.klein) .los-text'), /Tisch ist voll/);
  await p.waitForTimeout(450); await foto('-viele');
  for (let i = 0; i < 5; i++) { // jedes wartende Los lässt sich an einer freien Stelle antippen
    const frei = await p.evaluate(i => { const l = document.querySelectorAll('.rubbellos.klein')[i], r = l.getBoundingClientRect(); for (let a = .1; a < 1; a += .1) for (let b = .1; b < 1; b += .1) { const x = r.left + r.width * a, y = r.top + r.height * b; if (l.contains(document.elementFromPoint(x, y))) return [x, y]; } return null; }, i);
    assert.ok(frei, 'wartendes Los ' + i + ' ist erreichbar');
    if (i === 4) {
      const vor = await p.locator('.rubbellos.klein').nth(4).evaluate(e => e.querySelector('.los-formel').dataset.f);
      await p.mouse.click(...frei); await p.waitForTimeout(300);
      assert.equal(await p.locator('.rubbellos:not(.klein) .los-formel').first().getAttribute('data-f'), vor);
    }
  }
  assert.equal(await p.locator('.rubbellos.klein').count(), 5);
  { // ein wartendes Los in den Eimer ziehen: Deckel geht auf und wieder zu
    const [x, y] = await p.evaluate(() => { const l = document.querySelector('.rubbellos.klein'), r = l.getBoundingClientRect(); for (let a = .1; a < 1; a += .1) for (let b = .1; b < 1; b += .1) { const x = r.left + r.width * a, y = r.top + r.height * b; if (l.contains(document.elementFromPoint(x, y))) return [x, y]; } });
    const e = await p.locator('.d-eimer').boundingBox();
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(e.x + e.width / 2, e.y + e.height / 3, { steps: 8 }); await p.waitForTimeout(250);
    assert.equal(await p.getAttribute('.d-eimer', 'data-auf'), '2'); await foto('-eimer');
    await p.mouse.up(); await p.waitForTimeout(1100);
    assert.equal(await p.getAttribute('.d-eimer', 'data-auf'), null); assert.equal(await p.locator('.rubbellos').count(), 5);
  }
  await p.locator('.rubbellos:not(.klein)').focus();

  // Tastatur
  await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(400); await p.keyboard.down(' '); await p.waitForTimeout(300);
  await p.keyboard.up(' '); await p.keyboard.up('ArrowLeft');
  assert.ok(await p.locator('.rubbellos:not(.klein) .zeiger').isVisible());
  await p.keyboard.press('t'); assert.match(await p.textContent('.rubbellos:not(.klein) .los-text'), /Ring, ring/);
  await p.keyboard.press('m'); await p.waitForTimeout(750); assert.match(await p.textContent('.zettel'), /Nächstes Los \(noch 4\)/); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
  assert.equal(await p.locator('.rubbellos').count(), 4); assert.equal(await p.locator('.rubbellos.klein').count(), 3);
  assert.deepEqual(fehler, []);
  await c.close();
}

// Von null anfangen: Teller waschen, Los kaufen, pleite gehen, wieder spülen
// Super Jackpot: Los mit lauter richtigen Feldern freirubbeln, feiern, einsammeln
async function jackpot(browser, _, name, [width, height]) {
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: name !== 'pc' }), p = await c.newPage(), fehler = []; p.setDefaultTimeout(6000);
  p.on('pageerror', e => fehler.push(e.message));
  const foto = n => ordner && p.screenshot({ path: path.join(ordner, 'jackpot-' + name + n + '.png') });
  await p.goto(seite); await p.evaluate(() => localStorage.setItem('rubbellabor.v1', JSON.stringify({ taler: 100, erklaert: 1 }))); await p.reload(); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => { REGELN.JACKPOT.anteil = 1; }); await p.evaluate(() => { const alt = REGELN.neuesLos; let l; do l = alt('stoffe', LOSE.stoffe, STAND); while (l.dinge.some(d => !d.gut)); REGELN.neuesLos = () => l; });
  await p.click('.los:has-text("Goldmine")'); await p.waitForTimeout(350);
  const r = await p.locator('.folie').boundingBox(), s = r.width / 120, plaetze = await p.evaluate(() => LOSE.stoffe.plaetze);
  for (const [x, y] of plaetze) { await p.mouse.move(r.x + (x - 12) * s, r.y + (y - 12) * s); await p.mouse.down(); for (let k = 0; k < 9; k++) await p.mouse.move(r.x + (x + (k % 2 ? -13 : 13)) * s, r.y + (y - 12 + k * 3) * s, { steps: 4 }); await p.mouse.up(); }
  await p.waitForSelector('.jackpot'); await p.keyboard.press('Escape'); assert.equal(await p.locator('.jackpot').count(), 1, 'nicht aus Versehen weggetippt'); const taler = async () => zahl(await p.textContent('#taler b'));
  assert.equal(await taler(), 100 - 6 + 6 * 5 + 50, 'Gewinn ist sofort gebucht');
  await p.waitForTimeout(500); await foto('-1');
  await p.keyboard.press('m'); await p.keyboard.press('t');
  await p.waitForFunction(() => /\+50 Taler/.test(document.querySelector('.jackpot-summe').textContent), null, { timeout: 15000 }); await foto('-2');
  assert.ok(await p.evaluate(() => { const m = document.querySelector('.jackpot-mitte').getBoundingClientRect(); return m.left >= 0 && m.right <= innerWidth && m.top >= 0 && m.bottom <= innerHeight && [...document.querySelectorAll('.jackpot h2 span')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }); }), 'alles im Bild');
  await p.click('.jackpot .knopf'); assert.equal(await p.locator('.jackpot').count(), 0); assert.match(await p.textContent('.zettel'), /Super Jackpot!.*50 Taler extra/);
  assert.ok(await p.evaluate(() => document.activeElement.classList.contains('knopf')), 'Tastatur geht auf dem Zettel weiter');
  for (let i = 0; i < 5; i++) await p.click('#taler'); await p.waitForSelector('.jackpot.bereit'); assert.match(await p.textContent('.jackpot'), /ohne Gewinn/); await p.keyboard.press('Enter'); assert.equal(await p.locator('.jackpot').count(), 0); assert.equal(await taler(), 174);
  assert.deepEqual(fehler, []);
  await c.close();
}

async function teller(browser, _, name, [width, height]) {
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: name !== 'pc' }), p = await c.newPage(), fehler = []; p.setDefaultTimeout(6000);
  p.on('pageerror', e => fehler.push(e.message));
  await p.goto(seite); await p.evaluate(() => document.fonts.ready);
  const taler = async () => zahl(await p.textContent('#taler b')), foto = n => ordner && p.screenshot({ path: path.join(ordner, 'teller-' + name + n + '.png') });
  // Spielerklärung beim ersten Start: durchblättern, danach nur noch über den Knopf
  for (let i = 1; i <= 5; i++) {
    assert.match(await p.textContent('.zettel'), new RegExp(i + ' von 5')); await p.waitForTimeout(60);
    assert.ok(await p.evaluate(() => { const z = document.querySelector('.zettel'); return z.scrollHeight <= z.clientHeight + 1; }), 'Seite ' + i + ' passt ohne Scrollen'); await foto('-regeln' + i);
    await p.click('.zettel .knopf:last-of-type');
  }
  assert.match(await p.textContent('.zettel'), /Kasse ist leer/); await foto('-start');
  await p.reload(); assert.match(await p.textContent('.zettel'), /Kasse ist leer/);
  await p.click('#hilfe'); assert.match(await p.textContent('.zettel'), /1 von 5/); await p.keyboard.press('Escape'); assert.match(await p.textContent('.zettel'), /Kasse ist leer/);
  await p.click('.los:has-text("Goldmine")'); assert.match(await p.textContent('.zettel'), /fehlen noch 6 Taler/);
  await p.click('.los:has-text("Apfelbaum")'); assert.match(await p.textContent('.zettel'), /kostet einmal 15 Taler/); await foto('-frei');
  await p.click('.zettel .knopf'); await p.waitForTimeout(400); await foto('-dreckig');
  const r = await p.locator('.spueltisch').boundingBox(), i = await p.locator('.teller-info').boundingBox();
  assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.width <= width && r.y + r.height <= height, 'Teller passt ins Bild');
  assert.ok(await p.evaluate(() => { const e = document.querySelector('.teller-info'); return e.scrollHeight <= e.clientHeight + 1; }), 'Infotext passt');
  assert.ok(i.x >= r.x + r.width - 2 || i.y + i.height <= r.y + 2, 'Info verdeckt den Teller nicht');
  const wischen = async bis => { await p.mouse.move(r.x + r.width * .1, r.y + r.height * .1); await p.mouse.down(); for (let k = 0; k <= bis; k++) await p.mouse.move(r.x + r.width * (k % 2 ? .06 : .94), r.y + r.height * (.08 + k * .065), { steps: 5 }); await p.mouse.up(); };
  await wischen(6); assert.equal(await taler(), 0, 'halb sauber zählt nicht'); await foto('-halb');
  for (let n = 1; n <= 2; n++) { await wischen(13); assert.equal(await taler(), n * 3); await p.waitForTimeout(1050); }
  if (name === 'pc') { await p.keyboard.down(' '); await p.keyboard.down('ArrowRight'); const x = () => p.locator('.spueltisch .zeiger').evaluate(e => parseFloat(e.style.getPropertyValue('--x'))); const a = await x(); await p.waitForTimeout(400); assert.ok(await x() > a); await p.keyboard.up('ArrowRight'); await p.keyboard.up(' '); }
  await p.click('.los:has-text("Goldmine")'); await p.waitForTimeout(350); assert.equal(await taler(), 0); assert.equal(await p.locator('.spueltisch').count(), 0);
  await p.click('.los:has-text("Teller")'); assert.match(await p.textContent('.los-text'), /Erst die Lose/);
  // Falsches Feld bei fast leerer Kasse: null, nicht darunter; der Fehler zählt aber beim nächsten Treffer mit
  const f = await p.locator('.folie').boundingBox(), s = f.width / 120;
  const felder = await p.evaluate(() => [...document.querySelectorAll('.los-formel')].map((e, i) => ({ gut: LOSE.stoffe.dinge.find(d => d.f === e.dataset.f).gut, p: LOSE.stoffe.plaetze[i] })));
  for (const [gut, soll] of [[false, 0], [true, 2]]) {
    const [x, y] = felder.find(e => e.gut === gut).p; await p.mouse.move(f.x + (x - 14) * s, f.y + (y - 8) * s); await p.mouse.down();
    for (let k = 0; k < 9; k++) await p.mouse.move(f.x + (x + (k % 2 ? -15 : 15)) * s, f.y + (y - 13 + k * 3.3) * s, { steps: 4 });
    await p.mouse.up(); assert.equal(await taler(), soll);
  }
  await foto('-gerubbelt');
  await p.click('.d-eimer'); await p.click('.zettel .knopf:has-text("Teller waschen")'); assert.equal(await p.locator('.spueltisch').count(), 1);
  // Freischalten
  await p.waitForTimeout(700);
  await p.evaluate(() => STAND.taler(200)); const v = await taler();
  await p.click('.los:has-text("Apfelbaum")'); await p.click('.knopf:has-text("Freischalten")'); assert.equal(await taler(), v - 15);
  await p.click('.knopf:has-text("Los kaufen")'); assert.equal(await taler(), v - 33); assert.equal(await p.locator('.rubbellos:not(.fliegt)').count(), 1);
  assert.ok(await p.evaluate(() => REGELN.WERTE.length === RL.themen.length), 'jedes Thema hat genau einen Wert');
  // Verbesserung kaufen
  const u = await taler(); await p.click('.verb:has-text("Münzgröße")'); assert.equal(await taler(), u - 50); assert.match(await p.textContent('.verb:has-text("Münzgröße")'), /150 Taler.*Stufe 2/);
  assert.equal(await p.locator('.verb:has-text("Glück")').isDisabled(), await taler() < 100);
  await p.evaluate(() => STAND.taler(100)); const g = await taler(); await p.click('.verb:has-text("Glück")'); assert.equal(await taler(), g - 100); assert.match(await p.textContent('.verb:has-text("Glück")'), /300 Taler.*Stufe 2/); await foto('-glueck');
  assert.deepEqual(fehler, []);
  await c.close();
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage(); await p.goto(seite);
  const ids = await p.evaluate(() => Object.keys(LOSE)); await p.close();
  const nur = process.argv[3]; // z. B. pse: nur dieses Los testen
  const faelle = [...ids, 'teller', 'jackpot'].filter(id => !nur || nur.split(',').includes(id)).flatMap(id => Object.keys(GROESSEN).map(n => [id, n])), erg = [], schub = Math.max(4, Math.min(15, 4 * os.cpus().length));
  for (let i = 0; i < faelle.length; i += schub) erg.push(...await Promise.allSettled(faelle.slice(i, i + schub).map(([id, n]) => ({ teller, jackpot }[id] || pruefen)(browser, id, n, GROESSEN[n]))));
  erg.forEach((e, i) => console.log(e.status === 'fulfilled' ? 'ok     ' : 'FEHLER ', faelle[i].join(' '), e.reason ? e.reason.message : ''));
  await browser.close();
  if (erg.some(e => e.reason)) process.exitCode = 1;
})();
