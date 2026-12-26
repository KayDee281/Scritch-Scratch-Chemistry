/* Los „Mini Disco“ zum Thema Energiestufen (nach Vorlage „mini scratch“) */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  // Elektronen auf Stufen verteilen: Elemente 1 bis 20
  const punkt = v => v.join('·'), summe = v => v.reduce((a, b) => a + b, 0);
  const dinge = RL.elemente.flatMap(({ s, Z }) => {
    const richtig = RL.stufen(Z), aussen = richtig[richtig.length - 1], loesung = `Richtig: ${punkt(richtig)}.`;
    const d = (v, gut, text) => ({ f: s + ' ' + punkt(v), symbol: `<sub>${Z}</sub>${s}`, name: punkt(v), klasse: 'disco', gut, text: `**${s}, ${punkt(v)}${gut ? ':** Stimmt! ' : '?** Nein. '}${text}` });
    const aus = [d(richtig, true, Z === 2 ? 'Mit 2 ist Stufe 1 schon voll: Edelgas.' : Z === 1 ? 'Ein Elektron, Hauptgruppe I.' : `${aussen} ganz außen, also Hauptgruppe ${RL.roem(aussen)}${aussen === 8 ? ': Edelgas' : ''}.`)];
    // Fehler 1: eins zu viel oder zu wenig, das gehört dann zu einem anderen Element
    const v = RL.stufen(Z % 2 && Z > 1 ? Z - 1 : Z === 20 ? 19 : Z + 1), n = summe(v);
    aus.push(d(v, false, `Das sind ${n}, ${s} hat aber ${Z}. ${loesung}`));
    // Fehler 2: eine Stufe überfüllt
    if (Z > 18) aus.push(d([2, 8, Z - 10], false, `Nach 8 in Stufe 3 beginnt hier Stufe 4. ${loesung}`));
    else if (Z > 10) aus.push(d(Z > 11 ? [2, 9, Z - 11] : [2, 9], false, `Stufe 2 fasst nur 8. ${loesung}`));
    else if (Z > 2) aus.push(d(Z > 3 ? [3, Z - 3] : [3], false, `Stufe 1 fasst nur 2. ${loesung}`));
    return aus;
  });

  LOSE.stufen = {
    titel: 'Mini Disco',
    titelHtml: 'Mini<br><span style="margin-left:1.35em">Disco</span>',
    bild: 'minidisco',
    aufgabe: 'Rubbel nur, was stimmt!',
    gesucht: 'richtigen Verteilungen',
    tipp: 'Von innen füllen: Stufe 1 fasst **2**, Stufe 2 fasst **8**. Zusammen so viele Elektronen wie die kleine Zahl am Symbol.',
    plaetze: [[18, 79], [48, 79], [78, 79], [33, 109], [63, 109]],
    radius: 13,
    rand: '#24506f',
    feld: ['#eef6fa', '#c3dbe6'],
    bonus: true,
    stil: {
      '--titel': '#24506f', '--titel-g': 20, '--titel-y': 9, '--titel-x': 5, '--titel-b': 80, '--titel-dreh': '-5deg',
      '--titel-schatten': '0 calc(var(--s) * 1) 0 #e2e543, calc(var(--s) * 1) calc(var(--s) * 1) 0 #e2e543, calc(var(--s) * 1.6) calc(var(--s) * 1.8) 0 #b9bd24',
      '--aufgabe-y': 55, '--aufgabe-h': 9, '--aufgabe-b': 94, '--aufgabe-g': 6.6, '--aufgabe-farbe': '#ffffff', '--aufgabe-schatten': '#24506f',
      '--bonus-x': 105, '--bonus-y': 103, '--bonus-farbe': '#24506f'
    },
    dinge,

    folie(r) {
      r.wo(() => true, '#b4c4cc').wo((x, y) => (x * .5 + y) % 9 < 1, '#93a7b2').wo((x, y) => (x * .5 + y + 3) % 9 < 2, '#cbd8de');
      this.plaetze.forEach((_, i) => r.wo((x, y) => { const d = REGELN.abstand(this, i, x, y); return d <= 0 && d > -1.2; }, '#7f97a5'));
    },

    zeichnen(r) {
      r.eck(0, 0, 120, 160, '#4a8bd0').streuen(0, 30, 120, 132, (x, y) => 1 - Math.hypot((x - 48) / 62, (y - 88) / 52), '#62a8ee');
      [[6, 9, 1], [9, 13, 1], [111, 52, 0], [7, 120, 1], [112, 128, 1], [88, 62, 1]].forEach(([x, y]) => r.linie([[x, y + 4], [x + 4, y]], 1, '#7cbcf5').linie([[x + 3, y + 5], [x + 5, y + 3]], 1, '#7cbcf5'));

      // Smiley
      r.oval(104, 17, 9, 9, '#24506f').oval(104, 17, 8.2, 8.2, '#ece83f').oval(101, 11.5, 3, 1.6, '#fbf9b0');
      [100, 106].forEach(x => r.eck(x, 13, x + 2, 17, '#24506f'));
      r.wo((x, y) => { const d = Math.hypot(x - 104, y - 17.5); return d < 6 && d > 4.6 && y > 19; }, '#24506f');

      // Tafel mit Discokugel
      r.rund(93, 30, 117, 123, 2.5, '#24506f').rund(94, 31, 116, 122, 2, '#c4def3').rund(95, 32, 115, 121, 1.5, '#b4d3ee');
      r.eck(104, 31, 106, 45, '#e8f3fb').oval(105, 58, 10, 10.6, '#24506f').oval(105, 58, 9.2, 9.8, '#dcebf7');
      const kugel = (x, y) => Math.hypot((x - 105) / 9.2, (y - 58) / 9.8) <= 1;
      r.wo((x, y) => kugel(x, y) && (Math.floor(y / 2) + Math.floor((x - 105) / (2 + Math.abs(y - 58) * .02))) % 2 === 0, '#a9c9e4');
      r.wo((x, y) => kugel(x, y) && Math.hypot(x - 108, y - 61) > 10.5, '#ffffff').wo((x, y) => kugel(x, y) && Math.hypot(x - 102, y - 55) > 11.4, '#7fa9cc');
      r.eck(100, 52, 103, 54, '#ffffff').eck(107, 60, 109, 62, '#f8a5d0').eck(101, 62, 103, 64, '#a7f0b0').eck(109, 54, 111, 56, '#fff2a0');
      const glanz = (x, y, g) => r.linie([[x - g, y], [x + g, y]], 1, '#ffffff').linie([[x, y - g], [x, y + g]], 1, '#ffffff');
      glanz(98, 40, 2); glanz(112, 43, 1); glanz(98, 76, 1); glanz(112, 81, 2); glanz(100, 88, 1); glanz(110, 116, 1); glanz(99, 115, 2);

      // Bunte Lichtflecken: jede Farbe ist ein Sprung zwischen zwei Stufen
      [[10, 50, '#ff8fc4'], [22, 124, '#fff07a'], [86, 49, '#9df29a'], [88, 97, '#ff8fc4'], [9, 98, '#9df29a'], [81, 121, '#8fe6ff']].forEach(([x, y, c]) => r.streuen(x - 4, y - 3, x + 4, y + 3, (X, Y) => 1.2 - Math.hypot((X - x) / 4, (Y - y) / 3), c));
      r.rund(11, 127, 109, 156, 2, '#24506f').rund(12, 128, 108, 155, 2, '#c4def3').rund(14, 130, 106, 153, 1, '#f7fbfe');
    }
  };
})();
