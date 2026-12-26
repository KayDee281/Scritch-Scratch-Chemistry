/* Los „Secondhand“ zum Thema Redoxreaktionen (nach Vorlage „Thrift Store“): Vorhang an der Kleiderstange, dahinter fünf Bügel.
   Der Vergleich dazu: Elektronen wechseln den Besitzer wie Kleidung. */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  // [links, rechts, Zahl der Elektronen, wer sie abgibt oder aufnimmt]
  const viele = n => n === 1 ? '1 Elektron' : n + ' Elektronen';
  const AB = [['Li', 'Li^+', 1, 'Lithium'], ['Na', 'Na^+', 1, 'Natrium'], ['K', 'K^+', 1, 'Kalium'], ['Mg', 'Mg^2+', 2, 'Magnesium'], ['Ca', 'Ca^2+', 2, 'Calcium'], ['Ba', 'Ba^2+', 2, 'Barium'], ['Al', 'Al^3+', 3, 'Aluminium'], ['Zn', 'Zn^2+', 2, 'Zink'], ['Fe', 'Fe^2+', 2, 'Eisen'], ['Fe^2+', 'Fe^3+', 1, 'Das Eisen-Ion'], ['Cu', 'Cu^2+', 2, 'Kupfer'], ['Ag', 'Ag^+', 1, 'Silber'], ['Sn', 'Sn^2+', 2, 'Zinn'], ['Pb', 'Pb^2+', 2, 'Blei'], ['Ni', 'Ni^2+', 2, 'Nickel'],
    ['2 Cl^-', 'Cl2', 2, 'Zwei Chlorid-Ionen'], ['2 Br^-', 'Br2', 2, 'Zwei Bromid-Ionen'], ['2 I^-', 'I2', 2, 'Zwei Iodid-Ionen'], ['2 O^2-', 'O2', 4, 'Zwei Oxid-Ionen'], ['H2', '2 H^+', 2, 'Wasserstoff']];
  const AUF = [['Na^+', 'Na', 1, 'Das Natrium-Ion'], ['Mg^2+', 'Mg', 2, 'Das Magnesium-Ion'], ['Al^3+', 'Al', 3, 'Das Aluminium-Ion'], ['Zn^2+', 'Zn', 2, 'Das Zink-Ion'], ['Fe^2+', 'Fe', 2, 'Das Eisen-Ion'], ['Fe^3+', 'Fe^2+', 1, 'Das Eisen-Ion'], ['Fe^3+', 'Fe', 3, 'Das Eisen-Ion'], ['Cu^2+', 'Cu', 2, 'Das Kupfer-Ion'], ['Ag^+', 'Ag', 1, 'Das Silber-Ion'], ['Au^3+', 'Au', 3, 'Das Gold-Ion'], ['Pb^2+', 'Pb', 2, 'Das Blei-Ion'], ['Ni^2+', 'Ni', 2, 'Das Nickel-Ion'],
    ['F2', '2 F^-', 2, 'Fluor'], ['Cl2', '2 Cl^-', 2, 'Chlor'], ['Br2', '2 Br^-', 2, 'Brom'], ['I2', '2 I^-', 2, 'Iod'], ['O2', '2 O^2-', 4, 'Sauerstoff'], ['S', 'S^2-', 2, 'Schwefel'], ['N2', '2 N^3-', 6, 'Stickstoff'], ['2 H^+', 'H2', 2, 'Zwei Wasserstoff-Ionen']];

  // Kleidungsstücke auf dem Bügel, reine Verzierung: verraten nichts über die Lösung
  const um = '#1b1c2a', STOFF = [['#3f78c4', '#2c5796'], ['#e0a02c', '#b87a18'], ['#c94f86', '#97325f'], ['#6b6f7c', '#4c505c'], ['#4aa08c', '#2f7565'], ['#d8572f', '#a33b1c']];
  const SCHNITT = [
    [[-4, -5], [4, -5], [8, -1], [6, 3], [4.6, 1.6], [4.6, 9], [-4.6, 9], [-4.6, 1.6], [-6, 3], [-8, -1]],
    [[-3, -5], [3, -5], [3.4, 0], [7, 10], [-7, 10], [-3.4, 0]],
    [[-5, -4], [5, -4], [6, 10], [1.4, 10], [0, 1], [-1.4, 10], [-6, 10]],
    [[-4, -5], [4, -5], [8, 0], [8, 8], [5.6, 8], [4.6, 2], [4.6, 9], [-4.6, 9], [-4.6, 2], [-5.6, 8], [-8, 8], [-8, 0]]
  ];
  const kleid = nr => (r, x, y) => {
    const [hell, dunkel] = STOFF[nr % STOFF.length], p = SCHNITT[nr % SCHNITT.length], Y = y - 13, mit = g => p.map(([a, b]) => [x + a + Math.sign(a) * g, Y + b + Math.sign(b) * g]);
    r.wo((a, b) => { const d = Math.hypot(a - x, b - (Y - 9)); return d < 2.9 && d > 1.5 && !(a < x && b > Y - 9); }, um).linie([[x, Y - 6.5], [x - 5, Y - 3.6]], 1.4, um).linie([[x, Y - 6.5], [x + 5, Y - 3.6]], 1.4, um);
    r.vieleck(mit(1), um).vieleck(mit(0), hell).wo((a, b, c) => c === hell && (a - x > 1.6 && b > Y - 2 || b > Y + 7), dunkel);
    if (nr % 3 === 0) r.eck(x - 1, Y - 1, x + 1, Y + 1, '#ffffff'); else if (nr % 3 === 1) r.wo((a, b, c) => (c === hell || c === dunkel) && b > Y + 3 && b < Y + 4.4 && Math.abs(a - x) < 8, '#f4ecd6');
  };
  const fx = s => '<span class="fx">' + RL.formel(s).replace(/<\/?span[^>]*>/g, '') + '</span>', E = n => (n > 1 ? n + ' ' : '') + 'e^-';
  const teil = ab => ([l, re, n, wer], nr) => ({ ab, f: ab ? `${l} -> ${re} + ${E(n)}` : `${l} + ${E(n)} -> ${re}`, schild: ab ? fx(l) + fx('↓') + fx(re) + fx('+ ' + E(n)) : fx(l) + fx('+ ' + E(n)) + fx('↓') + fx(re), wer, n, male: kleid(nr * 5 + (ab ? 0 : 2)) });
  const teile = AB.map(teil(true)).concat(AUF.map(teil(false)));
  const gleichung = ab => ({
    aufgabe: 'Rubbel nur ' + (ab ? 'Oxidationen!' : 'Reduktionen!'),
    gesucht: ab ? 'Oxidationen' : 'Reduktionen',
    tipp: ab ? 'Oxidation: Elektronen **abgeben**. Dann stehen die {e^-} **hinter** dem Pfeil, wie Kleidung, die man weggibt.' : '**R**eduktion: **R**ein mit den Elektronen. Dann stehen die {e^-} **vor** dem Pfeil.',
    dinge: teile.map(({ f, schild, wer, n, male, ab: gibt }) => ({ f, schild, klasse: 'mitte zeilen stoff', male, gut: gibt === ab, text: `**{${f}}${gibt === ab ? ':** Stimmt! ' : '?** Nein. '}${wer} ${/^Zwei/.test(wer) ? (gibt ? 'geben' : 'nehmen') + ' zusammen' : gibt ? 'gibt' : 'nimmt'} ${viele(n)} ${gibt ? 'ab' : 'auf'}: ${gibt ? 'Oxidation' : 'Reduktion'}.` }))
  });

  // Wer gibt Elektronen (Reduktionsmittel), wer nimmt sie (Oxidationsmittel)?
  const GEBER = [['Li', 'Lithium', 'gibt sein 1 Außenelektron leicht ab'], ['Na', 'Natrium', 'gibt sein 1 Außenelektron leicht ab'], ['K', 'Kalium', 'gibt sein 1 Außenelektron leicht ab'], ['Mg', 'Magnesium', 'gibt 2 Elektronen ab'], ['Ca', 'Calcium', 'gibt 2 Elektronen ab'], ['Al', 'Aluminium', 'gibt 3 Elektronen ab'], ['Zn', 'Zink', 'gibt 2 Elektronen ab, zum Beispiel an {Cu^2+}'], ['Fe', 'Eisen', 'gibt Elektronen ab, zum Beispiel beim Rosten'], ['H2', 'Wasserstoff', 'gibt 2 Elektronen ab, so entsteht {2 H^+}'], ['I^-', 'Iodid', 'gibt leicht ein Elektron ab, so entsteht {I2}']];
  const NEHMER = [['F2', 'Fluor', 'nimmt 2 Elektronen auf: {2 F^-}'], ['Cl2', 'Chlor', 'nimmt 2 Elektronen auf: {2 Cl^-}'], ['Br2', 'Brom', 'nimmt 2 Elektronen auf: {2 Br^-}'], ['O2', 'Sauerstoff', 'nimmt 4 Elektronen auf: {2 O^2-}'], ['O3', 'Ozon', 'nimmt sehr leicht Elektronen auf'], ['Cu^2+', 'Das Kupfer-Ion', 'nimmt 2 Elektronen auf und wird zu Cu'], ['Ag^+', 'Das Silber-Ion', 'nimmt 1 Elektron auf und wird zu Ag'], ['Au^3+', 'Das Gold-Ion', 'nimmt 3 Elektronen auf und wird zu Au'], ['H^+', 'Das Wasserstoff-Ion', 'nimmt 1 Elektron auf, so entsteht {H2}'], ['Fe^3+', 'Das Eisen-Ion', 'hat schon 3 abgegeben und nimmt leicht eins zurück']];
  const mittel = gut => ([f, wer, grund], nr) => ({ f, schild: RL.formel(f), klasse: 'mitte stoff gross', male: kleid(nr * 7 + (gut ? 1 : 3)), gut, text: `**{${f}}${gut ? ':** Stimmt! ' : '?** Nein. '}${wer} ${grund}. ${gut ? 'So wird der andere Stoff reduziert.' : 'Das ist ein Oxidationsmittel.'}` });

  LOSE.redox = {
    titel: 'Secondhand',
    bild: 'secondhand',
    varianten: [gleichung(true), gleichung(false), {
      aufgabe: 'Rubbel nur Reduktionsmittel!',
      gesucht: 'Reduktionsmittel',
      tipp: 'Reduktionsmittel **geben** Elektronen ab, wie ein Spender. Unedle Metalle tun das gern. Chlor, Sauerstoff und edle Ionen nehmen.',
      dinge: GEBER.map(mittel(true)).concat(NEHMER.map(mittel(false)))
    }],
    plaetze: [[17, 49], [38.5, 49], [60, 49], [81.5, 49], [103, 49]],
    radius: [9.7, 28],
    rand: '#2f6b2c',
    feld: ['#b9d8e6', '#9dc2d4'],
    stil: { '--titel': '#ffd3e2', '--titel-tief': '#e0588f', '--titel-rand': '#8d2a55', '--titel-g': 13.2, '--titel-x': 35, '--titel-b': 80, '--titel-y': 93, '--aufgabe-y': 114, '--aufgabe-h': 11, '--aufgabe-g': 6.4, '--aufgabe-farbe': '#ffffff', '--aufgabe-schatten': '#33404f' },

    folie(r) {
      this.plaetze.forEach((_, i) => { const k = REGELN.kasten(this, i); r.im(...k, () => true, '#3f8038').im(...k, x => (Math.floor(x) % 5) < 2, '#4b9043').im(...k, x => Math.floor(x) % 5 === 4, '#336d2e').streuen(...k, (x, y) => (y - 58) / 50, '#2f6b2c'); });
    },

    zeichnen(r, zufall) {
      // Tapete mit Blättern
      r.eck(0, 0, 120, 160, '#a5cc98');
      for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const x = 6 + i * 14 + (j % 2) * 7, y = 6 + j * 11; [[-3, -3], [0, -5], [3, -3]].forEach(([a, b]) => r.linie([[x, y + 3], [x + a, y + b]], 1, '#8dba80')); }
      // Kleiderstange mit Ringen, Vorhang mit Zacken
      r.vieleck([[4, 14], [7, 14], [5, 90], [1.5, 90]], '#3d3f45').vieleck([[113, 14], [116, 14], [118.5, 90], [115, 90]], '#3d3f45');
      r.eck(5.6, 18, 114.4, 80, '#336d2e'); for (let x = 5; x < 115; x += 4) r.vieleck([[x, 80], [x + 4, 80], [x + 2, 84]], '#336d2e').eck(x + 1.5, 14, x + 2.5, 19, '#d8dde2');
      r.rund(1.5, 11, 118.5, 15.5, 2, '#2a2b30').rund(2.5, 11.6, 117.5, 13.4, 1, '#6b6e77');
      // Ladentheke: Plakat und Schallplatte
      r.eck(0, 87, 120, 160, '#77879a').eck(0, 87, 120, 88.4, '#a7b4c2').streuen(0, 88, 120, 128, (x, y) => (x - 30) / 260, '#94a3b4');
      r.vieleck([[0, 89], [27, 94], [24, 113], [0, 113]], '#f6f0d8').linie([[2, 93], [22, 97], [20, 110], [2, 111]], 1, '#e0588f'); for (let i = 0; i < 34; i++) r.punkt(Math.floor(2 + zufall() * 17), Math.floor(96 + zufall() * 13), ['#1b1c2a', '#4b9043', '#e0588f'][Math.floor(zufall() * 3)]);
      r.oval(19, 102, 15, 8.6, '#0d0d12').wo((x, y) => { const d = Math.hypot((x - 19) / 15, (y - 102) / 8.6); return d < .82 && d > .74 || d < .6 && d > .53; }, '#2b2b35').oval(19, 102, 5.4, 3, '#e0588f').oval(19, 102, 1.2, .9, '#0d0d12').linie([[27, 97], [30, 99]], 1, '#8d93a0').linie([[8, 105], [11, 107]], 1, '#8d93a0');
      r.eck(11, 127, 109, 156, '#33404f').eck(12, 128, 108, 155, '#e0588f').eck(14, 129.5, 106, 153.5, '#fff7f0');
    }
  };
})();
