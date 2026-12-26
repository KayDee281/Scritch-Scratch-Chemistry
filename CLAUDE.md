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
- Teste das Spiel wenn möglich im Browser (auch Handygröße): `node tests/browser.js` (braucht Playwright).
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
- `js/speicher.js`: Taler und Rekorde in `localStorage` (`STAND`)
- `js/regeln.js`: reine Spiellogik (`REGELN`): ziehen, werten, abrechnen. Neue Logik hierher, mit Test.
- `js/teller.js`: Nebenjob Teller waschen (`RL.teller`)
- `js/los.js`: Spielmechanik eines Loses (auflegen, rubbeln, werten, Telefon, Mülleimer, Tastatur)
- `js/jackpot.js`: Vollbild „Super Jackpot“ mit Diamantenregen (`RL.jackpot`). Fünfmal schnell auf die Taler tippen zeigt ihn zum Testen ohne Gewinn.
- `js/erklaerung.js`: Spielerklärung (fünf Seiten), beim ersten Start automatisch, danach über den Knopf „?“
- `lose/*.js`: je Los eine Datei mit Titel, Aufgabe, Tipp, Feldern und Zeichnung (`LOSE[themaId]`). Ein Thema ohne Los erscheint als „Gesperrt“.
- `tests/`: `logik.test.js` (Spiellogik, Inhalte), `browser.js` (ganzes Spiel in fünf Bildschirmgrößen)
- `fonts/`: Pixelify Sans (OFL)

- `css/bilder.css`: Farben der Chemie-Zeichnungen (bisher nur im Katalog genutzt)
- `werkzeuge/katalog.js`: erzeugt den Fragenkatalog (nur Entwicklung, nicht Teil des Spiels)

Lerninhalte, eingebunden, **noch nicht vom Nutzer freigegeben**. Bisher nutzt die Losliste nur die Thementitel:
- `js/kern.js`: Textformat (`{H2O}`, `{SO4^2-}`), Elementdaten, Bauhelfer für Aufgaben
- `js/bilder.js`: Zeichnungen als SVG (Atome, Moleküle, Diagramme)
- `inhalt/0-…3-*.js`: Erklärkarten und Aufgaben je Kapitel

## Spielprinzip (vom Nutzer bestätigt)
1. Ein Los stellt eine Aufgabe, z. B. „Rubbel nur die Elemente frei“. 5 bis 7 Felder, mindestens 1 richtig, fast immer auch 1 falsch.
2. Anrubbeln ist kostenlos. Erst ein ganz freigerubbeltes Feld zählt (Goldmine: richtig +5, falsch −3). Angezeigt wird nur die Zahl, **keine rote oder grüne Hinterlegung**. Immer mit Erklärung.
3. Sind nur noch falsche Felder übrig: Los in den Mülleimer. Der Gewinn bleibt. Übersehene richtige Felder werden erklärt.
4. Alles gefunden ohne Fehler: Bonus (Goldmine: +10), außer bei einer Niete. **Super Jackpot** (Wunsch des Nutzers): Bei rund 3 von 100 Losen sind alle Felder richtig. Wer alle freirubbelt, bekommt das Zehnfache eines Feldes und den Jackpot-Bildschirm (`JACKPOT`).
5. **Lose kosten Taler**, man kann bis auf 0 fallen (nie darunter). Fehler mit leerer Kasse werden mit den nächsten Treffern verrechnet, solange Lose auf dem Tisch liegen. **Teller waschen** ist immer gratis und bringt 3 Taler je Teller.
6. **Preisleiter** in `js/regeln.js` (`WERTE`, `stufe()`): Alles hängt am Wert eines richtigen Feldes. Los 120 %, Fehler −60 %, Bonus 200 %, Freischalten 3-mal der Wert des vorigen Loses. **Das ganze Spiel (22 Lose) soll etwa 30 Minuten dauern** (Test „Spieldauer“). **Nieten:** Rund jedes fünfte Los hat nur einen Treffer und bringt auch bei perfektem Spiel weniger, als es kostet (`TREFFER`). Sonst macht Gewinn, wer alles weiß. Blind alles aufrubbeln muss immer Verlust machen, auch mit vollem Glück und Jackpots. Tests rechnen das nach und simulieren verschieden starke Spieler.
7. Fragen, die nicht auf Felder passen (z. B. Gleichungen ausgleichen), werden Bonusaufgaben auf dem Los.
8. **Abwechslung:** Jedes Los bringt andere Inhalte. `ziehen()` in `js/regeln.js` nimmt zuerst Ungesehenes, dann lange nicht Gezeigtes, und merkt sich das im Speicher. Jedes neue Los braucht einen großen Vorrat: etwa 25 richtige und 25 falsche Dinge, je mit Begründung.

9. **Mehrere Lose:** Mehrmals tippen kauft mehrere, höchstens 6 liegen auf dem Tisch. Eins ist groß, die anderen liegen klein verstreut und lassen sich antippen, verschieben oder in den Müll ziehen.

## Gegenstände
- Telefon: gibt Tipps (kostenlos). Mülleimer: entsorgt das Los (antippen oder hineinziehen), der Deckel klappt dabei auf. Waschbecken: vorerst ohne Funktion.

## Tastatur
Pfeile bewegen die Münze, Leertaste rubbelt, T Telefon, M Mülleimer.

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

Die Glückskatze fragt **nur** Metall oder Nichtmetall. Perioden und Hauptgruppen hat der Nutzer dort als verwirrend gestrichen.

„Goldmine“ (Stoffe und Teilchen) ist ein eigener Entwurf, vom Nutzer bestätigt.

**Alle Vorlagen sind aufgebraucht.** Für weitere Lose zuerst neue beim Nutzer anfordern.

Ein Los kann statt `aufgabe`/`dinge` mehrere `varianten` haben (je mit eigener Aufgabe, `vorgabe`, Tipp und Feldern), die sich abwechseln. `form: 'eck'` macht eckige Felder, `radius: [b, h]` Rechtecke, `formen` beliebige Vielecke (Panzer), `folie(r)` zeichnet eine eigene Rubbelfolie, `ding.male(r, x, y)` ein Bild ins Feld, `ding.schild` ist fertiger Text, `bonus: true` zeigt den Bonus auf dem Los.

Ein Los legt `plaetze`, `radius`, `bild` (Symbol in `js/pixel.js`) und mit `stil` die Farben und Lage von Titel und Aufgabe selbst fest.

## Plan
- [x] Untergrund, Gegenstände, Leisten
- [x] Erstes Los „Goldmine“ zum Testen
- [x] Look, Rubbelgefühl und Taler vom Nutzer bestätigt
- [ ] Fragenkatalog: Freigabe des Nutzers einarbeiten
- [x] Zweites Los „Apfelbaum“
- [x] Preisleiter, Lose kaufen und freischalten, Teller waschen
- [x] Lose 3 bis 5: „Glückskatze“, „Triple 7“, „Doppelglück“ (Inhalte noch nicht freigegeben)
- [x] Lose 6 bis 10: „Mini Disco“, „Adventskalender“, „Kratz mich!“, „Strandgut“, „Schnelle Kohle“ (Inhalte noch nicht freigegeben)
- [x] Super Jackpot
- [ ] Lose 11 bis 22 (braucht neue Vorlagen), Stufen
- [ ] Erklärkarten vor dem Üben
- [x] Upgrades Münzgröße, Rubbelkraft und Glück
- [ ] Geräte
- [ ] Bonusaufgaben
- [x] **Spielerklärung ganz am Anfang**: Spielprinzip mit allen Regeln, beim ersten Start automatisch, später erneut aufrufbar
