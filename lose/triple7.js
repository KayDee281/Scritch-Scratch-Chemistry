/* Los „Triple 7“ zum Thema Protonen, Neutronen, Elektronen (nach Vorlage „Mega 777“) */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const TEILCHEN = { p: ['p⁺', 'Protonen'], n: ['n', 'Neutronen'], e: ['e⁻', 'Elektronen'] };
  const dinge = RL.elemente.flatMap(({ s, Z, A }) => {
    const N = A - Z, wert = { p: Z, n: N, e: Z };
    const grund = {
      p: `Unten steht die Protonenzahl: ${Z}.`,
      n: `Oben minus unten: ${A} − ${Z} = ${N} Neutronen.`,
      e: `Neutral: gleich viele e⁻ wie p⁺, also ${Z}.`
    };
    // Bei Fehlern: Was ist das für eine Zahl, und wie geht es richtig?
    const irrtum = {
      p: z => (z === A ? `${A} steht oben, das sind p⁺ und n zusammen. ` : `${N} sind die Neutronen (${A} − ${Z}). `) + `Protonen stehen unten: ${Z}.`,
      n: z => (z === A ? `${A} sind p⁺ und n zusammen. Zieh die Protonen ab: ` : `${Z} sind die Protonen. Neutronen: `) + `${A} − ${Z} = ${N}.`,
      e: z => (z === A ? `${A} steht oben, das sind p⁺ und n. ` : `${N} sind die Neutronen. `) + `Neutral heißt: gleich viele e⁻ wie p⁺, also ${Z}.`
    };
    const d = (t, zahl) => {
      const gut = zahl === wert[t], [kurz, lang] = TEILCHEN[t];
      return { f: `${s}-${A} ${zahl}${t}`, symbol: `<span class="nuklid"><i>${A}</i><i>${Z}</i></span>${s}`, name: `${zahl} ${kurz}`, klasse: 'gross', gut, text: `**${s}-${A}, ${zahl} ${zahl === 1 ? lang.slice(0, -2) : lang}${gut ? ':** Stimmt! ' : '?** Nein. '}${gut ? grund[t] : irrtum[t](zahl)}` };
    };
    // Falsche Zahlen sind immer echte Verwechslungen: Massenzahl statt Anzahl, Neutronen statt Protonen
    return ['p', 'n', 'e'].flatMap(t => [d(t, wert[t]), ...[...new Set([A, t === 'n' ? Z : N])].filter(z => z !== wert[t] && z > 0).map(z => d(t, z))]);
  });

  LOSE.teilchen = {
    titel: 'Triple 7',
    bild: 'triple7',
    aufgabe: 'Rubbel nur, was stimmt!',
    gesucht: 'richtigen Angaben',
    tipp: 'Oben: p⁺ **und** n zusammen. Unten: nur p⁺. Neutrales Atom: gleich viele e⁻ wie p⁺.',
    plaetze: [[17, 84], [48, 84], [79, 84], [17, 113], [48, 113], [79, 113]],
    radius: 13,
    rand: '#7a4a08',
    bonus: true,
    stil: { '--titel': '#ffe27a', '--titel-tief': '#c9810f', '--titel-rand': '#5b0d12', '--titel-g': 17, '--titel-y': 5, '--aufgabe-y': 57, '--aufgabe-h': 8, '--aufgabe-g': 6.4, '--bonus-x': 104.5, '--bonus-y': 98, '--bonus-farbe': '#5b3606' },
    dinge,

    zeichnen(r, zufall) {
      r.eck(0, 0, 120, 160, '#e9b43a').eck(1, 1, 119, 159, '#f6d06a').eck(4, 5, 116, 155, '#8a5a10').eck(5, 6, 115, 154, '#b3151f');
      r.wo((x, y, c) => c === '#b3151f' && Math.floor(Math.atan2(y - 40, x - 60) / 6.283 * 28 + 28) % 2 === 0, '#c9222c');
      const stern = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].forEach(([a, b]) => r.punkt(x + a, y + b, a || b ? '#ffd84a' : '#ffffff'));
      [[11, 12], [109, 13], [30, 27], [92, 28], [10, 50], [110, 49], [47, 24], [76, 52]].forEach(p => stern(...p));

      // Drei goldene Siebenen
      const sieben = (x, y, d, farbe) => { const p = [[0, 0], [17, 0], [17, 5], [10, 24], [3, 24], [10, 7], [5, 7], [4, 10], [0, 10]]; for (let a = -d; a <= d; a += d || 1) for (let b = -d; b <= d; b += d || 1) r.vieleck(p.map(q => [q[0] + x + a, q[1] + y + b]), farbe); };
      [30, 51, 72].forEach(x => { sieben(x + 1, 29, 1.4, '#5b0d12'); sieben(x, 28, 1, '#fff0b0'); sieben(x, 28, 0, '#f2b52c'); });
      r.wo((x, y, c) => c === '#f2b52c' && y < 36, '#ffd95c').wo((x, y, c) => c === '#f2b52c' && y > 45, '#d18a17');

      // Würfel, Münze, Hufeisen
      const wuerfel = (x, y) => { r.rund(x - 1, y - 1, x + 11, y + 11, 2, '#3a0a0e').rund(x, y, x + 10, y + 10, 1.5, '#f7f2e6').eck(x, y + 8, x + 10, y + 10, '#d5cbb8'); [[2, 2], [7, 2], [4.5, 4.5], [2, 7], [7, 7]].forEach(([a, b]) => r.eck(x + a - .5, y + b - .5, x + a + 1.5, y + b + 1.5, '#2b1a1a')); };
      wuerfel(97, 32); wuerfel(101, 43);
      r.oval(17, 45, 6, 6, '#5b3606').oval(17, 45, 5, 5, '#e9a820').oval(17, 45, 3.4, 3.4, '#ffd84a').eck(15.5, 42.5, 16.5, 46.5, '#fff6c2');
      r.wo((x, y) => { const d = Math.hypot(x - 18, y - 30); return d < 7.4 && d > 2.2 && !(y > 32 && Math.abs(x - 18) < 2.4); }, '#5b3606').wo((x, y) => { const d = Math.hypot(x - 18, y - 30); return d < 6.4 && d > 3.2 && !(y > 31 && Math.abs(x - 18) < 3.4); }, '#f2b52c');

      // Blaues Feld mit Goldrand
      r.rund(3, 66, 117, 128, 3, '#5b3606').rund(4, 67, 116, 127.5, 3, '#f2c14a').rund(5.5, 68.5, 114.5, 126.5, 2, '#17306e');
      for (let i = 0; i < 50; i++) r.punkt(Math.floor(7 + zufall() * 86), Math.floor(70 + zufall() * 55), '#2a4a96');
      this.plaetze.forEach(([x, y]) => { r.oval(x, y, 14.4, 14.4, '#e9b43a'); });
      r.eck(94.5, 74, 113.5, 122, '#5b3606').eck(95.5, 75, 112.5, 121, '#e9b43a');
      for (let i = 0; i < 170; i++) r.punkt(Math.floor(96 + zufall() * 16), Math.floor(75 + zufall() * 45), ['#ffe27a', '#d1941f', '#fff3bd'][Math.floor(zufall() * 3)]);
      r.eck(95.5, 88, 112.5, 109, '#ffe9a6');
      r.eck(11, 129, 109, 155, '#5b3606').eck(12, 129.5, 108, 154, '#f2c14a').eck(14, 130, 106, 153, '#fff7df');
    }
  };
})();
