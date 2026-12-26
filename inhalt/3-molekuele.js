/* Kapitel 3: Moleküle bis Kohlenwasserstoffe (Ende des Spiels, keine Alkohole) */
(function () {
  'use strict';
  const { wahl, sortieren, luecke, zahlen, ausgleichen } = RL.A, B = RL.B, eins = RL.eins, probe = RL.probe;
  RL.kapitel.push({ nr: 3, titel: 'Moleküle und Kohlenwasserstoffe', satz: 'Vom gemeinsamen Elektronenpaar bis zu Alkanen, Alkenen und Alkinen.' });

  // Name: [bindende Paare, freie Paare gesamt]
  const VS = { H2: [1, 0], Cl2: [1, 6], O2: [2, 4], N2: [3, 2], H2O: [2, 2], NH3: [3, 1], CH4: [4, 0], CO2: [4, 4], HCl: [1, 3] };
  RL.themen.push({
    id: 'bindung', k: 3, titel: 'Elektronenpaarbindung', ziel: 'Du liest Valenzstrichformeln und prüfst die Oktettregel.',
    karten: [
      { h: 'Teilen statt übertragen', t: 'Treffen zwei **Nichtmetalle** aufeinander, will keines Elektronen abgeben. Also **teilen** sie sich Elektronen. Ein gemeinsames Paar heißt **bindendes Elektronenpaar** und zählt für beide Atome.', bild: B.mol('H2'),
        frage: 'Jedes H-Atom bringt 1 Elektron mit. Wie viele Elektronen hat jedes H in {H2}?', a: 'Beide dürfen das gemeinsame Paar mitzählen, also hat jedes **2**, wie Helium. Der Strich zwischen den Atomen steht für dieses Paar.' },
      { h: 'Bindende und freie Paare', t: 'In der **Valenzstrichformel** ist jeder Strich ein **Elektronenpaar**. Striche **zwischen** Atomen sind bindend. Striche **an einem** Atom sind **freie** (nichtbindende) Paare.', bild: B.mol('H2O'),
        frage: 'Zähle beim O-Atom im Wasser nach: Kommt es auf 8 Elektronen?', a: '2 bindende + 2 freie Paare = 4 Paare = **8 Elektronen**. Das Oktett ist erfüllt.' },
      { h: 'Mehrfachbindungen', t: 'Reicht ein gemeinsames Paar nicht für das Oktett, teilen sich Atome zwei oder drei: **Doppel-** und **Dreifachbindung**. Sie sind **kürzer und fester** als Einfachbindungen.', bild: B.mol('N2'),
        frage: 'Warum braucht Stickstoff {N2} gleich drei gemeinsame Paare?', a: 'N hat 5 Valenzelektronen, es fehlen **3** bis zum Oktett. Also bringt jedes Atom 3 Elektronen in die Bindung ein. Diese starke Dreifachbindung macht Stickstoff so reaktionsträge.' },
      { h: 'Bindigkeit: wie viele Arme?', t: 'Die Zahl der Bindungen, die ein Atom eingeht, heißt **Bindigkeit**. Faustregel: **8 − Hauptgruppe**.\nHalogene 1, O 2, N 3, C 4. Wasserstoff hat immer 1.', bild: B.mol('CH4'),
        frage: 'Wie viele H-Atome bindet Phosphor (V. Hauptgruppe)?', a: '8 − 5 = **3**, also {PH3}. Kohlenstoff mit seinen vier Armen ist der Star: Aus ihm bestehen die Ketten, zu denen wir am Ende kommen.' }
    ],
    merke: ['Nichtmetalle teilen sich Elektronenpaare.', 'Strich zwischen Atomen: bindendes Paar. Strich an einem Atom: freies Paar.', 'Jedes Atom soll 8 Außenelektronen erreichen (H: 2).', 'Bindigkeit = 8 − Hauptgruppe: Halogene 1, O 2, N 3, C 4. H immer 1.', 'Mehrfachbindungen sind kürzer und fester.'],
    aufgaben: [
      () => { const e = eins([['Fluor', 7, 1], ['Chlor', 7, 1], ['Sauerstoff', 6, 2], ['Stickstoff', 5, 3], ['Kohlenstoff', 4, 4], ['Schwefel', 6, 2]]); return zahlen('Wie viele Bindungen geht **' + e[0] + '** normalerweise ein?', [['Bindigkeit', e[2]]], '8 minus Hauptgruppe.', '8 − ' + e[1] + ' = ' + e[2] + '.'); },
      () => { const m = eins(Object.keys(VS)); return zahlen('Zähle die Elektronenpaare in {' + m + '}.', [['bindende Paare', VS[m][0]], ['freie Paare', VS[m][1]]], 'Bindend: Striche zwischen zwei Atomen. Eine Doppelbindung sind zwei Paare. Frei: Striche an nur einem Atom.', '{' + m + '}: ' + VS[m][0] + ' bindend, ' + VS[m][1] + ' frei.', { bild: B.mol(m) }); },
      () => sortieren('Welche Bindungsart?', ['Ionenbindung', 'Elektronenpaarbindung'], [['{NaCl}', 0], ['{MgO}', 0], ['{CaCl2}', 0], ['{H2O}', 1], ['{CO2}', 1], ['{NH3}', 1], ['{Cl2}', 1], ['{CH4}', 1]], 'Metall dabei? Dann wird übertragen statt geteilt.', 'Metall + Nichtmetall: Ionenbindung. Nichtmetall + Nichtmetall: Elektronenpaarbindung.'),
      () => sortieren('Einfach-, Doppel- oder Dreifachbindung?', ['einfach', 'doppelt', 'dreifach'], [['{H2}', 0], ['{Cl2}', 0], ['{HCl}', 0], ['{O2}', 1], ['{CO2}', 1], ['{N2}', 2]], 'Wie viele Elektronen fehlen jedem Atom bis zum Oktett?', 'O fehlen 2, N fehlen 3, Halogenen und H fehlt 1.'),
      () => { const m = eins([['C', 'H', 'CH4', 4], ['N', 'H', 'NH3', 3], ['O', 'H', 'H2O', 2], ['S', 'H', 'H2S', 2], ['C', 'Cl', 'CCl4', 4], ['P', 'Cl', 'PCl3', 3]]); return zahlen('Wie viele ' + m[1] + '-Atome braucht ein ' + m[0] + '-Atom, um sein Oktett zu füllen?', [[m[1] + '-Atome', m[3]]], 'Wie viele Arme hat ' + m[0] + '? ' + m[1] + ' hat nur einen.', 'Bindigkeit ' + m[3] + ' ergibt {' + m[2] + '}.'); },
      () => luecke('Vergleiche die Bindungen zwischen C-Atomen.', 'Bei der Dreifachbindung liegen die Atome ___ zusammen als bei der Einfachbindung, und sie lässt sich ___ trennen. Sie besteht aus ___ gemeinsamen Elektronenpaaren.', ['näher', 'schwerer', 'drei'], ['weiter', 'leichter', 'sechs'], 'Mehr gemeinsame Elektronen ziehen die Kerne stärker zusammen.', 'Einfach 154 pm, doppelt 134 pm, dreifach 120 pm. Und die Bindungsenergie steigt.'),
      () => wahl('Warum ist Helium einatomig, Wasserstoff aber zweiatomig?', 'Helium hat schon zwei Elektronen und damit eine volle Stufe', [['Helium ist zu schwer für Bindungen', 'Die Masse spielt für Bindungen keine Rolle.'], ['Wasserstoff ist ein Metall', 'Wasserstoff ist ein Nichtmetall.'], ['Helium hat keine Elektronen', 'Helium hat zwei.']], 'Wer braucht einen Partner, um eine volle Stufe zu erreichen?', 'H fehlt ein Elektron, darum teilen sich zwei H-Atome ein Paar. He ist schon zufrieden.')
    ]
  });

  const FL = [['N in {NH4^+}', 5, 0, 4, 'NH4+'], ['O in {OH^-}', 6, 6, 1, 'OH-'], ['O in {H3O^+}', 6, 2, 3, 'H3O+'], ['O in {H2O}', 6, 4, 2, 'H2O'], ['N in {NH3}', 5, 2, 3, 'NH3'], ['C in {CO2}', 4, 0, 4, 'CO2']];
  const vz = x => x > 0 ? '+' + x : x < 0 ? '−' + -x : '0';
  RL.themen.push({
    id: 'formalladung', k: 3, titel: 'Formalladung und Mesomerie', ziel: 'Du berechnest Formalladungen und erkennst Grenzformeln.',
    karten: [
      { h: 'Wem gehört welches Elektron?', t: 'Um zu prüfen, wo in einem Molekül-Ion die Ladung sitzt, verteilt man die Elektronen: **freie Elektronen** gehören ganz dem Atom, von jeder **Bindung** bekommt es **eines**.\n**Formalladung = Valenzelektronen − (freie Elektronen + Bindungsstriche)**', bild: B.mol('NH4+'),
        frage: 'Rechne für N im Ammonium-Ion: 5 Valenzelektronen, keine freien, 4 Striche.', a: '5 − (0 + 4) = **+1**. Dem Stickstoff fehlt formal ein Elektron. Genau das ist die Ladung des ganzen Ions.' },
      { h: 'Achtung bei freien Paaren', t: 'Im Hydroxid-Ion hat O drei freie Paare. Zähle die **Elektronen**, nicht die Paare: Das sind **6** freie Elektronen.', bild: B.mol('OH-'),
        frage: 'Rechne für O: 6 Valenzelektronen, 6 freie, 1 Strich.', a: '6 − (6 + 1) = **−1**. Die Summe aller Formalladungen ist immer die Gesamtladung des Teilchens: 0 beim Molekül, die Ionenladung beim Ion.' },
      { h: 'Mehrere richtige Formeln', t: 'Für Schwefeltrioxid {SO3} kann man die Doppelbindung an drei verschiedene O-Atome zeichnen. Alle drei Formeln sind gleichwertig: **mesomere Grenzformeln**, verbunden mit dem Pfeil ↔.', bild: '<div class="reihe">' + B.mol('SO3a') + '<span>↔</span>' + B.mol('SO3b') + '<span>↔</span>' + B.mol('SO3c') + '</div>',
        frage: 'Springt das Molekül zwischen den drei Formeln hin und her?', a: '**Nein.** Das echte Teilchen liegt **dazwischen**: Die Elektronen sind über alle drei Bindungen verteilt (**delokalisiert**). Darum sind alle drei Bindungen gleich lang. Verschoben werden auf dem Papier nur Elektronenpaare, nie Atome.' }
    ],
    merke: ['Formalladung = Valenzelektronen − (freie Elektronen + Bindungsstriche).', 'Ein freies Paar sind 2 Elektronen.', 'Summe der Formalladungen = Gesamtladung.', 'Grenzformeln: gleiche Atomlage, andere Elektronenpaare. Das echte Teilchen liegt dazwischen.'],
    aufgaben: [
      ...[[0, 2], [3, 5]].map(r => () => { const f = FL[RL.zufall(r[0], r[1])], w = f[1] - f[2] - f[3]; return zahlen('Sammle die Werte für das Atom ' + f[0] + '.', [['Valenzelektronen', f[1]], ['freie Elektronen', f[2]], ['Bindungsstriche', f[3]]], 'Valenzelektronen = Hauptgruppe. Jedes freie Paar zählt als 2 Elektronen.', f[1] + ' − (' + f[2] + ' + ' + f[3] + ') = **' + vz(w) + '** als Formalladung.', { bild: B.mol(f[4]), live: v => '<p class="live">' + v[0] + ' − (' + v[1] + ' + ' + v[2] + ') = <b>' + vz(v[0] - v[1] - v[2]) + '</b></p>' }); }),
      () => { const f = eins(FL), w = f[1] - f[2] - f[3], x = [w + 1, w - 1, w === 0 ? 2 : -w].filter((y, i, a) => y !== w && a.indexOf(y) === i); return wahl('Welche Formalladung hat ' + f[0] + '?', vz(w), x.map(y => [vz(y), 'Rechne nach: Valenzelektronen − (freie Elektronen + Striche).']), 'Hauptgruppe ablesen, freie Elektronen (nicht Paare) zählen, Striche zählen.', f[1] + ' − (' + f[2] + ' + ' + f[3] + ') = ' + vz(w) + '.', B.mol(f[4]).replace(/<text[^>]*mittel rot[^>]*>[^<]*<\/text>/g, '')); },
      () => sortieren('Was stimmt über Mesomerie?', ['stimmt', 'stimmt nicht'], [['Die Atome bleiben an ihrem Platz', 0], ['Nur Elektronenpaare werden verschoben', 0], ['Das echte Teilchen liegt zwischen den Formeln', 0], ['Alle S–O-Bindungen in {SO3} sind gleich lang', 0], ['Das Molekül springt zwischen den Formeln', 1], ['Eine Grenzformel ist die richtige', 1], ['Es ist ein chemisches Gleichgewicht', 1]], 'Grenzformeln sind Hilfszeichnungen für ein einziges Teilchen.', 'Mesomerie beschreibt eine einzige, verteilte Elektronenanordnung.'),
      () => { const t = eins([['{SO3}', 0], ['{NO3^-}', -1], ['{CO3^2-}', -2], ['{NH4^+}', 1], ['{SO4^2-}', -2], ['{H2O}', 0]]), a = [-2, -1, 0, 1].filter(x => x !== t[1]); return wahl('Welche Summe ergeben alle Formalladungen in ' + t[0] + '?', vz(t[1]), a.map(x => [vz(x), 'Die Summe muss zur Ladung des Teilchens passen.']), 'Schau auf die Ladung oben rechts an der Formel.', 'Summe der Formalladungen = Gesamtladung = ' + vz(t[1]) + '.'); },
      () => luecke('Beschreibe Schwefeltrioxid.', 'Es gibt drei gleichwertige ___. Die Elektronen der Doppelbindung sind ___. Deshalb sind alle S–O-Bindungen ___.', ['Grenzformeln', 'delokalisiert', 'gleich lang'], ['Isotope', 'verschieden lang', 'fest an einem Ort'], 'Lokal = an einem Ort. Und mit „de-“ davor?', 'Die Doppelbindung ist über alle drei Bindungen verteilt.', '<div class="reihe">' + B.mol('SO3a') + '<span>↔</span>' + B.mol('SO3b') + '</div>'),
      () => { const n = eins([['SO3', 3], ['CO3^2-', 3], ['NO3^-', 3]]); return zahlen('Eine Doppelbindung, drei gleiche O-Atome: Wie viele gleichwertige Grenzformeln hat {' + n[0] + '}?', [['Grenzformeln', 3]], 'Die Doppelbindung kann an jedem der O-Atome sitzen.', 'Für jedes der drei O-Atome eine Formel: 3.'); }
    ]
  });

  const NA = [['CO', 'Kohlenstoffmonooxid'], ['CO2', 'Kohlenstoffdioxid'], ['SO2', 'Schwefeldioxid'], ['SO3', 'Schwefeltrioxid'], ['NO', 'Stickstoffmonooxid'], ['NO2', 'Stickstoffdioxid'], ['N2O', 'Distickstoffmonooxid'], ['N2O5', 'Distickstoffpentaoxid'], ['PCl3', 'Phosphortrichlorid'], ['PCl5', 'Phosphorpentachlorid'], ['SF6', 'Schwefelhexafluorid'], ['P4O10', 'Tetraphosphordecaoxid'], ['N2O4', 'Distickstofftetraoxid']];
  const TR = [['H2O', 'Wasser'], ['NH3', 'Ammoniak'], ['CH4', 'Methan'], ['O3', 'Ozon'], ['HCl', 'Chlorwasserstoff'], ['H2S', 'Schwefelwasserstoff'], ['HF', 'Fluorwasserstoff'], ['H2O2', 'Wasserstoffperoxid']];
  const ZW = [['mono', 1], ['di', 2], ['tri', 3], ['tetra', 4], ['penta', 5], ['hexa', 6], ['hepta', 7], ['deca', 10]];
  RL.themen.push({
    id: 'namen', k: 3, titel: 'Moleküle benennen', ziel: 'Du übersetzt Formeln in Namen und zurück.',
    karten: [
      { h: 'Zahlwörter', t: 'Bei Molekülen gibt es oft mehrere Kombinationen, zum Beispiel {CO} und {CO2}. Darum nennt man die **Anzahl** mit griechischen Zahlwörtern:\n1 mono, 2 di, 3 tri, 4 tetra, 5 penta, 6 hexa, 7 hepta, 10 deca.',
        frage: 'Du kennst einige davon längst. Woher?', a: '**Tri**athlon (3 Disziplinen), **Penta**gon (5 Ecken), **Hexa**gon (6 Ecken), **Deca**thlon (10 Disziplinen).' },
      { h: 'So entsteht der Name', t: '**1.** Erstes Element, wenn mehrere: mit Zahlwort\n**2.** Zweites Element mit Zahlwort und Endung **-id**\n{SO3}: Schwefel**trioxid**\n„mono“ lässt man beim ersten Element weg. Statt „monooxid“ liest du oft auch „monoxid“, beides ist richtig.',
        frage: 'Wie heißt {N2O5}?', a: '2 N: **Di**stickstoff. 5 O: **penta**oxid. Zusammen: **Distickstoffpentaoxid**.' },
      { h: 'Alte Bekannte', t: 'Manche Stoffe haben **Trivialnamen**, die jeder benutzt: {H2O} Wasser, {NH3} Ammoniak, {CH4} Methan, {O3} Ozon, {H2O2} Wasserstoffperoxid, {HCl} Chlorwasserstoff.',
        frage: 'Warum heißt {CaCl2} Calciumchlorid, {PCl3} aber Phosphor**tri**chlorid?', a: '{CaCl2} ist ein **Salz**: Die Anzahl folgt aus den Ladungen. {PCl3} ist ein **Molekül**, und es gibt auch {PCl5}. Ohne Zahlwort wüsste niemand, welches gemeint ist.' }
    ],
    merke: ['1 mono, 2 di, 3 tri, 4 tetra, 5 penta, 6 hexa, 7 hepta, 10 deca.', 'Erstes Element + zweites Element mit -id, jeweils mit Zahlwort.', '„mono“ beim ersten Element weglassen.', 'Salze: keine Zahlwörter. Moleküle: mit Zahlwörtern.'],
    aufgaben: [
      () => { const z = probe(ZW, 3); return zahlen('Welche Zahl steckt dahinter?', z.map(x => [x[0], x[1]]), 'Pentagon, Hexagon, Triathlon, Decathlon.', z.map(x => x[0] + ' = ' + x[1]).join(', ') + '.'); },
      () => { const n = eins(NA), f = probe(NA.filter(x => x !== n), 3); return wahl('Wie heißt {' + n[0] + '}?', n[1], f.map(x => [x[1], 'Das wäre {' + x[0] + '}.']), 'Übersetze die Indizes in Zahlwörter.', '{' + n[0] + '} ist ' + n[1] + '.'); },
      () => { const n = eins(NA.filter(x => x[0].length > 2)), a = Object.entries(RL.atome(n[0])); return zahlen('Baue die Formel von **' + n[1] + '**. Wie viele Atome?', a, 'Kein Zahlwort vor dem ersten Element bedeutet 1.', n[1] + ' ist {' + n[0] + '}.', { live: v => '<p class="live">' + RL.formel(a.map((x, i) => v[i] ? x[0] + (v[i] > 1 ? v[i] : '') : '').join('') || ' ') + '</p>' }); },
      () => { const w = probe(TR, 3); return luecke('Welcher Name gehört dazu?', w.map(x => '{' + x[0] + '} → ___').join('\n'), w.map(x => x[1]), probe(TR.filter(x => !w.includes(x)), 2).map(x => x[1]), 'Beginne mit dem, den du sicher kennst.', w.map(x => '{' + x[0] + '} ' + x[1]).join(', ') + '.'); },
      () => sortieren('Braucht der Name ein Zahlwort?', ['mit Zahlwort', 'ohne Zahlwort'], [['{SO2}', 0], ['{PCl3}', 0], ['{N2O}', 0], ['{SF6}', 0], ['{CaCl2}', 1], ['{Al2O3}', 1], ['{Na2S}', 1], ['{MgF2}', 1]], 'Salz (mit Metall) oder Molekül (nur Nichtmetalle)?', 'Bei Salzen ergibt sich die Anzahl aus den Ladungen.'),
      () => { const n = eins([['N2O', 'Di', 'stickstoff', 'mono', 'oxid'], ['N2O5', 'Di', 'stickstoff', 'penta', 'oxid'], ['P4O10', 'Tetra', 'phosphor', 'deca', 'oxid'], ['N2O4', 'Di', 'stickstoff', 'tetra', 'oxid']]); return luecke('Setze den Namen von {' + n[0] + '} zusammen.', '___ + ___ + ___ + ___', n.slice(1), ['Tri', 'hexa', 'chlorid'], 'Anzahl, Element, Anzahl, Element mit -id.', n.slice(1).join('') + '.'); },
      () => wahl('Warum reicht der Name „Stickstoffoxid“ nicht aus?', 'Es gibt mehrere Stickstoffoxide mit verschiedener Atomzahl', [['Weil Stickstoff ein Metall ist', 'Stickstoff ist ein Nichtmetall.'], ['Weil Oxide immer eine römische Zahl brauchen', 'Das gilt für Salze von Metallen mit mehreren Ladungen.'], ['Weil es Stickstoffoxide nicht gibt', 'NO, {NO2} und {N2O} gibt es alle.']], 'Denk an NO, {NO2} und {N2O}.', 'Erst die Zahlwörter machen klar, welcher Stoff gemeint ist.')
    ]
  });

  const ALK = ['Methan', 'Ethan', 'Propan', 'Butan', 'Pentan', 'Hexan', 'Heptan', 'Octan', 'Nonan', 'Decan'];
  const cf = (n, h) => 'C' + (n > 1 ? n : '') + 'H' + h;
  RL.themen.push({
    id: 'alkane', k: 3, titel: 'Alkane', ziel: 'Du kennst die Alkane von Methan bis Decan und ihre Formeln.',
    karten: [
      { h: 'Nur C und H', t: '**Kohlenwasserstoffe** bestehen nur aus Kohlenstoff und Wasserstoff. Haben sie nur **Einfachbindungen**, heißen sie **Alkane**. Man nennt sie **gesättigt**, weil kein weiteres H mehr dazupasst.', bild: B.kette(3),
        frage: 'Prüfe im Bild: Hat jedes C vier Bindungen und jedes H eine?', a: 'Ja. **C hat immer 4 Arme, H immer 1.** Mit dieser einen Regel kannst du jeden Kohlenwasserstoff zeichnen und kontrollieren. Das hier ist Propan, {C3H8}.' },
      { h: 'Die allgemeine Formel', t: 'Jedes C in der Kette trägt oben und unten je ein H, das macht **2n**. Dazu kommen **2** H an den beiden Enden:\n**{C_[n]H_[2n+2]}**', bild: B.kette(4),
        frage: 'Wie viele H-Atome hat das Alkan mit 7 C-Atomen?', a: '2 · 7 + 2 = **16**, also {C7H16}.' },
      { h: 'Die zehn Namen', t: '1 **Meth**an, 2 **Eth**an, 3 **Prop**an, 4 **But**an, 5 **Pent**an, 6 **Hex**an, 7 **Hept**an, 8 **Oct**an, 9 **Non**an, 10 **Dec**an.\nAb 5 sind es die griechischen und lateinischen Zahlwörter, die du schon kennst.',
        frage: 'Für die ersten vier braucht man eine Eselsbrücke. Fällt dir eine zu M, E, P, B ein?', a: 'Zum Beispiel: „**M**ein **E**sel **p**rüft **B**rücken.“ Eine eigene, möglichst alberne Eselsbrücke hält am besten.' },
      { h: 'Skelettformel und Eigenschaften', t: 'Bei langen Ketten zeichnet man nur ein Zickzack: Jede **Ecke** und jedes **Ende** ist ein C-Atom, die H-Atome denkt man sich dazu. Alkane sind **unpolar**, lösen sich **nicht in Wasser** und sind **brennbar**.', bild: B.skelett(5),
        frage: 'Welches Alkan ist gezeichnet?', a: '3 Ecken + 2 Enden = 5 C-Atome: **Pentan** {C5H12}. Alkane kennst du als Erdgas, Campinggas, Benzin und Kerzenwachs.' }
    ],
    merke: ['Alkane: nur C, H und Einfachbindungen (gesättigt).', 'Formel: CₙH₂ₙ₊₂.', 'Meth, Eth, Prop, But, Pent, Hex, Hept, Oct, Non, Dec + an.', 'C hat immer 4 Bindungen, H immer 1.', 'Unpolar, nicht wasserlöslich, brennbar.'],
    aufgaben: [
      () => { const w = probe([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 3).sort((a, b) => a - b); return luecke('Wie heißt das Alkan mit so vielen C-Atomen?', w.map(i => (i + 1) + ' C → ___').join('\n'), w.map(i => ALK[i]), probe(ALK.filter((_, i) => !w.includes(i)), 2), 'Meth, Eth, Prop, But, dann Zahlwörter.', w.map(i => (i + 1) + ' C: ' + ALK[i]).join(', ') + '.'); },
      () => { const n = RL.zufall(2, 10); return zahlen('Wie viele Atome hat **' + ALK[n - 1] + '**?', [['C', n], ['H', 2 * n + 2]], 'Name → Zahl der C-Atome. Dann H = 2 · n + 2.', ALK[n - 1] + ' ist {' + cf(n, 2 * n + 2) + '}.', n < 6 ? { live: v => v[0] >= 2 && v[0] <= 5 ? B.kette(v[0]) : '' } : {}); },
      () => { const n = RL.zufall(3, 8), f = probe([3, 4, 5, 6, 7, 8].filter(x => x !== n), 3); return wahl('Welches Alkan zeigt die Skelettformel?', ALK[n - 1], f.map(x => [ALK[x - 1], ALK[x - 1] + ' hat ' + x + ' C-Atome.']), 'Zähle alle Ecken und beide Enden.', n + ' C-Atome: ' + ALK[n - 1] + ' {' + cf(n, 2 * n + 2) + '}.', B.skelett(n)); },
      () => sortieren('Alkan oder nicht? Prüfe mit 2n + 2.', ['Alkan', 'kein Alkan'], [['{CH4}', 0], ['{C2H6}', 0], ['{C4H10}', 0], ['{C6H14}', 0], ['{C8H18}', 0], ['{C2H4}', 1], ['{C3H6}', 1], ['{C4H6}', 1], ['{C5H10}', 1]], 'Verdopple die C-Zahl und zähle 2 dazu.', 'Wer weniger H hat, muss Mehrfachbindungen oder Ringe enthalten.'),
      () => { const g = eins([RL.gleichungen[4], RL.gleichungen[7], RL.gleichungen[9]]); return ausgleichen(g[0] + ' Gleiche aus.', g[1], g[2], g[3], 'Kohlenwasserstoffe verbrennen vollständig zu {CO2} und {H2O}.', 'Erst C, dann H, zuletzt O. Wird O ungerade, verdopple alles.'); },
      () => luecke('Vervollständige.', 'Alkane sind ___, weil sie nur Einfachbindungen haben. In Wasser sind sie ___, denn sie sind ___.', ['gesättigt', 'unlöslich', 'unpolar'], ['ungesättigt', 'löslich', 'polar'], 'Öl und Wasser: Mischen sie sich?', 'Nur Einfachbindungen = gesättigt. Unpolare Stoffe mischen sich nicht mit Wasser.'),
      () => wahl('Warum gibt es kein {C2H7}?', 'Dann müsste ein C-Atom mehr als vier Bindungen haben', [['Weil 7 eine Primzahl ist', 'Das hat mit den Bindungen nichts zu tun.'], ['Weil Ethan ein Gas ist', 'Der Zustand spielt keine Rolle.'], ['Weil H zwei Bindungen braucht', 'H geht nur eine Bindung ein.']], 'Zeichne zwei C-Atome und zähle die freien Arme.', 'Zwei C-Atome haben 8 Arme, 2 davon halten sich gegenseitig. Bleiben 6 Plätze: {C2H6}.', B.kette(2))
    ]
  });

  const STAMM = ['Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex'];
  RL.themen.push({
    id: 'alkene', k: 3, titel: 'Alkene und Alkine', ziel: 'Du unterscheidest Einfach-, Doppel- und Dreifachbindungen am Namen und an der Formel.',
    karten: [
      { h: 'Alkene: eine Doppelbindung', t: 'Ein **Alken** hat eine **C=C-Doppelbindung**. Die Endung ist **-en**. Weil die beiden C-Atome sich doppelt festhalten, ist an jedem ein Arm weniger für H frei: **{C_[n]H_[2n]}**. Man nennt sie **ungesättigt**. (Ringe lassen wir hier weg.)', bild: B.kette(2, 1, 2),
        frage: 'Ethan ist {C2H6}. Wie lautet die Formel von Ethen, und warum?', a: '**{C2H4}**. Für die zweite Bindung zwischen den C-Atomen müssen **zwei H weichen**, an jedem C eins.' },
      { h: 'Alkine: eine Dreifachbindung', t: 'Ein **Alkin** hat eine **C≡C-Dreifachbindung**, Endung **-in**. Wieder fallen zwei H weg: **{C_[n]H_[2n-2]}**.', bild: B.kette(2, 1, 3),
        frage: 'Wie viele H hat Propin mit 3 C-Atomen?', a: '2 · 3 − 2 = **4**, also {C3H4}. Das Muster: Alkan 8 H, Alken 6 H, Alkin 4 H. Jedes Mal zwei weniger.' },
      { h: 'Wo sitzt die Doppelbindung?', t: 'Ab 4 C-Atomen gibt es mehrere Möglichkeiten. Man **nummeriert** die Kette so, dass die Mehrfachbindung die **kleinste Zahl** bekommt. Diese Zahl steht vor der Endung: But-**1**-en, But-**2**-en.', bild: B.kette(4, 1, 2),
        frage: 'Wie heißt dieses Molekül? Und was, wenn die Doppelbindung am rechten Ende wäre?', a: '**But-1-en**. Rechts wäre es genau dasselbe Molekül, nur umgedreht. Man zählt dann einfach von rechts. „But-3-en“ gibt es nicht.' },
      { h: 'Reaktionsfreudig', t: 'Mehrfachbindungen sind **reaktiver** als Einfachbindungen. Zusammen halten die zwei Bindungen zwar fester als eine, aber die zweite allein ist schwächer und öffnet sich leicht. Dann lagern sich andere Atome an, und aus der Doppel- wird eine Einfachbindung.',
        frage: 'Ethen + Wasserstoff: Was entsteht wohl?', a: '**Ethan**: {C2H4 + H2 -> C2H6}. Aus ungesättigt wird gesättigt. Aus Ethen macht man auf ähnliche Weise auch den Kunststoff Polyethen.' }
    ],
    merke: ['Alkan CₙH₂ₙ₊₂ (-an), Alken CₙH₂ₙ (-en), Alkin CₙH₂ₙ₋₂ (-in).', 'Ungesättigt = mit Mehrfachbindung.', 'Position der Mehrfachbindung vor der Endung: But-1-en, But-2-en.', 'Immer von der Seite zählen, die die kleinere Zahl ergibt.', 'Mehrfachbindungen sind reaktiver.'],
    aufgaben: [
      () => sortieren('Alkan, Alken oder Alkin?', ['Alkan', 'Alken', 'Alkin'], [['Propan', 0], ['{C2H6}', 0], ['{C4H10}', 0], ['Ethen', 1], ['{C3H6}', 1], ['But-2-en', 1], ['Ethin', 2], ['{C3H4}', 2], ['Pent-1-in', 2]], 'Endung ansehen oder rechnen: 2n+2, 2n oder 2n−2.', '-an: 2n+2, -en: 2n, -in: 2n−2.'),
      () => { const n = RL.zufall(2, 6), a = eins([['en', 0, 2], ['in', -2, 3]]), p = n > 3 ? '-1-' : ''; return zahlen('Wie viele Atome hat **' + STAMM[n - 1] + p + a[0] + '**?', [['C', n], ['H', 2 * n + a[1]]], a[0] === 'en' ? '-en: H = 2n.' : '-in: H = 2n − 2.', 'n = ' + n + ': {' + cf(n, 2 * n + a[1]) + '}.', { live: v => v[0] === n && n < 6 ? B.kette(n, 1, a[2]) : '' }); },
      () => { const n = RL.zufall(2, 5), o = RL.zufall(1, 3), e = ['an', 'en', 'in'], p = x => x && n > 3 ? '-1-' : '', nm = k => STAMM[n - 1] + p(k) + e[k]; return wahl('Wie heißt dieses Molekül?', nm(o - 1), [0, 1, 2].filter(k => k !== o - 1).map(k => [nm(k), 'Zähle die Striche zwischen den C-Atomen: -an 1, -en 2, -in 3.']).concat([[STAMM[n] + (o > 1 && n + 1 > 3 ? '-1-' : '') + e[o - 1], 'Zähle die C-Atome noch einmal.']]), 'Erst C-Atome zählen (Stamm), dann die Bindung ansehen (Endung).', n + ' C-Atome und eine ' + ['Einfach', 'Doppel', 'Dreifach'][o - 1] + 'bindung: ' + nm(o - 1) + '.', B.kette(n, 1, o)); },
      () => { const f = eins([[4, 3, 2, 'But-1-en', 'But-3-en', 'But-2-en'], [5, 4, 2, 'Pent-1-en', 'Pent-4-en', 'Pent-2-en'], [5, 3, 2, 'Pent-2-en', 'Pent-3-en', 'Pent-1-en'], [4, 2, 2, 'But-2-en', 'But-2-in', 'But-1-en'], [5, 3, 3, 'Pent-2-in', 'Pent-3-in', 'Pent-1-in']]); return wahl('Nummeriere richtig. Wie heißt das Molekül?', f[3], [[f[4], f[4] === 'But-2-in' ? 'Zwei Striche sind eine Doppelbindung, also -en.' : 'Von der anderen Seite gezählt ergibt sich eine kleinere Zahl.'], [f[5], 'Zähle von beiden Enden, wo die Mehrfachbindung beginnt.']], 'Zähle einmal von links und einmal von rechts. Die kleinere Zahl gewinnt.', 'Die Mehrfachbindung bekommt die kleinste mögliche Zahl: ' + f[3] + '.', B.kette(f[0], f[1], f[2])); },
      () => { const n = RL.zufall(2, 4); return zahlen('Drei Kohlenwasserstoffe mit je ' + n + ' C-Atomen: Wie viele H-Atome?', [['Alkan', 2 * n + 2], ['Alken', 2 * n], ['Alkin', 2 * n - 2]], 'Jede zusätzliche Bindung kostet zwei H.', (2 * n + 2) + ', ' + 2 * n + ', ' + (2 * n - 2) + '. Immer zwei weniger.'); },
      () => luecke('Erkläre den Unterschied.', 'Ethen ist ___, weil es eine ___ enthält. Lagert sich Wasserstoff an, entsteht ___.', ['ungesättigt', 'Doppelbindung', 'Ethan'], ['gesättigt', 'Dreifachbindung', 'Methan'], 'Gesättigt heißt: Kein H passt mehr dazu.', '{C2H4 + H2 -> C2H6}. Aus dem ungesättigten Ethen wird gesättigtes Ethan.', B.kette(2, 1, 2)),
      () => wahl('Warum hat Ethen zwei H-Atome weniger als Ethan?', 'Jedes C nutzt einen Arm für die zweite Bindung zum anderen C', [['Weil Ethen ein C-Atom weniger hat', 'Beide haben zwei C-Atome, das sagt der Stamm Eth-.'], ['Weil H-Atome bei Ethen zwei Bindungen haben', 'H hat immer genau eine Bindung.'], ['Weil C in Ethen nur drei Bindungen hat', 'C hat auch hier vier: zwei zum C und zwei zu H.']], 'C hat immer vier Arme. Wofür werden sie gebraucht?', 'Vier Arme je C: zwei für das andere C, zwei für H. Macht zusammen {C2H4}.', B.kette(2, 1, 2))
    ]
  });

  // Kuratierte Moleküle: korrekte IUPAC-Namen mit Position aus der richtigen Zählrichtung
  const VZ = [
    { n: 3, s: [[2, 1]], name: '2-Methylpropan' }, { n: 4, s: [[2, 1]], name: '2-Methylbutan' }, { n: 5, s: [[2, 1]], name: '2-Methylpentan' }, { n: 5, s: [[3, 1]], name: '3-Methylpentan' },
    { n: 6, s: [[2, 1]], name: '2-Methylhexan' }, { n: 6, s: [[3, 1]], name: '3-Methylhexan' }, { n: 5, s: [[3, 2]], name: '3-Ethylpentan' }, { n: 6, s: [[3, 2]], name: '3-Ethylhexan' },
    { n: 3, s: [[2, 1], [2, 1]], name: '2,2-Dimethylpropan' }, { n: 4, s: [[2, 1], [2, 1]], name: '2,2-Dimethylbutan' }, { n: 4, s: [[2, 1], [3, 1]], name: '2,3-Dimethylbutan' }
  ];
  RL.verzweigt = VZ;
  const drehen = m => eins([true, false]) ? { n: m.n, s: m.s.map(x => [m.n + 1 - x[0], x[1]]), name: m.name } : m;
  const cGes = m => m.n + m.s.reduce((a, x) => a + x[1], 0);
  const kurz = m => { let r = []; for (let i = 1; i <= m.n; i++) { const sub = m.s.filter(x => x[0] === i), h = 4 - (i > 1) - (i < m.n) - sub.length, g = sub.length ? '(' + (sub[0][1] === 1 ? 'CH3' : 'C2H5') + ')' + (sub.length > 1 ? sub.length : '') : ''; r.push('C' + (h ? 'H' + (h > 1 ? h : '') : '') + g); } return r.join('-'); };
  RL.themen.push({
    id: 'iupac', k: 3, titel: 'Verzweigte Ketten benennen', ziel: 'Du benennst verzweigte Kohlenwasserstoffe nach IUPAC. Das ist das große Finale!',
    karten: [
      { h: 'Schritt 1: Hauptkette', t: 'Suche die **längste durchgehende Kette** von C-Atomen. Sie gibt den Stammnamen. Sie muss nicht gerade gezeichnet sein!', bild: B.skelett(5, [[3, 1]], 0, true),
        frage: 'Wie heißt die Hauptkette hier?', a: '5 C-Atome am Stück: **Pentan**. Was nicht zur Hauptkette gehört, ist eine **Seitenkette**.' },
      { h: 'Schritt 2: Seitenketten', t: 'Seitenketten heißen wie das Alkan, aber mit Endung **-yl**:\n{-CH3} **Methyl**, {-C2H5} **Ethyl**.\nVor den Namen kommt die Nummer des C-Atoms, an dem sie hängen.', bild: B.skelett(5, [[3, 1]], 0, true),
        frage: 'Wie heißt das Molekül also?', a: 'Methyl an C-Atom 3 von Pentan: **3-Methylpentan**.' },
      { h: 'Schritt 3: Richtig herum zählen', t: 'Nummeriere von dem Ende aus, bei dem die Seitenkette die **kleinste Zahl** bekommt. In einer Halbstrukturformel stehen Seitenketten in Klammern.\n{CH3-CH2-CH(CH3)-CH3}', bild: B.skelett(4, [[3, 1]], 0, true),
        frage: 'Von links gezählt sitzt Methyl an C3. Wie lautet der richtige Name?', a: 'Von **rechts** gezählt ist es C2, also **2-Methylbutan**. Einen Namen „3-Methylbutan“ gibt es nicht.' },
      { h: 'Mehrere gleiche Seitenketten', t: 'Gleiche Seitenketten fasst man mit **di-, tri-** zusammen und nennt **jede** Position: 2,2-**Di**methylpropan. Verschiedene ordnet man alphabetisch: Ethyl vor Methyl.', bild: B.skelett(3, [[2, 1], [2, 1]]),
        frage: 'Dieses Molekül hat 5 C-Atome, genau wie Pentan. Ist es derselbe Stoff?', a: 'Nein! Beide haben {C5H12}, aber einen **anderen Bau** und andere Eigenschaften. Solche Stoffe heißen **Isomere**. Verwechsle sie nicht mit Isotopen.' }
    ],
    merke: ['1. Längste Kette = Stammname.', '2. Seitenketten: Methyl (–CH₃), Ethyl (–C₂H₅).', '3. So nummerieren, dass die Zahlen möglichst klein sind.', '4. Gleiche Gruppen: di-, tri- und alle Positionen nennen.', 'Isomere: gleiche Summenformel, anderer Bau.'],
    aufgaben: [
      () => { const m = drehen(eins(VZ.slice(1, 8))); return zahlen('Analysiere das Molekül.', [['C in der Hauptkette', m.n], ['C in der Seitenkette', m.s[0][1]]], 'Suche den längsten Weg ohne abzusetzen. Der Rest ist die Seitenkette.', 'Hauptkette mit ' + m.n + ' C, Seitenkette mit ' + m.s[0][1] + ' C: ' + m.name + '.', { bild: B.skelett(m.n, m.s) }); },
      () => { const m = eins(VZ.slice(0, 8)), d = drehen(m), t = m.name.match(/^(\d)-(Methyl|Ethyl)(.+)$/), alt = String(m.n + 1 - t[1]); return luecke('Setze den Namen zusammen: Position, Seitenkette, Hauptkette.', '___ – ___ + ___', [t[1], t[2], t[3]], [alt !== t[1] ? alt : '4', t[2] === 'Methyl' ? 'Ethyl' : 'Methyl', ALK[m.n].toLowerCase()], 'Zähle von beiden Seiten und nimm die kleinere Zahl.', m.name + '.', B.skelett(d.n, d.s)); },
      () => { const m = eins(VZ), d = drehen(m), f = probe(VZ.filter(x => x !== m), 3); return wahl('Wie heißt {' + kurz(d) + '}?', m.name, f.map(x => [x.name, 'Das wäre {' + kurz(x) + '}.']), 'Klammern sind Seitenketten. Zähle die Hauptkette außerhalb der Klammern.', 'Hauptkette ' + ALK[m.n - 1] + ', richtig nummeriert: ' + m.name + '.'); },
      () => { const m = eins(VZ), n = cGes(m); return zahlen('Welche Summenformel hat **' + m.name + '**?', [['C', n], ['H', 2 * n + 2]], 'Alle C-Atome zählen, auch die Seitenketten. Es bleibt ein Alkan: 2n + 2.', '{' + cf(n, 2 * n + 2) + '}.', { bild: B.skelett(m.n, m.s) }); },
      () => sortieren('Ist das ein Isomer von Pentan {C5H12}?', ['Isomer', 'kein Isomer'], [['2-Methylbutan', 0], ['2,2-Dimethylpropan', 0], ['2-Methylpropan', 1], ['Hexan', 1], ['2-Methylpentan', 1], ['Pent-1-en', 1]], 'Zähle C (mit Seitenketten) und H. Beides muss stimmen.', 'Isomere haben dieselbe Summenformel. Pent-1-en hat zwar 5 C, aber nur 10 H.'),
      () => { const f = eins([['3-Methylbutan', '2-Methylbutan', 'Von der anderen Seite gezählt ist die Zahl kleiner'], ['4-Methylpentan', '2-Methylpentan', 'Von der anderen Seite gezählt ist die Zahl kleiner'], ['2-Ethylbutan', '3-Methylpentan', 'Die längste Kette hat 5 C-Atome, nicht 4'], ['1-Methylbutan', 'Pentan', 'Eine Gruppe an C1 verlängert nur die Hauptkette']]); return wahl('„' + f[0] + '“ ist falsch benannt. Warum? (Richtig: ' + f[1] + ')', f[2], ['Von der anderen Seite gezählt ist die Zahl kleiner', 'Die längste Kette hat 5 C-Atome, nicht 4', 'Eine Gruppe an C1 verlängert nur die Hauptkette'].filter(x => x !== f[2]).map(x => [x, 'Vergleiche den falschen mit dem richtigen Namen.']), 'Zeichne das Molekül auf und benenne es neu.', f[2] + ': ' + f[1] + '.'); },
      () => sortieren('Isomere oder Isotope?', ['Isomere', 'Isotope'], [['gleiche Summenformel, anderer Bau', 0], ['Butan und 2-Methylpropan', 0], ['But-1-en und But-2-en', 0], ['{^12C} und {^14C}', 1], ['gleiche Protonen, andere Neutronen', 1], ['{^35Cl} und {^37Cl}', 1]], 'Isotope sind Atome, Isomere sind Moleküle.', 'Isotope unterscheiden sich im Kern, Isomere in der Anordnung der Atome.'),
      () => { const g = eins([['CH2=CH-CH2-CH3', 'But-1-en'], ['CH3-CH=CH-CH3', 'But-2-en'], ['CH3-C≡CH', 'Propin'], ['CH3-CH=CH2', 'Propen']]), alle = ['But-1-en', 'But-2-en', 'Propin', 'Propen', 'Butan'].filter(x => x !== g[1]); return wahl('Zur Wiederholung: Wie heißt {' + g[0] + '}?', g[1], probe(alle, 3), 'C-Atome zählen, Art der Bindung bestimmen, kleinste Nummer suchen.', '{' + g[0] + '} ist ' + g[1] + '.'); }
    ]
  });
})();
