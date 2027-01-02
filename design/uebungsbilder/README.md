# Eigene Übungsanimationen (Noir-Look)

Erzeugt `www/ex/<name>-a.webp` (Startbild, 512 px) und `www/ex/<name>-m.webp` (Bewegung als senkrechter Streifen mit 16, 24 oder 32 Bildern zu 416 px): Graphit-Figur auf Asphalt, arbeitende Muskeln in Orange. Reine Halteübungen haben nur das Startbild.

- Die orangen Muskeln kommen aus den Muskeldaten der App (`muskeln.json`, Auszug aus `LIB`; Ergänzungen in `muskeln_extra.json`).
- Die Posen sind von Hand nach der Übungsbeschreibung eingestellt. Es wurden keine fremden Übungsbilder als Vorlage verwendet.
- Grundkörper: MakeHuman (CC0), https://github.com/makehumancommunity/makehuman, Ordner `makehuman/data`. Die Daten liegen nicht im Repo.
- Die Zuordnung Übung → Motiv steht in `www/exbilder.js` (`EX_EIGEN`), abweichende Bildzahl und Dauer in `EX_TEMPO` (`[Bilder, Sekunden, 1 = Umlauf]`, sonst 16 Bilder, 1,7 s, hin und zurück).

## Bauen

    pip install bpy==5.3.1 scipy numpy pillow
    export MH_DATA=/pfad/zu/makehuman/makehuman/data/
    python3 streifen.py ausgabe 0/1                  # alle Motive (rund 9 CPU-Stunden)
    python3 streifen.py ausgabe 0/1 sumo good_morning # nur einzelne
    python3 streifen.py ausgabe 3/20                 # Teil 3 von 20, für parallele Rechner

## Aufbau

- `rig.py`, `body.py`: Figur, Gelenke, Muskelmasken. `scene.py`: Geräte und Licht. `poses.py`: fertige Haltungen und `M`, `N`, `LOOP`.
- `engine.py`: streckt Ellbogen und Knie an den Endpunkten auf Zielwinkel, setzt die Stange auf den Rücken und Körper aufs Polster, rechnet die Zwischenbilder im Gelenkraum.
- `tab.py`: welche Gelenke bei den älteren Motiven gestreckt werden.
- `s1.py` bis `s7.py`, `sz.py`, `sp.py`, `sq.py`: die Motive. `s8.py`: Varianten, mit `V` aus einem vorhandenen Motiv abgeleitet oder mit `A` damit verknüpft.

## Neues Motiv

`N('übungs_id weitere_id', kamerawinkel, haltung_anfang, haltung_ende, geräte, via=…, opt=…)` in einer der `s*.py`, für Umläufe wie Laufen `LOOP(name, ids, winkel, haltung(phase), geräte, muskeln, sekunden)`.
Achsen: x = Blickrichtung, y = links, z = oben, in Metern.
Die Streifen nach `www/ex` legen und das Motiv in `EX_EIGEN` (bei anderer Länge auch in `EX_TEMPO`) eintragen. `node tests/exbilder.cjs` prüft Dateien und Maße.
