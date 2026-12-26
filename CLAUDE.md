# Scritch Scratch Chemistry

Chemie-Lernspiel im Browser im Stil von Rubbellos-Spielen. Zielgruppe: BOS 12 Technik.

## Arbeitsweise
- **In ganz kleinen Schritten bauen.** Nur den gerade besprochenen Teil umsetzen, zeigen, Rückmeldung abwarten.
- **Vor jeder optischen Gestaltung nach Vorlagen fragen.** Neue Grafiken danach im selben Look ergänzen ist erlaubt.
- Bei wichtigen Entscheidungen (Spielprinzip, Optik, Lerninhalte) vorher die Meinung des Nutzers einholen. Technische Dinge selbst entscheiden.
- **Fragen kommen erst ins Spiel, wenn der Nutzer sie im Fragenkatalog freigegeben hat.** Katalog erzeugen: `node werkzeuge/katalog.js Ziel.docx`. Korrekturen in `inhalt/` eintragen, nicht in der Word-Datei.
- Vorlagenbilder des Nutzers geben Aufbau und Stimmung vor. Grafiken selbst zeichnen, nichts aus anderen Spielen übernehmen.
- Arbeite selbstständig; frag nur bei Designfragen, Löschen oder wenn etwas Geld kostet.
- Schreibe Tests für die Spiellogik und führe sie nach jeder Änderung aus: `node --test tests/logik.test.js`
- Teste das Spiel wenn möglich im Browser (auch Handygröße): `node tests/browser.js` (braucht Playwright). Einzelne Teile parallel: `node tests/browser.js Bildordner lernen,geraete`. Nach größeren Änderungen einmal ganz durchspielen: `node tests/durchspielen.js Bildordner 0.92` (dauert mit allen 22 Losen etwa zehn Minuten, mit `handy` als drittem Wert im Hochformat).
- Behebe gefundene Fehler selbst, bevor du fertig meldest.
- Am Ende kurz: was geändert, was geprüft, was der Nutzer testen soll.

## Regeln
- Nur HTML, CSS und JavaScript. Kein Build-Schritt, keine Bibliotheken, keine Module (`index.html` muss per Doppelklick laufen).
- Startdatei ist `index.html` im Hauptordner. Nur relative Pfade, keine Aufrufe ins Internet.
- Alles muss mit Touch **und** Tastatur bedienbar sein, im Hoch- und Querformat.
- Highscore und Spielstand kommen in `localStorage`.
- Kein Zeitdruck, keine Timer.
- Das Spiel soll **vermitteln, nicht nur abfragen**: erst erklären, dann üben. Bei Fehlern gibt es Tipp und Begründung.
- Stoff: von absoluten Grundlagen bis einschließlich Kohlenwasserstoffe (Alkane, Alkene, Alkine). **Keine** Alkohole und nichts danach.
- Texte auf Deutsch, per Du, kurz und einfach.
- Das Schulskript (PDF) gehört nicht ins Repo.

## Struktur
- `index.html`: Seite
- `css/style.css`: Gestaltung. Die Variablen `--oben/--unten/--links/--rechts` legen die Lage der Tischfläche fest.
- `js/untergrund.js`: zeichnet Wand und Holztisch im Pixel-Look um das Element `#tisch`

- `js/pixel.js`: Pixelzeichner für Gegenstände und Symbole (`PIXEL.bild('telefon')`)
- `js/leisten.js`: Taler, Lose, Geräte, Upgrades, Gegenstände im Raum. Drei Upgrades mit je fünf Käufen: Münzgröße, Rubbelkraft, Glück (Nieten 20 % → 5 %). Preise und Wirkung in `js/regeln.js`.
- `js/speicher.js`: Spielstand in `localStorage` (`STAND`): Taler, Rekorde, freie Lose, Lernstand und Fehler je Thema, Geräte
- `js/regeln.js`: reine Spiellogik (`REGELN`): ziehen, werten, abrechnen. Neue Logik hierher, mit Test.
- `js/heft.js`: Lernheft auf dem Tisch: Erklärkarten (`RL.erklaeren`), Bonusaufgaben (`RL.bonusaufgabe`), eigene Fehler, Sterne. Dazu das Blatt über dem Spiel (`RL.blatt`), das auch die Geräte benutzen.
- `js/aufgaben.js`: zeichnet und prüft die Aufgaben aus `inhalt/` (`RL.aufgabe`): Auswahl, Sortieren, Lücken, Zahlen, Ausgleichen, Salze, Kästchen
- `js/geraete.js`: Geräte. Preise in `js/regeln.js` (`GERAETE`).
- `js/ton.js`: Klänge und Musik, nur mit gekauftem Radio (`RL.ton`)
- `js/teller.js`: Nebenjob Teller waschen (`RL.teller`)
- `js/los.js`: Spielmechanik eines Loses (auflegen, rubbeln, werten, Telefon, Mülleimer, Tastatur)
- `js/jackpot.js`: Vollbild „Super Jackpot“ mit Diamantenregen (`RL.jackpot`). Fünfmal schnell auf die Taler tippen zeigt ihn zum Testen ohne Gewinn.
- `js/erklaerung.js`: Spielerklärung (sechs Seiten), beim ersten Start automatisch, danach über den Knopf „?“
- `lose/*.js`: je Los eine Datei mit Titel, Aufgabe, Tipp, Feldern und Zeichnung (`LOSE[themaId]`). Ein Thema ohne Los erscheint als „Gesperrt“.
- `tests/`: `logik.test.js` (Spiellogik, Inhalte), `browser.js` (alle Teile in sechs Bildschirmgrößen), `durchspielen.js` (spielt von 0 Talern bis alles gemeistert ist), `helfer.js` (löst Aufgaben über die echten Knöpfe)
- `fonts/`: Jersey 10 und Jersey 15 (OFL). Pixelify Sans wird nicht mehr benutzt.

- `css/bilder.css`: Farben der Chemie-Zeichnungen (Spiel und Katalog)
- `werkzeuge/katalog.js`: erzeugt den Fragenkatalog (nur Entwicklung, nicht Teil des Spiels)

Lerninhalte, vom Nutzer am 26.12.2026 **so übernommen, er prüft die Fragen später** anhand des Katalogs (PDF). Seine Korrekturen hier eintragen:
- `js/kern.js`: Textformat (`{H2O}`, `{SO4^2-}`), Elementdaten, Alltagssätze zu den Elementen (`RL.fakt`), Bauhelfer für Aufgaben
- `js/bilder.js`: Zeichnungen als SVG (Atome, Moleküle, Diagramme)
- `inhalt/0-…3-*.js`: Erklärkarten und Aufgaben je Kapitel

**Fachliche Vereinbarungen** (Durchsicht aller Inhalte am 26.12.2026, abgeglichen mit dem Schulskript):
- Schreibweise wie im Skript: Kohlenstoff**monooxid**, Distickstoffmonooxid (ohne zweites o auch richtig, steht auf der Karte).
- „Volle Stufe“ nur für Stufe 1 und 2. Bei Argon heißt es „8 Außenelektronen“, denn Stufe 3 fasst 18.
- Salze von Metallen mit mehreren Ladungen mit römischer Zahl: Kupfer(II)-chlorid. Rost ist wasserhaltig, nicht einfach Fe2O3.
- Energiewerte immer mit der Menge nennen (−890 kJ für 16 g Methan). Alkene und Alkine ohne Ringe.
- Lückentexte so bauen, dass keine zwei Lücken vertauschbar sind (Test prüft „___ und ___“).

## Spielprinzip (vom Nutzer bestätigt)
1. Ein Los stellt eine Aufgabe, z. B. „Rubbel nur die Elemente frei“. 5 bis 7 Felder, mindestens 1 richtig, fast immer auch 1 falsch.
2. Anrubbeln ist kostenlos. Erst ein ganz freigerubbeltes Feld zählt (Goldmine: richtig +5, falsch −3). Angezeigt wird nur die Zahl, **keine rote oder grüne Hinterlegung**. Immer mit Erklärung.
3. Sind nur noch falsche Felder übrig: Los in den Mülleimer. Der Gewinn bleibt. Übersehene richtige Felder werden erklärt.
4. Alles gefunden ohne Fehler: Bonus (Goldmine: +10), außer bei einer Niete. **Super Jackpot** (Wunsch des Nutzers): Bei rund 3 von 100 Losen sind alle Felder richtig. Wer alle freirubbelt, bekommt das Zehnfache eines Feldes und den Jackpot-Bildschirm (`JACKPOT`).
5. **Lose kosten Taler**, man kann bis auf 0 fallen (nie darunter). Fehler mit leerer Kasse werden mit den nächsten Treffern verrechnet, solange Lose auf dem Tisch liegen. **Teller waschen** ist immer gratis und bringt 3 Taler je Teller.
6. **Preisleiter** in `js/regeln.js` (`WERTE`, `stufe()`): Alles hängt am Wert eines richtigen Feldes. Los 120 %, Fehler −60 %, Bonus 200 %, Freischalten 3-mal der Wert des vorigen Loses. **Das ganze Spiel (22 Lose) soll etwa 30 Minuten dauern**, das Lesen aller Erklärungen kommt dazu (Test „Spieldauer“). **Nieten:** Rund jedes fünfte Los hat nur einen Treffer und bringt auch bei perfektem Spiel weniger, als es kostet (`TREFFER`). Sonst macht Gewinn, wer alles weiß. Blind alles aufrubbeln muss immer Verlust machen, auch mit vollem Glück und Jackpots. Tests rechnen das nach und simulieren verschieden starke Spieler.
7. **Stufen und Bonusaufgaben:** Treffer füllen den grünen Balken (`LERNSTUFEN`: 4, 9, 15, 22). Ist er voll, wartet eine Bonusaufgabe aus `inhalt/`. Richtig: Stufe hoch und Prämie (4-mal der Wert eines Feldes, nach einem Fehlversuch 2-mal). Falsch kostet nichts. Stufe 5 heißt gemeistert. **Ein neues Los gibt es erst, wenn das vorige Stufe 2 hat** (`FREI_AB`, vom Nutzer bestätigt), sonst überspringt man Themen.
8. **Abwechslung:** Jedes Los bringt andere Inhalte. `ziehen()` in `js/regeln.js` nimmt zuerst Ungesehenes, dann lange nicht Gezeigtes, und merkt sich das im Speicher. Jedes neue Los braucht einen großen Vorrat: etwa 25 richtige und 25 falsche Dinge, je mit Begründung.

9. **Mehrere Lose:** Mehrmals tippen kauft mehrere, höchstens 6 liegen auf dem Tisch. Eins ist groß, die anderen liegen klein verstreut und lassen sich antippen, verschieben oder in den Müll ziehen.

10. **Erst erklären, dann üben:** Nach dem Freischalten wird die Erklärung angeboten (freiwillig). Fürs erste Lesen gibt es den Preis eines Loses geschenkt.
11. **Eigene Fehler kommen wieder**, frühestens nach zwei anderen Losen desselben Themas, und stehen im Lernheft unter „Das hakt noch“.

## Geräte (eigene Ideen, vom Nutzer noch nicht gesehen)
| Gerät | Taler | Wirkung |
|---|---|---|
| Periodensystem | 30 | Nachschlagen, Taste P. Bleibt bei Apfelbaum und Glückskatze zu. |
| Atombaukasten | 60 | Atome und Ionen bauen, Aufträge für 10 Taler, Taste B |
| Radio | 80 | Musik und Geräusche, ohne Radio ist das Spiel stumm |
| Bunsenbrenner | 120 | Flammenfärbung, unbekannte Proben für 10 Taler, Taste F |
| Rubbelbot | 200 | rubbelt neue Lose an, nie so weit, dass es zählt |
| Serienzähler | 400 | mehr Bonus für fehlerfreie Lose in Folge |
| Detektor | 900 | zeigt ein falsches Feld, lädt mit drei fehlerfreien Losen, Taste D |

## Gegenstände
- Lernheft: oben links auf dem Tisch, Taste L. Ein gelbes Ausrufezeichen heißt: Bonusaufgabe wartet.
- Telefon: gibt Tipps (kostenlos). Mülleimer: entsorgt das Los (antippen oder hineinziehen), der Deckel klappt dabei auf. Waschbecken: vorerst ohne Funktion.

## Tastatur
Pfeile bewegen die Münze, Leertaste rubbelt, T Telefon, M Mülleimer, L Lernheft, P/B/F/D Geräte. Escape schließt ein Blatt.

## Schrift und Lesbarkeit
- **Die Pixelschrift gehört zum Charakter des Spiels und bleibt** (Wunsch des Nutzers), muss aber gut lesbar sein. Pixelify Sans war es nicht: „35,5“ sah aus wie „3S,S“.
- Jersey 10: große Titel (Lose, Jackpot, Spielname). Jersey 15: Überschriften, Knöpfe, Leisten, Aufgabe auf dem Los.
- Lange Erklärungen, Aufgaben und alle Formeln stehen in `system-ui`.
- Leisten und Erklärtexte nie unter 12 px (nur auf ganz kleinen Handys 10 px). `tests/browser.js` prüft das.
- Handys mit eingeblendeter Adressleiste sind nur etwa 390 × 664 groß. Bis 750 px Höhe gilt deshalb das kompakte Layout.

## Look der Lose
Pixelart nach Vorlage: buntes Motiv, großer Titel, gezackter Rand, silberne Rubbelfelder. **Jedes neue Los braucht ein eigenes Design.** Erst die Vorlagen des Nutzers verwenden (Aufbau und Stimmung, alles selbst gezeichnet). Sind sie aufgebraucht, neue beim Nutzer anfordern und nicht selbst ausdenken.

| Vorlage | Aufbau | Benutzt für |
|---|---|---|
| Apple Tree | Himmel, Baum, 5 runde Felder in der Krone | Elementsymbole („Apfelbaum“) |
| Lucky Cat | rosa, Kirschblüten, Winkekatze, 6 Pfotenfelder, Bonusfeld | Periodensystem („Glückskatze“) |
| Two $ Win | grün, gelbe Schrift, breiter Folienstreifen, 6 eckige Felder | Isotope („Doppelglück“) |
| Mega 777 | rot und gold, blaues Feld mit 6 runden Feldern, Bonusfeld | Protonen, Neutronen, Elektronen („Triple 7“) |
| Mini Scratch | blau, schräger Titel, Smiley, 5 runde Felder, Tafel mit Discokugel | Energiestufen („Mini Disco“) |
| Xmas Countdown | Schlitten, Schneekante, rote Türchen mit Zahlen, 24 mit Stern | Orbitale („Adventskalender“) |
| Scratch my Back | Meer, Schildkröte, 7 Felder im Panzer | Ionen („Kratz mich!“) |
| Sand Dollars | Strand, Metalldetektor, versetzte Sandfelder | Formeln lesen („Strandgut“) |
| Quick Cash | orange, eine große Kupferfläche, Bonuskasten mit Stern | Reaktionsgleichungen („Schnelle Kohle“) |
| To the Moon | Büro, Tafel mit Kurve und Rakete, fünf Bildschirme | Exotherm, endotherm („Ab zum Mond“) |
| Thrift Store | Kleiderstange mit Vorhang, fünf Streifen, Schallplatte | Redoxreaktionen („Secondhand“) |
| Snake Eyes | grüner Filz, sechs Würfel, gerubbelt wird die Oberseite | Salze und ihre Formeln („Würfelglück“) |
| Berry Picking | Busch mit sieben Beeren | Molekül-Ionen („Beerenernte“) |
| The Bomb | dunkel, grüne Anzeige, Explosion, rote und blaue Kabel, sechs Felder | Elektrolyse („Kurzschluss“) |
| blaue Glanzfolie | eisblau, Funkeln, fünf Sternfelder | Ionengitter („Kristallklar“) |
| Booster Pack | lila Folie, sechs Karten mit braunem Rücken | Elektronenpaarbindung („Sammelkarten“) |
| Chemie Profi | blaugrün, sieben runde Felder, goldenes Schild | Formalladung („Chemie Profi“) |
| Final Chance | gelbes Bonbonpapier, fünf breite Riegelstücke | Moleküle benennen („Goldriegel“) |
| Bank Break | runde Tresortür, sechs Schlösser und ein Handrad | Alkane („Tresorknacker“) |
| Trick or Treat | Kürbis, Mond, Schüssel mit sechs Bonbons | Alkene und Alkine („Süßes oder Saures“) |
| Slot Machine | roter Automat mit Hebel, sechs Walzenfelder | Verzweigte Ketten („Einarmiger Bandit“) |

Die Glückskatze fragt **nur** Metall oder Nichtmetall. Perioden und Hauptgruppen hat der Nutzer dort als verwirrend gestrichen.

„Goldmine“ (Stoffe und Teilchen) ist ein eigener Entwurf, vom Nutzer bestätigt.

**Alle 22 Themen haben ihr Los, alle Vorlagen sind benutzt.** Für zusätzliche Lose zuerst neue Vorlagen beim Nutzer anfordern.

Ein Los kann statt `aufgabe`/`dinge` mehrere `varianten` haben (je mit eigener Aufgabe, `vorgabe`, Tipp und Feldern), die sich abwechseln. `form: 'eck'` macht eckige Felder, `radius: [b, h]` Rechtecke, `formen` beliebige Vielecke (Panzer), `folie(r)` zeichnet eine eigene Rubbelfolie, `ding.male(r, x, y)` ein Bild ins Feld, `ding.schild` ist fertiger Text (Klassen für Schriftgrößen stehen in `css/style.css` bei „Lose 11 bis 22“), `bonus: true` zeigt den Bonus auf dem Los.

Ein Los legt `plaetze`, `radius`, `bild` (Symbol in `js/pixel.js`) und mit `stil` die Farben und Lage von Titel und Aufgabe selbst fest.

## Plan
- [x] Untergrund, Gegenstände, Leisten
- [x] Erstes Los „Goldmine“ zum Testen
- [x] Look, Rubbelgefühl und Taler vom Nutzer bestätigt
- [ ] Fragenkatalog: Korrekturen des Nutzers einarbeiten (PDF am 26.12.2026 geschickt)
- [x] Zweites Los „Apfelbaum“
- [x] Preisleiter, Lose kaufen und freischalten, Teller waschen
- [x] Lose 3 bis 5: „Glückskatze“, „Triple 7“, „Doppelglück“
- [x] Lose 6 bis 10: „Mini Disco“, „Adventskalender“, „Kratz mich!“, „Strandgut“, „Schnelle Kohle“
- [x] Super Jackpot
- [x] Lose 11 bis 22: „Ab zum Mond“ bis „Einarmiger Bandit“. **Alle 22 Themen sind spielbar.** Der Nutzer hat diese Lose noch nicht gesehen.
- [x] Stufen, Erklärkarten vor dem Üben, Lernheft, Fehler wiederholen
- [x] Upgrades Münzgröße, Rubbelkraft und Glück
- [x] Geräte und Bonusaufgaben
- [ ] Rückmeldung des Nutzers zu Lernheft, Geräten und Stufen einarbeiten
- [x] **Spielerklärung ganz am Anfang**: Spielprinzip mit allen Regeln, beim ersten Start automatisch, später erneut aufrufbar
