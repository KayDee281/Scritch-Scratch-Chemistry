/* Los „Chemie Profi“ zum Thema Formalladung (nach der gleichnamigen Vorlage des Nutzers): sieben Münzfelder auf Blaugrün */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const VE = { H: 1, B: 3, Al: 3, C: 4, Si: 4, N: 5, P: 5, O: 6, S: 6, F: 7, Cl: 7, Br: 7, I: 7 };
  // [Atom, was links, oben, rechts, unten sitzt ('f' = freies Paar), wo es das gibt]
  const ATOME = [
    ['N', [1, 1, 1, 1], 'im Ammonium-Ion {NH4^+}'], ['N', [1, 2, 1, 0], 'im Nitrat-Ion {NO3^-}'], ['N', [2, 0, 2, 0], 'in der Mitte von Lachgas {N2O}'], ['N', [3, 0, 1, 0], 'in der Mitte von Lachgas {N2O}'], ['O', [1, 'f', 1, 1], 'im {H3O^+}'], ['O', [3, 0, 'f', 0], 'im Kohlenstoffmonooxid {CO}'], ['O', [2, 'f', 1, 0], 'in einer Grenzformel von Ozon {O3}'], ['S', [2, 'f', 1, 0], 'in einer Grenzformel von {SO2}'], ['S', [1, 'f', 1, 1], 'im {H3S^+}'], ['P', [1, 1, 1, 1], 'im {PH4^+}'],
    ['N', [1, 'f', 1, 1], 'im Ammoniak {NH3}'], ['N', [3, 0, 'f', 0], 'im Stickstoff {N2}'], ['N', [2, 'f', 1, 0], 'im Nitrit-Ion {NO2^-}'], ['O', [1, 'f', 1, 'f'], 'im Wasser {H2O}'], ['O', [2, 'f', 0, 'f'], 'im {CO2}'], ['C', [1, 1, 1, 1], 'im Methan {CH4}'], ['C', [1, 2, 1, 0], 'im Ethen {C2H4}'], ['C', [2, 0, 2, 0], 'im {CO2}'], ['C', [1, 0, 3, 0], 'im Ethin {C2H2}'], ['S', [1, 'f', 1, 'f'], 'im {H2S}'], ['P', [1, 'f', 1, 1], 'im {PH3}'], ['Si', [1, 1, 1, 1], 'im {SiH4}'], ['F', [1, 'f', 'f', 'f'], 'im {HF}'], ['Cl', [1, 'f', 'f', 'f'], 'im {HCl}'], ['Br', [1, 'f', 'f', 'f'], 'im {HBr}'],
    ['O', [1, 'f', 'f', 'f'], 'im Hydroxid-Ion {OH^-}'], ['S', [1, 'f', 'f', 'f'], 'im {HS^-}'], ['N', [1, 'f', 1, 'f'], 'im {NH2^-}'], ['N', [2, 'f', 0, 'f'], 'am Rand von Lachgas {N2O}'], ['C', [3, 0, 'f', 0], 'im Kohlenstoffmonooxid {CO}'], ['C', [1, 'f', 1, 1], 'im {CH3^-}'], ['B', [1, 1, 1, 1], 'im {BF4^-}'], ['Al', [1, 1, 1, 1], 'im {AlCl4^-}'], ['F', ['f', 'f', 'f', 'f'], 'als Fluorid {F^-}'], ['Cl', ['f', 'f', 'f', 'f'], 'als Chlorid {Cl^-}'], ['Br', ['f', 'f', 'f', 'f'], 'als Bromid {Br^-}'], ['I', ['f', 'f', 'f', 'f'], 'als Iodid {I^-}']
  ];
  const vz = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';
  const variante = ziel => ({
    aufgabe: `Rubbel nur Formalladung ${vz(ziel)}!`,
    gesucht: `Atome mit Formalladung ${vz(ziel)}`,
    tipp: 'Hauptgruppe **minus** freie Elektronen **minus** schwarze Striche. Jeder blaue Strich zählt **2** freie Elektronen.',
    dinge: ATOME.map(([s, seiten, wo]) => {
      const frei = 2 * seiten.filter(x => x === 'f').length, striche = seiten.reduce((n, x) => n + (x === 'f' ? 0 : x), 0), q = VE[s] - frei - striche, gut = q === ziel;
      return { f: s + ' ' + seiten.join(''), schild: RL.B.lewisAtom(s, seiten), klasse: 'mitte lewis', gut, ladung: q, text: `**${s} mit ${frei} freien e⁻ und ${striche === 1 ? '1 Strich' : striche + ' Strichen'}${gut ? ':** Stimmt! ' : '?** Nein. '}${VE[s]} − (${frei} + ${striche}) = **${vz(q)}**. So ${wo}.` };
    })
  });

  LOSE.formalladung = {
    titel: 'Chemie Profi',
    bild: 'chemieprofi',
    varianten: [variante(1), variante(0), variante(-1)],
    plaetze: [[17, 62], [45.7, 62], [74.3, 62], [103, 62], [31.3, 92], [60, 92], [88.7, 92]],
    radius: 13.2,
    rand: '#16294a',
    feld: ['#e4f4ea', '#bfdcc9'],
    stil: { '--titel': '#8bea4c', '--titel-tief': '#ffd93a', '--titel-rand': '#14213c', '--titel-g': 18, '--titel-y': 15, '--titel-dreh': '-4deg', '--aufgabe-y': 112.5, '--aufgabe-h': 11, '--aufgabe-g': 6.1, '--aufgabe-farbe': '#2b1a10', '--aufgabe-schatten': '#ffe89a' },

    folie(r) {
      this.plaetze.forEach(([x, y], i) => {
        const k = REGELN.kasten(this, i); r.im(...k, () => true, '#8db39a').streuen(...k, (a, b) => { const d = Math.abs(a - x + b - y + 4); return 1.3 - d / 9; }, '#cfe8d6').im(...k, (a, b) => { const d = Math.hypot(a - x, b - y); return d < 11.4 && d > 10.5; }, '#55806a');
        r.linie([[x - 5, y - 6], [x - 5, y - 2]], 1, '#ffffff').linie([[x - 7, y - 4], [x - 3, y - 4]], 1, '#ffffff');
      });
    },

    zeichnen(r, zufall) {
      r.eck(0, 0, 120, 160, '#15375f').streuen(0, 0, 120, 160, (x, y) => 1.15 - Math.hypot((x - 60) / 62, (y - 76) / 62), '#17727a').streuen(0, 0, 120, 160, (x, y) => .7 - Math.hypot((x - 60) / 50, (y - 76) / 40), '#1d8a86');
      for (let i = 0; i < 46; i++) r.punkt(Math.floor(zufall() * 120), Math.floor(8 + zufall() * 118), ['#4fd6a0', '#ffe27a', '#2aa59c'][i % 3]);
      const stern = (x, y, g, c) => r.linie([[x - g, y], [x + g, y]], 1, c).linie([[x, y - g], [x, y + g]], 1, c).eck(x - 1, y - 1, x + 2, y + 2, c).punkt(x, y, '#ffffff');
      stern(9, 24, 4, '#ffe27a'); stern(111, 13, 4, '#ffe27a'); stern(60, 47, 3, '#7ff0a0'); stern(31, 46, 2, '#ffe27a'); stern(90, 46, 2, '#ffe27a'); stern(12, 118, 3, '#4fd6a0'); stern(113, 112, 3, '#ffe27a');
      const blase = (x, y, g) => r.wo((a, b) => { const d = Math.hypot(a - x, b - y); return d < g && d > g - 1.1; }, '#4fd6a0').punkt(Math.floor(x - g * .4), Math.floor(y - g * .4), '#d9fff0');
      blase(48, 10, 3.4); blase(9, 84, 4); blase(111, 84, 3.4); blase(107, 92, 2.2);
      const molekuel = (x, y) => [[0, -6], [-6, 4], [6, 4]].forEach(([a, b]) => r.linie([[x, y], [x + a, y + b]], 1, '#4fd6a0')) || [[0, -6, 2], [-6, 4, 2], [6, 4, 2], [0, 0, 2.6]].forEach(([a, b, g]) => r.oval(x + a, y + b, g, g, a || b ? '#4fd6a0' : '#3f8fd0'));
      molekuel(10, 100); molekuel(112, 38);
      this.plaetze.forEach(([x, y]) => r.oval(x + 1, y + 2, 14.8, 14.8, '#102544'));
      // Goldenes Schild für die Aufgabe
      r.rund(12, 111, 108, 125.4, 2.5, '#7a4a08').rund(13, 112, 107, 124.4, 2, '#f7c42e').eck(15, 112.6, 105, 114, '#ffe89a').eck(14, 121.6, 106, 123.4, '#dba017');
      r.rund(11, 128, 109, 156, 2, '#102544').rund(12, 129, 108, 155, 2, '#4fd6a0').eck(14, 130.5, 106, 153.5, '#f4fff8');
    }
  };
})();
