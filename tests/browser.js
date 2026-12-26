/* Spielt jedes Los in fünf Bildschirmgrößen durch, mehrere gleichzeitig. Braucht Playwright: node tests/browser.js [Ordner für Bilder] */
'use strict';
const { chromium } = require('playwright'), assert = require('node:assert/strict'), path = require('path'), os = require('os');
const seite = 'file://' + path.join(__dirname, '..', 'index.html'), ordner = process.argv[2];
const GROESSEN = { handy: [390, 844], kleinesHandy: [320, 568], handyQuer: [844, 390], tablet: [820, 1180], pc: [1344, 756] };

async function pruefen(browser, id, name, [width, height]) {
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: name !== 'pc' }), p = await c.newPage(), fehler = [];
  p.on('pageerror', e => fehler.push(e.message)); p.on('console', m => m.type() === 'error' && fehler.push(m.text()));
  await p.goto(seite); await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.title(), 'Scritch Scratch Chemistry');
  const { titel, PLAETZE } = await p.evaluate(id => ({ titel: LOSE[id].titel, PLAETZE: LOSE[id].plaetze }), id);
  const taler = async () => Number(await p.textContent('#taler b')), foto = n => ordner && p.screenshot({ path: path.join(ordner, id + '-' + name + n + '.png') });
  const auflegen = async () => { await p.click(`.los:has-text("${titel}")`); await p.waitForTimeout(350); };
  const formeln = () => p.$$eval('.los-formel', e => e.map(x => x.dataset.f));
  await foto('-start');
  await auflegen();
  const r = await p.locator('.folie').boundingBox(), s = r.width / 120;
  assert.ok(r.x >= 0 && r.y >= -10 && r.x + r.width <= width && r.y + r.height <= height + 10, 'Los passt ins Bild');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nichts ragt seitlich heraus');

  // Jeder Text und jede Formel passt in ihr Feld
  assert.deepEqual(await p.evaluate(id => {
    const t = document.querySelector('.los-text'), alt = t.innerHTML, f = document.querySelector('.los-formel'), altF = f.innerHTML, s = document.querySelector('.folie').getBoundingClientRect().width / 120, zu = [];
    const breit = LOSE[id].radius * 2;
    for (const d of LOSE[id].dinge) {
      t.innerHTML = RL.fmt(d.text); const b = document.createRange(); b.selectNodeContents(t);
      if (b.getBoundingClientRect().height > t.clientHeight + 1) zu.push('Text ' + d.f);
      f.innerHTML = d.symbol ? `<b>${d.symbol}</b><span>${d.name}</span>` : RL.formel(d.f); if (f.offsetWidth > breit * s) zu.push('Formel ' + d.f);
    }
    t.innerHTML = alt; f.innerHTML = altF; return zu;
  }, id), []);

  const rubbeln = async (i, ganz) => {
    const X = r.x + PLAETZE[i][0] * s, Y = r.y + PLAETZE[i][1] * s;
    await p.mouse.move(X - 14 * s, Y - 8 * s); await p.mouse.down();
    for (let k = 0; k < (ganz ? 9 : 3); k++) await p.mouse.move(X + (k % 2 ? -15 : 15) * s, Y + (-13 + k * 3.3) * s, { steps: 4 });
    await p.mouse.up();
  };
  const erste = await formeln(), istGut = await p.evaluate(([id, f]) => f.map(x => LOSE[id].dinge.find(d => d.f === x).gut), [id, erste]);
  const alleFelder = PLAETZE.map((_, i) => i), gut = alleFelder.filter(i => istGut[i]), schlecht = alleFelder.filter(i => !istGut[i]);

  await rubbeln(schlecht[0], false); assert.equal(await taler(), 0, 'Anrubbeln kostet nichts');
  await rubbeln(gut[0], true); assert.equal(await taler(), 5);
  await foto('-los');
  await p.click('.d-telefon'); assert.match(await p.textContent('.los-text'), /Ring, ring/);
  if (name === 'handy') { // Fehler machen, dann das Los in den Eimer ziehen
    await rubbeln(schlecht[0], true); assert.equal(await taler(), 2);
    const e = await p.locator('.d-eimer').boundingBox();
    await p.mouse.move(r.x + 60 * s, r.y + 15 * s); await p.mouse.down(); await p.mouse.move(e.x + e.width / 2, e.y + e.height / 3, { steps: 8 }); await p.mouse.up();
    assert.match(await p.textContent('.zettel'), /Übersehen/);
  } else {
    for (const i of gut.slice(1)) await rubbeln(i, true);
    await p.click('.d-eimer');
    assert.match(await p.textContent('.zettel'), /Perfekt/); assert.equal(await taler(), gut.length * 5 + 10);
  }
  await p.waitForTimeout(750); assert.equal(await p.locator('.rubbellos').count(), 0); await foto('-zettel');

  // Nach dem Neuladen: Taler noch da, die nächsten Lose bringen nur Neues
  const vorher = await taler(), alle = [...erste];
  for (let i = 0; i < 4; i++) { await p.reload(); assert.equal(await taler(), vorher); await auflegen(); alle.push(...await formeln()); }
  assert.equal(new Set(alle).size, 5 * PLAETZE.length, 'fünf Lose ohne Wiederholung');

  // Ein zweites Los passt nicht auf den Tisch
  await p.locator(`.los:not(.zu):not(:has-text("${titel}"))`).first().click();
  assert.match(await p.textContent('.los-text'), /liegt schon ein Los/); assert.equal(await p.locator('.rubbellos').count(), 1);

  // Tastatur
  await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(400); await p.keyboard.down(' '); await p.waitForTimeout(300);
  await p.keyboard.up(' '); await p.keyboard.up('ArrowLeft');
  assert.ok(await p.locator('.zeiger').isVisible());
  await p.keyboard.press('t'); assert.match(await p.textContent('.los-text'), /Ring, ring/);
  await p.keyboard.press('m'); await p.waitForTimeout(750); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
  assert.equal(await p.locator('.rubbellos').count(), 1);
  assert.deepEqual(fehler, []);
  await c.close();
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage(); await p.goto(seite);
  const ids = await p.evaluate(() => Object.keys(LOSE)); await p.close();
  const faelle = ids.flatMap(id => Object.keys(GROESSEN).map(n => [id, n])), erg = [], schub = Math.min(10, 2 * os.cpus().length + 2);
  for (let i = 0; i < faelle.length; i += schub) erg.push(...await Promise.allSettled(faelle.slice(i, i + schub).map(([id, n]) => pruefen(browser, id, n, GROESSEN[n]))));
  erg.forEach((e, i) => console.log(e.status === 'fulfilled' ? 'ok     ' : 'FEHLER ', faelle[i].join(' '), e.reason ? e.reason.message : ''));
  await browser.close();
  if (erg.some(e => e.reason)) process.exitCode = 1;
})();
