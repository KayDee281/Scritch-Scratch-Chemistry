/* Los „Tresorknacker“ zum Thema Alkane (nach Vorlage „Bank Break“): runde Tresortür, sechs Schlösser im Kreis und das Handrad in der Mitte */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const STAMM = ['', 'Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex', 'Hept', 'Oct', 'Non', 'Dec'], N = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const f = (c, h) => 'C' + (c > 1 ? c : '') + 'H' + h, alkan = n => f(n, 2 * n + 2), rechnung = n => `2\u00a0·\u00a0${n}\u00a0+\u00a02\u00a0=\u00a0${2 * n + 2}`;
  const allein = (name, schild, gut, text, klein) => ({ f: name, schild, klasse: 'mitte' + (klein ? ' halb' : ' wuerfel'), gut, text });
  // Alkan oder nicht?
  const sorte = N.flatMap(n => [
    allein(alkan(n), RL.formel(alkan(n)), true, `**{${alkan(n)}}:** Stimmt! ${rechnung(n)} H, die Formel passt. Das ist ${STAMM[n]}an.`),
    allein(STAMM[n] + 'an', STAMM[n] + 'an', true, `**${STAMM[n]}an:** Stimmt! Die Endung -an zeigt das Alkan: ${n} C und nur Einfachbindungen.`, true)
  ]).concat([2, 3, 4, 5, 6, 7, 8].map(n => allein(f(n, 2 * n), RL.formel(f(n, 2 * n)), false, `**{${f(n, 2 * n)}}?** Nein. Ein Alkan mit ${n} C hat ${rechnung(n)} H. Hier fehlen 2.`)))
    .concat([2, 3, 4, 5].map(n => allein(f(n, 2 * n - 2), RL.formel(f(n, 2 * n - 2)), false, `**{${f(n, 2 * n - 2)}}?** Nein. Ein Alkan mit ${n} C hat ${rechnung(n)} H. Hier fehlen 4.`)))
    .concat([2, 3, 6, 8].map(n => allein(STAMM[n] + 'en', STAMM[n] + 'en', false, `**${STAMM[n]}en?** Nein. Die Endung -en bedeutet: Doppelbindung. Das Alkan heißt ${STAMM[n]}an.`, true)))
    .concat([2, 3, 6].map(n => allein(STAMM[n] + 'in', STAMM[n] + 'in', false, `**${STAMM[n]}in?** Nein. Die Endung -in bedeutet: Dreifachbindung. Das Alkan heißt ${STAMM[n]}an.`, true)))
    .concat([allein('CO2', RL.formel('CO2'), false, '**{CO2}?** Nein. Alkane bestehen nur aus C und H. {CO2} entsteht erst, wenn sie verbrennen.'), allein('NH3', RL.formel('NH3'), false, '**{NH3}?** Nein. Alkane bestehen nur aus C und H. Das ist Ammoniak.'), allein('H2O', RL.formel('H2O'), false, '**{H2O}?** Nein. Alkane bestehen nur aus C und H. Das ist Wasser.')]);

  // Passt der Name zur Formel oder zur Zahl der C-Atome?
  const ZAHL = ['', '1 C', '2 C', '3 C', '4 C', '5 C', '6 C', '7 C', '8 C', '9 C', '10 C'];
  const paar = (oben, name, gut, text) => ({ f: oben + ' ' + name, symbol: /^\d/.test(oben) ? oben : RL.formel(oben), name, klasse: 'beere', gut, text });
  const NEBEN = [0, 2, 3, 2, 5, 4, 7, 6, 9, 8, 9], ANDERS = [0, 3, 4, 4, 3, 6, 5, 8, 7, 10, 7];
  const paare = N.flatMap(n => [
    paar(alkan(n), STAMM[n] + 'an', true, `**{${alkan(n)}} ${STAMM[n]}an:** Stimmt! ${STAMM[n]}- heißt ${n} C, dazu ${rechnung(n)} H.`),
    paar(ZAHL[n], STAMM[n] + 'an', true, `**${STAMM[n]}an, ${n} C:** Stimmt! Die Formel ist {${alkan(n)}}.`),
    paar(alkan(NEBEN[n]), STAMM[n] + 'an', false, `**{${alkan(NEBEN[n])}} ${STAMM[n]}an?** Nein. ${NEBEN[n]} C sind ${STAMM[NEBEN[n]]}an. ${STAMM[n]}an ist {${alkan(n)}}.`),
    paar(ZAHL[ANDERS[n]], STAMM[n] + 'an', false, `**${STAMM[n]}an, ${ANDERS[n]} C?** Nein. ${STAMM[n]}an hat ${n} C. Mit ${ANDERS[n]} C heißt es ${STAMM[ANDERS[n]]}an.`)
  ]);

  const MX = 60, MY = 81, WEIT = 34, PLAETZE = [0, 60, 120, 180, 240, 300].map(g => [MX + WEIT * Math.cos(g * Math.PI / 180), MY + WEIT * Math.sin(g * Math.PI / 180)]).concat([[MX, MY]]);

  LOSE.alkane = {
    titel: 'Tresorknacker',
    bild: 'tresorknacker',
    varianten: [
      { aufgabe: 'Rubbel nur Alkane frei!', gesucht: 'Alkane', tipp: 'Alkane enden auf **-an** und bestehen nur aus C und H. Formel: doppelt so viele H wie C, **plus 2**.', dinge: sorte },
      { aufgabe: 'Rubbel nur richtige Paare frei!', gesucht: 'richtigen Paare', tipp: 'Zahl der C: Meth 1, Eth 2, Prop 3, But 4, Pent 5, Hex 6, Hept 7, Oct 8, Non 9, Dec 10.', dinge: paare }
    ],
    plaetze: PLAETZE,
    radius: 14,
    rand: '#2f3237',
    feld: ['#fff6d8', '#e8d6a0'],
    stil: { '--titel': '#fff3a0', '--titel-tief': '#3a2c14', '--titel-rand': '#3a2c14', '--titel-g': 14.8, '--titel-y': 4.5, '--aufgabe-y': 19, '--aufgabe-h': 10, '--aufgabe-g': 6.4, '--aufgabe-farbe': '#ffffff', '--aufgabe-schatten': '#2f3237' },

    folie(r) {
      PLAETZE.forEach(([x, y], i) => {
        const k = REGELN.kasten(this, i), d = (a, b) => Math.hypot(a - x, b - y);
        r.im(...k, () => true, '#8f949b').streuen(...k, (a, b) => .8 - Math.hypot(a - x + 5, b - y + 6) / 18, '#b4b9c0').im(...k, (a, b) => d(a, b) > 12, '#6c7178');
        if (i < 6) r.im(...k, (a, b) => d(a, b) < 5.4, '#6c7178').im(...k, (a, b) => d(a, b) < 4.4, '#a4a9b0').eck(x - 1, y - 2.5, x + 1, y + 2.5, '#2f3237').oval(x, y - 1.6, 1.8, 1.8, '#2f3237');
        else { r.im(...k, (a, b) => d(a, b) < 10 && d(a, b) > 7.6, '#4d5157'); [0, 60, 120].forEach(g => { const c = Math.cos(g * Math.PI / 180) * 9, s = Math.sin(g * Math.PI / 180) * 9; r.linie([[x - c, y - s], [x + c, y + s]], 2, '#4d5157'); }); r.oval(x, y, 3, 3, '#c9ced4'); }
      });
    },

    zeichnen(r) {
      r.eck(0, 0, 120, 160, '#5d6167').streuen(0, 0, 120, 160, (x, y) => .9 - (x + y) / 150, '#72777e').wo((x, y) => y > 6 && y < 154 && Math.floor(y) % 4 === 0 && (Math.floor(x * 7 + y * 3) % 23) < 6, '#686d74');
      // Tür: Ringe, Speichen und Bolzen
      const ring = (g, c) => r.oval(MX, MY, g, g * .98, c);
      ring(53, '#2f3237'); ring(52, '#878d95'); ring(50, '#4d5157'); ring(49, '#6f747b'); ring(47, '#7d838b');
      for (let g = 30; g < 390; g += 60) { const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180); r.linie([[MX + 16 * c, MY + 16 * s], [MX + 49 * c, MY + 48 * s]], 4, '#4d5157').linie([[MX + 16 * c, MY + 16 * s - .6], [MX + 49 * c, MY + 48 * s - .6]], 2, '#a4a9b0'); r.eck(MX + 49 * c - 3, MY + 47.5 * s - 3, MX + 49 * c + 3, MY + 47.5 * s + 3, '#2f3237').eck(MX + 49 * c - 2, MY + 47.5 * s - 2, MX + 49 * c + 2, MY + 47.5 * s + 2, '#b4b9c0'); }
      // Scharniere und Schrauben
      [58, 96].forEach(y => r.eck(0, y - 5, 8, y + 5, '#2f3237').eck(0, y - 4, 7, y + 4, '#878d95').eck(0, y - 4, 7, y - 3, '#b4b9c0'));
      [[8, 36], [112, 36], [8, 122], [112, 122]].forEach(([x, y]) => r.oval(x, y, 3, 3, '#2f3237').oval(x, y, 2.2, 2.2, '#a4a9b0').eck(x - 1.6, y - .5, x + 1.6, y + .5, '#4d5157'));
      r.eck(11, 129, 109, 156, '#2f3237').eck(12, 130, 108, 155, '#e8b83a').eck(14, 131.5, 106, 153.5, '#fffaf0');
    }
  };
})();
