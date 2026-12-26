/* Los „Ab zum Mond“ zum Thema exotherm und endotherm (nach Vorlage „To the Moon“): fünf Bildschirme im Büro */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  // [Name, Zeilen auf dem Bildschirm, Begründung]
  const EXO = [
    ['Kerze brennt', 'Kerze|brennt', 'Wachs verbrennt und gibt Licht und Wärme ab.'],
    ['Gasherd', 'Gasherd', 'Erdgas verbrennt und macht den Topf heiß.'],
    ['Holz brennt', 'Holz|brennt', 'Am Lagerfeuer wird dir warm, also wird Energie frei.'],
    ['Eisen rostet', 'Eisen|rostet', 'Rosten gibt Wärme ab, nur so langsam, dass du es nicht spürst.'],
    ['Zellatmung', 'Zell-|atmung', 'Deine Zellen setzen Traubenzucker mit Sauerstoff um. Davon bleibst du warm.'],
    ['Handwärmer', 'Hand-|wärmer', 'Darin rostet feines Eisenpulver und wird dabei warm.'],
    ['Feuerwerk', 'Feuer-|werk', 'Licht, Knall und Hitze: Hier wird viel Energie auf einmal frei.'],
    ['Magnesium brennt', 'Magnesium|brennt', 'Es verbrennt mit grellweißem Licht und großer Hitze.'],
    ['Knallgas', 'Knallgas', 'Wasserstoff und Sauerstoff reagieren mit einem Knall zu Wasser.'],
    ['Benzin im Motor', 'Benzin|im Motor', 'Benzin verbrennt. Die frei werdende Energie treibt das Auto an.'],
    ['Raketenstart', 'Raketen-|start', 'Der Treibstoff verbrennt und gibt sehr viel Energie ab.'],
    ['Branntkalk in Wasser', 'Kalk|löschen', 'Branntkalk und Wasser reagieren und werden dabei kochend heiß.'],
    ['Natrium und Chlor', 'Natrium|+ Chlor', 'Sie reagieren heftig zu Kochsalz, mit Licht und Hitze.'],
    ['Eisen und Schwefel', 'Eisen +|Schwefel', 'Einmal gezündet, glüht das Gemisch von selbst durch.'],
    ['Kohle im Grill', 'Kohle|im Grill', 'Kohlenstoff verbrennt. Mit der Wärme grillst du.'],
    ['Zement wird hart', 'Zement|wird hart', 'Zement reagiert mit Wasser und wird dabei warm.'],
    ['ΔH = −890 kJ', 'ΔH =|−890 kJ', 'Minus heißt: Die Stoffe verlieren Energie, sie wird frei. So viel geben 16 g Methan beim Verbrennen ab.'],
    ['ΔH = −572 kJ', 'ΔH =|−572 kJ', 'Minus heißt: Energie wird frei. So viel, wenn aus Knallgas 36 g Wasser entstehen.'],
    ['ΔH < 0', 'ΔH &lt; 0', 'Kleiner als 0 heißt negativ: Energie wird frei.'],
    ['Produkte haben weniger Energie', 'Produkte|tiefer', 'Liegen die Produkte tiefer als die Edukte, wurde Energie frei.']
  ], ENDO = [
    ['Fotosynthese', 'Foto-|synthese', 'Pflanzen brauchen ständig Sonnenlicht, um Traubenzucker aufzubauen.'],
    ['Kalk brennen', 'Kalk|brennen', '„Brennen“ täuscht: Kalk muss man ständig auf etwa 900 °C heizen, damit er zerfällt.'],
    ['Wasser zerlegen', 'Wasser|zerlegen', 'Wasser zerfällt nur, solange Strom Energie liefert.'],
    ['Kühlpack', 'Kühlpack', 'Das Salz löst sich und holt sich die Wärme aus deiner Haut.'],
    ['Akku laden', 'Akku|laden', 'Beim Laden steckst du Energie hinein, sie wird in den Stoffen gespeichert.'],
    ['Brausetablette', 'Brause-|tablette', 'Miss nach: Das Wasser wird kälter. Die Reaktion holt sich Wärme.'],
    ['Backpulver im Ofen', 'Backpulver|im Ofen', 'Natron zerfällt erst, wenn der Ofen Wärme liefert.'],
    ['Stickstoff und Sauerstoff', 'N₂ + O₂|→ 2 NO', 'Dafür muss viel Energie hinein, zum Beispiel aus einem Blitz.'],
    ['Erdöl cracken', 'Erdöl|cracken', 'Lange Ketten zerbrechen nur, wenn man ständig heizt.'],
    ['Gips brennen', 'Gips|brennen', 'Gipsstein gibt nur Wasser ab, solange man ihn erhitzt.'],
    ['Aluminium herstellen', 'Aluminium|herstellen', 'Dafür braucht man sehr viel Strom.'],
    ['Kochsalz zerlegen', 'Kochsalz|zerlegen', 'Zurück zu Natrium und Chlor geht es nur mit viel Strom.'],
    ['Ozon entsteht', 'Ozon|entsteht', 'Ozon hat mehr Energie als Sauerstoff. Sie kommt aus dem UV-Licht.'],
    ['ΔH = +178 kJ', 'ΔH =|+178 kJ', 'Plus heißt: Die Stoffe nehmen Energie auf. So viel brauchen 100 g Kalk beim Brennen.'],
    ['ΔH = +572 kJ', 'ΔH =|+572 kJ', 'Plus heißt: Energie muss hinein. So viel kostet es, 36 g Wasser zu zerlegen.'],
    ['ΔH > 0', 'ΔH &gt; 0', 'Größer als 0 heißt positiv: Energie wird aufgenommen.'],
    ['Produkte haben mehr Energie', 'Produkte|höher', 'Liegen die Produkte höher als die Edukte, wurde Energie aufgenommen.']
  ];
  // Kleine Energiediagramme: Höhe der Edukte, des Berges und der Produkte (0 oben, 20 unten)
  const KURVEN = [['mit kleinem Berg', 8, 3, 17], ['mit hohem Berg', 11, 0, 15], ['mit großem Gefälle', 5, 1, 18], ['mit kleinem Berg', 16, 4, 8], ['mit hohem Berg', 14, 0, 9], ['mit großem Anstieg', 18, 1, 5]];
  const kurve = ([name, a, berg, b]) => {
    const exo = b > a;
    return { exo, name: 'Kurve ' + (exo ? 'nach unten' : 'nach oben') + ' ' + name, schild: '<i>Edukte</i><i>Produkte</i>', klasse: 'kurve', grund: exo ? 'Die Produkte liegen tiefer als die Edukte, die Energie dazwischen wird frei.' : 'Die Produkte liegen höher als die Edukte, diese Energie muss hinein.',
      male(r, x, y) {
        const Y = h => y - 10 + h * .72, p = []; r.linie([[x - 14, y - 11], [x - 14, y + 5], [x + 14, y + 5]], 1, '#5b7f7b');
        for (let i = -13; i <= 13; i++) { const t = i / 5, h = i < -5 ? a : i > 5 ? b : (i < 0 ? a + (berg - a) * (1 + Math.cos(t * Math.PI)) / 2 : b + (berg - b) * (1 + Math.cos(t * Math.PI)) / 2); p.push([x + i, Y(h)]); }
        r.linie(p, 1.8, '#c5303a');
      } };
  };
  const alle = [...EXO.map(x => [true, x]), ...ENDO.map(x => [false, x])].map(([exo, [name, zeilen, grund]]) => ({ exo, name, grund, klasse: 'mitte zeilen schirm', schild: zeilen.split('|').map(z => '<span class="fx">' + z + '</span>').join('') })).concat(KURVEN.map(kurve));
  const variante = (exo, wort) => ({
    aufgabe: `Rubbel nur, was ${wort} ist!`,
    gesucht: exo ? 'exothermen Felder' : 'endothermen Felder',
    tipp: exo ? '**Exo** heißt außen: Energie geht hinaus, es wird warm oder hell. ΔH ist negativ, die Kurve endet tiefer.' : '**Endo** heißt innen: Energie muss hinein, als Wärme, Licht oder Strom. ΔH ist positiv, die Kurve endet höher.',
    dinge: alle.map(d => ({ f: d.name, schild: d.schild, klasse: d.klasse, male: d.male, gut: d.exo === exo, text: `**${d.name.replace('<', '&lt;').replace('>', '&gt;')}${d.exo === exo ? ':** Stimmt! ' : '?** Nein. '}${d.grund}` }))
  });

  LOSE.energie = {
    titel: 'Ab zum Mond',
    titelHtml: 'Ab zum<br>Mond',
    bild: 'abzummond',
    varianten: [variante(true, 'exotherm'), variante(false, 'endotherm')],
    plaetze: [[41, 65], [79, 65], [22, 98], [60, 98], [98, 98]],
    radius: [16, 13],
    rand: '#17302f',
    feld: ['#e6f5ee', '#bfdcd3'],
    stil: { '--titel': '#d8262c', '--titel-schatten': 'none', '--titel-g': 13.5, '--titel-x': 9, '--titel-b': 58, '--titel-y': 8, '--aufgabe-y': 38, '--aufgabe-h': 10, '--aufgabe-g': 6.4, '--aufgabe-farbe': '#ffffff', '--aufgabe-schatten': '#3c3a22' },

    folie(r) {
      this.plaetze.forEach((_, i) => {
        const k = REGELN.kasten(this, i);
        r.im(...k, () => true, '#357a74').im(...k, (x, y) => (x + y * 1.3) % 34 < 7, '#438c85').im(...k, (x, y) => Math.floor(y) % 3 === 0, '#2f6e69');
        r.eck(k[0], k[1], k[2], k[1] + 1, '#20504c').eck(k[0], k[1], k[0] + 1, k[3], '#20504c').eck(k[0] + 3, k[3] - 4, k[0] + 7, k[3] - 3, '#8fe0c0').eck(k[0] + 8, k[3] - 4, k[0] + 9, k[3] - 3, '#8fe0c0');
      });
    },

    zeichnen(r) {
      // Bürowand und Schreibtisch
      r.eck(0, 0, 120, 160, '#8d8965').streuen(0, 0, 120, 100, (x, y) => .95 - y / 95, '#a8a37e').streuen(0, 60, 120, 104, (x, y) => (y - 62) / 60, '#757150').eck(0, 100, 120, 160, '#22335f').streuen(0, 100, 120, 160, (x, y) => (y - 104) / 60, '#192547');
      // Tafel mit Kritzeleien: Rakete, Mond, Kurve
      r.eck(9, 7, 112, 37, '#5b6f7c').eck(10, 8, 111, 36, '#c7d6da').eck(11, 8, 110, 34, '#e8f6f6').wo((x, y, c) => c === '#e8f6f6' && (x + y) % 40 < 5, '#f8ffff');
      const blau = '#2740b8', rot = '#d8262c';
      r.wo((x, y) => { const d = Math.hypot(x - 101, y - 15); return d < 5.6 && d > 4.5; }, blau).punkt(99, 14, blau).punkt(102, 16, blau).punkt(101, 12, blau);
      r.linie([[71, 13], [71, 32], [97, 32]], 1, blau).linie([[73, 29], [78, 26], [81, 28], [88, 19]], 1, rot);
      r.vieleck([[87, 21], [88, 15], [94, 11], [93, 18], [89, 22]], blau).vieleck([[88.6, 20], [89.4, 15.6], [93, 12.6], [92, 17.4]], '#e8f6f6').linie([[86, 23], [84, 26]], 1, rot).linie([[88, 24], [87, 27]], 1, rot);
      // Kabel, Tastaturen, Maus
      r.linie([[41, 82], [44, 88], [60, 84], [79, 82]], 1, '#3c3a22').linie([[22, 114], [28, 118]], 1, '#0f1730').linie([[98, 114], [104, 119]], 1, '#0f1730').linie([[60, 114], [62, 118]], 1, '#0f1730');
      const tastatur = (x, b) => { r.eck(x, 117, x + b, 125, '#7f835c').eck(x + .5, 117, x + b - .5, 124, '#dfe2b4'); for (let i = 0; i < b - 4; i += 2) for (let j = 0; j < 3; j++) r.punkt(x + 2 + i, 118 + j * 2, '#8d9166'); };
      tastatur(18, 30); tastatur(56, 30); r.oval(104, 121, 4, 3.6, '#7f835c').oval(104, 120.6, 3.3, 3, '#dfe2b4').eck(103.5, 118, 104.5, 120.6, '#8d9166');
      // Gehäuse der Bildschirme
      this.plaetze.forEach(([x, y]) => r.rund(x - 18.6, y - 15.6, x + 18.6, y + 17.4, 1, '#565a38').rund(x - 18, y - 15, x + 18, y + 16.4, 1, '#dfe2b4').eck(x - 18, y + 14.5, x + 18, y + 16.4, '#a9ad7e'));
      r.eck(11, 128, 109, 156, '#0f1730').eck(12, 129, 108, 155, '#dfe2b4').eck(14, 130.5, 106, 153.5, '#fbfdee');
    }
  };
})();
