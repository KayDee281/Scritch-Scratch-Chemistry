/* Spielerklärung: beim ersten Start von selbst, danach jederzeit über den Knopf mit dem Fragezeichen */
(function () {
  'use strict';
  const SEITEN = [
    ['los0', 'So geht’s', '<p>Auf jedem Los steht eine <b>Aufgabe</b>, zum Beispiel: „Rubbel nur die Elemente frei!“</p><p>Rubbel ein Feld ein Stück an und schau, was drunter ist. <b>Anrubbeln kostet nichts.</b></p>'],
    ['muenze', 'Richtig oder falsch?', '<p><b>Passt das Feld?</b> Rubbel es ganz frei, dann bekommst du Taler.</p><p><b>Passt es nicht?</b> Lass es stehen! Ganz freigerubbelt kostet es dich Taler.</p><p>Die Erklärung steht jedes Mal unten auf dem Los.</p><p>Ganz selten sind <b>alle</b> Felder richtig: <b>Super Jackpot!</b></p>'],
    ['eimer0', 'Ab in den Müll', '<p>Sind nur noch falsche Felder übrig? Dann wirf das Los in den <b>Mülleimer</b>. Deinen Gewinn behältst du.</p><p>Alles gefunden und kein Fehler: Es gibt einen <b>Bonus</b>.</p><p>Manche Lose sind <b>Nieten</b> mit nur einem Treffer. Mit dem Upgrade <b>Glück</b> werden sie seltener.</p>'],
    ['teller', 'Taler', '<p>Lose kosten Taler. Tippst du öfter auf ein Los, liegen <b>mehrere</b> auf dem Tisch.</p><p>Ein neues Los schaltest du einmal frei. Dafür brauchst du Taler und <b>Stufe 2</b> beim Los davor. Es ist teurer, bringt aber mehr.</p><p>Pleite? <b>Teller waschen</b> geht immer und ist gratis.</p>'],
    ['heft', 'Lernen lohnt sich', '<p>Im <b>Lernheft</b> auf dem Tisch steht zu jedem Los eine kurze Erklärung. Fürs erste Lesen gibt es ein Los geschenkt.</p><p>Mit deinen <b>Treffern</b> füllst du den grünen Balken. Ist er voll, wartet eine <b>Bonusaufgabe</b>: Löse sie und steig eine Stufe auf.</p><p>Was du falsch machst, kommt später wieder.</p>'],
    ['telefon', 'Hilfe', '<p>Nicht sicher? Ruf mit dem <b>Telefon</b> an und hol dir einen Tipp. Das ist kostenlos. Unter <b>Geräte</b> gibt es noch mehr Helfer.</p><p>Lass dir Zeit, es läuft <b>keine Uhr</b>.</p><p class="tasten">Mit Tastatur: Pfeile bewegen, Leertaste rubbelt, T ruft an, M wirft weg, L öffnet das Lernheft.</p>']
  ];

  function zeigen(i, danach) {
    const [bild, titel, text] = SEITEN[i], knoepfe = [];
    const zu = () => { STAND.erklaert(); RL.notizWeg(); if (danach) danach(); else RL.weiterspielen(); };
    if (i) knoepfe.push(['Zurück', () => zeigen(i - 1, danach), 'leise']);
    knoepfe.push(i < SEITEN.length - 1 ? ['Weiter', () => zeigen(i + 1, danach)] : ['Alles klar!', zu]);
    const z = RL.notiz('<h2>' + titel + '</h2>' + text + '<p class="rekord">' + (i + 1) + ' von ' + SEITEN.length + '</p>', knoepfe);
    z.classList.add('erklaerung'); z.prepend(PIXEL.bild(bild));
    z.querySelector('.knopf:last-of-type').focus({ preventScroll: true });
    z.addEventListener('keydown', e => { if (e.key === 'Escape') zu(); });
  }

  document.getElementById('hilfe').addEventListener('click', () => { RL.teller.weg(); zeigen(0); });
  if (!STAND.stand.erklaert) zeigen(0, RL.begruessung); else RL.begruessung();
})();
