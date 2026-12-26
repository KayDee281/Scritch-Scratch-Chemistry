/* Los „Goldriegel“ zum Thema Moleküle benennen (nach Vorlage „Final Chance“): gelbes Bonbonpapier, darin fünf Stücke eines Riegels */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  // [Formel, richtiger Name, falsche Namen mit Grund]
  const Z = 'Die Zahlwörter fehlen.', S = 'Das ist ein Salz, da nennt man keine Zahlwörter.';
  const NAMEN = [
    ['CO', 'Kohlenstoffmonooxid', ['Kohlenstoffdioxid', 'Nur ein O: mono.']], ['CO2', 'Kohlenstoffdioxid', ['Kohlenstoffoxid', 'Zwei O: di.']], ['SO2', 'Schwefeldioxid', ['Schwefeltrioxid', 'Zwei O: di, nicht tri.']], ['SO3', 'Schwefeltrioxid', ['Trischwefeloxid', 'Die 3 gehört zum O.']], ['NO', 'Stickstoffmonooxid', ['Stickstoffdioxid', 'Nur ein O: mono.']], ['NO2', 'Stickstoffdioxid', ['Distickstoffoxid', 'Die 2 gehört zum O.']],
    ['N2O', 'Distickstoffmonooxid', ['Stickstoffdioxid', 'Die 2 gehört zum N.']], ['N2O3', 'Distickstofftrioxid', ['Stickstofftrioxid', 'Zwei N: Es fehlt das di.']], ['N2O4', 'Distickstofftetraoxid', ['Stickstofftetraoxid', 'Zwei N: Es fehlt das di.']], ['N2O5', 'Distickstoffpentaoxid', ['Distickstoffhexaoxid', 'Fünf O: penta.']], ['P2O5', 'Diphosphorpentaoxid', ['Diphosphortetraoxid', 'Fünf O: penta.']], ['P4O10', 'Tetraphosphordecaoxid', ['Pentaphosphordecaoxid', 'Vier P: tetra.']],
    ['PCl3', 'Phosphortrichlorid', ['Phosphorchlorid', Z]], ['PCl5', 'Phosphorpentachlorid', ['Phosphortetrachlorid', 'Fünf Cl: penta.']], ['CCl4', 'Kohlenstofftetrachlorid', ['Kohlenstofftrichlorid', 'Vier Cl: tetra.']], ['SF6', 'Schwefelhexafluorid', ['Schwefelheptafluorid', 'Sechs F: hexa.']], ['SF4', 'Schwefeltetrafluorid', ['Schwefelhexafluorid', 'Vier F: tetra.']], ['SCl2', 'Schwefeldichlorid', ['Dischwefelchlorid', 'Die 2 gehört zum Cl.']], ['NF3', 'Stickstofftrifluorid', ['Stickstofffluorid', Z]], ['BF3', 'Bortrifluorid', ['Bordifluorid', 'Drei F: tri.']], ['NCl3', 'Stickstofftrichlorid', ['Tristickstoffchlorid', 'Die 3 gehört zum Cl.']], ['CS2', 'Kohlenstoffdisulfid', ['Kohlenstoffdisulfat', 'Endung -id: nur Schwefel.']], ['Cl2O7', 'Dichlorheptaoxid', ['Dichlorhexaoxid', 'Sieben O: hepta.']], ['SiCl4', 'Siliciumtetrachlorid', ['Siliciumchlorid', Z]],
    ['H2O', 'Wasser', ['Wasserstoffperoxid', 'Das ist {H2O2}.']], ['NH3', 'Ammoniak', ['Ammonium', 'Ammonium ist das Ion {NH4^+}.']], ['CH4', 'Methan', ['Ethan', 'Ethan hat zwei C: {C2H6}.']], ['O3', 'Ozon', ['Sauerstoff', 'Sauerstoff aus der Luft ist {O2}.']], ['H2O2', 'Wasserstoffperoxid', ['Wasser', 'Wasser ist {H2O}.']], ['HCl', 'Chlorwasserstoff', ['Chlor', 'Chlor ist {Cl2}.']],
    ['CaCl2', 'Calciumchlorid', ['Calciumdichlorid', S]], ['Al2O3', 'Aluminiumoxid', ['Dialuminiumtrioxid', S]], ['MgF2', 'Magnesiumfluorid', ['Magnesiumdifluorid', S]], ['Na2O', 'Natriumoxid', ['Dinatriummonooxid', S]]
  ];
  const WORT = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', '', '', 'deca'], SALZ = ['CaCl2', 'Al2O3', 'MgF2', 'Na2O'], ALT = ['H2O', 'NH3', 'CH4', 'O3', 'H2O2', 'HCl'];
  const warum = f => {
    if (SALZ.includes(f)) return 'Ein Salz: Die Anzahl folgt aus den Ladungen, also ohne Zahlwort.';
    if (ALT.includes(f)) return 'Den Namen benutzt jeder, den musst du dir merken.';
    const [[a, n], [b, m]] = Object.entries(RL.atome(f)); return `${n > 1 ? `${n} ${a}: ${WORT[n]}, ` : ''}${m} ${b}: ${WORT[m]}.${f === 'P2O5' ? ' Die echten Moleküle sind doppelt so groß: {P4O10}.' : ''}`;
  };
  const ding = (f, name, gut, text) => ({ f: f + ' ' + name, schild: `<b>${RL.formel(f)}</b><span>${name}</span>`, klasse: 'riegel', gut, text });
  const dinge = NAMEN.flatMap(([f, name, [falsch, grund]]) => [ding(f, name, true, `**{${f}} ${name}:** Stimmt! ${warum(f)}`), ding(f, falsch, false, `**{${f}} ${falsch}?** Nein. ${grund} Richtig: ${name}.`)]);

  LOSE.namen = {
    titel: 'Goldriegel',
    bild: 'goldriegel',
    aufgabe: 'Rubbel nur richtige Namen frei!',
    gesucht: 'richtigen Namen',
    tipp: '1 mono, 2 di, 3 tri, 4 tetra, 5 penta, 6 hexa, 7 hepta, 10 deca. Beim ersten Element fällt mono weg. **Salze** haben keine Zahlwörter.',
    plaetze: [[60, 52], [60, 68], [60, 84], [60, 100], [60, 116]],
    radius: [43, 7],
    rand: '#8a5a06',
    feld: ['#fff8df', '#ecd9a2'],
    stil: { '--titel': '#ffffff', '--titel-tief': '#ffe98a', '--titel-rand': '#a86c04', '--titel-g': 20, '--titel-y': 8, '--aufgabe-y': 31, '--aufgabe-h': 11, '--aufgabe-g': 6, '--aufgabe-farbe': '#6d4303', '--aufgabe-schatten': '#fff0a8' },
    dinge,

    folie(r) {
      this.plaetze.forEach(([x, y], i) => {
        const k = REGELN.kasten(this, i); r.im(...k, () => true, '#c99712').im(...k, (a, b) => Math.max(Math.abs(a - x) - 41, Math.abs(b - y) - 5) < 0, '#dcab1e').im(...k, (a, b) => (a + b * .8) % 30 < 5 && Math.abs(b - y) < 5 && Math.abs(a - x) < 41, '#f1ca4c');
        r.eck(k[0], k[1], k[2], k[1] + 1, '#ffe27a').eck(k[0], k[3] - 1, k[2], k[3], '#94690a');
      });
    },

    zeichnen(r) {
      r.eck(0, 0, 120, 160, '#ffd21a').streuen(0, 0, 120, 160, (x, y) => (y - 30) / 190, '#f2ba0c');
      // Gedrehte Enden links und rechts
      const falte = (x0, x1, dunkel) => { for (let i = 0; i < 9; i++) r.vieleck([[x0, 4 + i * 18], [x1, 10 + i * 18], [x1, 15 + i * 18], [x0, 12 + i * 18]], dunkel); };
      r.eck(0, 0, 13, 160, '#f7c40e').eck(107, 0, 120, 160, '#f7c40e'); falte(0, 13, '#dfa508'); falte(120, 107, '#dfa508');
      r.linie([[13, 0], [13, 160]], 1, '#b97f04').linie([[14, 0], [14, 160]], 1, '#fff0a8').linie([[106, 0], [106, 160]], 1, '#b97f04').linie([[105, 0], [105, 160]], 1, '#fff0a8');
      // Glanz auf dem Papier
      r.vieleck([[24, 6], [34, 6], [22, 30], [18, 30]], '#fff0a8').vieleck([[92, 20], [98, 20], [92, 34], [88, 34]], '#fff0a8').linie([[18, 126], [40, 126]], 1, '#fff0a8');
      r.rund(14.5, 42.5, 105.5, 125.5, 1.5, '#8a5a06').rund(15.5, 43.5, 104.5, 124.5, 1, '#a87408');
      r.rund(11, 128, 109, 156, 2, '#8a5a06').rund(12, 129, 108, 155, 2, '#fff0a8').eck(14, 130.5, 106, 153.5, '#fffdf2');
    }
  };
})();
