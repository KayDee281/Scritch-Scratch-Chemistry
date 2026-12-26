# Rubbel-Labor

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
- `js/leisten.js`: Taler, Lose, Geräte, Upgrades, Gegenstände im Raum. Kaufen fehlt noch.
- `js/speicher.js`: Taler und Rekorde in `localStorage` (`STAND`)
- `js/regeln.js`: reine Spiellogik (`REGELN`): ziehen, werten, abrechnen. Neue Logik hierher, mit Test.
- `js/los.js`: Spielmechanik eines Loses (auflegen, rubbeln, werten, Telefon, Mülleimer, Tastatur)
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
1. Ein Los stellt eine Aufgabe, z. B. „Rubbel nur die Elemente frei“. 6 Felder, davon 2 bis 4 richtig.
2. Anrubbeln ist kostenlos. Erst ein ganz freigerubbeltes Feld zählt: richtig +5 Taler, falsch −3 (nie unter 0). Immer mit Erklärung.
3. Sind nur noch falsche Felder übrig: Los in den Mülleimer. Der Gewinn bleibt. Übersehene richtige Felder werden erklärt.
4. Alles gefunden ohne Fehler: +10 Taler extra.
5. Fragen, die nicht auf Felder passen (z. B. Gleichungen ausgleichen), werden Bonusaufgaben auf dem Los.
6. **Abwechslung:** Jedes Los bringt andere Inhalte. `ziehen()` in `js/regeln.js` nimmt zuerst Ungesehenes, dann lange nicht Gezeigtes, und merkt sich das im Speicher. Jedes neue Los braucht einen großen Vorrat: etwa 25 richtige und 25 falsche Dinge, je mit Begründung.

## Gegenstände
- Telefon: gibt Tipps (kostenlos). Mülleimer: entsorgt das Los (antippen oder hineinziehen). Waschbecken: vorerst ohne Funktion.

## Tastatur
Pfeile bewegen die Münze, Leertaste rubbelt, T Telefon, M Mülleimer.

## Look der Lose
Pixelart nach Vorlage: buntes Motiv, großer Titel, gezackter Rand, silberne Rubbelfelder. Jedes Thema bekommt ein eigenes Motiv (Ideen: Geheimschrift für Elementsymbole, Feuerwerk für Energiestufen, Salzkristall für Ionengitter).

## Plan
- [x] Untergrund, Gegenstände, Leisten
- [x] Erstes Los „Goldmine“ zum Testen
- [x] Look, Rubbelgefühl und Taler vom Nutzer bestätigt
- [ ] Fragenkatalog: Freigabe des Nutzers einarbeiten
- [ ] Weitere Lose, Freischalten, Stufen
- [ ] Erklärkarten vor dem Üben
- [ ] Upgrades kaufen, Geräte
- [ ] Bonusaufgaben
- [ ] **Spielerklärung ganz am Anfang**: Spielprinzip mit allen Regeln, beim ersten Start automatisch, später erneut aufrufbar
