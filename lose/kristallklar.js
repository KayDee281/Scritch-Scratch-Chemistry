/* Los „Kristallklar“ zum Thema Ionengitter (nach Vorlage mit blauer Glanzfolie und Sternfeldern): fünf Sterne auf Eisblau */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const schild = z => z.split('|').map(t => '<span class="fx">' + t + '</span>').join('');
  // [Name, Zeilen, richtig, Begründung]
  const EIGENSCHAFTEN = [
    ['hart', 'hart', 1, 'Die Ionen halten sich im Gitter gegenseitig fest.'], ['spröde', 'spröde', 1, 'Verschieben sich die Schichten, liegt Plus auf Plus. Das stößt sich ab, der Kristall bricht.'],
    ['schmilzt erst bei großer Hitze', 'schmilzt|erst sehr|heiß', 1, 'Die Anziehung im Gitter ist stark. Kochsalz schmilzt erst bei etwa 800 °C.'], ['Schmelze leitet Strom', 'Schmelze|leitet|Strom', 1, 'Geschmolzen können sich die Ionen bewegen.'],
    ['Lösung leitet Strom', 'Lösung|leitet|Strom', 1, 'In Wasser schwimmen die Ionen frei herum.'], ['fest: leitet nicht', 'fest:|leitet|nicht', 1, 'Im Gitter sitzen die Ionen fest auf ihren Plätzen.'],
    ['geordnetes Gitter', 'geordnetes|Gitter', 1, 'Plus und Minus wechseln sich regelmäßig ab.'], ['besteht aus Ionen', 'besteht|aus Ionen', 1, 'Es gibt Kationen (+) und Anionen (−).'],
    ['nach außen neutral', 'nach|außen|neutral', 1, 'Alle Plus- und Minusladungen gleichen sich aus.'], ['bildet Kristalle', 'bildet|Kristalle', 1, 'Das regelmäßige Gitter siehst du außen als Kristall.'],
    ['Anziehung in alle Richtungen', 'Anziehung|in alle|Richtungen', 1, 'Jedes Ion zieht alle Nachbarn mit der anderen Ladung an.'], ['bei Raumtemperatur fest', 'bei 20 °C|fest', 1, 'Zum Schmelzen braucht das Gitter viel mehr Wärme.'],
    ['biegsam', 'biegsam', 0, 'Salze sind spröde. Biegsam sind Metalle.'], ['lässt sich schmieden', 'lässt sich|schmieden', 0, 'Ein Schlag verschiebt die Schichten, dann bricht der Kristall. Schmieden kann man Metalle.'],
    ['fest: leitet Strom', 'fest:|leitet|Strom', 0, 'Im festen Salz können sich die Ionen nicht bewegen.'], ['Lösung leitet nicht', 'Lösung|leitet|nicht', 0, 'Gelöste Ionen sind frei beweglich und leiten Strom.'], ['Schmelze leitet nicht', 'Schmelze|leitet|nicht', 0, 'In der Schmelze sind die Ionen frei beweglich und leiten Strom.'],
    ['schmilzt in der Hand', 'schmilzt|in der|Hand', 0, 'Die starke Anziehung im Gitter braucht Hunderte Grad.'], ['einzelne Moleküle', 'einzelne|Moleküle', 0, 'Im Gitter gibt es nur Ionen, keine Moleküle.'], ['geteilte Elektronenpaare', 'teilt|Elektronen', 0, 'Das machen Nichtmetalle untereinander. Hier gab das Metall Elektronen ab.'],
    ['bei Raumtemperatur ein Gas', 'bei 20 °C|gasförmig', 0, 'Die Ionen halten viel zu fest zusammen. Salze sind Feststoffe.'], ['freie Elektronen', 'freie|Elektronen', 0, 'Die hat ein Metall. Im Salz sitzen alle Elektronen fest an den Ionen.'], ['glänzt wie Metall', 'glänzt wie|Metall', 0, 'Metallglanz kommt von freien Elektronen, die gibt es hier nicht.'], ['weich wie Wachs', 'weich wie|Wachs', 0, 'Salzkristalle sind hart. Sie brechen, statt sich zu verformen.']
  ].map(([f, z, gut, text]) => ({ f, schild: schild(z), klasse: 'mitte zeilen stern', gut: !!gut, text: `**${f}${gut ? ':** Stimmt! ' : '?** Nein. '}${text}` }));

  // Bildet der Stoff ein Ionengitter?
  const stoff = (gut, grund) => ([f, name, g]) => ({ f, symbol: RL.formel(f), name, klasse: 'beere', gut, text: `**{${f}}${gut ? ':** Stimmt! ' : '?** Nein. '}${g || grund}` });
  const STOFFE = [['NaCl', 'Kochsalz'], ['KBr', ''], ['MgO', ''], ['CaF2', 'Flussspat'], ['CaCl2', ''], ['Al2O3', 'Korund'], ['KI', ''], ['K2O', ''], ['Na2S', ''], ['Li2O', ''], ['BaCl2', '']].map(stoff(true, 'Metall und Nichtmetall: Das ist ein Salz aus Ionen.'))
    .concat([['CaCO3', 'Kalk', '{Ca^2+} und das Molekül-Ion {CO3^2-} bilden ein Gitter.'], ['NH4Cl', 'Salmiak', 'Ammonium {NH4^+} spielt hier die Rolle des Metall-Ions.']].map(stoff(true)))
    .concat([['H2O', 'Wasser'], ['CO2', ''], ['CH4', 'Methan'], ['NH3', 'Ammoniak'], ['HCl', ''], ['SO2', ''], ['C2H6', 'Ethan'], ['PCl3', '']].map(stoff(false, 'Nur Nichtmetalle: Sie teilen sich Elektronen und bilden Moleküle.')))
    .concat([['O2', ''], ['N2', '']].map(stoff(false, 'Das ist ein Element aus Molekülen, ganz ohne Ionen.'))).concat([['Fe', 'Eisen'], ['Cu', 'Kupfer'], ['Au', 'Gold']].map(stoff(false, 'Ein reines Metall hat keine Minus-Ionen. Zum Salz fehlt das Nichtmetall.')));

  // Schmelztemperaturen: nur Paare, bei denen Ladung und Größe eindeutig entscheiden
  const HEISS = [['MgO', 2800, 2], ['CaO', 2600, 2], ['SrO', 2500, 2], ['BaO', 1900, 2], ['CaS', 2500, 2], ['Al2O3', 2050, 3], ['CaF2', 1420, 2], ['MgF2', 1260, 2], ['SrF2', 1480, 2], ['NaF', 995, 'F^-', 'Cl^-'], ['LiF', 850, 'F^-', 'Cl^-']];
  const KALT = [['KCl', 770, 'K^+', 'Na^+'], ['RbCl', 720, 'Rb^+', 'Na^+'], ['CsCl', 645, 'Cs^+', 'Na^+'], ['NaBr', 750, 'Br^-', 'Cl^-'], ['NaI', 660, 'I^-', 'Cl^-'], ['KBr', 735, 'K^+ und Br^-', ''], ['KI', 680, 'K^+ und I^-', ''], ['RbBr', 690, 'Rb^+ und Br^-', ''], ['CsBr', 635, 'Cs^+ und Br^-', ''], ['CsI', 630, 'Cs^+ und I^-', '']];
  const ionen = s => s.split(' und ').map(x => '{' + x + '}').join(' und ');
  const SCHMELZE = HEISS.map(([f, t, wie, gegen]) => ({ f, klasse: 'mitte wuerfel', schild: RL.formel(f), gut: true, text: `**{${f}}:** Stimmt, etwa ${t} °C! ${gegen ? `${ionen(wie)} ist kleiner als ${ionen(gegen)}, die Ionen sind sich näher.` : `Hier sind Ionen ${wie === 3 ? 'sogar dreifach' : 'doppelt'} geladen, das zieht stärker an.`}` }))
    .concat(KALT.map(([f, t, wie, gegen]) => ({ f, klasse: 'mitte wuerfel', schild: RL.formel(f), gut: false, text: `**{${f}}?** Nein, schon bei etwa ${t} °C. ${gegen ? `Gleiche Ladung, aber ${ionen(wie)} ist größer als ${ionen(gegen)}.` : `Gleiche Ladung, aber ${ionen(wie)} sind größer.`}` })));

  const SPITZEN = 12;

  LOSE.gitter = {
    titel: 'Kristallklar',
    bild: 'kristallklar',
    varianten: [
      { aufgabe: 'Rubbel nur, was auf Salze zutrifft!', gesucht: 'Eigenschaften von Salzen', tipp: 'Denk ans Gitter: starke Anziehung, feste Plätze. Beweglich werden die Ionen erst in der Schmelze oder in Wasser.', dinge: EIGENSCHAFTEN },
      { aufgabe: 'Was bildet ein Ionengitter?', gesucht: 'Salze', tipp: 'Salz = **Metall + Nichtmetall**. Oder Ammonium {NH4^+} + Nichtmetall. Sonst: nur Nichtmetalle = Moleküle.', dinge: STOFFE },
      { aufgabe: 'Was schmilzt später als NaCl?', gesucht: 'Salze mit höherer Schmelztemperatur', tipp: 'NaCl schmilzt bei 801 °C. Stärker halten Ionen mit **höherer Ladung** (2+, 2−) und **kleinere** Ionen.', dinge: SCHMELZE }
    ],
    plaetze: [[41, 65], [79, 65], [22, 102], [60, 102], [98, 102]],
    radius: 14.6,
    rand: '#1583ad',
    feld: ['#eef8fc', '#c3dce8'],
    stil: { '--titel': '#ffffff', '--titel-tief': '#7fdcfb', '--titel-rand': '#0a5f8a', '--titel-g': 18, '--titel-y': 8, '--aufgabe-y': 29, '--aufgabe-h': 11, '--aufgabe-g': 6.4, '--aufgabe-farbe': '#ffffff', '--aufgabe-schatten': '#0a5f8a' },

    folie(r) {
      this.plaetze.forEach(([x, y], i) => { const k = REGELN.kasten(this, i); r.im(...k, () => true, '#9dbccb').im(...k, (a, b) => { const w = a - x + 5 * Math.sin((b - y) / 7 + i * 2); return ((w % 8) + 8) % 8 < 1; }, '#7fa1b3').streuen(...k, (a, b) => .7 - Math.hypot(a - x + 6, b - y + 7) / 15, '#c9dfe9'); });
    },

    zeichnen(r) {
      r.eck(0, 0, 120, 160, '#12b7ee').streuen(0, 0, 120, 160, x => 1 - x / 26, '#0f9fd6').streuen(0, 0, 120, 160, x => (x - 94) / 26, '#0f9fd6');
      [[92, 6, 26], [30, 40, 16], [8, 66, 14]].forEach(([x, y, l]) => r.vieleck([[x, y], [x + 7, y], [x + 7 - l / 2, y + l], [x - l / 2, y + l]], '#8fe4fd'));
      r.linie([[5, 10], [5, 30]], 1, '#d9f6ff').linie([[115, 110], [115, 124]], 1, '#d9f6ff');
      // Sterne hinter den Feldern
      this.plaetze.forEach(([x, y]) => {
        for (const [g, c] of [[20.4, '#1583ad'], [19, '#e6f8ff']]) r.vieleck(Array.from({ length: SPITZEN * 2 }, (_, i) => { const a = (i + 1) * Math.PI / SPITZEN, l = i % 2 ? 15.4 : g; return [x + l * Math.cos(a), y + l * Math.sin(a)]; }), c);
      });
      // Funkeln
      const funkel = (x, y, g) => { r.vieleck([[x, y - g], [x + g * .16, y - g * .16], [x + g, y], [x + g * .16, y + g * .16], [x, y + g], [x - g * .16, y + g * .16], [x - g, y], [x - g * .16, y - g * .16]], '#ffffff').oval(x, y, 1.2, 1.2, '#ffffff'); };
      funkel(14, 46, 9); funkel(107, 47, 11); funkel(60, 82, 5); funkel(8, 122, 4); funkel(113, 78, 5); funkel(18, 76, 3.5);
      r.rund(11, 127, 109, 156, 3, '#0a5f8a').rund(12, 128, 108, 155, 3, '#8fe4fd').rund(14, 129.5, 106, 153.5, 2, '#f7fdff');
    }
  };
})();
