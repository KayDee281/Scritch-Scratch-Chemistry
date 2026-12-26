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
  for (const f of ['js/kern.js', 'js/bilder.js', ...lose, 'js/speicher.js', 'js/regeln.js']) vm.runInContext(fs.readFileSync(path.join(wurzel, f), 'utf8'), w, { filename: f });
  return w;
}
const ding = (gut, i) => ({ f: (gut ? 'g' : 'b') + i, gut });

const varianten = art => art.varianten || [art];

test('jedes Los hat lauter verschiedene Felder, mindestens 1 richtiges, selten lauter richtige', () => {
  const w = spiel();
  let voll = 0, n = 0;
  for (const [id, art] of Object.entries(w.LOSE)) for (let i = 0; i < 500; i++) {
    const { v, dinge: d } = w.REGELN.neuesLos(id, art, w.STAND), gut = d.filter(x => x.gut).length;
    assert.ok(v.aufgabe && v.tipp && v.gesucht, id);
    assert.equal(new Set(d.map(x => x.f)).size, art.plaetze.length, id);
    assert.ok(gut >= 1, id); n++; if (gut === d.length) voll++;
  }
  assert.ok(voll / n > .015 && voll / n < .05, 'Super-Jackpot-Lose: ' + voll / n);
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

test('auch am Anfang, wenn der Vorrat gerade zu Ende geht, wiederholt sich drei Lose lang nichts', () => {
  for (let k = 0; k < 150; k++) { // jedes Mal ein frischer Spielstand
    const w = spiel(), { pse, ionen } = w.LOSE;
    for (const [id, art] of [['pse', pse], ['ionen', ionen]]) { const l = Array.from({ length: 9 }, () => w.REGELN.neuesLos(id, art, w.STAND).dinge.map(d => d.f)); for (let i = 0; i < 7; i++) assert.equal(new Set(l.slice(i, i + 3).flat()).size, 3 * art.plaetze.length, id + ' ab Los ' + (i + 1)); }
  }
});

test('Ungesehenes kommt zuerst', () => {
  const w = spiel(), art = w.LOSE.stoffe, gesehen = new Set();
  for (let i = 0; i < 5; i++) w.REGELN.neuesLos('stoffe', art, w.STAND).dinge.forEach(d => { assert.ok(!gesehen.has(d.f)); gesehen.add(d.f); });
});

test('Inhalte aller Lose sind vollständig und eindeutig', () => {
  for (const [id, art] of Object.entries(spiel().LOSE)) varianten(art).forEach((v, i) => {
    assert.equal(new Set(v.dinge.map(d => d.f)).size, v.dinge.length, id + i);
    assert.ok(v.dinge.filter(d => d.gut).length >= art.plaetze.length && v.dinge.filter(d => !d.gut).length >= art.plaetze.length - 1, id + i + ' hat genug Vorrat');
    v.dinge.forEach(d => assert.ok(!/undefined|NaN(?!O)|\bnull\b/.test([d.text, d.f, d.symbol || '', d.name || ''].join(' ')), d.text));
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
  assert.equal(a.perfekt, false); assert.equal(a.verpasst.length, 1); assert.equal(a.extra, 0);
  const j = R.abrechnen([feld(true, true), feld(true, true)], s);
  assert.equal(j.art, 'jackpot'); assert.equal(j.extra, 50, 'Super Jackpot: zehnfacher Wert');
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
  const { LOSE, REGELN: R } = spiel();
  for (const [id, art] of Object.entries(LOSE)) {
    const n = art.plaetze.length, groesse = Array(n).fill(0);
    assert.ok(n in R.TREFFER, id);
    for (let y = .5; y < 160; y++) for (let x = .5; x < 120; x++) {
      const d = art.plaetze.map((_, i) => R.abstand(art, i, x, y)), drin = d.filter(v => v <= 0).length;
      assert.ok(drin <= 1, id + ' doppelt bei ' + x + '/' + y);
      if (drin) { groesse[d.findIndex(v => v <= 0)]++; assert.ok(x > 2 && x < 118 && y > 5 && y < 126, id + ' ragt hinaus bei ' + x + '/' + y); if (!art.dicht && !art.formen) assert.ok([...d].sort((a, b) => a - b)[1] >= 2, id + ': Felder zu eng'); }
    }
    art.plaetze.forEach(([x, y], i) => {
      assert.ok(R.abstand(art, i, x, y) < -6, id + ': Text von Feld ' + i + ' liegt mittig'); assert.ok(groesse[i] > 400, id + ' Feld ' + i + ' ist groß genug: ' + groesse[i]);
      const [a, b, c, d] = R.kasten(art, i); assert.ok(a < x && b < y && c > x && d > y);
    });
  }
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
test('Lernstand: Treffer, Fehler, Stufen und Geräte werden gerechnet und gespeichert', () => {
  const s = {}; let w = spiel(s); const { REGELN: R } = w, f = (gut, offen, n) => ({ ding: { gut, f: n }, offen });
  const a = R.auswerten([f(true, true, 'a'), f(true, false, 'b'), f(false, true, 'c'), f(false, false, 'd')]);
  assert.equal(a.punkte, 1); assert.equal(a.verlauf, '100'); assert.deepEqual([...a.falsch], ['b', 'c']); assert.deepEqual([...a.richtig], ['a', 'd']);
  assert.equal(w.STAND.gelernt('stoffe', 'stoffe', a).length, 0);
  w = spiel(s); assert.equal(w.STAND.lernstand('stoffe').punkte, 1); assert.deepEqual([...w.STAND.fehler('stoffe')], ['b', 'c']);
  assert.deepEqual([...w.STAND.gelernt('stoffe', 'stoffe', { punkte: 3, verlauf: '111', falsch: [], richtig: ['b'] })], ['b']); assert.deepEqual([...w.STAND.fehler('stoffe')], ['c']);
  // Stufen: erst genug Treffer, dann die Bonusaufgabe, auf Stufe 5 ist Schluss
  let l = w.STAND.lernstand('stoffe'); assert.ok(R.bonusBereit(l)); assert.equal(R.praemie(R.stufe(0), 0), 20); w.STAND.bonusFalsch('stoffe'); assert.equal(R.praemie(R.stufe(0), w.STAND.lernstand('stoffe').versuche), 10);
  w.STAND.stufeHoch('stoffe'); l = w.STAND.lernstand('stoffe'); assert.equal(l.versuche, 0); assert.ok(!R.bonusBereit(l)); assert.equal(R.fehltBisBonus(l), R.LERNSTUFEN[1] - 4);
  R.LERNSTUFEN.forEach((n, i) => { assert.ok(R.bonusBereit({ punkte: n, stufe: i + 1 })); assert.ok(!R.bonusBereit({ punkte: n - 1, stufe: i + 1 })); }); assert.ok(!R.bonusBereit({ punkte: 999, stufe: 5 }));
  assert.equal(w.STAND.gelesen('stoffe'), true); assert.equal(w.STAND.gelesen('stoffe'), false, 'Belohnung nur einmal');
  assert.equal(R.sicherheit('1110'), null); assert.equal(R.sicherheit('11100'), 60);
  // Geräte
  w.STAND.taler(1000); assert.equal(w.STAND.geraet('bot'), undefined); w.STAND.geraetKaufen('bot', R.GERAETE.bot); w.STAND.geraetStellen('bot', false); w.STAND.geraetKaufen('detektor', R.GERAETE.detektor - 200);
  w = spiel(s); assert.equal(w.STAND.geraet('bot'), 0); assert.equal(w.STAND.stand.ladung, R.DETEKTOR); assert.equal(w.STAND.lernstand('stoffe').stufe, 2); assert.equal(w.STAND.lernstand('stoffe').gelesen, 1);
  w.STAND.laden(-3); w.STAND.serie(true); w.STAND.serie(true); w = spiel(s); assert.equal(w.STAND.stand.ladung, 0); assert.equal(w.STAND.stand.serie, 2); w.STAND.serie(false); assert.equal(w.STAND.stand.serie, 0);
  w.RL.themen.forEach((_, i) => { for (let n = 0; n < 9; n++) assert.ok(Number.isInteger(R.serienBonus(n, R.stufe(i)))); });
  // Kaputte Einträge stören nicht
  const k = spiel({ 'rubbellabor.v1': '{"taler":5,"lernen":{"stoffe":{"punkte":-3,"stufe":99,"verlauf":"1x0"},"pse":null},"fehler":{"stoffe":"x","pse":[1,"He"]},"geraete":{"bot":"ja"}}' });
  assert.equal(k.STAND.lernstand('stoffe').punkte, 0); assert.equal(k.STAND.lernstand('stoffe').stufe, 5); assert.equal(k.STAND.lernstand('stoffe').verlauf, '10'); assert.equal(k.STAND.fehler('stoffe').length, 0); assert.deepEqual([...k.STAND.fehler('pse')], ['He']);
});

test('Eigene Fehler kommen wieder dran, aber erst nach zwei anderen Losen', () => {
  for (const id of ['stoffe', 'symbole', 'isotope', 'ionen']) for (let lauf = 0; lauf < 25; lauf++) {
    const w = spiel(), art = w.LOSE[id], v = (art.varianten || [art])[0], ding = v.dinge[lauf % v.dinge.length];
    const eins = () => { const l = w.REGELN.neuesLos(id, art, w.STAND); return l; };
    // Feld zeigen, falsch machen, dann weiterspielen, bis es wiederkommt
    let l; do l = eins(); while (!v.dinge.includes(l.dinge[0]) || !l.dinge.some(d => d.f === ding.f)); w.STAND.gelernt(id, l.merk, { punkte: 0, verlauf: '0', falsch: [ding.f], richtig: [] });
    // Dasselbe Wort kann bei einer anderen Frage (Variante) vorkommen, das zählt nicht
    const merk = l.merk, da = () => l.merk === merk && l.dinge.some(d => d.f === ding.f);
    let n = 0; do { l = eins(); n++; assert.equal(new Set(l.dinge.map(d => d.f)).size, art.plaetze.length); assert.ok(l.dinge.some(d => d.gut)); } while (!da() && n < 40);
    assert.ok(n >= 3, id + ': zu früh, nach ' + n); assert.ok(n <= (art.varianten ? 12 : 8), id + ': zu spät, nach ' + n);
  }
});

test('Spieldauer: Wer gut aufpasst, spielt das ganze Spiel in etwa 30 Minuten durch', () => {
  const { REGELN: R } = spiel(), letztes = R.WERTE.length - 1; // ein Wert je Thema, das prüft tests/browser.js
  const lose = R.WERTE.map(() => 0);
  // lesen: 40 s je Thema und das erste Los geschenkt. Bonusaufgabe: 25 s und die Prämie.
  const dauer = (p, lesen) => {
    let taler = lesen ? R.stufe(0).preis : 0, sek = lesen ? 40 : 0, k = 0; const lern = R.WERTE.map(() => ({ punkte: 0, stufe: 1, versuche: 0 }));
    for (;;) {
      if (k < letztes && lern[k].stufe >= R.FREI_AB && taler >= R.stufe(k + 1).frei) { taler -= R.stufe(++k).frei; sek += 6; if (lesen) { taler += R.stufe(k).preis; sek += 40; } continue; }
      let j = k; while (j >= 0 && taler < R.stufe(j).preis) j--;
      if (j < 0) { taler += R.TELLER; sek += 10; continue; }
      const s = R.stufe(j), gut = R.anzahlRichtig(6), f = Array.from({ length: 6 }, (_, i) => ({ ding: { gut: i < gut } }));
      f.forEach(x => { x.offen = (Math.random() < p) === x.ding.gut; });
      taler = Math.max(0, taler - s.preis + f.reduce((a, x) => a + (x.offen ? R.punkte(x.ding, s) : 0), 0) + R.abrechnen(f, s).extra); sek += 28;
      lose[j]++; const l = lern[j]; l.punkte += R.auswerten(f).punkte;
      while (R.bonusBereit(l)) { sek += 25; if (Math.random() < p) { taler += R.praemie(s, l.versuche); l.stufe++; l.versuche = 0; } else l.versuche++; }
      if (j === letztes) return sek / 60;
    }
  };
  const mitte = (p, lesen) => Array.from({ length: 400 }, () => dauer(p, lesen)).sort((a, b) => a - b)[200];
  const [alles, gut, neun] = [1, .95, .9].map(p => mitte(p)), acht = mitte(.8), lesen = mitte(.95, true);
  console.log('Spieldauer in Minuten: 100 % → ' + alles.toFixed(0) + ', 95 % → ' + gut.toFixed(0) + ', 90 % → ' + neun.toFixed(0) + ', 80 % → ' + acht.toFixed(0) + ', 95 % mit allen Erklärungen → ' + lesen.toFixed(0));
  assert.ok(alles >= 25 && gut <= 36 && neun <= 40 && acht <= 50 && lesen <= 52, [alles, gut, neun, acht, lesen].join(' '));
  assert.ok(lose.slice(0, -1).every(n => n >= 2000 * 1.5), 'jedes Thema bekommt im Schnitt mindestens anderthalb Lose');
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
      assert.equal(plus > 0, a.art !== 'niete'); if (a.art === 'jackpot') assert.equal(a.extra, s.jackpot); if (plus > 0) gewinn++;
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
  for (const [felder, gewichte] of Object.entries(R.TREFFER).map(([f, g]) => [Number(f), g])) for (let g = 0; g <= 5; g++) {
    let nieten = 0; for (let i = 0; i < n; i++) if (R.anzahlRichtig(felder, g) === 1) nieten++;
    assert.ok(Math.abs(nieten / n - (.2 - .03 * g)) < .01, felder + ' Felder, Stufe ' + g + ': ' + nieten / n);
    // Genau ausgerechnet: mittlerer Gewinn, wenn jedes Feld mit Wahrscheinlichkeit p aufgerubbelt wird, egal was drunter ist
    const summe = gewichte.reduce((a, x) => a + x[1], 0), q = R.nieten(g), j = R.JACKPOT.anteil;
    const verteilung = [[1, q], [felder, j], ...gewichte.map(([k, gew]) => [k, (1 - q - j) * gew / summe])];
    const mittel = p => verteilung.reduce((a, [k, anteil]) => a + anteil * (k * p * st.richtig + (felder - k) * p * st.falsch + p ** k * (1 - p) ** (felder - k) * (k === felder ? st.jackpot : k === 1 ? 0 : st.perfekt) - st.preis), 0);
    for (let p = .1; p <= 1.001; p += .1) assert.ok(mittel(p) < 0, felder + ' Felder, Stufe ' + g + ', p ' + p.toFixed(1) + ': ' + mittel(p).toFixed(2));
  }
  // Wirkt im echten Los und bleibt gespeichert
  w.STAND.taler(100); w.STAND.verbessern('glueck', 100); assert.equal(spiel(s).STAND.stand.glueck, 1);
  const anteil = g => { w.STAND.stand.glueck = g; let k = 0; for (let i = 0; i < 4000; i++) if (w.REGELN.neuesLos('stoffe', w.LOSE.stoffe, w.STAND).dinge.filter(d => d.gut).length === 1) k++; return k / 4000; };
  assert.ok(anteil(0) > .17); assert.ok(anteil(5) < .07);
});

test('Mini Disco: Verteilung stimmt genau dann, wenn das Feld als richtig gilt', () => {
  const { LOSE, RL } = spiel();
  for (const d of LOSE.stufen.dinge) {
    const v = d.name.split('·').map(Number), e = RL.elemente.find(x => x.s === d.f.split(' ')[0]);
    assert.equal(d.symbol, `<sub>${e.Z}</sub>${e.s}`);
    const soll = []; for (let rest = e.Z, i = 0; rest > 0; i++) { soll.push(Math.min(rest, [2, 8, 8, 2][i])); rest -= soll[i]; }
    assert.equal(v.join() === soll.join(), d.gut, d.f); if (!d.gut) assert.ok(d.text.includes('Richtig: ' + soll.join('·')), d.text);
    const m = /Das sind (\d+), \S+ hat aber (\d+)/.exec(d.text); if (m) { assert.equal(v.reduce((a, b) => a + b), Number(m[1])); assert.equal(e.Z, Number(m[2])); assert.notEqual(m[1], m[2]); }
    const f = /Stufe (\d) fasst nur (\d)/.exec(d.text); if (f) assert.ok(v[f[1] - 1] > Number(f[2]), d.text);
  }
});

test('Adventskalender: Pauli, Hund und Anzahl stimmen, Begründung passt zum Fehler', () => {
  for (const d of spiel().LOSE.orbitale.dinge) {
    const [, art, e] = /^\d([sp])(\d) /.exec(d.f), k = d.kaestchen, n = k.join('').length;
    assert.equal(k.length, art === 's' ? 1 : 3);
    const pauli = k.every(x => x !== 'uu' && x !== 'dd'), anzahl = n === Number(e), hund = !(k.includes('ud') && k.includes('')), spin = new Set(k.filter(x => x.length === 1)).size <= 1;
    assert.equal(pauli && anzahl && hund && spin, d.gut, d.f);
    if (!d.gut) assert.ok(!anzahl ? d.text.includes(`${n} Pfeil`) : !pauli ? /verschiedene Richtungen/.test(d.text) : !hund ? /Erst kommt in jedes/.test(d.text) : /dieselbe Richtung/.test(d.text), d.text);
  }
});

test('Kratz mich!: Ladungen folgen aus der Hauptgruppe, das Edelgas stimmt', () => {
  const Z = { H: 1, He: 2, Li: 3, Be: 4, N: 7, O: 8, F: 9, Ne: 10, Na: 11, Mg: 12, Al: 13, P: 15, S: 16, Cl: 17, Ar: 18, K: 19, Ca: 20, Se: 34, Br: 35, Kr: 36, Rb: 37, Sr: 38, Te: 52, I: 53, Xe: 54, Cs: 55, Ba: 56 }, GAS = { Helium: 2, Neon: 10, Argon: 18, Krypton: 36, Xenon: 54 };
  for (const d of spiel().LOSE.ionen.dinge) {
    const [, s, n, z] = /^([A-Z][a-z]?)\^(\d?)([+-])$/.exec(d.f), q = (Number(n) || 1) * (z === '+' ? 1 : -1), rest = Z[s] - q;
    assert.equal(Object.values(GAS).includes(rest) && !Object.values(GAS).includes(Z[s]), d.gut, d.f);
    if (d.gut) assert.ok(d.text.includes('außen wie ' + Object.keys(GAS).find(g => GAS[g] === rest)), d.text);
  }
});

test('Strandgut: Atome richtig gezählt', () => {
  const { LOSE, RL } = spiel();
  for (const d of LOSE.formeln.dinge) {
    const [, k, f, n, e] = /^(?:(\d) )?(\S+) (\d+)([A-Z][a-z]?)$/.exec(d.f), soll = (Number(k) || 1) * RL.atome(f)[e];
    assert.equal(Number(n) === soll, d.gut, d.f); assert.ok(d.text.includes(`${soll} ${e}.`), d.text); assert.equal(d.name, `${n} × ${e}`);
  }
});

test('Schnelle Kohle: richtig heißt ausgeglichen, mit kleinsten ganzen Zahlen', () => {
  const { LOSE } = spiel();
  const seite = t => { const z = {}; for (const [, k, f] of t.matchAll(/(?:^|\+ )(\d*) ?([A-Z]\w*)/g)) for (const [, e, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) z[e] = (z[e] || 0) + (Number(k) || 1) * Number(n || 1); return z; };
  for (const d of LOSE.gleichungen.dinge) {
    const [a, b] = d.f.split(' -> ').map(seite); assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), d.f);
    assert.equal(Object.keys(a).every(e => a[e] === b[e]), d.gut, d.f);
    if (d.gut) { const k = d.f.split(/ -> | \+ /).map(t => Number(/^\d+/.exec(t)) || 1); assert.ok(![2, 3].some(t => k.every(x => x % t === 0)), 'kleinste Zahlen: ' + d.f); }
    for (const [, n, e] of d.text.split('**')[2].split(', rechts')[0].matchAll(/(\d+) ([A-Z][a-z]?)(?![a-z])/g)) assert.equal(a[e], Number(n), d.text);
  }
});

// ---------- Fachlicher Inhalt der Lose 11 bis 22, hier unabhängig vom Los noch einmal nachgerechnet ----------
const W = spiel(), felder = id => varianten(W.LOSE[id]).flatMap((v, i) => v.dinge.map(d => ({ ...d, v: i }))), ohneKlammern = s => s.replace(/[{}]/g, '');
const LADUNG = { Li: 1, Na: 1, K: 1, Ag: 1, Mg: 2, Ca: 2, Ba: 2, Sr: 2, Zn: 2, Al: 3, F: -1, Cl: -1, Br: -1, I: -1, O: -2, S: -2, N: -3, NH4: 1, OH: -1, NO3: -1, CO3: -2, SO4: -2, PO4: -3 };
const VALENZ = { H: 1, B: 3, Al: 3, C: 4, Si: 4, N: 5, P: 5, O: 6, S: 6, F: 7, Cl: 7, Br: 7, I: 7 };
// Eine Seite einer Teilgleichung: Atome und Ladung
const seite = s => s.split(' + ').reduce((n, t) => {
  const [, zahl, rest] = t.trim().match(/^(\d*)\s*(.+)$/), k = Number(zahl) || 1, q = (rest.match(/\^(\d*)([+-])$/) || []), ladung = q[2] ? (Number(q[1]) || 1) * (q[2] === '+' ? 1 : -1) : 0;
  if (rest !== 'e^-') for (const [a, m] of Object.entries(W.RL.atome(rest))) n.atome[a] = (n.atome[a] || 0) + k * m;
  n.ladung += k * ladung; return n;
}, { atome: {}, ladung: 0 });

test('Teilgleichungen bei Redox und Elektrolyse stimmen und stehen auf der richtigen Seite', () => {
  let n = 0;
  for (const id of ['redox', 'elektrolyse']) for (const d of felder(id).filter(d => /->/.test(d.f + d.text))) {
    const g = ohneKlammern(d.text.match(/\{([^}]*->[^}]*)\}/)[1]), [l, r] = g.split('->').map(x => x.trim()), a = seite(l), b = seite(r), reduktion = /e\^-/.test(l);
    assert.deepEqual(a, b, g); assert.notEqual(reduktion, /e\^-/.test(r), g); n++;
    assert.equal(d.gut, id === 'redox' ? (d.v === 1) === reduktion : (d.v === 0) === reduktion, id + d.v + ' ' + g);
  }
  assert.ok(n > 80, n + ' Teilgleichungen');
});

test('Salzformeln: nur ausgeglichene und gekürzte sind richtig', () => {
  const pruefen = (d, text) => {
    const t = [...d.f.matchAll(/(\((?:NH4|OH|NO3|CO3|SO4|PO4)\)|NH4|OH|NO3|CO3|SO4|PO4|[A-Z][a-z]?)(\d*)/g)].map(([, a, n]) => [a.replace(/[()]/g, ''), Number(n) || 1, a[0] === '(']);
    assert.equal(t.length, 2, d.f); const [[k, x], [a, y]] = t;
    const q = LADUNG[k] || { FeO: 2, FeCl2: 2, FeCl3: 3, Fe2O3: 3, CuO: 2, CuCl2: 2 }[d.f], ggt = (u, v) => v ? ggt(v, u % v) : u;
    assert.ok(q, d.f); const klammer = t.every(([s, n, kl]) => !/\d|^OH$/.test(s) || n === 1 || kl);
    assert.equal(d.gut, x * q + y * LADUNG[a] === 0 && ggt(x, y) === 1 && klammer, d.f);
  };
  felder('salze').forEach(pruefen);
  felder('molekuelionen').filter(d => d.v === 1 && !/OH\d/.test(d.f)).forEach(pruefen);
  assert.ok(felder('molekuelionen').filter(d => /[a-z]OH\d/.test(d.f)).every(d => !d.gut));
});

test('Strichformeln: richtig heißt, jedes Atom hat 8 Außenelektronen (H 2) und die Atomzahl stimmt', () => {
  for (const d of felder('bindung')) {
    const zahl = {}; d.aussen.forEach(([s]) => { zahl[s] = (zahl[s] || 0) + 1; });
    const oktett = d.aussen.every(([s, n]) => n === (s === 'H' ? 2 : 8)), atome = JSON.stringify(Object.entries(zahl).sort()) === JSON.stringify(Object.entries(W.RL.atome(d.f.split(' ')[0])).sort());
    assert.equal(d.gut, oktett && atome, d.f); assert.ok(!d.gut || !/fehlt ein H|muss/.test(d.text), d.text);
  }
});

test('Formalladung und Energie: Zeichen passen zur Antwort', () => {
  felder('formalladung').forEach(d => {
    const [s, seiten] = d.f.split(' '), q = VALENZ[s] - [...seiten].reduce((n, z) => n + (z === 'f' ? 2 : Number(z)), 0);
    assert.equal(d.ladung, q, d.f); assert.equal(d.gut, q === [1, 0, -1][d.v], d.f);
  });
  felder('energie').forEach(d => { const m = d.f.match(/ΔH [<=>] ?([+−-]?)/); if (m) assert.equal(d.gut, (d.v === 0) === (/<|−|-/.test(m[0])), d.f + ' ' + d.v); });
});

test('Molekülnamen folgen der Zahlwort-Regel', () => {
  const WORT = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'], VORN = { C: 'Kohlenstoff', S: 'Schwefel', N: 'Stickstoff', P: 'Phosphor', B: 'Bor', Cl: 'Chlor', Si: 'Silicium' }, HINTEN = { O: 'oxid', Cl: 'chlorid', F: 'fluorid', S: 'sulfid' };
  let n = 0;
  for (const d of felder('namen')) {
    const [f, name] = d.f.split(' '), t = Object.entries(W.RL.atome(f)); if (t.length !== 2 || !VORN[t[0][0]] || !HINTEN[t[1][0]]) continue; n++;
    const [[a, x], [b, y]] = t, vorn = x > 1 ? WORT[x] : ''; let soll = vorn + VORN[a].toLowerCase() + WORT[y] + HINTEN[b]; soll = (soll[0].toUpperCase() + soll.slice(1));
    assert.equal(d.gut, name === soll, d.f + ' soll ' + soll);
  }
  assert.ok(n > 45, n + ' Namen');
});

test('Kohlenwasserstoffe: Formeln, Namen und Isomere stimmen', () => {
  const STAMM = ['', 'Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex', 'Hept', 'Oct', 'Non', 'Dec'], art = f => { const a = W.RL.atome(f), { C, H } = a; return Object.keys(a).length === 2 && C && H ? { 2: 'an', 0: 'en', [-2]: 'in' }[H - 2 * C] : undefined; };
  for (const d of felder('alkane')) {
    if (d.v === 0) { const alkan = /^C\d*H\d+$|^[A-Z]{2}\d$|\d/.test(d.f) ? art(d.f) === 'an' : d.f.endsWith('an'); assert.equal(d.gut, alkan, d.f); }
    else { const [was, name] = d.f.replace(/^(\d+) C/, '$1C').split(' '), n = STAMM.indexOf(name.slice(0, -2)); assert.equal(d.gut, /C$/.test(was) ? parseInt(was) === n : W.RL.atome(was).C === n && art(was) === 'an', d.f); }
  }
  for (const d of felder('alkene')) {
    if (d.v === 1) { const [s, p] = d.f.split('-'), n = STAMM.indexOf(s); assert.equal(d.gut, Number(p) <= n - Number(p), d.f); continue; }
    const e = /=/.test(d.f) ? 'en' : /≡/.test(d.f) ? 'in' : /H3C/.test(d.f) ? 'an' : /\[/.test(d.f) ? (/2n\+2/.test(d.f) ? 'an' : /2n-2/.test(d.f) ? 'in' : 'en') : /\d$/.test(d.f) ? art(d.f) : d.f.slice(-2);
    assert.ok(['an', 'en', 'in'].includes(e), d.f); assert.equal(d.gut, { 0: ['en'], 2: ['in'], 3: ['en', 'in'] }[d.v].includes(e), d.v + d.f);
  }
  // C-Atome im Namen zählen und die Regeln prüfen: kleinste Zahlen, eine Zahl je Gruppe, längste Kette
  const KETTE = { propan: 3, butan: 4, pentan: 5, hexan: 6, heptan: 7, octan: 8 };
  for (const d of felder('iupac')) {
    const kette = Object.keys(KETTE).find(k => d.f.toLowerCase().endsWith(k)), n = KETTE[kette], arme = [...d.f.toLowerCase().slice(0, -kette.length).matchAll(/([\d,]+)-(di|tri)?(methyl|ethyl)/g)].map(([, z, m, g]) => ({ z: z.split(',').map(Number), m: { di: 2, tri: 3 }[m] || 1, g: g === 'ethyl' ? 2 : 1 }));
    if (d.v) { const c = n + arme.reduce((s, a) => s + a.m * a.g, 0); assert.equal(d.gut, c === [0, 7, 8][d.v], d.f + ' hat ' + c); continue; }
    const orte = arme.flatMap(a => a.z).sort(), zurueck = orte.map(z => n + 1 - z).sort(), kleinste = orte.join() <= zurueck.join();
    assert.equal(d.gut, arme.every(a => a.z.length === a.m && a.z.every(z => z > a.g && z <= n - a.g)) && kleinste, d.f);
    if (!d.gut) assert.ok(felder('iupac').some(x => x.v === 0 && x.gut && d.text.includes('Richtig: ' + x.f)) || /Butan|Pentan/.test(d.text), d.text);
  }
});

test('Ionengitter: nach dem Verschieben liegen gleiche Ladungen übereinander, vorher ungleiche', () => {
  const reihen = v => { const m = {}; for (const [, x, y, k] of W.RL.B.gitter(v).matchAll(/<circle cx="(\d+)" cy="(\d+)"[^>]*class="(kat|ani)"/g)) (m[y] = m[y] || {})[x] = k; return Object.values(m); };
  for (const v of [false, true]) {
    const r = reihen(v); assert.equal(r.length, 4);
    for (let i = 0; i < 3; i++) for (const x of Object.keys(r[i]).filter(x => r[i + 1][x])) assert.equal(r[i][x] === r[i + 1][x], v && i === 1, `verschoben ${v}, Reihe ${i + 1}, x ${x}`);
    r.forEach(z => Object.values(z).forEach((k, i, a) => assert.ok(!i || k !== a[i - 1])));
  }
});

test('Aufgaben im Lernheft: Lücken haben nur eine richtige Reihenfolge, Zahlen sind keine Unzahlen', () => {
  const w = spiel(); for (const f of fs.readdirSync(path.join(wurzel, 'inhalt')).sort()) vm.runInContext(fs.readFileSync(path.join(wurzel, 'inhalt', f), 'utf8'), w, { filename: f });
  let n = 0;
  for (const t of w.RL.themen) for (const mach of t.aufgaben) for (let i = 0; i < 40; i++) {
    const a = mach(), alles = JSON.stringify(a); n++;
    assert.doesNotMatch(alles, /undefined|NaN|monoxid/, t.id + ' ' + alles.slice(0, 200));
    if (a.antworten) {
      assert.doesNotMatch(a.text, /___ (und|oder) ___/, t.id + ': vertauschbare Lücken: ' + a.text);
      assert.equal(a.text.split('___').length - 1, a.antworten.length, a.text); assert.equal(new Set([...a.antworten, ...a.extra]).size, a.antworten.length + a.extra.length, a.text);
    }
    if (a.felder) a.felder.forEach(([name, zahl]) => assert.ok(Number.isInteger(zahl) && zahl >= 0, t.id + ' ' + name));
  }
  assert.ok(n > 4000, n + ' Aufgaben');
});

test('alle 22 Themen haben ein Los mit eigenem Symbol', () => {
  const w = spiel(); for (const f of fs.readdirSync(path.join(wurzel, 'inhalt')).sort()) vm.runInContext(fs.readFileSync(path.join(wurzel, 'inhalt', f), 'utf8'), w);
  assert.equal(w.RL.themen.length, 22); const bilder = w.RL.themen.map(t => (assert.ok(w.LOSE[t.id], t.id), w.LOSE[t.id].bild)); assert.equal(new Set(bilder).size, 22);
  const pixel = fs.readFileSync(path.join(wurzel, 'js/pixel.js'), 'utf8'), html = fs.readFileSync(path.join(wurzel, 'index.html'), 'utf8'); bilder.forEach(b => assert.ok(pixel.includes(b + '('), b));
  for (const o of ['js', 'lose', 'inhalt']) fs.readdirSync(path.join(wurzel, o)).forEach(f => assert.ok(html.includes(`${o}/${f}`), f + ' ist in index.html eingebunden'));
});
