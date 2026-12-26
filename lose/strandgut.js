/* Los „Strandgut“ zum Thema Formeln lesen: Koeffizient mal Index (nach Vorlage „Sand Dollars“) */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  // [Koeffizient, Formel, gezähltes Element]
  const FRAGEN = [
    [2, 'H2O', 'H'], [3, 'H2O', 'O'], [3, 'H2O', 'H'], [2, 'CO2', 'O'], [3, 'CO2', 'O'], [4, 'CO2', 'C'], [2, 'NH3', 'H'], [3, 'NH3', 'H'], [1, 'CH4', 'H'], [2, 'CH4', 'H'], [3, 'O2', 'O'], [5, 'O2', 'O'],
    [2, 'N2', 'N'], [4, 'H2', 'H'], [3, 'Cl2', 'Cl'], [2, 'SO3', 'O'], [3, 'SO2', 'O'], [2, 'HCl', 'H'], [3, 'NaCl', 'Cl'], [3, 'MgCl2', 'Cl'], [2, 'AlCl3', 'Cl'], [1, 'Al2O3', 'O'], [2, 'Al2O3', 'Al'], [2, 'Fe2O3', 'O'],
    [1, 'H2SO4', 'O'], [2, 'H2SO4', 'O'], [2, 'N2O5', 'O'], [1, 'C2H6', 'H'], [2, 'C3H8', 'C'], [1, 'Ca(OH)2', 'O'], [1, 'Mg(OH)2', 'H'], [1, 'Al(OH)3', 'O']
  ];
  const dinge = FRAGEN.flatMap(([k, formel, e]) => {
    const index = RL.atome(formel)[e], n = k * index, vor = (k > 1 ? k + ' ' : '') + formel, klammer = formel.includes('(');
    const rechnung = klammer ? `Die ${index} hinter der Klammer gilt für alles darin: ${n} ${e}.` : k > 1 ? `${k} vorne mal ${index} in der Formel, also ${n} ${e}.` : `Die kleine Zahl hinter ${e} sagt: ${n} ${e}.`;
    const d = (zahl, gut, text) => ({ f: `${vor} ${zahl}${e}`, symbol: RL.formel(vor), name: `${zahl} × ${e}`, klasse: 'mittel' + (vor.length > 6 ? ' eng' : ''), gut, text: `**{${vor}}, ${zahl} × ${e}${gut ? ':** Stimmt! ' : '?** Nein. '}${text}` });
    // Typische Fehler: Koeffizient vergessen, Index vergessen, zusammengezählt statt malgenommen
    const fehler = new Map();
    if (k > 1) fehler.set(index, k === index ? 'Du hast nur eine der beiden Zahlen genommen. ' : 'Du hast die große Zahl vorne vergessen. ');
    if (index > 1 && !fehler.has(k)) fehler.set(k, klammer ? '' : 'Du hast die kleine Zahl vergessen. ');
    if (k > 1 && index > 1 && !fehler.has(k + index)) fehler.set(k + index, 'Malnehmen, nicht zusammenzählen! ');
    fehler.delete(n);
    return [d(n, true, rechnung), ...[...fehler].map(([zahl, was]) => d(zahl, false, was + rechnung))];
  });

  const sand = '#e2b56f';

  LOSE.formeln = {
    titel: 'Strandgut',
    bild: 'strandgut',
    aufgabe: 'Zähl die Atome! Rubbel nur, was stimmt.',
    gesucht: 'richtigen Zahlen',
    tipp: 'Die **große** Zahl gilt für die ganze Formel, die **kleine** nur für das Atom davor. Nimm beide mal: {3 CO2} hat 3 · 2 = 6 O.',
    plaetze: [[42, 80], [72, 80], [102, 80], [18, 110], [48, 110], [78, 110]],
    radius: 13,
    form: 'eck',
    rand: '#a9773a',
    feld: ['#dff0f6', '#a9cddc'],
    stil: { '--titel': '#fff4df', '--titel-tief': '#f3cfa0', '--titel-rand': '#3a56a8', '--titel-g': 19, '--titel-y': 7, '--titel-x': 4, '--titel-b': 96, '--titel-dreh': '-3deg', '--aufgabe-y': 55, '--aufgabe-h': 9, '--aufgabe-g': 5.5, '--aufgabe-farbe': '#5a3410', '--aufgabe-schatten': '#f0cf95' },
    dinge,

    // Sandplatten mit Muschel, Burg, Münze und Seestern
    folie(r) {
      const dunkel = '#b98a48', hell = '#e8c386', BILD = [
        (x, y) => r.oval(x, y - 1, 9, 8, dunkel).oval(x, y - 1, 8, 7, '#d3a25c').linie([[x, y + 6], [x - 6, y - 5]], 1, dunkel).linie([[x, y + 6], [x, y - 8]], 1, dunkel).linie([[x, y + 6], [x + 6, y - 5]], 1, dunkel).eck(x - 3, y + 5, x + 3, y + 8, dunkel),
        (x, y) => r.eck(x - 9, y - 2, x + 9, y + 8, dunkel).eck(x - 9, y - 7, x - 5, y, dunkel).eck(x + 5, y - 7, x + 9, y, dunkel).eck(x - 3, y - 6, x + 3, y, dunkel).eck(x - 2, y + 2, x + 2, y + 8, '#9a6e32').linie([[x, y - 6], [x, y - 10]], 1, dunkel).eck(x + 1, y - 10, x + 4, y - 8, '#c9622f'),
        (x, y) => r.oval(x, y, 8.5, 8.5, dunkel).oval(x, y, 7, 7, '#d3a25c').oval(x, y, 5, 5, dunkel).oval(x, y, 4, 4, '#dcae66').eck(x - 1, y - 3, x + 1, y + 3, dunkel),
        (x, y) => r.vieleck(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, g = i % 2 ? 4 : 10; return [x + g * Math.cos(a), y + g * Math.sin(a)]; }), dunkel).oval(x, y, 1.5, 1.5, hell)
      ], wahl = RL.mischen([0, 1, 2, 3, 0, 2]);
      this.plaetze.forEach(([x, y], i) => {
        r.eck(x - 13, y - 13, x + 13, y + 13, '#cc9c57').streuen(x - 13, y - 13, x + 13, y + 13, (X, Y) => .55 - (Y - y + 13) / 45, hell);
        BILD[wahl[i]](x, y);
      });
    },

    zeichnen(r, zufall) {
      r.eck(0, 0, 120, 160, '#26308f').eck(3, 5, 117, 155, sand);
      const ufer = x => 44 + 5 * Math.sin(x / 17 + .6) - 9 * Math.exp(-(((x - 92) / 17) ** 2));
      r.wo((x, y) => x > 3 && x < 117 && y > 5 && y < ufer(x) + 5, '#c99a55').streuen(3, 30, 117, 64, (x, y) => 1 - (y - ufer(x) - 3) / 9, '#c99a55');
      r.wo((x, y) => x > 3 && x < 117 && y > 5 && y < ufer(x), '#7cb8f0').streuen(3, 5, 117, 44, (x, y) => y < ufer(x) - 1 ? 1.05 - y / 34 : 0, '#5c82da');
      r.wo((x, y) => { const d = ufer(x) - y; return x > 3 && x < 117 && d > 0 && d < 1.8 + Math.sin(x / 6); }, '#ffffff').wo((x, y) => { const d = ufer(x) - y; return x > 3 && x < 117 && d > 5 && d < 6.2 && (x + 40) % 37 < 23; }, '#ffffff').wo((x, y) => { const d = ufer(x) - y; return x > 3 && x < 117 && d > 9 && d < 10 && (x + 12) % 41 < 13; }, '#d4ebfb');
      for (let i = 0; i < 44; i++) { const x = 6 + zufall() * 106, y = 66 + zufall() * 58; r.oval(x, y, 1.6 + zufall() * 1.6, .9, '#d3a25c'); }

      // Metalldetektor
      const grau = '#4e5358';
      r.linie([[108, 24], [111, 30], [115, 33]], 2, grau).linie([[111, 30], [108, 37], [101, 51]], 2, grau).oval(108, 37, 2.4, 3, '#33383d').oval(99, 53, 7, 3.6, grau).oval(99, 53, 5.2, 2.2, sand).linie([[95, 53], [103, 53]], 1, grau).linie([[99, 51], [99, 55]], 1, grau);
      r.punkt(108, 22, '#ff5a4a');

      // Seestern, Muschel und Krebs am Rand
      const stern = (x, y, g, c, d) => r.vieleck(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - 1.3, l = i % 2 ? g * .45 : g; return [x + l * Math.cos(a), y + l * Math.sin(a)]; }), c).oval(x, y, 1.2, 1.2, d);
      stern(104, 108, 8, '#8a3a1c', '#8a3a1c'); stern(104, 108, 6.8, '#e8703a', '#ffc08a');
      r.oval(15, 75, 7.6, 6.6, '#7a4a2a').oval(15, 75, 6.6, 5.6, '#fbe3cf').linie([[15, 80], [10, 72]], 1, '#dba98a').linie([[15, 80], [15, 70]], 1, '#dba98a').linie([[15, 80], [20, 72]], 1, '#dba98a').eck(13, 80, 17, 82, '#7a4a2a');
      r.oval(15, 89, 5, 3.4, '#5b2408').oval(15, 89, 4, 2.6, '#f5a21c').oval(8.6, 86, 2.4, 2.2, '#5b2408').oval(8.6, 86, 1.5, 1.4, '#f5a21c').oval(21.4, 86, 2.4, 2.2, '#5b2408').oval(21.4, 86, 1.5, 1.4, '#f5a21c').punkt(13, 87, '#2b1a10').punkt(16, 87, '#2b1a10');
      r.eck(11, 126, 109, 156, '#26308f').eck(12, 127, 108, 155, '#7cb8f0').eck(14, 129, 106, 153.5, '#fffaf0');
    }
  };
})();
