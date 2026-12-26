/* Tests der Spiellogik ohne Browser: node --test tests/logik.test.js */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const wurzel = path.join(__dirname, '..');

// Lädt die Spieldateien wie die Seite, mit nachgebautem localStorage
function spiel(speicher = {}, gesperrt = false) {
  const w = {
    console,
    localStorage: {
      getItem: k => { if (gesperrt) throw Error('gesperrt'); return k in speicher ? speicher[k] : null; },
      setItem: (k, v) => { if (gesperrt) throw Error('gesperrt'); speicher[k] = String(v); }
    }
  };
  w.window = w; vm.createContext(w);
  const lose = fs.readdirSync(path.join(wurzel, 'lose')).filter(f => f.endsWith('.js')).map(f => 'lose/' + f);
  for (const f of ['js/kern.js', ...lose, 'js/speicher.js', 'js/regeln.js']) vm.runInContext(fs.readFileSync(path.join(wurzel, f), 'utf8'), w, { filename: f });
  return w;
}
const ding = (gut, i) => ({ f: (gut ? 'g' : 'b') + i, gut });

test('jedes Los hat 6 verschiedene Felder, 2 bis 4 richtige', () => {
  const w = spiel();
  for (const [id, art] of Object.entries(w.LOSE)) for (let i = 0; i < 500; i++) {
    const d = w.REGELN.zusammenstellen(art.dinge, w.STAND.gesehen(id)); w.STAND.merken(id, d.map(x => x.f));
    const gut = d.filter(x => x.gut).length;
    assert.equal(new Set(d.map(x => x.f)).size, 6);
    assert.ok(gut >= 2 && gut <= 4);
  }
});

test('keine Wiederholung, solange es Ungesehenes gibt, danach mindestens 3 Lose Abstand', () => {
  const w = spiel();
  for (const [id, art] of Object.entries(w.LOSE)) {
    const zuletzt = {}, vorrat = g => art.dinge.filter(d => d.gut === g).length, gezeigt = { true: 0, false: 0 };
    for (let i = 0; i < 2000; i++) {
      const d = w.REGELN.zusammenstellen(art.dinge, w.STAND.gesehen(id)); w.STAND.merken(id, d.map(x => x.f));
      for (const g of [true, false]) {
        const teil = d.filter(x => x.gut === g);
        if (gezeigt[g] + teil.length <= vorrat(g)) teil.forEach(x => assert.equal(zuletzt[x.f], undefined, x.f + ' zu früh wieder da'));
        gezeigt[g] += teil.length;
      }
      d.forEach(x => { if (x.f in zuletzt) assert.ok(i - zuletzt[x.f] >= 3, x.f + ' nach ' + (i - zuletzt[x.f])); zuletzt[x.f] = i; });
    }
    assert.equal(Object.keys(zuletzt).length, art.dinge.length, 'alles kommt vor');
  }
});

test('ziehen klappt auch mit knappem Vorrat', () => {
  const w = spiel(), d = [0, 1, 2, 3].map(i => ding(true, i));
  assert.equal(new Set(w.REGELN.ziehen(d, 4, ['g0', 'g1', 'g2', 'g3']).map(x => x.f)).size, 4);
});

test('Punkte, Freirubbeln und Abrechnung', () => {
  const { REGELN: R } = spiel(), feld = (gut, offen) => ({ ding: ding(gut, 0), offen });
  assert.equal(R.punkte(ding(true)), 5); assert.equal(R.punkte(ding(false)), -3);
  assert.equal(R.istFrei(50, 100), false); assert.equal(R.istFrei(78, 100), true);
  assert.equal(R.abrechnen([feld(true, true), feld(false, false)]).extra, 10);
  assert.equal(R.abrechnen([feld(true, true), feld(false, true)]).extra, 0);
  const a = R.abrechnen([feld(true, true), feld(true, false)]);
  assert.equal(a.perfekt, false); assert.equal(a.verpasst.length, 1);
});

test('Taler fallen nie unter 0 und werden gespeichert', () => {
  const s = {}, w = spiel(s);
  assert.equal(w.STAND.taler(-3), 0); assert.equal(w.STAND.taler(5), 5); assert.equal(w.STAND.taler(-3), -3);
  assert.equal(w.STAND.losFertig(12), true); assert.equal(w.STAND.losFertig(8), false);
  w.STAND.merken('stoffe', ['Au', 'Fe']); w.STAND.merken('stoffe', ['Au']);
  const neu = spiel(s);
  assert.equal(neu.STAND.stand.taler, 2); assert.equal(neu.STAND.stand.bestesLos, 12);
  assert.deepEqual([...neu.STAND.gesehen('stoffe')], ['Fe', 'Au']);
});

test('alter, kaputter oder gesperrter Speicher stört nicht', () => {
  assert.equal(spiel({ 'rubbellabor.v1': '{"taler":7,"verdient":9,"bestesLos":4}' }).STAND.stand.taler, 7);
  for (const m of ['kaputt', 'null', '{"taler":-5,"gesehen":{"stoffe":3}}']) {
    const w = spiel({ 'rubbellabor.v1': m }); assert.equal(w.STAND.stand.taler, 0); assert.equal(w.STAND.gesehen('stoffe').length, 0);
  }
  assert.equal(spiel({}, true).STAND.taler(5), 5);
});

test('Goldmine: jede Formel passt zu ihrer Einordnung, Zeichnung und Erklärung', () => {
  const { LOSE } = spiel(), dinge = LOSE.stoffe.dinge;
  assert.equal(new Set(dinge.map(d => d.f)).size, dinge.length);
  for (const d of dinge) {
    const zahl = {}; for (const [, e, n] of d.f.matchAll(/([A-Z][a-z]?)(\d*)/g)) zahl[e] = (zahl[e] || 0) + Number(n || 1);
    const bild = {}; d.kugeln.forEach(([e]) => { bild[e] = (bild[e] || 0) + 1; });
    const sorten = Object.keys(zahl);
    assert.equal(sorten.length === 1, d.gut, d.f);
    assert.deepEqual(Object.keys(bild).sort(), [...sorten].sort(), d.f);
    if (sorten.length > 1 || zahl[sorten[0]] > 1) sorten.forEach(e => assert.equal(bild[e] / bild[sorten[0]], zahl[e] / zahl[sorten[0]], d.f));
    assert.ok(d.text.includes('{' + d.f + '}') && !d.text.includes('undefined'), d.f);
    assert.match(d.text, d.gut ? /Element/ : /Verbindung/);
  }
});
