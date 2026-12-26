/* Los „Einarmiger Bandit“ zum Thema Verzweigte Ketten benennen (nach Vorlage „Slot Machine“): roter Automat mit Hebel und sechs Walzenfeldern */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const KETTE = { propan: 3, butan: 4, pentan: 5, hexan: 6, heptan: 7, octan: 8 }, MAL = { Di: 2, Tri: 3 };
  // Zahl der C-Atome aus dem Namen: Kette plus alle Seitenketten
  function zaehlen(name) {
    const kette = Object.keys(KETTE).find(k => name.toLowerCase().endsWith(k)), arm = name.slice(0, -kette.length); let c = KETTE[kette]; const teile = [KETTE[kette] + ' in der Kette'];
    for (const [, zahl, gruppe] of arm.matchAll(/(Di|Tri)?(methyl|ethyl)/gi)) { const n = MAL[zahl] || 1, g = gruppe.toLowerCase() === 'ethyl' ? 2 : 1; c += n * g; teile.push(n * g + ' in ' + (n > 1 ? 'den ' : 'der ') + (g > 1 ? 'Ethyl' : 'Methyl') + 'gruppe' + (n > 1 ? 'n' : '')); }
    return { c, text: teile.length > 1 ? teile.join(', ') : 'eine gerade Kette mit ' + c + ' C' };
  }
  const zeilen = name => name.replace(/(\d-)(Di|Tri)(methyl)/, '$1$2-|$3-|').replace(/^(\d,\d-)(Methyl)/, '$1|$2-|').replace(/(\d-(?:Methyl|Ethyl|methyl))-?(?=[a-z\d])/g, '$1-|').split('|').map(z => '<span class="fx">' + z + '</span>').join('');
  const ding = (name, gut, text) => ({ f: name, schild: zeilen(name), klasse: 'mitte zeilen walze', gut, text });

  const RICHTIG = ['2-Methylpropan', '2-Methylbutan', '2,2-Dimethylpropan', '2-Methylpentan', '3-Methylpentan', '2,2-Dimethylbutan', '2,3-Dimethylbutan', '2-Methylhexan', '3-Methylhexan', '3-Ethylpentan', '2,2-Dimethylpentan', '2,3-Dimethylpentan', '2,4-Dimethylpentan', '3,3-Dimethylpentan', '2,2,3-Trimethylbutan', '2-Methylheptan', '3-Methylheptan', '4-Methylheptan', '3-Ethylhexan', '2,5-Dimethylhexan', '3,4-Dimethylhexan', '2,2,4-Trimethylpentan', '3-Ethyl-2-methylpentan'];
  const KURZ = 'Von der anderen Seite gezählt wird die Zahl kleiner', LANG = 'Die längste Kette geht um die Ecke';
  const FALSCH = [['1-Methylpropan', 'Eine Methylgruppe an C1 verlängert nur die Kette', 'Butan'], ['1-Methylbutan', 'Eine Methylgruppe an C1 verlängert nur die Kette', 'Pentan'], ['1-Ethylpropan', 'Eine Ethylgruppe an C1 verlängert nur die Kette', 'Pentan'], ['2-Ethylpropan', LANG + ' und hat 4 C', '2-Methylbutan'], ['2-Ethylbutan', LANG + ' und hat 5 C', '3-Methylpentan'], ['2-Ethylpentan', LANG + ' und hat 6 C', '3-Methylhexan'], ['1,1-Dimethylpropan', 'Ein C an C1 gehört zur Kette, sie hat 4 C', '2-Methylbutan'],
    ['3-Methylbutan', KURZ, '2-Methylbutan'], ['4-Methylpentan', KURZ, '2-Methylpentan'], ['4-Methylhexan', KURZ, '3-Methylhexan'], ['5-Methylhexan', KURZ, '2-Methylhexan'], ['5-Methylheptan', KURZ, '3-Methylheptan'], ['6-Methylheptan', KURZ, '2-Methylheptan'], ['4-Ethylhexan', KURZ, '3-Ethylhexan'], ['3,3-Dimethylbutan', KURZ, '2,2-Dimethylbutan'], ['3,4-Dimethylpentan', KURZ, '2,3-Dimethylpentan'], ['4,4-Dimethylpentan', KURZ, '2,2-Dimethylpentan'],
    ['2-Dimethylpropan', 'Zwei Gruppen brauchen auch zwei Zahlen', '2,2-Dimethylpropan'], ['2-Dimethylbutan', 'Zwei Gruppen brauchen auch zwei Zahlen', '2,2-Dimethylbutan'], ['2,3-Methylbutan', 'Zwei gleiche Gruppen: Es fehlt das di-', '2,3-Dimethylbutan'], ['2,2-Methylpropan', 'Zwei gleiche Gruppen: Es fehlt das di-', '2,2-Dimethylpropan'], ['2,4-Methylpentan', 'Zwei gleiche Gruppen: Es fehlt das di-', '2,4-Dimethylpentan']];
  const grund = name => { const z = zaehlen(name); return `Längste Kette ${KETTE[Object.keys(KETTE).find(k => name.endsWith(k))]} C, kleinste Zahlen, zusammen ${z.c} C-Atome.`; };

  const ISOMERE = RICHTIG.concat(['2,2-Dimethylhexan', '2,3-Dimethylhexan', '2,4-Dimethylhexan', '3,3-Dimethylhexan', '2,2,3-Trimethylpentan', '2,3,4-Trimethylpentan', 'Pentan', 'Hexan', 'Heptan', 'Octan']);
  const isomer = (name, n) => ({
    aufgabe: `Rubbel nur Isomere von ${name}!`, gesucht: `Isomere von ${name}`,
    tipp: `${name} hat ${n} C-Atome. Isomere haben **gleich viele**, nur anders verzweigt. Zähl Kette plus Seitenketten: Methyl 1, Ethyl 2.`,
    dinge: ISOMERE.filter(x => x !== name && Math.abs(zaehlen(x).c - n) < 3).map(x => { const z = zaehlen(x), gut = z.c === n; return ding(x, gut, `**${x}${gut ? ':** Stimmt! ' : '?** Nein. '}${z.text[0].toUpperCase() + z.text.slice(1)}${z.text.startsWith('eine') ? '' : `: zusammen ${z.c} C`}. ${gut ? `So viele wie ${name}.` : `${name} hat ${n}.`}`); })
  });

  LOSE.iupac = {
    titel: 'Einarmiger Bandit',
    bild: 'bandit',
    varianten: [
      { aufgabe: 'Rubbel nur richtige Namen!', gesucht: 'richtigen Namen', tipp: 'Kritzel die Kette kurz auf. Geht eine **längere Kette**? Wird die Zahl **von der anderen Seite** kleiner? Hat jede Gruppe ihre Zahl?', dinge: RICHTIG.map(n => ding(n, true, `**${n}:** Stimmt! ${grund(n)}`)).concat(FALSCH.map(([n, g, r]) => ding(n, false, `**${n}?** Nein. ${g}. Richtig: ${r}.`))) },
      isomer('Heptan', 7), isomer('Octan', 8)
    ],
    plaetze: [[24, 63], [55, 63], [86, 63], [24, 95], [55, 95], [86, 95]],
    radius: [14.5, 15],
    rand: '#101018',
    feld: ['#fffaf0', '#e6dcc6'],
    stil: { '--titel': '#ffd83a', '--titel-tief': '#c98a0c', '--titel-rand': '#05050f', '--titel-g': 12.4, '--titel-y': 7, '--aufgabe-y': 29, '--aufgabe-h': 11, '--aufgabe-g': 6.2, '--aufgabe-b': 110, '--aufgabe-farbe': '#ffffff', '--aufgabe-schatten': '#6b0a16' },

    folie(r) {
      this.plaetze.forEach(([x, y], i) => {
        const k = REGELN.kasten(this, i); r.im(...k, () => true, '#f0e6d2').streuen(...k, (a, b) => Math.abs(b - y) / 26 - .1, '#d9cbb0').streuen(...k, (a, b) => Math.abs(b - y) / 20 - .45, '#b9a98a');
        // Fragezeichen auf jeder Walze
        const F = '#f08c1a'; r.im(...k, (a, b) => { const d = Math.hypot(a - x, b - (y - 3)); return d < 5.4 && d > 3.2 && !(a < x && b > y - 3); }, F).eck(x - 1.1, y + .4, x + 1.1, y + 4.4, F).eck(x - 1.1, y + 6, x + 1.1, y + 8.2, F);
      });
    },

    zeichnen(r) {
      r.eck(0, 0, 120, 160, '#12122a').wo((x, y) => (Math.floor(x) + Math.floor(y)) % 8 === 0, '#1c1c3c');
      const sieben = (x, y) => r.vieleck([[x, y], [x + 7, y], [x + 7, y + 2.4], [x + 4, y + 10], [x + 1, y + 10], [x + 4, y + 3], [x, y + 3]], '#ffd83a');
      // Automat
      r.rund(4.5, 23.5, 105.5, 127.5, 8, '#05050f').rund(5.5, 24.5, 104.5, 126.5, 7, '#c0152c').rund(7, 26, 103, 30, 2, '#e8475a').streuen(6, 60, 104, 126, (x, y) => (y - 70) / 110, '#8f0d20');
      for (let i = 0; i < 12; i++) r.oval(11 + i * 8, 43.4, 1.6, 1.6, i % 2 ? '#ffd83a' : '#fff6cf');
      r.rund(7, 45.5, 103, 112.5, 2, '#05050f').rund(8, 46.5, 102, 111.5, 1.5, '#3b3b4d');
      // Münzschlitz und Auswurf
      r.rund(14, 115, 70, 124, 1.5, '#05050f').rund(15, 116, 69, 123, 1, '#5c0815'); [[24, 120], [33, 119.6], [42, 120.4], [51, 119.8]].forEach(([x, y]) => r.oval(x, y, 4, 2.6, '#a86c04').oval(x, y - .6, 3.4, 2, '#ffd83a'));
      r.oval(88, 119.5, 5, 5, '#05050f').oval(88, 119.5, 4, 4, '#ffd83a').eck(87.3, 117, 88.7, 122, '#7a4a08');
      // Hebel
      r.rund(106, 84, 116, 100, 2, '#05050f').rund(107, 85, 115, 99, 1.5, '#8b8ba8').linie([[111, 88], [113, 56]], 3.4, '#05050f').linie([[111, 88], [113, 56]], 2, '#c3c3da').oval(113, 53, 5.2, 5.2, '#05050f').oval(113, 53, 4.2, 4.2, '#e0203a').oval(111.6, 51.6, 1.4, 1.4, '#ffb0ba');
      sieben(4, 126 + 8); sieben(110, 126 + 8);
      r.rund(13, 129, 107, 156, 2, '#05050f').rund(14, 130, 106, 155, 2, '#ffd83a').eck(15, 131, 105, 154, '#fffbea');
    }
  };
})();
