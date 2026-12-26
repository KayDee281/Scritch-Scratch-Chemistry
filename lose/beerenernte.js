/* Los „Beerenernte“ zum Thema Molekül-Ionen (nach Vorlage „Berry Picking“): sieben Beeren im Busch */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  // [Formel, Name, Zahl der Minus- oder Plusladungen als Text]
  const NAMEN = { 'NH4^+': 'Ammonium', 'OH^-': 'Hydroxid', 'NO3^-': 'Nitrat', 'CO3^2-': 'Carbonat', 'SO4^2-': 'Sulfat', 'PO4^3-': 'Phosphat', 'S^2-': 'Sulfid', 'N^3-': 'Nitrid', 'O^2-': 'Oxid', 'Cl^-': 'Chlorid' };
  const formelVon = n => Object.keys(NAMEN).find(f => NAMEN[f] === n), ladung = n => { const q = formelVon(n).split('^')[1]; return q.length === 1 ? '1' + q : q; }, schoen = q => q.replace('-', '−');
  const MERK = { Ammonium: 'das einzige mit Plus', Hydroxid: 'aus O und H', Nitrat: '-at heißt: mit Sauerstoff', Carbonat: 'steckt im Kalk', Sulfat: '-at heißt: mit Sauerstoff', Phosphat: 'steckt in Knochen und Dünger', Sulfid: '-id heißt hier: nur Schwefel', Nitrid: '-id heißt hier: nur Stickstoff', Oxid: 'nur Sauerstoff', Chlorid: 'nur Chlor' };
  const paar = (oben, name, gut, text) => ({ f: oben + ' ' + name, symbol: /^\d/.test(oben) ? schoen(oben) : RL.formel(oben), name, klasse: 'beere', gut, text });
  const paare = Object.entries(NAMEN).map(([f, n]) => paar(f, n, true, `**{${f}} ${n}:** Stimmt! Merkhilfe: ${MERK[n]}.`))
    .concat(['Ammonium', 'Hydroxid', 'Nitrat', 'Carbonat', 'Sulfat', 'Phosphat'].map(n => paar(ladung(n), n, true, `**${n}, ${schoen(ladung(n))}:** Stimmt! Die Formel ist {${formelVon(n)}}.`)))
    .concat([['SO4^2-', 'Sulfid'], ['S^2-', 'Sulfat'], ['NO3^-', 'Nitrid'], ['N^3-', 'Nitrat'], ['NH4^-', 'Ammonium'], ['OH^+', 'Hydroxid'], ['OH^-', 'Oxid'], ['O^2-', 'Hydroxid'], ['SO4^-', 'Sulfat'], ['CO3^-', 'Carbonat'], ['PO4^2-', 'Phosphat'], ['NO3^2-', 'Nitrat'], ['CO3^2-', 'Phosphat'], ['PO4^3-', 'Sulfat'], ['NO3^-', 'Carbonat'], ['SO4^2-', 'Nitrat']].map(([f, n]) => {
      const echt = NAMEN[f]; return paar(f, n, false, `**{${f}} ${n}?** Nein. ` + (echt ? `Das ist ${echt}. ${n} ist {${formelVon(n)}}.` : `Die Ladung stimmt nicht. ${n} ist {${formelVon(n)}}.`));
    }))
    .concat([['1-', 'Ammonium'], ['1+', 'Hydroxid'], ['2-', 'Nitrat'], ['1-', 'Carbonat'], ['1-', 'Sulfat'], ['2-', 'Phosphat']].map(([q, n]) => paar(q, n, false, `**${n}, ${schoen(q)}?** Nein. ${n} trägt ${schoen(ladung(n))}: {${formelVon(n)}}.`)));

  // Salze: [Metall-Ion oder NH4, Ladung, Molekül-Ion, Ladung] und typische Fehler
  const KATION = { Li: 1, Na: 1, K: 1, NH4: 1, Mg: 2, Ca: 2, Ba: 2, Al: 3 }, ANION = { OH: 1, NO3: 1, CO3: 2, SO4: 2, PO4: 3, Cl: 1 };
  const mal = (t, n) => n === 1 ? t : /^(NH4|OH|NO3|CO3|SO4|PO4)$/.test(t) ? `(${t})${n}` : t + n;
  const ggt = (a, b) => b ? ggt(b, a % b) : a, zahlen = (k, a) => { const p = KATION[k], m = ANION[a], g = ggt(p, m); return [m / g, p / g]; };
  const richtig = (k, a) => { const [x, y] = zahlen(k, a); return mal(k, x) + mal(a, y); };
  const ion = (t, q, plus) => `${t}^${(q > 1 ? q : '') + (plus ? '+' : '-')}`, rechne = (k, a, x, y) => `{${(x > 1 ? x + ' ' : '') + ion(k, KATION[k], true)}} (${x * KATION[k]}+) und {${(y > 1 ? y + ' ' : '') + ion(a, ANION[a])}} (${y * ANION[a]}−)`;
  const schild = f => { const n = f.replace(/[()]/g, '').length + (f.includes('(') ? 1 : 0); return { schild: RL.formel(f), klasse: 'mitte' + (n > 6 || f.includes('(') ? ' klein' : n > 4 ? ' halb' : ' wuerfel') }; };
  const salze = [['Na', 'OH'], ['K', 'OH'], ['Mg', 'OH'], ['Ca', 'OH'], ['Al', 'OH'], ['Na', 'NO3'], ['K', 'NO3'], ['Mg', 'NO3'], ['Ca', 'NO3'], ['Al', 'NO3'], ['Na', 'CO3'], ['K', 'CO3'], ['Mg', 'CO3'], ['Ca', 'CO3'], ['Na', 'SO4'], ['K', 'SO4'], ['Ca', 'SO4'], ['Ba', 'SO4'], ['Al', 'SO4'], ['Na', 'PO4'], ['Al', 'PO4'], ['Ca', 'PO4'], ['NH4', 'Cl'], ['NH4', 'NO3'], ['NH4', 'SO4'], ['NH4', 'CO3']]
    .map(([k, a]) => { const f = richtig(k, a); return { f, ...schild(f), gut: true, text: `**{${f}}:** Stimmt! ${rechne(k, a, ...zahlen(k, a))} gleichen sich aus.` }; })
    .concat([['Na', 'OH', 1, 2], ['Mg', 'OH', 1, 1], ['Ca', 'OH', 1, 1], ['Al', 'OH', 1, 1], ['Na', 'NO3', 1, 2], ['Ca', 'NO3', 1, 1], ['Mg', 'NO3', 2, 1], ['Al', 'NO3', 1, 2], ['Na', 'CO3', 1, 1], ['K', 'CO3', 1, 1], ['Ca', 'CO3', 1, 2], ['Na', 'SO4', 1, 1], ['K', 'SO4', 1, 2], ['Al', 'SO4', 1, 1], ['Al', 'SO4', 3, 2], ['Na', 'PO4', 1, 1], ['Ca', 'PO4', 1, 1], ['Mg', 'PO4', 1, 2], ['NH4', 'SO4', 1, 1], ['NH4', 'Cl', 1, 2], ['NH4', 'CO3', 1, 1]]
      .map(([k, a, x, y]) => { const f = mal(k, x) + mal(a, y); return { f, ...schild(f), gut: false, text: `**{${f}}?** Nein. ${rechne(k, a, x, y)} passt nicht. Richtig: {${richtig(k, a)}}.` }; }))
    .concat([['CaOH2', 'Ca', 'OH'], ['MgOH2', 'Mg', 'OH'], ['AlOH3', 'Al', 'OH']].map(([f, k, a]) => ({ f, ...schild(f), gut: false, text: `**{${f}}?** Nein, hier fehlt die Klammer. So zählt die Zahl nur das H. Richtig: {${richtig(k, a)}}.` })));

  const BUNT = [['#3f5fc4', '#6f8cea', '#26408f'], ['#cf2b4c', '#ef6a80', '#8f1530'], ['#7b3fa8', '#a873d2', '#522477'], ['#e06a1f', '#f79a55', '#9c420c'], ['#cf2b4c', '#ef6a80', '#8f1530'], ['#3f5fc4', '#6f8cea', '#26408f'], ['#7b3fa8', '#a873d2', '#522477']];
  const farben = ['#5b74e8', '#e23a48', '#e23a48', '#5b74e8', '#e23a48'];

  LOSE.molekuelionen = {
    titel: 'Beerenernte',
    titelHtml: [...'Beeren'].map((b, i) => `<span style="color:${farben[i % 5]}">${b}</span>`).join('') + 'ernte',
    bild: 'beerenernte',
    varianten: [
      { aufgabe: 'Rubbel nur richtige Paare frei!', gesucht: 'richtigen Paare', tipp: '**-at** heißt: Sauerstoff ist dabei. **-id** ist meist nur ein Atom. Nur Ammonium ist positiv: {NH4^+}.', dinge: paare },
      { aufgabe: 'Rubbel nur richtige Salzformeln!', gesucht: 'richtigen Formeln', tipp: 'Gleiche die Ladungen aus. Brauchst du ein Molekül-Ion mehrmals, kommt es in Klammern: {Ca(OH)2}.', dinge: salze }
    ],
    plaetze: [[41, 53], [79, 53], [22, 82], [60, 82], [98, 82], [41, 111], [79, 111]],
    radius: 14,
    rand: '#0b3a14',
    feld: ['#fdf3dc', '#e6d3ae'],
    stil: { '--titel': '#8fe04a', '--titel-tief': '#0e3d17', '--titel-rand': '#0e3d17', '--titel-g': 17.2, '--titel-y': 5, '--aufgabe-y': 24, '--aufgabe-h': 11, '--aufgabe-g': 6.4, '--aufgabe-farbe': '#ffffff', '--aufgabe-schatten': '#0e3d17' },

    folie(r) {
      this.plaetze.forEach(([x, y], i) => {
        const k = REGELN.kasten(this, i), [mitte, hell, tief] = BUNT[i]; r.im(...k, () => true, tief);
        // Brombeer-Muster aus kleinen Kugeln
        for (let j = -3; j <= 3; j++) for (let n = -3; n <= 3; n++) { const X = x + n * 6 + (j % 2 ? 3 : 0), Y = y + j * 5; if (Math.hypot(X - x, Y - y) < 12.5) r.oval(X, Y, 3.2, 3, mitte).oval(X - .8, Y - .8, 1.2, 1.1, hell); }
        r.vieleck([[x, y - 8], [x - 7, y - 14.5], [x - 2, y - 13], [x, y - 16], [x + 2, y - 13], [x + 7, y - 14.5]], '#6cc24a');
      });
    },

    zeichnen(r, zufall) {
      r.eck(0, 0, 120, 160, '#4ea6e6').streuen(0, 0, 120, 60, (x, y) => .8 - y / 40, '#2f7fcb').streuen(0, 20, 120, 70, (x, y) => (y - 20) / 60, '#8fd0f5');
      r.eck(0, 118, 120, 160, '#4a2f1e').streuen(0, 118, 120, 160, (x, y) => (y - 120) / 50, '#33200f');
      [[20, 128, 4, 140], [40, 128, 30, 158], [80, 128, 92, 158], [102, 128, 116, 142], [60, 128, 60, 158]].forEach(([a, b, c, d]) => r.linie([[a, b], [(a + c) / 2 + 3, (b + d) / 2], [c, d]], 1.6, '#7a4a2a'));
      // Busch aus Kugeln
      const busch = [[26, 64, 22], [44, 55, 19], [76, 55, 19], [96, 66, 22], [20, 88, 20], [100, 90, 20], [60, 80, 40], [30, 108, 20], [60, 112, 22], [90, 108, 20]];
      busch.forEach(([x, y, g]) => r.oval(x, y, g + 1, g + 1, '#0b3a14')); busch.forEach(([x, y, g]) => r.oval(x, y, g, g, '#14641f')); busch.forEach(([x, y, g]) => r.oval(x - 2, y - 3, g - 5, g - 5, '#1b7428'));
      for (let i = 0; i < 60; i++) { const x = 8 + zufall() * 104, y = 40 + zufall() * 84; if (r.f[Math.floor(y) * 120 + Math.floor(x)] !== '#1b7428') continue; r.linie([[x, y], [x + 2, y - 2]], 1, '#2f9438').punkt(Math.floor(x + 1), Math.floor(y), '#2f9438'); }
      this.plaetze.forEach(([x, y]) => r.vieleck([[x - 3, y - 14], [x - 10, y - 17], [x - 5, y - 11]], '#6cc24a').vieleck([[x + 3, y - 14], [x + 10, y - 17], [x + 5, y - 11]], '#6cc24a'));
      r.rund(11, 127, 109, 156, 2, '#0b3a14').rund(12, 128, 108, 155, 2, '#6cc24a').eck(14, 129.5, 106, 153.5, '#fdf9ec');
    }
  };
})();
