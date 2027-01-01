# Eigene Übungsbilder (Noir-Look)

Erzeugt die Bilder unter `www/ex/<name>-a.webp` (Start) und `-b.webp` (Ende): Graphit-Figur auf Asphalt, arbeitende Muskeln in Orange.

- Die orangen Muskeln kommen aus den Muskeldaten der App (`muskeln.json`, Auszug aus `LIB`).
- Die Posen sind von Hand nach der Übungsbeschreibung eingestellt. Es wurden keine fremden Übungsbilder als Vorlage verwendet.
- Grundkörper: MakeHuman (CC0), https://github.com/makehumancommunity/makehuman, Ordner `makehuman/data`. Die Daten liegen nicht im Repo.
- Die Zuordnung Übung → Bild steht in `www/exbilder.js` (`EX_EIGEN`).

## Bauen

    pip install bpy scipy numpy pillow
    export MH_DATA=/pfad/zu/makehuman/makehuman/data/
    python3 run.py ausgabe 512 20            # alle Motive
    python3 run.py probe 230 8 bayesian_curl # ein Motiv als schneller Entwurf

## Neues Motiv

In `sz.py`, `sp.py` oder `sq.py` eine Zeile `O('name', 'übungs_id weitere_id', kamerawinkel, start, ende)` ergänzen.
`poses.py` enthält fertige Haltungen (Stand, Kniebeuge, Stütz, Rückenlage …), `scene.py` die Geräte und das Licht.
Achsen: x = Blickrichtung, y = links, z = oben, in Metern. Ohne `ende` entsteht nur ein Bild.
