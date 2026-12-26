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

const varianten = art => art.varianten || [art];

test('jedes Los hat lauter verschiedene Felder, mindestens 1 richtiges und 1 falsches', () => {
  const w = spiel();
  for (const [id, art] of Object.entries(w.LOSE)) for (let i = 0; i < 500; i++) {
    const { v, dinge: d } = w.REGELN.neuesLos(id, art, w.STAND), gut = d.filter(x => x.gut).length;
    assert.ok(v.aufgabe && v.tipp && v.gesucht, id);
    assert.equal(new Set(d.map(x => x.f)).size, art.plaetze.length, id);
    assert.ok(gut >= 1 && d.length - gut >= 1, id);
  }
});

test('zwischen zwei gleichen Feldern liegen mindestens zwei andere Lose, und alles kommt vor', () => {
  const w = spiel();
  for (const [id, art] of Object.entries(w.LOSE)) {
    const zuletzt = {}, vorrat = varianten(art).reduce((n, v) => n + v.dinge.length, 0);
    for (let i = 0; i < 3000; i++) {
      const { v, dinge } = w.REGELN.neuesLos(id, art, w.STAND);
      dinge.forEach(x => { const k = varianten(art).indexOf(v) + ':' + x.f; if (k in zuletzt) assert.ok(i - zuletzt[k] >= 3, id + ' ' + k + ' nach ' + (i - zuletzt[k])); else assert.ok(i < 400, 'zu spät neu: ' + k); zuletzt[k] = i; });
    }
    assert.equal(Object.keys(zuletzt).length, vorrat, id + ': alles kommt vor');
  }
});

test('Ungesehenes kommt zuerst', () => {
  const w = spiel(), art = w.LOSE.stoffe, gesehen = new Set();
  for (let i = 0; i < 5; i++) w.REGELN.neuesLos('stoffe', art, w.STAND).dinge.forEach(d => { assert.ok(!gesehen.has(d.f)); gesehen.add(d.f); });
});

test('Inhalte aller Lose sind vollständig und eindeutig', () => {
  for (const [id, art] of Object.entries(spiel().LOSE)) varianten(art).forEach((v, i) => {
    assert.equal(new Set(v.dinge.map(d => d.f)).size, v.dinge.length, id + i);
    assert.ok(v.dinge.filter(d => d.gut).length >= art.plaetze.length - 1 && v.dinge.filter(d => !d.gut).length >= art.plaetze.length - 1, id + i + ' hat genug Vorrat');
    v.dinge.forEach(d => assert.ok(!/undefined|NaN|null/.test([d.text, d.f, d.symbol || '', d.name || ''].join(' ')), d.text));
  });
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
  for (const [id, { plaetze, radius, form }] of Object.entries(spiel().LOSE)) plaetze.forEach(([x, y], i) => {
    assert.ok(x - radius >= 2 && x + radius <= 118 && y - radius >= 5 && y + radius <= 126, id + ' Feld ' + i);
    plaetze.slice(i + 1).forEach(([a, b]) => assert.ok((form === 'eck' ? Math.max(Math.abs(a - x), Math.abs(b - y)) : Math.hypot(a - x, b - y)) >= 2 * radius + 3, id + ' Feld ' + i));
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
assert.ok(bis(1) < bis(.9) && bis(.9) < bis(.8), 'Wissen lohnt sich');
    if (!i) console.log(felder + ' Felder, Lose bis zum nächsten: ' + [1, .9, .8].map(p => p * 100 + ' % → ' + bis(p).toFixed(1)).join(', '));
  }
  assert.ok(Math.ceil(R.stufe(0).preis / R.TELLER) <= 3, 'höchstens drei Teller bis zum ersten Los');
});

/* Geschätzt: 28 s je Los (6 Felder anschauen, rubbeln, lesen), 10 s je Teller, 6 s je Freischalten.
   Immer das neueste bezahlbare Los. Durchgespielt = das letzte der 22 Lose ist gespielt. */
test('Spieldauer: Wer gut aufpasst, spielt das ganze Spiel in etwa 30 Minuten durch', () => {
  const { REGELN: R } = spiel(), letztes = R.WERTE.length - 1; // ein Wert je Thema, das prüft tests/browser.js
  const dauer = p => {
    let taler = 0, sek = 0, k = 0;
    for (;;) {
      if (k < letztes && taler >= R.stufe(k + 1).frei) { taler -= R.stufe(++k).frei; sek += 6; continue; }
      let j = k; while (j >= 0 && taler < R.stufe(j).preis) j--;
      if (j < 0) { taler += R.TELLER; sek += 10; continue; }
      const s = R.stufe(j), gut = R.anzahlRichtig(6), f = Array.from({ length: 6 }, (_, i) => ({ ding: { gut: i < gut } }));
      f.forEach(x => { x.offen = (Math.random() < p) === x.ding.gut; });
      taler = Math.max(0, taler - s.preis + f.reduce((a, x) => a + (x.offen ? R.punkte(x.ding, s) : 0), 0) + R.abrechnen(f, s).extra); sek += 28;
      if (j === letztes) return sek / 60;
    }
  };
  const mitte = p => Array.from({ length: 400 }, () => dauer(p)).sort((a, b) => a - b)[200];
  const [alles, gut, neun] = [1, .95, .9].map(mitte);
  console.log('Spieldauer in Minuten: 100 % → ' + alles.toFixed(0) + ', 95 % → ' + gut.toFixed(0) + ', 90 % → ' + neun.toFixed(0));
  assert.ok(alles >= 14 && gut <= 30 && neun >= 25 && neun <= 40, [alles, gut, neun].join(' '));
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

test('Glückskatze: fragt nur nach Metall oder Nichtmetall, und das stimmt', () => {
  const { pse } = spiel().LOSE, NICHTMETALLE = ['H', 'He', 'C', 'N', 'O', 'F', 'Ne', 'P', 'S', 'Cl', 'Ar', 'Se', 'Br', 'Kr', 'I', 'Xe', 'Rn'];
  assert.equal(pse.varianten, undefined);
  pse.dinge.forEach(d => { assert.equal(!NICHTMETALLE.includes(d.symbol), d.gut, d.f); assert.ok(!/HG|Periode/.test(d.name), d.f); });
});

test('Triple 7: Teilchenzahlen stimmen', () => {
  for (const d of spiel().LOSE.teilchen.dinge) {
    const [, A, Z] = d.symbol.match(/<i>(\d+)<\/i><i>(\d+)<\/i>/).map(Number), [, zahl, t] = d.f.match(/ (\d+)([pne])$/);
    assert.equal(Number(zahl) === (t === 'n' ? A - Z : Z), d.gut, d.f);
  }
});

test('Doppelglück: Isotope haben gleiche Protonen- und andere Neutronenzahl', () => {
  for (const v of spiel().LOSE.isotope.varianten) {
    const [, A, Z] = v.vorgabe.match(/<i>(\d+)<\/i><i>(\d+)<\/i>/).map(Number);
    for (const d of v.dinge) { const [, p, n] = d.f.match(/^(\d+)p(\d+)n$/).map(Number); assert.equal(p === Z, d.gut, d.f); if (d.gut) assert.notEqual(n, A - Z); }
  }
});

test('Verbesserungen: Preise steigen, Wirkung bleibt im Rahmen, wird gespeichert', () => {
  const s = {}, w = spiel(s), R = w.REGELN;
  for (const l of Object.values(R.VERBESSERN)) { assert.equal(l.length, 5); l.forEach((p, i) => { if (i) assert.ok(p > l[i - 1]); }); }
  assert.equal(R.muenzRadius(0), 5); assert.ok(R.muenzRadius(5) <= 9);
  assert.equal(R.istFrei(77, 100, 0), false); assert.equal(R.istFrei(77, 100, 1), true); assert.equal(R.istFrei(50, 100, 5), false, 'halb angerubbelt bleibt immer kostenlos');
  w.STAND.taler(60); w.STAND.verbessern('muenze', 50); w.STAND.erklaert();
  const n = spiel(s).STAND.stand; assert.equal(n.taler, 10); assert.equal(n.muenze, 1); assert.equal(n.erklaert, 1);
});

test('Glück: Nieten werden mit jeder Stufe seltener, raten lohnt sich trotzdem nie', () => {
  const s = {}, w = spiel(s), R = w.REGELN, st = R.stufe(3), n = 40000;
  for (const felder of Object.keys(R.TREFFER).map(Number)) for (let g = 0; g <= 5; g++) {
    let nieten = 0, blind = 0, raten = 0;
    for (let i = 0; i < n; i++) {
      const gut = R.anzahlRichtig(felder, g), f = Array.from({ length: felder }, (_, k) => ({ ding: { gut: k < gut } }));
      if (gut === 1) nieten++;
      const summe = () => f.reduce((a, x) => a + (x.offen ? R.punkte(x.ding, st) : 0), 0) + R.abrechnen(f, st).extra - st.preis;
      f.forEach(x => { x.offen = true; }); blind += summe(); f.forEach(x => { x.offen = Math.random() < .5; }); raten += summe();
    }
    assert.ok(Math.abs(nieten / n - (.2 - .03 * g)) < .01, felder + ' Felder, Stufe ' + g + ': ' + nieten / n);
    assert.ok(blind < 0 && raten < 0, felder + ' Felder, Stufe ' + g + ': blind ' + (blind / n).toFixed(1) + ', raten ' + (raten / n).toFixed(1));
  }
  // Wirkt im echten Los und bleibt gespeichert
  w.STAND.taler(100); w.STAND.verbessern('glueck', 100); assert.equal(spiel(s).STAND.stand.glueck, 1);
  const anteil = g => { w.STAND.stand.glueck = g; let k = 0; for (let i = 0; i < 4000; i++) if (w.REGELN.neuesLos('stoffe', w.LOSE.stoffe, w.STAND).dinge.filter(d => d.gut).length === 1) k++; return k / 4000; };
  assert.ok(anteil(0) > .17); assert.ok(anteil(5) < .07);
});
