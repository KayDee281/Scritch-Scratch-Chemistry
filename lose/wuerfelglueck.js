/* Los „Würfelglück“ zum Thema Salze und ihre Formeln (nach Vorlage „Snake Eyes“): sechs Würfel auf grünem Filz, gerubbelt wird die Oberseite */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const HOCH = q => (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-');
  const LADUNG = { Li: 1, Na: 1, K: 1, Ag: 1, Mg: 2, Ca: 2, Ba: 2, Sr: 2, Zn: 2, Al: 3, F: -1, Cl: -1, Br: -1, I: -1, O: -2, S: -2, N: -3 };
  // Richtige Formeln: [Formel, Name, Ladung des Metalls bei Eisen und Kupfer]
  const RICHTIG = [['NaCl', 'Natriumchlorid'], ['KBr', 'Kaliumbromid'], ['LiF', 'Lithiumfluorid'], ['AgCl', 'Silberchlorid'], ['MgCl2', 'Magnesiumchlorid'], ['CaF2', 'Calciumfluorid'], ['CaCl2', 'Calciumchlorid'], ['BaCl2', 'Bariumchlorid'], ['ZnI2', 'Zinkiodid'], ['AlCl3', 'Aluminiumchlorid'], ['AlF3', 'Aluminiumfluorid'], ['Na2O', 'Natriumoxid'], ['K2O', 'Kaliumoxid'], ['Li2O', 'Lithiumoxid'], ['Na2S', 'Natriumsulfid'], ['MgO', 'Magnesiumoxid'], ['CaO', 'Calciumoxid'], ['ZnS', 'Zinksulfid'], ['Al2O3', 'Aluminiumoxid'], ['Al2S3', 'Aluminiumsulfid'], ['Li3N', 'Lithiumnitrid'], ['Mg3N2', 'Magnesiumnitrid'], ['AlN', 'Aluminiumnitrid'],
    ['FeO', 'Eisen(II)-oxid', 2], ['FeCl2', 'Eisen(II)-chlorid', 2], ['FeCl3', 'Eisen(III)-chlorid', 3], ['Fe2O3', 'Eisen(III)-oxid', 3], ['CuO', 'Kupfer(II)-oxid', 2], ['CuCl2', 'Kupfer(II)-chlorid', 2]];
  // Typische Fehler: nicht ausgeglichen, vertauscht, nicht gekürzt
  const FALSCH = ['NaCl2', 'KBr2', 'LiF2', 'Na2Cl', 'MgCl', 'CaF', 'CaCl', 'Ca2Cl', 'BaCl', 'ZnI', 'AlCl', 'AlF2', 'Al3Cl', 'NaO', 'KO', 'LiO', 'LiO2', 'NaS', 'KS2', 'Mg2O', 'Mg2O2', 'Ca2O', 'Ca2S2', 'AlO', 'AlO3', 'Al3O2', 'AlS', 'LiN', 'MgN', 'Mg2N3'];
  const teile = f => Object.entries(RL.atome(f)), ggt = (a, b) => b ? ggt(b, a % b) : a, ion = (s, q) => s + '^' + HOCH(q);
  function rechnung(f, qm) {
    const [[m, a], [n, b]] = teile(f), p = qm || LADUNG[m], q = LADUNG[n];
    return { plus: a * p, minus: b * -q, a, b, text: `{${(a > 1 ? a + ' ' : '') + ion(m, p)}} (${a * p}+) und {${(b > 1 ? b + ' ' : '') + ion(n, q)}} (${b * -q}−)`, paar: m + n, soll: () => { const g = ggt(p, -q), x = -q / g, y = p / g; return m + (x > 1 ? x : '') + n + (y > 1 ? y : ''); } };
  }
  const gut = ([f, name, q]) => { const r = rechnung(f, q); return { f, klasse: 'mitte wuerfel', schild: RL.formel(f), gut: true, text: `**{${f}}:** Stimmt! ${r.text}: Das gleicht sich aus. Name: ${name}.` }; };
  const schlecht = f => { const r = rechnung(f); return { f, klasse: 'mitte wuerfel', schild: RL.formel(f), gut: false, text: `**{${f}}?** Nein. ${r.plus === r.minus ? `Neutral, aber nicht gekürzt: ${r.a} : ${r.b} ist ${r.a / ggt(r.a, r.b)} : ${r.b / ggt(r.a, r.b)}.` : r.text + ' passt nicht.'} Richtig: {${r.soll()}}.` }; };

  // Oberseiten der Würfel: Rauten
  const PLAETZE = [[21.5, 24.5], [60, 24.5], [98.5, 24.5], [21.5, 69.5], [60, 69.5], [98.5, 69.5]], RX = 19, RY = 15.2, TIEF = 13;

  LOSE.salze = {
    titel: 'Würfelglück',
    bild: 'wuerfelglueck',
    aufgabe: 'Rubbel nur richtige Salzformeln!',
    gesucht: 'richtigen Formeln',
    tipp: 'Plus und Minus gleichen sich aus: {Mg^2+} braucht zwei {Cl^-}, also {MgCl2}. Danach kürzen.',
    plaetze: PLAETZE,
    radius: 14, // nur für die Textbreite, die Form steht in formen
    formen: PLAETZE.map(([x, y]) => [[x, y - RY], [x + RX, y], [x, y + RY], [x - RX, y]]),
    rand: '#b9ae83',
    feld: ['#a9cfe0', '#8fb8cb'],
    stil: { '--titel': '#fbf5d8', '--titel-tief': '#cfc391', '--titel-rand': '#2f5a2a', '--titel-g': 16.5, '--titel-y': 98, '--aufgabe-y': 115, '--aufgabe-h': 11, '--aufgabe-g': 6.4, '--aufgabe-farbe': '#ffe9a0', '--aufgabe-schatten': '#24481f' },
    dinge: RICHTIG.map(gut).concat(FALSCH.map(schlecht)),

    folie(r) {
      // Augen auf der Oberseite, perspektivisch verzerrt
      const AUGEN = { 1: [[0, 0]], 2: [[-.5, -.5], [.5, .5]], 3: [[-.5, -.5], [0, 0], [.5, .5]], 4: [[-.5, -.5], [.5, .5], [-.5, .5], [.5, -.5]], 5: [[-.5, -.5], [.5, .5], [-.5, .5], [.5, -.5], [0, 0]], 6: [[-.5, -.55], [0, -.55], [.5, -.55], [-.5, .55], [0, .55], [.5, .55]] };
      PLAETZE.forEach(([x, y], i) => {
        const k = REGELN.kasten(this, i); r.im(...k, () => true, '#fbf6da').streuen(...k, (a, b) => (b - y + 4) / 40, '#efe6bd');
        AUGEN[[5, 3, 6, 4, 6, 2][i]].forEach(([u, v]) => r.oval(x + (u - v) * RX * .55, y + (u + v) * RY * .55, 2.4, 1.8, '#1f2320'));
      });
    },

    zeichnen(r) {
      r.eck(0, 0, 120, 160, '#4f8a45');
      r.wo((x, y) => (x + y) % 16 < 1 || (x - y + 320) % 16 < 1, '#478040').wo((x, y) => { const a = (x + y) % 32, b = (x - y + 320) % 32; return Math.hypot(a - 16, b - 16) < 5; }, '#478040');
      r.rund(2.5, 6.5, 117.5, 100, 4, '#e8cf6a').rund(3.5, 7.5, 116.5, 99, 3.4, '#4f8a45').wo((x, y, c) => c === '#4f8a45' && x > 4 && x < 116 && y > 8 && y < 98 && ((x + y) % 16 < 1 || (x - y + 320) % 16 < 1), '#478040');
      PLAETZE.forEach(([x, y]) => {
        r.vieleck([[x, y + RY + TIEF + 1], [x + RX, y + TIEF], [x + RX + 3.5, y + TIEF - 7], [x + RX, y], [x, y + RY]], '#3a6b33');
        r.vieleck([[x - RX, y], [x, y + RY], [x, y + RY + TIEF], [x - RX, y + TIEF]], '#f4ecc6').vieleck([[x + RX, y], [x, y + RY], [x, y + RY + TIEF], [x + RX, y + TIEF]], '#d9cf9d');
        [[-13, 11.5], [-9.5, 14.5], [-6, 17]].forEach(([a, b]) => r.eck(x + a - 1, y + b - 1, x + a + 1, y + b + 1.5, '#1f2320'));
        [[5, 24], [14, 9.5]].forEach(([a, b]) => r.eck(x + a - 1, y + b - 1.5, x + a + 1, y + b + 1, '#1f2320'));
        r.linie([[x, y + RY], [x, y + RY + TIEF - 1]], 1, '#fffbe6');
      });
      r.vieleck([[7, 103], [11, 108], [7, 113], [3, 108]], '#fbf5d8').oval(113, 108, 4, 4, '#fbf5d8');
      r.eck(11, 127, 109, 156, '#24481f').eck(12, 128, 108, 155, '#e8cf6a').eck(14, 129.5, 106, 153.5, '#fdf9e6');
    }
  };
})();
