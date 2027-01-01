# Eigene Übungsbilder (Noir-Look)

Erzeugt die Bilder unter `www/ex/<name>-a.webp` (Start) und `-b.webp` (Ende), für ausgewählte Übungen auch die Bewegung `-m.webp` (16 Bilder untereinander): Graphit-Figur auf Asphalt, arbeitende Muskeln in Orange.

- Die orangen Muskeln kommen aus den Muskeldaten der App (`muskeln.json`, Auszug aus `LIB`).
- Die Posen sind von Hand nach der Übungsbeschreibung eingestellt. Es wurden keine fremden Übungsbilder als Vorlage verwendet.
- Grundkörper: MakeHuman (CC0), https://github.com/makehumancommunity/makehuman, Ordner `makehuman/data`. Die Daten liegen nicht im Repo.
- Die Zuordnung Übung → Bild steht in `www/exbilder.js` (`EX_EIGEN`).

## Bauen

    pip install bpy scipy numpy pillow
    export MH_DATA=/pfad/zu/makehuman/makehuman/data/
    python3 run.py ausgabe 512 20            # alle Motive
    python3 run.py probe 230 8 bayesian_curl # ein Motiv als schneller Entwurf
    python3 ani.py motion 512 20 16 0/1 kniebeuge # 16 Zwischenbilder für die Bewegung

## Neues Motiv

In `sz.py`, `sp.py` oder `sq.py` eine Zeile `O('name', 'übungs_id weitere_id', kamerawinkel, start, ende)` ergänzen.
`poses.py` enthält fertige Haltungen (Stand, Kniebeuge, Stütz, Rückenlage …), `scene.py` die Geräte und das Licht.
In `s1.py` stehen die häufigsten Übungen als `M('name', 'ids', winkel, haltung_anfang, haltung_ende, geräte)`. Daraus lassen sich Zwischenbilder rechnen.
Für eine Bewegung in der App: 16 Bilder untereinander als `www/ex/<name>-m.webp` ablegen und das Motiv in `EX_MOVE` eintragen.
Achsen: x = Blickrichtung, y = links, z = oben, in Metern. Ohne `ende` entsteht nur ein Bild.
