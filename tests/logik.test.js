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

test('jedes Los hat lauter verschiedene Felder, mindestens 1 richtiges und 1 falsches', () => {
  const w = spiel();
  for (const [id, art] of Object.entries(w.LOSE)) for (let i = 0; i < 500; i++) {
    const d = w.REGELN.zusammenstellen(art.dinge, w.STAND.gesehen(id), art.plaetze.length); w.STAND.merken(id, d.map(x => x.f));
    const gut = d.filter(x => x.gut).length;
    assert.equal(new Set(d.map(x => x.f)).size, art.plaetze.length);
    assert.ok(gut >= 1 && d.length - gut >= 1);
  }
});

test('keine Wiederholung, solange es Ungesehenes gibt, danach mindestens 3 Lose Abstand', () => {
  const w = spiel();
  for (const [id, art] of Object.entries(w.LOSE)) {
    const zuletzt = {}, vorrat = g => art.dinge.filter(d => d.gut === g).length, gezeigt = { true: 0, false: 0 };
    for (let i = 0; i < 2000; i++) {
      const d = w.REGELN.zusammenstellen(art.dinge, w.STAND.gesehen(id), art.plaetze.length); w.STAND.merken(id, d.map(x => x.f));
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
  const { REGELN: R } = spiel(), s = spiel().REGELN.stufe(0), feld = (gut, offen) => ({ ding: ding(gut, 0), offen });
  assert.equal(R.punkte(ding(true), s), 5); assert.equal(R.punkte(ding(false), s), -3);
  assert.equal(R.istFrei(50, 100), false); assert.equal(R.istFrei(78, 100), true);
  const drei = (a, b, c) => R.abrechnen([feld(true, a), feld(true, b), feld(false, c), feld(false, false)], s);
  assert.equal(drei(true, true, false).extra, 10); assert.equal(drei(true, true, true).extra, 0); assert.equal(drei(true, false, false).extra, 0);
  const niete = R.abrechnen([feld(true, true), feld(false, false), feld(false, false)], s);
  assert.equal(niete.art, 'niete'); assert.equal(niete.perfekt, true); assert.equal(niete.extra, 0);
  const a = R.abrechnen([feld(true, true), feld(true, false)], s);
  assert.equal(a.perfekt, false); assert.equal(a.verpasst.length, 1);
});

test('Fehler mit leerer Kasse werden mit späteren Treffern verrechnet', () => {
  const { verrechnen: v } = spiel().REGELN, gleich = (a, b) => assert.deepEqual({ ...a }, b);
  gleich(v(10, 0, -3), { taler: 7, schuld: 0 }); gleich(v(1, 0, -3), { taler: 0, schuld: 2 });
  gleich(v(0, 2, 5), { taler: 3, schuld: 0 }); gleich(v(0, 9, 5), { taler: 0, schuld: 4 });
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

test('Rubbelfelder überlappen nicht und liegen auf dem Los', () => {
  for (const [id, { plaetze, radius }] of Object.entries(spiel().LOSE)) plaetze.forEach(([x, y], i) => {
    assert.ok(x - radius >= 2 && x + radius <= 118 && y - radius >= 5 && y + radius <= 126, id + ' Feld ' + i);
    plaetze.slice(i + 1).forEach(([a, b]) => assert.ok(Math.hypot(a - x, b - y) >= 2 * radius + 3, id + ' Feld ' + i));
  });
});

test('Apfelbaum: Paare und Begründungen stimmen mit dem Periodensystem überein', () => {
  const PSE = { H: 'Wasserstoff', He: 'Helium', Li: 'Lithium', Be: 'Beryllium', B: 'Bor', C: 'Kohlenstoff', N: 'Stickstoff', O: 'Sauerstoff', F: 'Fluor', Ne: 'Neon', Na: 'Natrium', Mg: 'Magnesium', Al: 'Aluminium', Si: 'Silicium', P: 'Phosphor', S: 'Schwefel', Cl: 'Chlor', Ar: 'Argon', K: 'Kalium', Ca: 'Calcium', Sc: 'Scandium', Ti: 'Titan', Mn: 'Mangan', Fe: 'Eisen', Co: 'Cobalt', Ni: 'Nickel', Cu: 'Kupfer', Zn: 'Zink', Br: 'Brom', Ag: 'Silber', Sn: 'Zinn', I: 'Iod', W: 'Wolfram', Au: 'Gold', Hg: 'Quecksilber', Pb: 'Blei' };
  const { dinge } = spiel().LOSE.symbole;
  assert.equal(new Set(dinge.map(d => d.f)).size, dinge.length);
  for (const d of dinge) {
    assert.equal(PSE[d.symbol] === d.name, d.gut, d.f);
    assert.ok(Object.values(PSE).includes(d.name), d.name);
    for (const [, name, s] of d.text.matchAll(/([A-Z][a-z]+) ist (?:nur )?([A-Z][a-z]?)(?![a-z])/g)) if (Object.values(PSE).includes(name)) assert.equal(PSE[s], name, d.text);
    for (const [, s, name] of d.text.matchAll(/(?:^|\s)([A-Z][a-z]?) ist ([A-Z][a-z]{2,})/g)) assert.equal(PSE[s], name, d.text);
    for (const [, s] of d.text.matchAll(/(\S+) gibt es nicht/g)) assert.equal(PSE[s], undefined, d.text);
    if (!d.gut) assert.ok(new RegExp('\\b' + Object.keys(PSE).find(s => PSE[s] === d.name) + '\\b').test(d.text.split('?**')[1]), 'nennt das richtige Symbol: ' + d.text);
  }
});

test('Preisleiter: ganze Zahlen, immer steigend, ein Preis je Thema', () => {
  const { REGELN: R } = spiel(); let vor = null;
  assert.equal(R.WERTE.length, 22); assert.equal(R.stufe(0).frei, 0);
  for (let i = 0; i < 22; i++) { const s = R.stufe(i); for (const k in s) { assert.ok(Number.isInteger(s[k]), i + k); if (vor && k !== 'falsch') assert.ok(s[k] > vor[k], i + k); } vor = s; }
});

test('Preisleiter: fair für verschieden starke Spieler', () => {
  const w = spiel(), R = w.REGELN;
  // Spieler rubbelt jedes Feld mit Wahrscheinlichkeit p richtig ein; p = null rubbelt blind alles auf
  const schnitt = (i, felder, p) => {
    const s = R.stufe(i); let summe = 0;
    for (let n = 0; n < 40000; n++) {
      const gut = R.anzahlRichtig(felder), f = Array.from({ length: felder }, (_, k) => ({ ding: { gut: k < gut } }));
      f.forEach(x => { x.offen = p === null || (Math.random() < p) === x.ding.gut; });
      summe += f.reduce((a, x) => a + (x.offen ? R.punkte(x.ding, s) : 0), 0) + R.abrechnen(f, s).extra - s.preis;
    }
    return summe / 40000;
  };
  for (const felder of Object.keys(R.TREFFER).map(Number)) for (const i of [0, 5, 20]) {
    const bis = p => R.stufe(i + 1).frei / schnitt(i, felder, p); // Lose bis zum nächsten Freischalten
    assert.ok(schnitt(i, felder, null) < 0, 'blind rubbeln verliert');
    assert.ok(schnitt(i, felder, .5) < 0, 'raten verliert');
    assert.ok(schnitt(i, felder, .8) > 0, 'mit 80 % geht es aufwärts');
    assert.ok(bis(1) >= 4 && bis(1) <= 9, 'perfekt: ' + bis(1)); assert.ok(bis(.9) >= 7 && bis(.9) <= 16, '90 %: ' + bis(.9)); assert.ok(bis(.8) <= 40, '80 %: ' + bis(.8));
    if (!i) console.log(felder + ' Felder, Lose bis zum nächsten: ' + [1, .9, .8].map(p => p * 100 + ' % → ' + bis(p).toFixed(1)).join(', '));
  }
  assert.ok(Math.ceil(R.stufe(0).preis / R.TELLER) <= 3, 'höchstens drei Teller bis zum ersten Los');
});

test('Kaufen, Freischalten, Pfand und Teller werden gespeichert', () => {
  const s = {}; let w = spiel(s);
  for (let i = 0; i < 3; i++) w.STAND.tellerFertig(3);
  w.STAND.kaufen(8); assert.equal(w.STAND.stand.taler, 1);
  w = spiel(s); assert.equal(w.STAND.stand.taler, 9, 'ungerubbeltes Los: Geld zurück'); assert.equal(w.STAND.stand.teller, 3);
  w.STAND.kaufen(8); w.STAND.pfandWeg(8); w = spiel(s); assert.equal(w.STAND.stand.taler, 1, 'angerubbeltes Los: bezahlt');
  w.STAND.taler(99); w.STAND.freischalten('symbole', 60); w = spiel(s);
  assert.equal(w.STAND.stand.taler, 40); assert.ok(w.STAND.istFrei('symbole')); assert.ok(!w.STAND.istFrei('pse'));
  assert.ok(spiel({ 'rubbellabor.v1': '{"taler":7,"gesehen":{"symbole":["Fe=Eisen"]}}' }).STAND.istFrei('symbole'), 'alter Spielstand behält sein Los');
});

test('Wer alles weiß, macht meistens Gewinn, aber manchmal ist eine Niete dabei', () => {
  const { REGELN: R } = spiel(), s = R.stufe(3);
  for (const felder of Object.keys(R.TREFFER).map(Number)) {
    let gewinn = 0; const n = 20000;
    for (let i = 0; i < n; i++) {
      const gut = R.anzahlRichtig(felder), f = Array.from({ length: felder }, (_, k) => ({ ding: { gut: k < gut }, offen: k < gut })), a = R.abrechnen(f, s), plus = gut * s.richtig + a.extra - s.preis;
      assert.equal(plus > 0, a.art !== 'niete'); if (plus > 0) gewinn++;
    }
    assert.ok(gewinn / n > .77 && gewinn / n < .83, felder + ': ' + gewinn / n);
  }
});
