/* Kapitel 2: Salze und Ionenbindung */
(function () {
  'use strict';
  const { wahl, sortieren, luecke, zahlen, ausgleichen, salz } = RL.A, B = RL.B, eins = RL.eins, probe = RL.probe;
  RL.kapitel.push({ nr: 2, titel: 'Reaktionen und Salze', satz: 'Gleichungen, Energie, Elektronenübergänge und Ionengitter.' });

  RL.themen.push({
    id: 'formeln', k: 2, titel: 'Formeln lesen', ziel: 'Du weißt genau, was jede Zahl in einer Formel bedeutet.',
    karten: [
      { h: 'Der Index: Zahl unten', t: 'Eine **Formel** sagt, welche Atome in welcher Anzahl verbunden sind. Die kleine Zahl unten heißt **Index** und zählt das Atom **direkt davor**. Eine 1 lässt man weg: {H2O} hat 2 H und 1 O.', bild: B.teilchen(['H2O', 'CH4', 'CO2'], ['H₂O', 'CH₄', 'CO₂']),
        frage: 'Wie viele Atome stecken in einem Molekül {CH4}?', a: '**Fünf:** 1 C und 4 H.' },
      { h: 'Der Koeffizient: Zahl vorne', t: 'Die große Zahl **vor** der Formel heißt **Koeffizient**. Sie zählt ganze Teilchen: {2 H2O} sind zwei Wassermoleküle. Der Koeffizient multipliziert **alles**, was dahinter steht.', bild: B.teilchen(['H2O', 'H2O']),
        frage: 'Wie viele H-Atome und wie viele O-Atome sind {3 H2O}?', a: '3 · 2 = **6 H** und 3 · 1 = **3 O**. Tipp: Klebe in Gedanken das ganze Molekül dreimal nebeneinander.' },
      { h: 'Diese Elemente gibt es nur im Doppelpack', t: 'Sieben Elemente kommen als **zweiatomige Moleküle** vor: {H2}, {N2}, {O2}, {F2}, {Cl2}, {Br2}, {I2}. Metalle und Kohlenstoff schreibt man nur mit dem Symbol: Fe, Cu, C.\nMerkwort: **HONClBrIF** („Honkelbrif“).',
        frage: 'Was ist der Unterschied zwischen {2 O} und {O2}?', a: '{2 O} sind zwei **einzelne** Sauerstoffatome. {O2} ist **ein Molekül** aus zwei verbundenen Atomen. In der Luft findest du {O2}.' },
      { h: 'Molekülformel und Verhältnisformel', t: 'Bei Molekülen zählt die Formel die echten Atome im Molekül: **Molekülformel**, z. B. {H2O}. Salze bestehen aus riesigen Gittern ohne einzelne Moleküle. Ihre Formel gibt nur das kleinste **Verhältnis** der Ionen an: **Verhältnisformel**, z. B. {CaCl2} für 1 : 2.',
        frage: 'In {Ca(OH)2} steht die 2 hinter der Klammer. Was zählt sie?', a: 'Alles in der Klammer **zweimal**: 1 Ca, 2 O und 2 H.' }
    ],
    merke: ['Index (unten): Atome im Teilchen. Koeffizient (vorne): Zahl der Teilchen.', 'Koeffizient mal Index = Zahl der Atome.', 'Zweiatomig: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂.', 'Moleküle: Molekülformel. Salze: Verhältnisformel.', 'Index hinter der Klammer gilt für die ganze Klammer.'],
    aufgaben: [
      () => { const f = eins(['H2O', 'NH3', 'CO2', 'CH4', 'H2SO4', 'C3H8', 'Al2O3', 'N2O5']), a = RL.atome(f); return zahlen('Zähle die Atome in {' + f + '}.', Object.entries(a), 'Der Index gehört zum Atom direkt davor. Keine Zahl heißt 1.', '{' + f + '}: ' + Object.entries(a).map(x => x[1] + ' ' + x[0]).join(', ') + '.'); },
      () => { const k = RL.zufall(2, 4), f = eins(['H2O', 'CO2', 'NH3', 'CH4', 'Al2O3', 'C2H6']), a = RL.atome(f); return zahlen('Wie viele Atome sind in {' + k + ' ' + f + '}?', Object.entries(a).map(x => [x[0], x[1] * k]), 'Koeffizient mal Index.', Object.entries(a).map(x => k + ' · ' + x[1] + ' = ' + k * x[1] + ' ' + x[0]).join(', ') + '.'); },
      () => { const f = eins(['Ca(OH)2', 'Al2(SO4)3', 'Ca(NO3)2', 'Mg(OH)2', '(NH4)2SO4']), a = RL.atome(f); return zahlen('Vorsicht, Klammer! Zähle die Atome in {' + f + '}.', Object.entries(a), 'Der Index hinter der Klammer multipliziert alles in der Klammer.', '{' + f + '}: ' + Object.entries(a).map(x => x[1] + ' ' + x[0]).join(', ') + '.'); },
      () => sortieren('Wie kommt das Element vor?', ['zweiatomig', 'nur Symbol'], [['Sauerstoff', 0], ['Stickstoff', 0], ['Chlor', 0], ['Wasserstoff', 0], ['Iod', 0], ['Eisen', 1], ['Kupfer', 1], ['Kohlenstoff', 1], ['Magnesium', 1]], 'Denk an HONClBrIF.', 'H, O, N, Cl, Br, I und F kommen zweiatomig vor.'),
      () => luecke('Index oder Koeffizient? Es geht um {5 CO2}.', 'Die 5 heißt ___, die kleine 2 heißt ___. Insgesamt sind es ___ O-Atome.', ['Koeffizient', 'Index', '10'], ['7', '5', 'Ladung'], 'Vorne oder unten? Dann multiplizieren.', '5 Moleküle mit je 2 O-Atomen sind 10 O-Atome.'),
      () => wahl('Warum schreibt man für Kochsalz NaCl, obwohl ein Kristall Trillionen von Ionen enthält?', 'Die Formel gibt nur das Verhältnis 1 : 1 der Ionen an', [['Weil der Kristall aus NaCl-Molekülen besteht', 'In Salzen gibt es keine einzelnen Moleküle, nur ein Gitter.'], ['Weil man die genaue Zahl nicht kennt', 'Auch bei bekannter Zahl wäre die Formel NaCl.'], ['Weil Natrium immer ein Chlor bindet', 'In Lösung oder im Gitter gehört kein Ion fest zu einem anderen.']], 'Wie heißt die Formel bei Salzen?', 'NaCl ist eine Verhältnisformel: auf jedes {Na^+} kommt ein {Cl^-}.'),
      () => sortieren('Molekül oder Salz? Metall mit Nichtmetall ergibt ein Salz.', ['Molekülformel', 'Verhältnisformel'], [['{H2O}', 0], ['{CO2}', 0], ['{NH3}', 0], ['{CH4}', 0], ['{NaCl}', 1], ['{MgO}', 1], ['{CaCl2}', 1], ['{Al2O3}', 1]], 'Ist ein Metall dabei?', 'Mit Metall: Salz, also Verhältnisformel. Nur Nichtmetalle: meist Moleküle.')
    ]
  });

  const GL = [
    ['Wasserstoff verbrennt zu Wasser.', ['H2', 'O2'], ['H2O'], [2, 1, 2]], ['Magnesium verbrennt.', ['Mg', 'O2'], ['MgO'], [2, 1, 2]],
    ['Natrium reagiert mit Chlor.', ['Na', 'Cl2'], ['NaCl'], [2, 1, 2]], ['Ammoniak wird aus den Elementen hergestellt.', ['N2', 'H2'], ['NH3'], [1, 3, 2]],
    ['Methan (Erdgas) verbrennt.', ['CH4', 'O2'], ['CO2', 'H2O'], [1, 2, 1, 2]], ['Eisen reagiert mit Chlor.', ['Fe', 'Cl2'], ['FeCl3'], [2, 3, 2]],
    ['Aluminium reagiert mit Sauerstoff.', ['Al', 'O2'], ['Al2O3'], [4, 3, 2]], ['Propan (Campinggas) verbrennt.', ['C3H8', 'O2'], ['CO2', 'H2O'], [1, 5, 3, 4]],
    ['Eisen reagiert mit Sauerstoff zu Eisen(III)-oxid.', ['Fe', 'O2'], ['Fe2O3'], [4, 3, 2]], ['Ethan verbrennt.', ['C2H6', 'O2'], ['CO2', 'H2O'], [2, 7, 4, 6]]
  ];
  const gText = g => { const k = (f, i) => (g[3][i] > 1 ? g[3][i] + ' ' : '') + f; return g[1].map(k).join(' + ') + ' -> ' + g[2].map((f, i) => k(f, i + g[1].length)).join(' + '); };
  const gl = i => { const g = GL[i]; return ausgleichen(g[0] + ' Gleiche aus.', g[1], g[2], g[3], '{' + gText(g) + '}. Links und rechts stehen gleich viele Atome jeder Sorte.'); };
  RL.gleichungen = GL;
  RL.themen.push({
    id: 'gleichungen', k: 2, titel: 'Reaktionsgleichungen', ziel: 'Du gleichst Reaktionsgleichungen selbst aus.',
    karten: [
      { h: 'Edukte werden zu Produkten', t: 'Links stehen die Ausgangsstoffe (**Edukte**), rechts die neuen Stoffe (**Produkte**). Der Pfeil heißt „reagiert zu“. Atome entstehen nicht neu und verschwinden nicht, sie **ordnen sich nur um**.', bild: B.teilchen(['H2', 'H2', '+', 'O2', '->', 'H2O', 'H2O']),
        frage: 'Zähle im Bild H und O auf beiden Seiten.', a: 'Links 4 H und 2 O, rechts 4 H und 2 O. **Passt.** Also: {2 H2 + O2 -> 2 H2O}.' },
      { h: 'Nur Koeffizienten ändern!', t: '{H2 + O2 -> H2O} stimmt nicht: rechts fehlt ein O. Man darf aber **niemals den Index ändern**, sonst steht dort ein anderer Stoff. Man ändert nur die **Koeffizienten** vor den Formeln.',
        frage: 'Was wäre falsch daran, rechts einfach {H2O2} zu schreiben?', a: 'Die Atome gingen auf, aber {H2O2} ist **Wasserstoffperoxid**, ein Bleichmittel. Es entsteht aber Wasser. Ein anderer Index ist ein anderer Stoff.' },
      { h: 'So gehst du vor', t: 'Beispiel Methan: {CH4 + O2 -> CO2 + H2O}\n**1.** C zählen: links 1, rechts 1. Passt.\n**2.** H zählen: links 4, rechts 2. Also {2 H2O}.\n**3.** O **ganz zuletzt**: rechts sind es jetzt 2 + 2 = 4. Wie viele {O2} brauchst du links?',
        frage: 'Rechne Schritt 3 zu Ende.', a: '4 O-Atome sind **2 Moleküle {O2}**.\n{CH4 + 2 O2 -> CO2 + 2 H2O}\nWarum O zuletzt? Weil {O2} allein steht: Änderst du es, gerät kein anderes Element durcheinander.' },
      { h: 'Trick bei ungeraden Zahlen', t: '{Al + O2 -> Al2O3}: Links kommt O immer paarweise, rechts sind es 3. Suche das **kleinste gemeinsame Vielfache** von 2 und 3: das ist 6.',
        frage: 'Wie kommst du links und rechts auf 6 O-Atome? Und wie viele Al brauchst du dann?', a: 'Links {3 O2} (6 O), rechts {2 Al2O3} (6 O). Rechts sind nun 4 Al, also links **4 Al**.\n{4 Al + 3 O2 -> 2 Al2O3}' }
    ],
    merke: ['Edukte → Produkte. Atome bleiben erhalten.', 'Nur Koeffizienten ändern, nie Indizes.', 'Reihenfolge: Metalle und C, dann H, zuletzt O.', 'Am Ende: Atome zählen und kleinste ganze Zahlen prüfen.'],
    aufgaben: [
      () => gl(RL.zufall(0, 2)),
      () => luecke('Vervollständige.', 'Die Ausgangsstoffe heißen ___, die neuen Stoffe ___. Zum Ausgleichen ändert man nur die ___.', ['Edukte', 'Produkte', 'Koeffizienten'], ['Indizes', 'Elemente'], 'Was darf man nie ändern, weil es sonst ein anderer Stoff wird?', 'Edukte → Produkte. Indizes sind tabu.'),
      () => gl(RL.zufall(3, 4)),
      () => wahl('Jemand gleicht {Mg + O2 -> MgO} aus, indem er rechts {MgO2} schreibt. Was ist das Problem?', 'Das wäre ein anderer Stoff', [['Gar nichts, die Atome stimmen ja', 'Die Zahlen gehen auf, aber die Formel von Magnesiumoxid ist MgO.'], ['Es müsste {Mg2O} heißen', 'Auch das ändert einen Index.'], ['Es fehlt ein Koeffizient vor {O2}', 'Das eigentliche Problem ist der geänderte Index.']], 'Welche Zahl wurde verändert?', 'Richtig ist {2 Mg + O2 -> 2 MgO}. Indizes gehören fest zum Stoff.'),
      () => gl(RL.zufall(5, 6)),
      () => gl(7),
      () => gl(RL.zufall(8, 9)),
      () => { const m = eins([[12, 32, 44, 'Kohlenstoff', 'Sauerstoff', 'Kohlenstoffdioxid'], [48, 32, 80, 'Magnesium', 'Sauerstoff', 'Magnesiumoxid'], [56, 32, 88, 'Eisen', 'Schwefel', 'Eisen(II)-sulfid']]); return zahlen(m[0] + ' g ' + m[3] + ' reagieren vollständig mit ' + m[1] + ' g ' + m[4] + '. Wie viel ' + m[5] + ' entsteht?', [['Masse in g', m[2]]], 'Kein Atom geht verloren. Was heißt das für die Masse?', m[0] + ' g + ' + m[1] + ' g = ' + m[2] + ' g. Die Masse bleibt erhalten.'); }
    ]
  });

  RL.themen.push({
    id: 'energie', k: 2, titel: 'Exotherm und endotherm', ziel: 'Du liest Energiediagramme und erklärst die Aktivierungsenergie.',
    karten: [
      { h: 'Energie wird frei', t: 'In jedem Stoff steckt Energie. Haben die **Produkte weniger** Energie als die Edukte, wird der Unterschied frei, zum Beispiel als Wärme oder Licht. So eine Reaktion heißt **exotherm**: ΔH ist negativ.', bild: B.energie(true),
        frage: 'Nenne eine exotherme Reaktion aus deinem Alltag.', a: 'Jede **Verbrennung** (Kerze, Gasherd), aber auch das Rosten und deine Zellatmung. „Exo“ heißt außen: Energie geht nach **außen**.' },
      { h: 'Energie wird gebraucht', t: 'Haben die **Produkte mehr** Energie als die Edukte, muss die Differenz ständig zugeführt werden. Die Reaktion ist **endotherm**: ΔH ist positiv. Beispiele: Fotosynthese, Kalkbrennen, Elektrolyse.', bild: B.energie(false),
        frage: 'Ein Kühlpack wird beim Drücken kalt. Woher kommt die Energie, die der Vorgang braucht?', a: 'Aus der **Umgebung**, also aus deiner Haut. Deshalb fühlt es sich kalt an. Endotherme Vorgänge kühlen ab oder brauchen dauernd Energiezufuhr.' },
      { h: 'Der Berg am Anfang', t: 'Auch eine exotherme Reaktion startet meist nicht von selbst. Erst muss ein „Energieberg“ überwunden werden: die **Aktivierungsenergie** {E_[A]}. Ein **Katalysator** senkt diesen Berg und wird dabei nicht verbraucht.',
        frage: 'Holz an der Luft brennt nicht einfach los. Warum brennt es aber weiter, sobald es angezündet ist?', a: 'Das Streichholz liefert die **Aktivierungsenergie**. Danach liefert die frei werdende Wärme genug Energie, um die nächsten Teilchen zu aktivieren. Ein Katalysator ändert nur {E_[A]}, **nicht ΔH**.' }
    ],
    merke: ['Exotherm: Energie wird frei, ΔH < 0, Produkte energieärmer.', 'Endotherm: Energie wird aufgenommen, ΔH > 0, Produkte energiereicher.', 'Aktivierungsenergie: Mindestenergie zum Starten.', 'Katalysator senkt die Aktivierungsenergie, ändert ΔH nicht und wird nicht verbraucht.'],
    aufgaben: [
      () => { const x = eins([true, false]); return wahl('Welche Reaktion zeigt das Diagramm?', x ? 'exotherm, ΔH < 0' : 'endotherm, ΔH > 0', [[x ? 'endotherm, ΔH > 0' : 'exotherm, ΔH < 0', 'Vergleiche die Höhe von Edukten und Produkten noch einmal.'], [x ? 'exotherm, ΔH > 0' : 'endotherm, ΔH < 0', 'Das Wort stimmt, aber das Vorzeichen passt nicht dazu.']], 'Liegen die Produkte höher oder tiefer als die Edukte?', x ? 'Produkte tiefer: Energie wurde frei.' : 'Produkte höher: Energie wurde aufgenommen.', B.energie(x)); },
      () => sortieren('Exotherm oder endotherm?', ['exotherm', 'endotherm'], [['Kerze brennt', 0], ['Eisen rostet', 0], ['Zellatmung', 0], ['Magnesium verbrennt', 0], ['Fotosynthese', 1], ['Kalkbrennen', 1], ['Elektrolyse', 1], ['Kühlpack', 1]], 'Kommt Energie heraus oder muss sie ständig hinein?', 'Verbrennen, Rosten und Atmen geben Energie ab. Die anderen brauchen Licht, Wärme oder Strom.'),
      () => luecke('Beschreibe das Diagramm einer exothermen Reaktion.', 'Zuerst steigt die Kurve um die ___ an. Dann fällt sie. Die Produkte liegen ___ als die Edukte, darum ist ΔH ___.', ['Aktivierungsenergie', 'tiefer', 'negativ'], ['höher', 'positiv'], 'Erst der Berg, dann geht es ins Tal.', 'Berg = Aktivierungsenergie, Höhenunterschied von Edukten zu Produkten = ΔH.', B.energie(true)),
      () => wahl('Was bewirkt ein Katalysator?', 'Er senkt die Aktivierungsenergie', [['Er macht die Reaktion exothermer', 'ΔH bleibt mit und ohne Katalysator gleich.'], ['Er liefert zusätzliche Energie', 'Er liefert keine Energie, er öffnet einen leichteren Weg.'], ['Er wird verbraucht und beschleunigt so', 'Er liegt am Ende unverändert vor.']], 'Welcher Teil der Kurve ändert sich?', 'Der Berg wird niedriger. Start und Ziel bleiben gleich hoch.'),
      () => wahl('Mit einem Gemisch aus Methan und Luft passiert nichts, bis ein Funke kommt. Warum?', 'Ohne Funken fehlt die Aktivierungsenergie', [['Die Reaktion ist endotherm', 'Methan verbrennt stark exotherm.'], ['Der Funke ist ein Katalysator', 'Ein Katalysator ist ein Stoff. Der Funke liefert Energie.'], ['Methan ist nicht brennbar', 'Erdgas besteht hauptsächlich aus Methan.']], 'Was braucht fast jede Reaktion zum Start?', 'Der Funke bringt die ersten Teilchen über den Berg. Danach hält sich die exotherme Reaktion selbst am Laufen.'),
      () => sortieren('Ändert das der Katalysator?', ['ja', 'nein'], [['die Aktivierungsenergie', 0], ['die Geschwindigkeit', 0], ['ΔH', 1], ['die Energie der Produkte', 1], ['die Reaktionsgleichung', 1]], 'Er verändert den Weg, nicht Start und Ziel.', 'Ein niedrigerer Berg macht die Reaktion schneller. Edukte, Produkte und ΔH bleiben.'),
      () => { const d = eins([['CH4 + 2 O2 -> CO2 + 2 H2O', -890, 1], ['CaCO3 -> CaO + CO2', 178, 0]]); return wahl('{' + d[0] + '} mit ΔH ≈ ' + (d[2] ? '−890' : '+178') + ' kJ/mol. Was bedeutet das?', d[2] ? 'Es wird Energie frei' : 'Es muss Energie zugeführt werden', [[d[2] ? 'Es muss Energie zugeführt werden' : 'Es wird Energie frei', 'Achte auf das Vorzeichen von ΔH.'], ['Die Reaktion braucht keine Aktivierungsenergie', 'Darüber sagt ΔH nichts aus.']], 'Negativ: Das System verliert Energie.', d[2] ? 'ΔH < 0, also exotherm.' : 'ΔH > 0, also endotherm. Kalk muss man ständig erhitzen.'); }
    ]
  });

  const RX = [['Zn', 'Cu^2+', 2, 'Zink', 'Kupfer-Ion'], ['Mg', 'O', 2, 'Magnesium', 'Sauerstoff'], ['Na', 'Cl', 1, 'Natrium', 'Chlor'], ['Fe', 'S', 2, 'Eisen', 'Schwefel']];
  RL.themen.push({
    id: 'redox', k: 2, titel: 'Redoxreaktionen', ziel: 'Du verfolgst, wohin die Elektronen wandern.',
    karten: [
      { h: 'Elektronen wechseln den Besitzer', t: '**Oxidation** = Elektronen **abgeben**. **Reduktion** = Elektronen **aufnehmen**. Elektronen können nicht einfach verschwinden. Darum passiert immer beides gleichzeitig: eine **Redoxreaktion**.', bild: B.uebergang('Mg', 'O', 2),
        frage: 'Magnesium verbrennt zu {MgO}, das aus {Mg^2+} und {O^2-} besteht. Was wird oxidiert, was reduziert?', a: 'Mg gibt 2 Elektronen ab: **oxidiert**. O nimmt 2 auf: **reduziert**. Merkhilfe: **R**eduktion = **R**ein mit den Elektronen.' },
      { h: 'Reduktionsmittel? Verwirrend, aber logisch', t: 'Das **Reduktionsmittel** sorgt dafür, dass der **andere** reduziert wird. Es gibt ihm Elektronen (Elektronendonator) und wird dabei selbst **oxidiert**. Beim **Oxidationsmittel** ist es umgekehrt: Es nimmt Elektronen (Elektronenakzeptor).',
        frage: 'Was ist Magnesium bei seiner Verbrennung: Oxidations- oder Reduktionsmittel?', a: '**Reduktionsmittel.** Wie ein Putzmittel nicht selbst geputzt wird, sondern andere putzt: Magnesium reduziert den Sauerstoff.' },
      { h: 'Teilgleichungen aufstellen', t: 'Man schreibt beide Vorgänge getrennt auf. Beispiel: Zink in Kupfersulfat-Lösung.\nOxidation: {Zn -> Zn^2+ + 2 e^-}\nReduktion: {Cu^2+ + 2 e^- -> Cu}\nDann addiert man beide, die Elektronen kürzen sich weg.', bild: B.uebergang('Zn', 'Cu²⁺', 2),
        frage: 'Wie lautet die Gesamtgleichung? Und was siehst du am Zinkblech?', a: '{Zn + Cu^2+ -> Zn^2+ + Cu}\nAuf dem Zink wächst ein **rotbrauner Kupferbelag**, das Zink löst sich langsam auf.' },
      { h: 'Elektronenzahl angleichen', t: 'Es müssen genauso viele Elektronen abgegeben wie aufgenommen werden. Beispiel Natrium und Chlor:\n{Na -> Na^+ + e^-}\n{Cl2 + 2 e^- -> 2 Cl^-}',
        frage: 'Links wird 1 Elektron abgegeben, unten werden 2 gebraucht. Was tun?', a: 'Die erste Gleichung **mal 2** nehmen: {2 Na -> 2 Na^+ + 2 e^-}. Zusammen: {2 Na + Cl2 -> 2 NaCl}.' }
    ],
    merke: ['Oxidation: Elektronenabgabe. Reduktion: Elektronenaufnahme.', 'Reduktionsmittel: gibt Elektronen, wird selbst oxidiert.', 'Oxidationsmittel: nimmt Elektronen, wird selbst reduziert.', 'Abgegebene = aufgenommene Elektronen.'],
    aufgaben: [
      () => sortieren('Oxidation oder Reduktion?', ['Oxidation', 'Reduktion'], [['{Mg -> Mg^2+ + 2 e^-}', 0], ['{Na -> Na^+ + e^-}', 0], ['{Zn -> Zn^2+ + 2 e^-}', 0], ['{2 I^- -> I2 + 2 e^-}', 0], ['{Cu^2+ + 2 e^- -> Cu}', 1], ['{Cl2 + 2 e^- -> 2 Cl^-}', 1], ['{O2 + 4 e^- -> 2 O^2-}', 1]], 'Stehen die Elektronen rechts (abgegeben) oder links (aufgenommen)?', 'Elektronen rechts vom Pfeil: abgegeben, Oxidation. Links: aufgenommen, Reduktion.'),
      () => { const r = eins(RX); return luecke('Wer macht was?', r[3] + ' ___ Elektronen ab und wird ___. ' + r[4] + ' wird ___.', ['gibt', 'oxidiert', 'reduziert'], ['nimmt', 'neutralisiert'], 'Reduktion = rein mit den Elektronen.', r[3] + ' wird oxidiert, ' + r[4] + ' wird reduziert.', B.uebergang(r[0], r[1].replace('^2+', '²⁺'), r[2])); },
      () => { const r = eins(RX); return wahl('Welche Rolle hat **' + r[3] + '** in dieser Reaktion?', 'Reduktionsmittel, Elektronendonator', [['Oxidationsmittel, Elektronenakzeptor', r[3] + ' gibt Elektronen ab, es nimmt keine auf.'], ['Reduktionsmittel, Elektronenakzeptor', 'Ein Akzeptor nimmt auf. Das passt nicht zum Reduktionsmittel.'], ['Katalysator', r[3] + ' wird verbraucht.']], 'Donator = Spender. Wer Elektronen spendet, reduziert den anderen.', r[3] + ' spendet Elektronen, wird selbst oxidiert und ist damit das Reduktionsmittel.', B.uebergang(r[0], r[1].replace('^2+', '²⁺'), r[2])); },
      () => { const r = eins([['Al', 3], ['Mg', 2], ['Na', 1], ['Ca', 2], ['K', 1]]); return zahlen('Wie viele Elektronen gibt ein Atom ab? {' + r[0] + ' -> ' + r[0] + '^' + (r[1] > 1 ? r[1] : '') + '+ + ? e^-}', [['Elektronen', r[1]]], 'Die Ladung rechts muss insgesamt so groß sein wie links, also 0.', r[1] + ' mal Plus und ' + r[1] + ' mal Minus ergeben 0.'); },
      () => { const r = eins([['Na', 'Cl2', 1, 2, 2, 1], ['Al', 'Cl2', 3, 2, 2, 3], ['Al', 'O2', 3, 4, 4, 3], ['Mg', 'O2', 2, 4, 2, 1], ['Fe', 'Cl2', 3, 2, 2, 3]]); return zahlen('Ein ' + r[0] + '-Atom gibt ' + r[2] + ' {e^-} ab, ein {' + r[1] + '}-Molekül nimmt ' + r[3] + ' {e^-} auf. In welchem kleinsten Verhältnis reagieren sie?', [[r[0] + '-Atome', r[4]], ['{' + r[1] + '}-Moleküle', r[5]]], 'Suche das kleinste gemeinsame Vielfache von ' + r[2] + ' und ' + r[3] + '.', r[4] + ' · ' + r[2] + ' = ' + r[4] * r[2] + ' abgegeben, ' + r[5] + ' · ' + r[3] + ' = ' + r[5] * r[3] + ' aufgenommen. Passt.', { live: v => '<p class="live">abgegeben: <b>' + v[0] * r[2] + '</b> e⁻ · aufgenommen: <b>' + v[1] * r[3] + '</b> e⁻</p>' }); },
      () => wahl('Ein Eisennagel in Kupfersulfat-Lösung bekommt einen rotbraunen Belag. Was ist passiert?', '{Cu^2+}-Ionen haben Elektronen vom Eisen aufgenommen', [['Eisen ist zu Rost geworden', 'Rost bräuchte Sauerstoff. Der Belag ist Kupfer.'], ['Kupferatome haben Elektronen abgegeben', 'In der Lösung sind Ionen. Aus ihnen werden Atome, also nehmen sie auf.'], ['Das Eisen hat sich in Kupfer verwandelt', 'Elemente verwandeln sich chemisch nicht ineinander.']], 'Aus {Cu^2+} wird Cu. Was fehlt links?', '{Cu^2+ + 2 e^- -> Cu} ist die Reduktion. Eisen ist unedler und liefert die Elektronen.'),
      () => wahl('Warum gibt es nie eine Oxidation ganz ohne Reduktion?', 'Abgegebene Elektronen müssen von einem anderen Teilchen aufgenommen werden', [['Weil immer Sauerstoff beteiligt ist', 'Auch Natrium mit Chlor ist eine Redoxreaktion, ganz ohne Sauerstoff.'], ['Weil sonst die Masse nicht stimmt', 'Elektronen wiegen fast nichts. Es geht um die Ladung.'], ['Weil Metalle immer beides machen', 'Metalle geben bei der Salzbildung nur ab.']], 'Wo sollen die Elektronen hin?', 'Freie Elektronen sammeln sich nicht an. Geber und Nehmer gehören immer zusammen.')
    ]
  });

  const SA = [
    ['Natriumchlorid', 'Na', 1, 'Cl', 1, 'NaCl'], ['Magnesiumoxid', 'Mg', 2, 'O', 2, 'MgO'], ['Calciumchlorid', 'Ca', 2, 'Cl', 1, 'CaCl2'], ['Natriumoxid', 'Na', 1, 'O', 2, 'Na2O'], ['Kaliumsulfid', 'K', 1, 'S', 2, 'K2S'],
    ['Aluminiumchlorid', 'Al', 3, 'Cl', 1, 'AlCl3'], ['Magnesiumfluorid', 'Mg', 2, 'F', 1, 'MgF2'], ['Aluminiumoxid', 'Al', 3, 'O', 2, 'Al2O3'], ['Aluminiumsulfid', 'Al', 3, 'S', 2, 'Al2S3'], ['Magnesiumnitrid', 'Mg', 2, 'N', 3, 'Mg3N2'],
    ['Eisen(III)-oxid', 'Fe', 3, 'O', 2, 'Fe2O3'], ['Eisen(II)-sulfid', 'Fe', 2, 'S', 2, 'FeS'], ['Kupfer(I)-sulfid', 'Cu', 1, 'S', 2, 'Cu2S'], ['Eisen(III)-chlorid', 'Fe', 3, 'Cl', 1, 'FeCl3']
  ];
  const q = (n, v) => '^' + (n > 1 ? n : '') + v;
  const bau = s => salz(s[0], s[1] + q(s[2], '+'), s[2], s[3] + q(s[4], '-'), s[4], s[0] + ' hat die Verhältnisformel {' + s[5] + '}.');
  RL.themen.push({
    id: 'salze', k: 2, titel: 'Salze und ihre Formeln', ziel: 'Du leitest Verhältnisformeln aus den Ionenladungen ab.',
    karten: [
      { h: 'Metall trifft Nichtmetall', t: 'Das Metall gibt Elektronen ab (**Kation**), das Nichtmetall nimmt sie auf (**Anion**). Die Ionen ziehen sich an und bilden ein **Salz**. Salzbildung ist also eine Redoxreaktion, die du schon kennst.',
        frage: 'Ein Salz ist nach außen neutral. Was folgt daraus für die Ladungen?', a: 'Die **Summe aller Plusladungen = Summe aller Minusladungen**. Das ist der Schlüssel zu jeder Salzformel.' },
      { h: 'Formel durch Ladungsausgleich', t: 'Aluminiumoxid aus {Al^3+} und {O^2-}:\n**1.** Kleinstes gemeinsames Vielfaches von 3 und 2: **6**\n**2.** 6 Plus = 2 · {Al^3+}, 6 Minus = 3 · {O^2-}\n**3.** Formel: {Al2O3}',
        frage: 'Probier es mit {Ca^2+} und {Cl^-}.', a: 'Vielfaches von 2 und 1 ist 2. Also 1 · {Ca^2+} und 2 · {Cl^-}: **{CaCl2}**. Ladungen selbst stehen in der fertigen Formel nicht mehr.' },
      { h: 'Namen', t: 'Erst das Metall, dann das Nichtmetall mit Endung **-id**:\nF Fluor**id**, Cl Chlor**id**, Br Brom**id**, I Iod**id**, O Ox**id**, S Sulf**id**, N Nitr**id**.\nDie Anzahl nennt man bei Salzen **nicht**: {CaCl2} heißt einfach Calciumchlorid.',
        frage: 'Warum braucht man bei Salzen kein „di“ oder „tri“?', a: 'Weil sich die Anzahl aus den Ladungen **zwingend ergibt**. Calcium ist immer 2+, Chlorid immer 1−. Es gibt nur eine Möglichkeit.' },
      { h: 'Metalle mit mehreren Ladungen', t: 'Nebengruppenmetalle können verschiedene Ionen bilden: {Fe^2+} und {Fe^3+}, {Cu^+} und {Cu^2+}. Dann steht die Ladung als **römische Zahl** im Namen: Eisen(II)-oxid ist {FeO}, Eisen(III)-oxid ist {Fe2O3}.',
        frage: 'Was sagt die III in Eisen(III)-chlorid: die Zahl der Eisenatome oder die Ladung?', a: 'Die **Ladung**: {Fe^3+}. Zum Ausgleich braucht es 3 {Cl^-}, also {FeCl3}. Es ist nur ein Eisen-Ion je Formeleinheit.' }
    ],
    merke: ['Salze sind neutral: Plusladungen = Minusladungen.', 'Kleinstes gemeinsames Vielfaches der Ladungen suchen, dann Ionen zählen.', 'Name: Metall + Nichtmetall mit -id, ohne Zahlwort.', 'Römische Zahl = Ladung des Metall-Ions.'],
    aufgaben: [
      () => bau(SA[RL.zufall(0, 4)]), () => bau(SA[RL.zufall(5, 9)]), () => bau(SA[RL.zufall(10, 13)]),
      () => { const w = probe([['O', 'oxid'], ['S', 'sulfid'], ['Cl', 'chlorid'], ['N', 'nitrid'], ['F', 'fluorid'], ['Br', 'bromid'], ['I', 'iodid']], 3); return luecke('Wie heißt das Anion?', w.map(x => '{' + x[0] + '^' + ({ O: '2-', S: '2-', N: '3-' }[x[0]] || '-') + '} → ___').join('\n'), w.map(x => x[1]), ['nitrat', 'sulfat'], 'Endung -id. Einige kommen vom lateinischen Namen.', w.map(x => x[0] + ': ' + x[1]).join(', ') + '.'); },
      () => { const s = eins(SA), f = probe(SA.filter(x => x !== s && x[0] !== s[0]), 3); return wahl('Wie heißt {' + s[5] + '}?', s[0], f.map(x => [x[0], 'Das wäre {' + x[5] + '}.']), 'Metall zuerst, dann das Nichtmetall mit -id.', '{' + s[5] + '} ist ' + s[0] + '.'); },
      () => { const s = eins([['Fe2O3', 'Fe', 3], ['FeO', 'Fe', 2], ['Cu2S', 'Cu', 1], ['CuO', 'Cu', 2], ['FeCl3', 'Fe', 3], ['CuCl2', 'Cu', 2]]); return zahlen('Welche Ladung trägt das Metall-Ion in {' + s[0] + '}?', [['Ladung +', s[2]]], 'Rechne vom Nichtmetall aus: Oxid und Sulfid sind 2−, Chlorid ist 1−. Alles zusammen muss 0 ergeben.', 'Es liegt {' + s[1] + q(s[2], '+') + '} vor. Im Namen steht (' + RL.roem(s[2]) + ').'); },
      () => { const s = eins(SA.slice(2)); return wahl('Warum lautet die Formel von ' + s[0] + ' {' + s[5] + '}?', 'Weil sich nur so alle Ladungen zu null ausgleichen', [['Weil man die Ladungen als Index übernimmt', 'Das klappt manchmal zufällig über Kreuz, aber bei {MgO} oder {FeS} geht es schief.'], ['Weil die Atome sich Elektronen teilen', 'Das ist die Elektronenpaarbindung. Bei Salzen werden Elektronen übertragen.'], ['Weil es so viele Atome im Molekül sind', 'Salze bestehen nicht aus Molekülen.']], 'Was gilt für die Gesamtladung jedes Salzes?', 'Plus und Minus müssen sich exakt aufheben, im kleinsten ganzzahligen Verhältnis.'); }
    ]
  });

  const MI = [['Ammonium', 'NH4', 1], ['Hydroxid', 'OH', -1], ['Nitrat', 'NO3', -1], ['Carbonat', 'CO3', -2], ['Sulfat', 'SO4', -2], ['Phosphat', 'PO4', -3]];
  const mf = m => '{' + m[1] + '^' + (Math.abs(m[2]) > 1 ? Math.abs(m[2]) : '') + (m[2] > 0 ? '+' : '-') + '}';
  const MS = [['Kaliumnitrat', 'K', 1, 'NO3', 1, 'KNO3'], ['Calciumcarbonat', 'Ca', 2, 'CO3', 2, 'CaCO3'], ['Calciumhydroxid', 'Ca', 2, 'OH', 1, 'Ca(OH)2'], ['Natriumcarbonat', 'Na', 1, 'CO3', 2, 'Na2CO3'], ['Ammoniumsulfat', 'NH4', 1, 'SO4', 2, '(NH4)2SO4'], ['Ammoniumchlorid', 'NH4', 1, 'Cl', 1, 'NH4Cl'], ['Aluminiumsulfat', 'Al', 3, 'SO4', 2, 'Al2(SO4)3'], ['Calciumphosphat', 'Ca', 2, 'PO4', 3, 'Ca3(PO4)2'], ['Ammoniumcarbonat', 'NH4', 1, 'CO3', 2, '(NH4)2CO3'], ['Eisen(III)-sulfat', 'Fe', 3, 'SO4', 2, 'Fe2(SO4)3']];
  RL.themen.push({
    id: 'molekuelionen', k: 2, titel: 'Molekül-Ionen', ziel: 'Du kennst sechs wichtige Molekül-Ionen und baust Salze mit ihnen.',
    karten: [
      { h: 'Ionen aus mehreren Atomen', t: 'Manche Ionen bestehen aus mehreren fest verbundenen Atomen und tragen **zusammen** eine Ladung:\n{NH4^+} Ammonium\n{OH^-} Hydroxid, {NO3^-} Nitrat\n{CO3^2-} Carbonat, {SO4^2-} Sulfat\n{PO4^3-} Phosphat',
        frage: 'Eins davon tanzt aus der Reihe. Welches?', a: '**Ammonium** {NH4^+}. Es ist das einzige **positive** in der Liste. Es nimmt im Salz den Platz des Metall-Ions ein.' },
      { h: 'Sulfid oder Sulfat?', t: 'Die Endung verrät viel. **-id** ist meist ein einzelnes Atom-Ion, **-at** heißt: Sauerstoff ist dabei.\n{S^2-} Sulf**id**, {SO4^2-} Sulf**at**\n{N^3-} Nitr**id**, {NO3^-} Nitr**at**',
        frage: 'Welche Ausnahme steckt in der ersten Liste?', a: '**Hydroxid** {OH^-}: endet auf -id, enthält aber zwei Atome. Muss man sich merken.' },
      { h: 'Klammern setzen', t: 'Molekül-Ionen bleiben immer **als Ganzes** zusammen. Braucht man mehrere, kommt das Ion in **Klammern**. Calciumhydroxid: {Ca^2+} braucht 2 · {OH^-}, also {Ca(OH)2}.',
        frage: 'Was ginge schief, wenn du {CaOH2} schreibst?', a: 'Dann stünden dort 1 O und 2 H. Gemeint sind aber **2 O und 2 H**. Die Klammer sagt: das ganze Ion zweimal.' }
    ],
    merke: ['NH₄⁺ Ammonium, OH⁻ Hydroxid, NO₃⁻ Nitrat.', 'CO₃²⁻ Carbonat, SO₄²⁻ Sulfat, PO₄³⁻ Phosphat.', '-at: mit Sauerstoff. -id: meist ein einzelnes Atom-Ion.', 'Mehr als ein Molekül-Ion: Klammer setzen.'],
    aufgaben: [
      () => { const w = probe(MI, 3); return luecke('Ordne die Namen zu.', w.map(x => mf(x) + ' → ___').join('\n'), w.map(x => x[0]), MI.filter(x => !w.includes(x)).slice(0, 2).map(x => x[0]), 'S wie Sulfat, P wie Phosphat, C wie Carbonat.', w.map(x => x[0] + ' ' + mf(x)).join(', ') + '.'); },
      () => { const m = eins(MI), f = [m[2] > 0 ? -1 : 1, m[2] - 1 === 0 ? 2 : m[2] - 1, m[2] + 1 === 0 ? -3 : m[2] + 1].filter((x, i, a) => x !== m[2] && a.indexOf(x) === i); return wahl('Welche Ladung trägt das ' + m[0] + '-Ion?', mf(m), f.map(x => [mf([0, m[1], x]), 'Die Ladung stimmt nicht.']), 'Nur Ammonium ist positiv. Phosphat hat die größte Ladung.', m[0] + ' ist ' + mf(m) + '.'); },
      ...[[0, 3], [4, 6], [7, 9]].map(r => () => { const s = MS[RL.zufall(r[0], r[1])]; return salz(s[0], s[1] + q(s[2], '+'), s[2], s[3] + q(s[4], '-'), s[4], s[0] + ' ist {' + s[5] + '}.'); }),
      () => sortieren('Atom-Ion oder Molekül-Ion?', ['Atom-Ion', 'Molekül-Ion'], [['Sulfid', 0], ['Nitrid', 0], ['Chlorid', 0], ['Oxid', 0], ['Sulfat', 1], ['Nitrat', 1], ['Carbonat', 1], ['Hydroxid', 1], ['Ammonium', 1]], '-at bedeutet Sauerstoff dabei. Und es gibt eine Ausnahme mit -id.', 'Hydroxid {OH^-} ist trotz der Endung -id ein Molekül-Ion.'),
      () => { const s = eins(MS), f = probe(MS.filter(x => x !== s), 3); return wahl('Wie heißt {' + s[5] + '}?', s[0], f.map(x => [x[0], 'Das wäre {' + x[5] + '}.']), 'Zerlege die Formel in Kation und Anion.', '{' + s[5] + '} ist ' + s[0] + '.'); },
      () => { const s = eins(MS.filter(x => x[5].includes('('))), a = RL.atome(s[5]); return zahlen('Wie viele O-Atome und H-Atome stecken in {' + s[5] + '}?', [['O', a.O || 0], ['H', a.H || 0]], 'Index hinter der Klammer mal Index in der Klammer.', '{' + s[5] + '} enthält ' + (a.O || 0) + ' O und ' + (a.H || 0) + ' H.'); }
    ]
  });

  RL.themen.push({
    id: 'elektrolyse', k: 2, titel: 'Elektrolyse und Akku', ziel: 'Du erklärst, wie Strom eine Redoxreaktion umkehrt.',
    karten: [
      { h: 'Eine Reaktion erzwingen', t: 'Manche Redoxreaktionen laufen nicht von allein. Mit **Strom** kann man sie erzwingen: **Elektrolyse**. In der Lösung wandern die Ionen zu den Elektroden: Kationen zum Minuspol (**Kathode**), Anionen zum Pluspol (**Anode**).', bild: B.elektrolyse(),
        frage: 'Warum wandert {Zn^2+} ausgerechnet zum Minuspol?', a: 'Gegensätzliche Ladungen **ziehen sich an**. Plus-Ion zum Minuspol, Minus-Ion zum Pluspol.' },
      { h: 'Was passiert an den Elektroden?', t: 'Am Minuspol gibt es viele Elektronen, die Kationen **nehmen sie auf**:\nKathode: {Zn^2+ + 2 e^- -> Zn}\nAm Pluspol geben Anionen Elektronen **ab**:\nAnode: {2 I^- -> I2 + 2 e^-}',
        frage: 'Welcher Vorgang ist die Oxidation, welcher die Reduktion?', a: '**Kat**hode = **Red**uktion, **An**ode = **Ox**idation. Merkwörter: **KatRed** und **AnOx**. Man sieht grauen Zinkbelag und braunes Iod.' },
      { h: 'Freiwillig oder erzwungen?', t: 'Zink und Iod reagieren **freiwillig** zu Zinkiodid. Dabei wird Energie frei. Die Elektrolyse dreht das um und braucht Energie. Redoxreaktionen sind also **umkehrbar**.', bild: B.akku(),
        frage: 'Wo in deinem Alltag passiert genau dieses Hin und Her jeden Tag?', a: 'Im **Akku** deines Handys. **Entladen**: freiwillig, chemische Energie wird zu Strom. **Laden**: erzwungen, Strom wird zu chemischer Energie. Normale Batterien lassen sich so nicht umkehren.' }
    ],
    merke: ['Elektrolyse: durch Strom erzwungene Redoxreaktion.', 'KatRed: Kathode (−), Reduktion. AnOx: Anode (+), Oxidation.', 'Kationen wandern zur Kathode, Anionen zur Anode.', 'Akku: Entladen freiwillig, Laden erzwungen.'],
    aufgaben: [
      () => sortieren('Kathode (−) oder Anode (+) bei der Elektrolyse?', ['Kathode', 'Anode'], [['Reduktion', 0], ['Minuspol', 0], ['hierhin wandert {Zn^2+}', 0], ['{Cu^2+ + 2 e^- -> Cu}', 0], ['Oxidation', 1], ['Pluspol', 1], ['hierhin wandert {I^-}', 1], ['{2 Cl^- -> Cl2 + 2 e^-}', 1]], 'KatRed und AnOx.', 'Kathode: Minuspol, Reduktion, Kationen. Anode: Pluspol, Oxidation, Anionen.'),
      () => { const s = eins([['Zinkiodid', '{ZnI2}', 'Zink', 'Iod', 'Zink-Ionen', 'Iodid-Ionen'], ['Kupfer(II)-chlorid', '{CuCl2}', 'Kupfer', 'Chlor', 'Kupfer-Ionen', 'Chlorid-Ionen']]); return luecke('Elektrolyse von ' + s[0] + '-Lösung ' + s[1] + '.', 'An der Kathode nehmen die ___ Elektronen auf, es entsteht ___. An der Anode entsteht ___.', [s[4], s[2], s[3]], [s[5], 'Wasserstoff'], 'Kationen gehen zur Kathode.', 'Kathode: ' + s[2] + ' durch Reduktion. Anode: ' + s[3] + ' durch Oxidation.', s[0] === 'Zinkiodid' ? B.elektrolyse() : ''); },
      () => sortieren('Freiwillig oder erzwungen?', ['freiwillig', 'erzwungen'], [['Akku entladen', 0], ['Handy läuft', 0], ['Zink reagiert mit Iod', 0], ['Akku laden', 1], ['Elektrolyse', 1], ['Zinkiodid zerlegen', 1]], 'Kommt Energie heraus oder muss sie hinein?', 'Freiwillige Reaktionen liefern Energie, erzwungene brauchen elektrische Energie.'),
      () => luecke('Beschreibe die Energieumwandlung im Akku.', 'Beim Entladen wird ___ Energie in ___ Energie umgewandelt. Beim ___ läuft es umgekehrt.', ['chemische', 'elektrische', 'Laden'], ['Bewegungs-', 'Verbrennen'], 'Was kommt beim Entladen aus dem Akku heraus?', 'Entladen: chemisch → elektrisch. Laden: elektrisch → chemisch.', B.akku()),
      () => wahl('Was beobachtest du bei der Elektrolyse von Kupfer(II)-chlorid-Lösung?', 'Rotbrauner Belag an der Kathode, stechender Geruch an der Anode', [['Rotbrauner Belag an der Anode', 'Kupfer-Ionen sind positiv und wandern zum Minuspol, der Kathode.'], ['Beide Elektroden bleiben unverändert', 'An beiden Elektroden laufen Reaktionen ab.'], ['Braune Färbung durch Iod', 'Iod ist in Kupfer(II)-chlorid gar nicht enthalten.']], 'Welche Farbe hat Kupfer? Welches Gas entsteht aus Chlorid?', 'Kathode: {Cu^2+ + 2 e^- -> Cu}. Anode: {2 Cl^- -> Cl2 + 2 e^-}, Chlor riecht stechend.'),
      () => zahlen('Addiere die Teilgleichungen: {Zn^2+ + 2 e^- -> Zn} und {2 I^- -> I2 + 2 e^-}. Wie viele Teilchen stehen links in der Gesamtgleichung?', [['{Zn^2+}', 1], ['{I^-}', 2], ['{e^-}', 0]], 'Die Elektronen stehen auf beiden Seiten und kürzen sich weg.', '{Zn^2+ + 2 I^- -> Zn + I2}. Freie Elektronen bleiben nie übrig.'),
      () => wahl('Warum leitet die Lösung den Strom überhaupt?', 'Weil sich geladene Ionen frei bewegen können', [['Weil Wasser ein Metall enthält', 'In der Lösung schwimmen Ionen, kein Metall.'], ['Weil Elektronen durch das Wasser schwimmen', 'Im Draht fließen Elektronen, in der Lösung wandern Ionen.'], ['Weil reines Wasser gut leitet', 'Reines Wasser leitet sehr schlecht.']], 'Was transportiert in der Lösung die Ladung?', 'In der Lösung wandern Ionen, im Draht Elektronen. Beides zusammen schließt den Stromkreis.')
    ]
  });

  RL.themen.push({
    id: 'gitter', k: 2, titel: 'Ionengitter', ziel: 'Du erklärst Eigenschaften von Salzen mit ihrem Gitter.',
    karten: [
      { h: 'Plus neben Minus', t: 'Die **Ionenbindung** ist die elektrostatische Anziehung zwischen Kationen und Anionen. Sie wirkt **in alle Richtungen**. Darum bilden Salze ein regelmäßiges **Ionengitter**. Bei NaCl hat jedes Ion 6 Nachbarn der anderen Sorte (Koordinationszahl 6).', bild: B.gitter(false),
        frage: 'Kochsalz schmilzt erst bei etwa 800 °C. Warum so spät?', a: 'Um das Gitter aufzubrechen, muss die **starke Anziehung** sehr vieler Ionen überwunden werden. Das braucht viel Energie, also eine hohe Temperatur.' },
      { h: 'Hart, aber spröde', t: 'Schlägst du auf einen Salzkristall, verschieben sich die Schichten.', bild: B.gitter(true),
        frage: 'Schau auf die gestrichelte Linie. Was passiert dort?', a: 'Jetzt liegen **gleiche Ladungen übereinander**: Plus auf Plus, Minus auf Minus. Sie **stoßen sich ab** und der Kristall bricht. Deshalb sind Salze spröde.' },
      { h: 'Leitet Salz Strom?', t: 'Strom fließt nur, wenn sich **Ladungsträger bewegen** können. Festes Salz leitet nicht. Geschmolzenes und in Wasser gelöstes Salz leitet.',
        frage: 'Ionen sind doch in allen drei Fällen da. Wo ist der Unterschied?', a: 'Im festen Gitter sitzen die Ionen **fest auf ihren Plätzen**. In der Schmelze und in der Lösung sind sie **frei beweglich**. Beim Lösen lagern sich Wassermoleküle um die Ionen und ziehen sie heraus (Hydratation).' },
      { h: 'Wer hält stärker zusammen?', t: 'Die Anziehung wird stärker, je **höher die Ladung** und je **kleiner die Ionen** sind.\nKCl 770 °C, NaCl 801 °C, CaO etwa 2600 °C, MgO etwa 2800 °C.',
        frage: 'Warum schmilzt MgO so viel später als NaCl?', a: '{Mg^2+} und {O^2-} sind **doppelt geladen** und klein, {Na^+} und {Cl^-} nur einfach geladen. Die Anziehung ist viel stärker. Bei KCl und NaCl sind die Ladungen gleich, aber {Na^+} ist kleiner als {K^+}.' }
    ],
    merke: ['Ionenbindung: Anziehung zwischen Kationen und Anionen in alle Richtungen.', 'Hohe Schmelztemperatur: starke Anziehung im Gitter.', 'Spröde: verschobene Schichten, gleiche Ladungen stoßen sich ab.', 'Leitet nur als Schmelze oder Lösung (bewegliche Ionen).', 'Höhere Ladung und kleinere Ionen: höhere Schmelztemperatur.'],
    aufgaben: [
      () => luecke('Erkläre, warum Salze spröde sind.', 'Ein Schlag ___ die Schichten im Gitter. Dann stehen sich ___ Ladungen gegenüber und stoßen sich ab. Der Kristall ___.', ['verschiebt', 'gleiche', 'bricht'], ['ungleiche', 'schmilzt', 'verbindet'], 'Schau dir die Mitte des Bildes an.', 'Verschieben → gleiche Ladungen nebeneinander → Abstoßung → Bruch.', B.gitter(true)),
      () => sortieren('Leitet Natriumchlorid hier den Strom?', ['leitet', 'leitet nicht'], [['als Schmelze', 0], ['gelöst in Wasser', 0], ['als Salzkristall', 1], ['als trockenes Salzpulver', 1]], 'Können sich die Ionen frei bewegen?', 'Nur bewegliche Ionen transportieren Ladung.', 4),
      () => { const p = eins([['MgO', 'NaCl', 'Die Ionen in MgO sind höher geladen (2+ und 2−)'], ['NaCl', 'KCl', 'Das {Na^+}-Ion ist kleiner als das {K^+}-Ion'], ['CaO', 'NaCl', 'Die Ionen in CaO sind höher geladen (2+ und 2−)'], ['MgO', 'CaO', 'Das {Mg^2+}-Ion ist kleiner als das {Ca^2+}-Ion']]); const alle = ['Die Ionen in ' + p[0] + ' sind höher geladen (2+ und 2−)', p[1] + ' besteht aus Molekülen', p[0] + ' hat mehr Atome in der Formel']; const klein = p[2].startsWith('Das'); return wahl('Warum schmilzt {' + p[0] + '} bei höherer Temperatur als {' + p[1] + '}?', p[2], (klein ? [[alle[0], 'Die Ladungen sind hier bei beiden Salzen gleich.']] : [['Die Ionen in ' + p[0] + ' sind größer', 'Größere Ionen würden die Anziehung schwächen.']]).concat([[alle[1], 'Beide sind Salze mit Ionengitter.'], [alle[2], 'Beide Formeln haben gleich viele Ionen.']]), 'Vergleiche zuerst die Ladungen. Sind sie gleich, entscheidet die Größe.', p[2] + '. Das macht die Anziehung stärker.'); },
      () => sortieren('Welche Ursache steckt hinter der Eigenschaft?', ['starke Anziehung', 'bewegliche Ionen', 'Abstoßung nach Verschieben'], [['hohe Schmelztemperatur', 0], ['bei Raumtemperatur fest', 0], ['Lösung leitet Strom', 1], ['Schmelze leitet Strom', 1], ['Kristall ist spröde', 2], ['Salz zersplittert unter dem Hammer', 2]], 'Stell dir jeweils vor, was die Ionen tun.', 'Schmelzen = Anziehung überwinden. Leiten = Ionen wandern. Brechen = gleiche Ladungen stoßen sich ab.'),
      () => wahl('Was ist eine Ionenbindung?', 'Anziehung zwischen Kationen und Anionen', [['Ein gemeinsames Elektronenpaar', 'Das ist die Elektronenpaarbindung bei Molekülen.'], ['Anziehung zwischen Kern und eigenen Elektronen', 'Die hält das einzelne Atom zusammen.'], ['Abstoßung gleicher Ladungen', 'Abstoßung hält nichts zusammen.']], 'Welche Teilchen sind im Salz?', 'Entgegengesetzt geladene Ionen ziehen sich elektrostatisch an, in alle Richtungen.'),
      () => zahlen('Wie viele direkte Nachbarn der anderen Ladung hat jedes Ion im NaCl-Gitter?', [['Nachbarn', 6]], 'Denk räumlich: links, rechts, vorne, hinten …', '… und oben und unten: 6. Man nennt das Koordinationszahl.'),
      () => luecke('Was passiert, wenn sich Salz in Wasser löst?', '___ lagern sich an die Ionen an und ziehen sie aus dem ___. Danach sind die Ionen ___.', ['Wassermoleküle', 'Gitter', 'beweglich'], ['Elektronen', 'Kern', 'neutral'], 'Der Vorgang heißt Hydratation, von griechisch hydor, Wasser.', 'Die Ionen verschwinden nicht. Sie sind nur einzeln von Wasser umhüllt und leiten den Strom.')
    ]
  });
})();
