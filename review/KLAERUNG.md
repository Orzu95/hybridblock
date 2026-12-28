# Klärungsliste

Hier stehen Texte, die ich nicht sicher deuten konnte, und Fragen, die Orzu entscheiden muss.
Unklare Texte habe ich nicht umformuliert, außer es steht dabei.

## Grundsätzliches

### K1 Wörterbücher: „automatisch erzeugt“

- Fundstelle: Kopf von `www/lang-en.js` und `www/lang-ru.js`, dazu `README.md`.
- Text: Die Dateien gelten als erzeugt und sollen nicht von Hand geändert werden.
- Problem: Im Repo liegt kein Skript, das sie erzeugt. Dieser Auftrag ändert beide Dateien von Hand. Läuft der Erzeuger später noch einmal, sind die Änderungen weg.
- Mögliche Wege: (a) Die Dateien gelten ab jetzt als von Hand gepflegt, die Kopfzeile wird angepasst. (b) Der Erzeuger übernimmt die Änderungen aus diesen Pull Requests als Quelle.

### K2 Einheiten aus dem Englischen

- Fundstelle: `www/plans8.js`, Hinweise zu dailybread (z. B. „25–50 lb Ketten“, „Griff 4–6 Zoll enger“, „2-Zoll-Blöcke“) und Ausdauertext zu dawntodusk („20 Fuß Inchworm“).
- Frage: Sollen lb, Zoll und Fuß in kg, cm und m umgerechnet werden? Die Zahlen habe ich nicht angefasst.

## Einzelne Texte

### K3 „Hoch explosiv.“

- Fundstelle: `www/plans8.js`, `P8_N` Nr. 2, bei vielen Übungen mit 8–12 Wiederholungen, auch bei Zugübungen.
- Mögliche Bedeutungen: (a) „sehr explosiv ausführen“, so steht es heute in EN und RU. (b) „Hoch: explosiv“, also nur die Hebephase schnell.
- Stand: noch nicht geändert.

### K4 Übungsnamen im Bauchteil von countdown

- Fundstelle: `www/plans8.js`, `P8_EX`: „Hip Thrusts an der Multipresse für den Bauch“ und „Hip Thrusts im Bauchzirkel“.
- Problem: Hip Thrusts sind eine Po-Übung. Als Bauchübung ist vermutlich etwas anderes gemeint, z. B. Beckenheben in Rückenlage.
- Stand: nicht geändert.

### K5 dawntodusk: „aerobes Tempo“

- Fundstelle: `struct` und Ausdauertexte Dienstag und Freitag („85 % aerob“, „75 % aerob“).
- Problem: Nirgends steht, was 100 % sind.
- Mögliche Bedeutungen: (a) das höchste Tempo, das rein aerob geht, etwa das Tempo eines Ausbelastungstests. (b) das Tempo an der Schwelle. (c) ein Gefühlswert.
- Stand: Ich schreibe „85 % deines aeroben Tempos“ und erkläre es nicht weiter.

### K6 dawntodusk: „15/12 cal“

- Fundstelle: Ausdauertext Dienstag, Woche 6.
- Mögliche Bedeutungen: (a) 15 cal für Männer, 12 cal für Frauen. (b) eine Spanne von 12 bis 15 cal.
- Stand: unverändert übernommen.

### K7 dawntodusk: Aufwärmübungen ohne Erklärung

- Fundstelle: Ausdauertexte Dienstag und Freitag.
- Text: „Hüftrotationsfolge“, „Brustwirbelsäulen-Flow“, „Can Opener“, „Shoulder Sweeps“, „Streckungen auf Rolle“.
- Problem: Die App erklärt diese Übungen nirgends. Wer sie nicht kennt, weiß nicht, was zu tun ist.
- Stand: Namen übernommen, nur der Satzbau ist neu.

## Beobachtungen zum Planinhalt (nicht geändert)

- crosswind, Mittwoch Ausdauer: Die Einheit ist als gleichmäßige Ausdauer angelegt, steht aber in Woche 4 bis 6 bei RPE 9 bis 10 über 20 bis 45 Minuten. Das passt nicht zu „gleichmäßig“. Zahlen unverändert.
- cleansweep: Die Einheiten heißen nur „Montag“ bis „Samstag“.
