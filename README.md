# Fueling Calculator

Klickbarer Prototyp als Web-App, gestaltet auf 390 × 844.

## Öffnen
`Fueling Calculator.html` doppelklicken. Alles steckt in dieser einen Datei, auch die Schrift. Sie läuft ohne Internet.

Direkt zu einem Screen: `?start=` an die Adresse hängen, zum Beispiel `Fueling Calculator.html?start=mix`.
Möglich sind `start`, `s1` bis `s5` (Planung), `plan`, `anpassen`, `mix`, `packen`, `packenlauf`, `fahrt`, `warum`, `vorrat`, `plaene`, `profil`, `danach`.

## Weiterentwickeln
Braucht Node.js ab Version 22.

    npm install
    npm run dev      # Vorschau, auch vom Handy im selben WLAN erreichbar
    npm run build    # schreibt dist/index.html, das ist die fertige Datei

## Aufbau
- `src/motion.js`: Tempo aller Animationen und die Übergänge zwischen den Screens
- `src/tokens.js`: Farben und Schrift
- `src/planner.js`: Rechenlogik und Zustand
- `src/ui.jsx`: Bausteine wie Knöpfe, Häkchen, Zeitrad, Sheets und die Figur
- `src/screens/`: die Screens

## Gestaltung
- Zwei starke Farben: Dunkelblau für Knöpfe, Auswahl und Regler. Gelb nur für Energie, also Kohlenhydrate, Intensität und den fertigen Plan. Auf Dunkelblau ist auch der Hauptknopf gelb.
- Hellblau kommt nur in Zeichnungen vor, zum Beispiel als Wasser in der Flasche.
- Ein Blickfang je Screen, 24 px Rand, viel Luft zwischen Gruppen, seltene Angaben einen Tipp tiefer.
- Das Hauptmenü steht auf Start, Vorrat, Pläne, Profil und auf dem Plan. Alles darunter hat nur den Zurück-Knopf.

## Platzhalter
Garmin, Erinnerungen am Handy, GPX-Import, Wettervorhersage und die KI-Antworten sind simuliert. Beim Neuladen beginnt der Prototyp von vorn.
