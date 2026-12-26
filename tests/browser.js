/* Spielt jedes Los in sechs Bildschirmgrößen durch, mehrere gleichzeitig. Braucht Playwright: node tests/browser.js [Ordner für Bilder] [Lose, z. B. pse,teller] */
'use strict';
const { chromium } = require('playwright'), assert = require('node:assert/strict'), path = require('path'), os = require('os');
const seite = 'file://' + path.join(__dirname, '..', 'index.html'), ordner = process.argv[2] !== '-' && process.argv[2]; // „-“: keine Bilder speichern
const GROESSEN = { handy: [390, 844], handyLeiste: [390, 664], kleinesHandy: [320, 568], handyQuer: [844, 390], tablet: [820, 1180], pc: [1344, 756] };

const zahl = t => Number(t.replace(/\D/g, ''));

async function pruefen(browser, id, name, [width, height]) {
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: name !== 'pc' }), p = await c.newPage(), fehler = []; p.setDefaultTimeout(6000);
  p.on('pageerror', e => fehler.push(e.message)); p.on('console', m => m.type() === 'error' && fehler.push(m.text()));
  // Eigene Fehler kämen sonst absichtlich wieder. Hier geht es um immer neue Felder.
  await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { STAND.fehler = () => []; }));
  await p.goto(seite);
  await p.evaluate(() => localStorage.setItem('rubbellabor.v1', JSON.stringify({ taler: 90000, frei: RL.themen.map(t => t.id), lernen: Object.fromEntries(RL.themen.map(t => [t.id, { stufe: 5, gelesen: 1 }])) }))); await p.reload();
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.title(), 'Scritch Scratch Chemistry');
  const PLAETZE = await p.evaluate(id => LOSE[id].plaetze, id);
  const st = await p.evaluate(id => REGELN.stufe(RL.themen.findIndex(t => t.id === id)), id), nach = 90000 - st.preis;
  const taler = async () => zahl(await p.textContent('#taler b')), foto = n => ordner && p.screenshot({ path: path.join(ordner, id + '-' + name + n + '.png') });
  // Ohne Super Jackpot, damit immer ein falsches Feld dabei ist. Der hat einen eigenen Test.
  const auflegen = async () => { await p.evaluate(() => { REGELN.JACKPOT.anteil = 0; }); await p.click(`.los[data-id="${id}"]`); await p.waitForTimeout(350); };
  const formeln = () => p.evaluate(() => RL.grossesLos().felder.map(f => (RL.grossesLos().v.vorgabe || RL.grossesLos().v.aufgabe) + f.ding.f));
  await foto('-start');
  await auflegen();
  const r = await p.locator('.folie').boundingBox(), s = r.width / 120;
  assert.ok(r.x >= 0 && r.y >= -10 && r.x + r.width <= width && r.y + r.height <= height + 10, 'Los passt ins Bild');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nichts ragt seitlich heraus');

  // Lesbar: Leisten in der Pixelschrift, nichts unter 12 px, nichts abgeschnitten
  assert.ok(await p.evaluate(() => document.fonts.check('16px "Jersey 10"') && document.fonts.check('16px "Jersey 15"')), 'Pixelschriften geladen');
  const leisten = () => p.evaluate(() => [...document.querySelectorAll('#links *, #rechts *, #hilfe')].filter(e => !e.children.length && e.textContent.trim() && e.offsetWidth).flatMap(e => {
    const b = document.createRange(), rand = (e.closest('li, button, #taler') || e.parentElement).getBoundingClientRect(), c = getComputedStyle(e); b.selectNodeContents(e);
    const t = b.getBoundingClientRect(); return !c.fontFamily.includes('Jersey') || parseFloat(c.fontSize) < 12 || t.right > rand.right || t.left < rand.left ? [e.textContent + ' ' + c.fontSize] : [];
  }));
  assert.deepEqual(await leisten(), []);
  if (id === 'stoffe') { await p.locator('.reiter button').nth(1).click(); assert.deepEqual(await leisten(), []); await p.locator('.reiter button').nth(0).click(); }

  // Jeder Text und jede Formel passt in ihr Feld
  assert.deepEqual(await p.evaluate(id => {
    const t = document.querySelector('.los-text'), alt = t.innerHTML, f = document.querySelector('.los-formel'), altF = f.innerHTML, s = document.querySelector('.folie').getBoundingClientRect().width / 120, zu = [];
    const breit = 2 * (LOSE[id].radius[0] || LOSE[id].radius);
    const passt = (html, was) => { RL.hinweis(html); if (parseFloat(getComputedStyle(t).fontSize) < (innerWidth < 370 ? 10 : 12)) zu.push('zu klein ' + was); if (t.scrollHeight > t.clientHeight + 1) zu.push('Text ' + was + ' ' + t.scrollHeight + '/' + t.clientHeight); };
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
    const griff = await p.evaluate(id => [15, 90, 120].find(y => LOSE[id].plaetze.every((_, i) => REGELN.abstand(LOSE[id], i, 60, y) > 3)), id); // neben den Feldern anfassen
    await p.mouse.move(r.x + 60 * s, r.y + griff * s); await p.mouse.down(); await p.mouse.move(e.x + e.width / 2, e.y + e.height / 3, { steps: 8 }); await p.mouse.up();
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
  // Varianten wechseln sich ab, jede kommt in fünf Losen also seltener vor. Von manchem gibt es nur wenig, etwa acht verzweigte Isomere von Heptan.
  const knapp = await p.evaluate(([id, n]) => { const v = LOSE[id].varianten || [LOSE[id]]; return v.some(v1 => [true, false].some(g => v1.dinge.filter(d => d.gut === g).length < Math.ceil(5 / v.length) * (n - 1))); }, [id, PLAETZE.length]);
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
  await p.evaluate(() => Promise.all(document.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => 0)))); // erst greifen, wenn alles liegt
  { // ein wartendes Los in den Eimer ziehen: Deckel geht auf und wieder zu
    const [x, y] = await p.evaluate(() => { const l = document.querySelector('.rubbellos.klein'), r = l.getBoundingClientRect(); for (let a = .1; a < 1; a += .1) for (let b = .1; b < 1; b += .1) { const x = r.left + r.width * a, y = r.top + r.height * b; if (l.contains(document.elementFromPoint(x, y))) return [x, y]; } });
    const e = await p.locator('.d-eimer').boundingBox();
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(e.x + e.width / 2, e.y + e.height / 3, { steps: 8 }); await p.waitForFunction(() => document.querySelector('.d-eimer').dataset.auf === '2'); await foto('-eimer');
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

// Alles zum Lernen: Heft, Erklärkarten aller 22 Themen, jede Aufgabe richtig und falsch gelöst
async function lernen(browser, _, name, [width, height]) {
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: name !== 'pc' }), p = await c.newPage(), fehler = []; p.setDefaultTimeout(6000);
  p.on('pageerror', e => fehler.push(e.message)); await p.addInitScript({ path: path.join(__dirname, 'helfer.js') });
  const foto = n => ordner && p.screenshot({ path: path.join(ordner, 'lernen-' + name + n + '.png') }), taler = async () => zahl(await p.textContent('#taler b'));
  await p.goto(seite); await p.evaluate(() => localStorage.setItem('rubbellabor.v1', JSON.stringify({ taler: 0, erklaert: 1, frei: ['pse'], lernen: { stoffe: { punkte: 4, stufe: 1 } }, fehler: { stoffe: ['H2O', 'gibt es nicht'] } }))); await p.reload(); await p.evaluate(() => document.fonts.ready);
  // Heft: mit Tastatur öffnen, das Spiel dahinter ruht, Fehler stehen drin
  await p.keyboard.press('l'); assert.equal(await p.locator('.thema-knopf').count(), 2); assert.ok(await p.evaluate(() => document.getElementById('tisch').inert)); await foto('-heft');
  await p.keyboard.press('t'); assert.equal(await p.locator('.zettel:has-text("Hallo?")').count(), 0, 'keine Tasten ans Spiel dahinter');
  await p.click('.thema-knopf >> nth=0'); assert.match(await p.textContent('.blatt'), /Das hakt noch.*Wasser/s); await foto('-thema');
  // Belohnung fürs Lesen nur beim ersten Mal
  for (const soll of [6, 6]) {
    if (!await p.locator('.blatt').count()) { await p.click('.d-heft'); await p.click('.thema-knopf >> nth=0'); }
    await p.click('.blatt .knopf:has-text("Erklärung")'); while (await p.locator('.blatt footer .knopf:has-text("Weiter")').count()) await p.keyboard.press('Enter');
    assert.equal(await taler(), soll); await p.click('.blatt footer .knopf:has-text("Fertig")'); assert.equal(await p.locator('.blatt').count(), 0);
  }
  assert.ok(!await p.evaluate(() => document.getElementById('tisch').inert));
  // Bonusaufgabe: falsch kostet nichts, danach halbe Prämie, dann Stufe 2
  await p.evaluate(() => { const alt = RL.aufgabe; RL.aufgabe = (a, f) => { window.aktuell = a; return alt(a, f); }; });
  await p.click('.d-heft'); await p.click('.thema-knopf >> nth=0'); await p.click('.blatt .knopf:has-text("Bonusaufgabe (+20")');
  const los = g => p.evaluate(g => loesen(aktuell, document.querySelector('.aufgabe'), g), g);
  await los(false); assert.equal(await taler(), 6); await foto('-falsch'); await p.click('.blatt footer .knopf:has-text("Neue Aufgabe")'); assert.match(await p.textContent('.blatt .unter'), /10 Taler/);
  await los(true); assert.equal(await taler(), 16); assert.match(await p.textContent('.blatt .gewinn'), /Stufe 2/); assert.match(await p.textContent('.los[data-id="stoffe"] .stufe'), /Stufe 2/); await foto('-richtig'); await p.click('.blatt footer .knopf');
  // Letzte Bonusaufgabe des ganzen Spiels: „Alles gemeistert“
  await p.evaluate(() => { const alt = STAND.lernstand; STAND.lernstand = id => id === 'stoffe' ? alt(id) : { ...alt(id), stufe: 5 }; STAND.stufeHoch('stoffe'); STAND.stufeHoch('stoffe'); STAND.gelernt('stoffe', 'stoffe', { punkte: 22, verlauf: '1', falsch: [], richtig: [] }); RL.bonusaufgabe('stoffe', null); });
  const kasse = await taler(); await los(true); assert.match(await p.textContent('.jackpot'), /Alle 22 Themen sind auf Stufe 5/); assert.equal(await taler(), kasse + 20); await p.waitForTimeout(1000); await foto('-gemeistert');
  assert.ok(await p.evaluate(() => [...document.querySelectorAll('.jackpot h2 span, .jackpot-mitte')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; })), 'Schlussbild passt'); await p.keyboard.press('Enter'); assert.equal(await p.locator('.jackpot, .blatt').count(), 0);
  // Alle Karten und Aufgaben: nichts ragt seitlich heraus, jede Aufgabe lässt sich lösen
  const breit = () => p.evaluate(() => { const b = document.querySelector('.blatt-inhalt'); return b.scrollWidth > b.clientWidth + 1 || [...b.querySelectorAll('*')].some(e => !e.closest('svg') && e.getBoundingClientRect().right > b.getBoundingClientRect().right + 1); });
  const themen = await p.evaluate(() => RL.themen.map(t => [t.id, t.karten.length, t.aufgaben.length]));
  await p.evaluate(() => { RL.themen.forEach(t => { LOSE[t.id] = LOSE[t.id] || { titel: 'Test', bild: 'los0' }; }); });
  for (const [id, karten, aufgaben] of themen) {
    await p.evaluate(id => RL.erklaeren(id), id);
    for (let i = 0; i <= karten; i++) { if (i < karten) await p.click('.denken .knopf'); assert.ok(!await breit(), 'Karte ' + id + ' ' + (i + 1) + ' ist zu breit'); if (i === 1 && id === 'gitter') await foto('-karte'); await p.click('.blatt footer .knopf:not(.leise)'); }
    for (let i = 0; i < aufgaben; i++) for (const gut of [true, false]) {
      const m = await p.evaluate(([id, i, gut]) => { const a = RL.themen.find(t => t.id === id).aufgaben[i](); let n = 0; const e = RL.aufgabe(a, ok => { n += ok === gut ? 1 : 9; }); RL.blatt('Test', [e]); try { loesen(a, e, gut); } catch (x) { return x.message; } return n === 1 ? '' : 'gemeldet: ' + n; }, [id, i, gut]);
      assert.equal(m, '', 'Aufgabe ' + id + ' ' + (i + 1)); assert.ok(!await breit(), 'Aufgabe ' + id + ' ' + (i + 1) + ' ist zu breit');
    }
    await p.keyboard.press('Escape');
  }
  assert.deepEqual(fehler, []); await c.close();
}

// Geräte: kaufen, benutzen, schalten
async function geraete(browser, _, name, [width, height]) {
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: name !== 'pc' }), p = await c.newPage(), fehler = []; p.setDefaultTimeout(6000);
  p.on('pageerror', e => fehler.push(e.message));
  const foto = n => ordner && p.screenshot({ path: path.join(ordner, 'geraete-' + name + n + '.png') }), taler = async () => zahl(await p.textContent('#taler b'));
  const passt = async () => { await p.waitForTimeout(60); await p.evaluate(() => Promise.all(document.querySelector('.blatt').getAnimations().map(x => x.finished))); /* Blatt gleitet noch herein */ return assert.ok(await p.evaluate(() => { const b = document.querySelector('.blatt').getBoundingClientRect(), i = document.querySelector('.blatt-inhalt'); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight && i.scrollWidth <= i.clientWidth + 1; }), 'Blatt passt ins Bild: ' + await p.evaluate(() => { const b = document.querySelector('.blatt').getBoundingClientRect(), i = document.querySelector('.blatt-inhalt'); return [document.querySelector('.blatt h2').textContent, b.left, b.right, b.top, b.bottom, innerHeight, i.scrollWidth, i.clientWidth].join(' '); })); };
  await p.goto(seite); await p.evaluate(() => localStorage.setItem('rubbellabor.v1', JSON.stringify({ taler: 20, erklaert: 1, frei: ['symbole'], lernen: { stoffe: { gelesen: 1 } } }))); await p.reload(); await p.evaluate(() => document.fonts.ready);
  const kaufen = id => p.click(`.geraet[data-id="${id}"]`), text = id => p.textContent(`.geraet[data-id="${id}"] .preis`), preise = await p.evaluate(() => REGELN.GERAETE);
  await p.click('#r-geraete'); await kaufen('pse'); assert.match(await text('pse'), /fehlen noch 10/); assert.equal(await p.locator('.werkzeug:visible').count(), 0);
  await p.evaluate(() => STAND.taler(5000)); let v = await taler();
  // Periodensystem: Daten stimmen, beim Apfelbaum bleibt es zu
  await kaufen('pse'); assert.equal(await taler(), v -= preise.pse); await p.click('.pse-feld[aria-label="Calcium"]'); assert.match(await p.textContent('.pse-info'), /Ordnungszahl 20.*4\. Periode, Hauptgruppe II \(Erdalkalimetalle\).*2 \| 8 \| 8 \| 2/); await passt(); await foto('-pse');
  assert.equal(await p.evaluate(() => { const { haupt, neben } = RL.pseDaten, f = {}; haupt.forEach((z, i) => z.forEach((e, h) => { if (e) f[e[1]] = [e[0], e[2], i + 1, h + 1]; })); neben.forEach(e => { f[e[1]] = [e[0], e[2], e[4], 0]; }); return RL.elemente.filter(e => f[e.s].join() !== [e.Z, e.name, e.p, e.hg].join()).map(e => e.s).concat(RL.weitere.filter(e => !f[e.s] || f[e.s][0] !== e.Z || f[e.s][1] !== e.name).map(e => e.s)).join(); }), '');
  await p.keyboard.press('Escape'); await p.click('#r-lose'); await p.click('.los[data-id="symbole"]'); v -= 18; await p.keyboard.press('p'); assert.equal(await p.locator('.blatt').count(), 0); assert.match(await p.textContent('.los-text'), /bleibt zu/); await p.click('.d-eimer'); await p.waitForTimeout(700);
  // Atombaukasten: Texte und Aufträge stimmen
  await p.click('#r-geraete'); await kaufen('baukasten'); v -= preise.baukasten; await passt();
  const bauen = w => p.evaluate(w => document.querySelectorAll('.regler input').forEach((e, i) => { e.value = w[i]; e.dispatchEvent(new Event('input')); }), w);
  const T = await p.evaluate(() => ({ na: RL.atomText(11, 12, 10), o: RL.atomText(8, 8, 10), c14: RL.atomText(6, 8, 6), ne: RL.atomText(10, 10, 10), h: RL.atomText(1, 0, 1), b: RL.atomText(5, 6, 2), c12: RL.atomText(6, 6, 6), k40: RL.atomText(19, 21, 19), na2: RL.atomText(11, 12, 9), he: RL.atomText(2, 2, 2), hp: RL.atomText(1, 0, 0) }));
  assert.match(T.na, /Natrium.*Kation \*\*\{Na\^\+\}.*wie Neon/); assert.match(T.o, /Anion \*\*\{O\^2-\}.*wie Neon/); assert.match(T.c14, /\{\^14C\}.*neutral/); assert.match(T.ne, /Edelgas/); assert.match(T.h, /1 Proton,.*häufigste.*neutral/); assert.doesNotMatch(T.b, /übliches/); assert.match(T.c14, /zerfällt/); assert.match(T.k40, /zerfällt/); assert.doesNotMatch(T.c12 + T.na + T.h, /zerfällt|kaum/); assert.match(T.na2, /kaum vor/); assert.match(T.ne, /8 Elektronen/); assert.match(T.he, /Stufe 1 ist voll/); assert.doesNotMatch(T.hp, /kaum/);
  assert.equal(await p.evaluate(() => { for (let i = 0; i < 400; i++) { const a = RL.atomAuftrag(); if (!a.ok(...a.loesung) || a.ok(a.loesung[0] + 1, a.loesung[1], a.loesung[2]) || a.ok(a.loesung[0], a.loesung[1], a.loesung[2] + 1) || a.loesung[0] > 20 || a.loesung[1] > 24 || a.loesung[2] > 20) return a.text; } return ''; }), '');
  await p.keyboard.press('Escape'); await p.evaluate(() => { RL.atomAuftrag = () => ({ text: 'Baue {Na^+}.', ok: (p, n, e) => p === 11 && e === 10 }); }); await p.keyboard.press('b');
  await bauen([11, 12, 10]); assert.equal(await taler(), v += 10); await bauen([11, 12, 11]); await bauen([11, 12, 10]); assert.equal(await taler(), v, 'Lohn nur einmal'); await foto('-bau'); await p.evaluate(() => { RL.atomAuftrag = () => ({ text: 'Baue {^4He}.', ok: (p, n, e) => p === 2 && e === 2 && n === 2 }); }); await p.click('.denken .knopf'); assert.match(await p.textContent('.denken'), /Auftrag \(/); await p.keyboard.press('Escape');
  // Brenner: jede Farbe, dann eine unbekannte Probe
  await kaufen('brenner'); v -= preise.brenner; await passt();
  for (const [, metall, farbe] of await p.evaluate(() => RL.flammen)) { await p.click(`.typ-wahl .antwort:has-text("${metall}"), .blatt .antwort:has-text("${metall}")`); assert.match(await p.textContent('.blatt .live'), new RegExp(farbe)); }
  await p.click('.blatt .knopf:has-text("Unbekannte Probe")'); const farbe = (await p.getAttribute('.flamme', 'aria-label')).slice(8), metall = await p.evaluate(f => RL.flammen.find(e => e[2] === f)[1], farbe);
  await p.click(`.blatt .antwort:has-text("${metall}")`); assert.equal(await taler(), v += 10); await passt(); await foto('-brenner'); await p.keyboard.press('Escape');
  // Radio: aus → Musik → nur Geräusche → aus
  await kaufen('radio'); v -= preise.radio; for (const t of [/^Musik/, /nur Geräusche/, /aus/, /^Musik/]) { assert.match(await text('radio'), t); if (t.source !== 'x') await kaufen('radio'); } await kaufen('radio');
  // Rubbelbot: neue Lose sind angerubbelt, aber kein Feld zählt, auch mit bester Rubbelkraft
  await p.evaluate(() => { STAND.stand.kraft = 5; }); await kaufen('bot'); v -= preise.bot; await p.click('#r-lose'); await p.click('.los[data-id="stoffe"]'); v -= 6; await p.waitForTimeout(300); await foto('-bot');
  assert.ok(await p.evaluate(() => RL.grossesLos().felder.every(f => !f.offen && f.weg / f.voll > .4 && !REGELN.istFrei(f.weg, f.voll, 5)))); assert.equal(await taler(), v);
  // Detektor: zeigt ein falsches Feld, dann ist er leer
  await p.click('#r-geraete'); await kaufen('detektor'); v -= preise.detektor; assert.match(await text('detektor'), /bereit/); await p.keyboard.press('d');
  assert.equal(await p.locator('.warnschild').count(), 1); assert.ok(await p.evaluate(() => { const f = RL.grossesLos().felder.filter(f => f.warnung); return f.length === 1 && !f[0].ding.gut; })); assert.ok(await p.evaluate(() => { const t = document.querySelector('.los-text'); return t.scrollHeight <= t.clientHeight + 1; })); await p.keyboard.press('d'); assert.match(await p.textContent('.los-text'), /noch leer/); await foto('-detektor');
  // Serienzähler: fehlerfreies Los bringt etwas extra und lädt den Detektor
  await kaufen('serie'); v -= preise.serie; const r = await p.locator('.folie').boundingBox(), s = r.width / 120, felder = await p.evaluate(() => RL.grossesLos().felder.filter(f => f.ding.gut).map(f => [f.x, f.y])), n = felder.length;
  for (const [x, y] of felder) { await p.mouse.move(r.x + (x - 12) * s, r.y + (y - 12) * s); await p.mouse.down(); for (let k = 0; k < 9; k++) await p.mouse.move(r.x + (x + (k % 2 ? -13 : 13)) * s, r.y + (y - 12 + k * 3) * s, { steps: 4 }); await p.mouse.up(); }
  await p.click('.d-eimer'); assert.match(await p.textContent('.zettel'), /Serie: 1 fehlerfreies Los\. Dafür noch 1 Taler/); assert.equal(await taler(), v + n * 5 + (n > 1 ? 10 : 0) + 1); assert.match(await text('detektor'), /1 von 3/); assert.match(await text('serie'), /Serie: 1/);
  // Schnellknöpfe verdecken nichts Wichtiges und bleiben nach dem Neuladen
  await p.reload(); assert.equal(await p.locator('.werkzeug:visible').count(), 4); assert.ok(await p.evaluate(() => [...document.querySelectorAll('.werkzeug, #hilfe, .d-heft, .d-telefon, .d-eimer, #r-lose, #r-geraete')].every(e => { const r = e.getBoundingClientRect(), z = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e.contains(z); })), 'alle Knöpfe erreichbar');
  assert.deepEqual(fehler, []); await c.close();
}

async function teller(browser, _, name, [width, height]) {
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: name !== 'pc' }), p = await c.newPage(), fehler = []; p.setDefaultTimeout(6000);
  p.on('pageerror', e => fehler.push(e.message));
  await p.goto(seite); await p.evaluate(() => document.fonts.ready);
  const taler = async () => zahl(await p.textContent('#taler b')), foto = n => ordner && p.screenshot({ path: path.join(ordner, 'teller-' + name + n + '.png') });
  // Spielerklärung beim ersten Start: durchblättern, danach nur noch über den Knopf
  for (let i = 1; i <= 6; i++) {
    assert.match(await p.textContent('.zettel'), new RegExp(i + ' von 6')); await p.waitForTimeout(60);
    assert.ok(await p.evaluate(() => { const z = document.querySelector('.zettel'); return z.scrollHeight <= z.clientHeight + 1; }), 'Seite ' + i + ' passt ohne Scrollen'); await foto('-regeln' + i);
    await p.click('.zettel .knopf:last-of-type');
  }
  assert.match(await p.textContent('.zettel'), /Kasse ist leer/); await foto('-start');
  await p.reload(); assert.match(await p.textContent('.zettel'), /Kasse ist leer/);
  await p.click('#hilfe'); assert.match(await p.textContent('.zettel'), /1 von 6/); await p.keyboard.press('Escape'); assert.match(await p.textContent('.zettel'), /Kasse ist leer/);
  await p.click('.los:has-text("Goldmine")'); assert.match(await p.textContent('.zettel'), /fehlen noch 6 Taler/);
  await p.click('.los:has-text("Apfelbaum")'); assert.match(await p.textContent('.zettel'), /kostet einmal 15 Taler/); await foto('-frei');
  await p.click('.zettel .knopf:has-text("Teller waschen")'); await p.waitForTimeout(400); await foto('-dreckig');
  const r = await p.locator('.spueltisch').boundingBox(), i = await p.locator('.teller-info').boundingBox();
  assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.width <= width && r.y + r.height <= height, 'Teller passt ins Bild');
  assert.ok(await p.evaluate(() => { const e = document.querySelector('.teller-info'); return e.scrollHeight <= e.clientHeight + 1; }), 'Infotext passt');
  assert.ok(i.x >= r.x + r.width - 2 || i.y + i.height <= r.y + 2, 'Info verdeckt den Teller nicht');
  const wischen = async bis => { await p.mouse.move(r.x + r.width * .5, r.y + r.height * .08); await p.mouse.down(); for (let k = 0; k <= bis; k++) await p.mouse.move(r.x + r.width * (k % 2 ? .06 : .94), r.y + r.height * (.08 + k * .065), { steps: 5 }); await p.mouse.up(); };
  await wischen(6); assert.equal(await taler(), 0, 'halb sauber zählt nicht'); await foto('-halb');
  for (let n = 1; n <= 2; n++) { await wischen(13); assert.equal(await taler(), n * 3); await p.waitForTimeout(1050); }
  if (name === 'pc') { await p.keyboard.down(' '); await p.keyboard.down('ArrowRight'); const x = () => p.locator('.spueltisch .zeiger').evaluate(e => parseFloat(e.style.getPropertyValue('--x'))); const a = await x(); await p.waitForTimeout(400); assert.ok(await x() > a); await p.keyboard.up('ArrowRight'); await p.keyboard.up(' '); }
  await p.evaluate(() => { REGELN.JACKPOT.anteil = 0; });
  await p.click('.los:has-text("Goldmine")'); await p.waitForTimeout(350); assert.equal(await taler(), 0); assert.equal(await p.locator('.spueltisch').count(), 0);
  await p.click('.los:has-text("Teller")'); assert.match(await p.textContent('.los-text'), /Erst die Lose/);
  // Falsches Feld bei fast leerer Kasse (kein Jackpot-Los, sonst gibt es keins): null, nicht darunter; der Fehler zählt aber beim nächsten Treffer mit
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
  await p.click('.los:has-text("Apfelbaum")'); assert.match(await p.textContent('.zettel'), /zuerst Goldmine auf Stufe 2.*Treffer/); assert.equal(await p.locator('.knopf:has-text("Freischalten")').count(), 0);
  await p.evaluate(() => { STAND.gelernt('stoffe', 'stoffe', { punkte: 4, verlauf: '1111', falsch: [], richtig: [] }); }); await p.click('.los:has-text("Apfelbaum")'); assert.match(await p.textContent('.zettel'), /zuerst die Bonusaufgabe zu Goldmine/); await p.click('.zettel .knopf:has-text("Bonusaufgabe")'); assert.equal(await p.locator('.aufgabe').count(), 1); await p.evaluate(() => STAND.stufeHoch('stoffe')); await p.keyboard.press('Escape');
  await p.click('.knopf:has-text("Freischalten")'); assert.equal(await taler(), v - 15);
  assert.match(await p.textContent('.zettel'), /Lies erst die kurze Erklärung/); await p.click('.knopf:has-text("Los kaufen")'); assert.equal(await taler(), v - 33); assert.equal(await p.locator('.rubbellos:not(.fliegt)').count(), 1);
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
  const faelle = [...ids, 'teller', 'jackpot', 'lernen', 'geraete'].filter(id => !nur || nur.split(',').includes(id)).flatMap(id => Object.keys(GROESSEN).map(n => [id, n])), erg = [], schub = Math.max(4, Math.min(15, 4 * os.cpus().length));
  for (let i = 0; i < faelle.length; i += schub) erg.push(...await Promise.allSettled(faelle.slice(i, i + schub).map(([id, n]) => ({ teller, jackpot, lernen, geraete }[id] || pruefen)(browser, id, n, GROESSEN[n]))));
  erg.forEach((e, i) => console.log(e.status === 'fulfilled' ? 'ok     ' : 'FEHLER ', faelle[i].join(' '), e.reason ? e.reason.message : ''));
  await browser.close();
  if (erg.some(e => e.reason)) process.exitCode = 1;
})();
