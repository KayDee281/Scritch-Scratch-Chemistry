# Rubbel-Labor

Chemie-Lernspiel im Browser im Stil von Rubbellos-Spielen. Zielgruppe: BOS 12 Technik.

## Arbeitsweise
- **In ganz kleinen Schritten bauen.** Nur den gerade besprochenen Teil umsetzen, zeigen, Rückmeldung abwarten.
- Vorlagenbilder des Nutzers geben Aufbau und Stimmung vor. Grafiken selbst zeichnen, nichts aus anderen Spielen übernehmen.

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
- `js/leisten.js`: Taler, Lose, Geräte, Upgrades, Gegenstände im Raum. Kaufen und Speichern fehlen noch.
- `fonts/`: Pixelify Sans (OFL)

Lerninhalte, eingebunden. Bisher nutzt die Losliste nur die Thementitel:
- `js/kern.js`: Textformat (`{H2O}`, `{SO4^2-}`), Elementdaten, Bauhelfer für Aufgaben
- `js/bilder.js`: Zeichnungen als SVG (Atome, Moleküle, Diagramme)
- `inhalt/0-…3-*.js`: Erklärkarten und Aufgaben je Kapitel

## Stand
- [x] Untergrund
- [x] Telefon, Waschbecken, Mülleimer (nur Deko), Leisten links und rechts
- [ ] alles Weitere nach Absprache
