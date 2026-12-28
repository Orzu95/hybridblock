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
- Weitere Stellen: cleansweep „Hohe Box 30/24 Zoll.“ (Nr. 210), dailybread „Richtwert: 95/65 lb“ (Nr. 279). Bei beiden steht nicht dabei, wofür die zwei Werte gelten.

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
- Dazu gehört auch `P8_N` Nr. 19: „Je Runde 20 Energieeinheiten am Display.“ Sind Kalorien gemeint? Unverändert.

### K7 dawntodusk: Aufwärmübungen ohne Erklärung

- Fundstelle: Ausdauertexte Dienstag und Freitag.
- Text: „Hüftrotationsfolge“, „Brustwirbelsäulen-Flow“, „Can Opener“, „Shoulder Sweeps“, „Streckungen auf Rolle“.
- Problem: Die App erklärt diese Übungen nirgends. Wer sie nicht kennt, weiß nicht, was zu tun ist.
- Stand: Namen übernommen, nur der Satzbau ist neu.

### K8 deepend: „Rad- oder Seil-Intervall“

- Fundstelle: Übungsname und `struct`.
- Mögliche Bedeutungen von „Seil“: (a) Springseil, so steht es heute im Russischen. (b) Battle Rope.
- Stand: Im Deutschen steht weiter „Seil“.

### K9 fastbreak: Ballspiel und Laufaufgaben

- Fundstelle: `struct`.
- Text 1: „Zwei bis drei optionale Ballspieltermine von zusammen zwei bis drei Stunden sind möglich.“ Unklar ist, ob das für jede Woche gilt oder nur für die Erholungswoche 8.
- Text 2: „Die Laufaufgaben werden innerhalb der jeweiligen Kategorie nach Schwierigkeit gewählt.“ Unklar ist, wer wählt und welche Kategorien es gibt. In den Hinweisen steht nur „Intervallstufe 1“.
- Stand: Beide Sätze sind sprachlich geglättet, der Inhalt ist gleich geblieben.

### K10 firstdown: Supersets mit eigenen Pausen

- Fundstelle: `struct` („Gleiche Nummern im Wechsel mit den angegebenen Einzelpausen ausführen“).
- Problem: Die Nummern sieht man in der App nicht. Dort stehen die Übungen als „Superset A“ mit dem Zusatz „im Wechsel ohne Pause, Pause danach“. Der Plan meint aber: nach jeder Übung die eigene Pause.
- Stand: Der Text sagt jetzt, dass man nach jeder Übung so lange pausiert, wie bei ihr steht. Die Überschrift des Supersets in der App widerspricht dem weiter. Das ist ein Verhalten der App und nur gemeldet.

### K11 frontrunner: Prozent, Meilentempo und „voll auslaufen“

- Fundstelle: Ausdauertexte.
- Text 1: „60–70 %“, „90 %“. Nirgends steht, wovon. Möglich sind Maximalpuls oder gefühlte Anstrengung. Unverändert.
- Text 2: „30–60 s langsamer als Meilentempo“. Unklar ist, ob pro Meile oder pro Kilometer gemeint ist. Unverändert.
- Text 3: „Meilentest mindestens 90 %, voll auslaufen“ (Woche 12). Ich lese das als „gib alles“, im Gegensatz zu „Reserve lassen“ in Woche 8. So steht es auch schon im Englischen und Russischen. Bitte bestätigen.

### K12 longfuse: „betreute Technik“

- Fundstelle: `prereq` („Sichere Landungen und betreute Technik im Reißen, Umsetzen und Ausstoßen.“).
- Mögliche Bedeutungen: (a) Die Technik wurde mit einem Trainer gelernt. (b) Beim Training schaut jemand zu.
- Stand: Der neue Text sagt „achtet jemand mit Erfahrung auf deine Technik“. Das passt zu (b). Bitte bestätigen.

### K13 milemarker: Tempoangaben in den Lauftexten

- Fundstelle: Ausdauertexte am Dienstag und Freitag.
- Punkt 1: Die Aufschläge stehen mal pro Meile, mal pro Kilometer („10 s/mi schneller“ in Woche 2 und 3, „10 s/km schneller“ in Woche 4, „10–15 s/km“ in Woche 5, „10–15 s/mi“ in Woche 8). In Woche 6 fehlt die Einheit ganz („10 s schneller als K“). Ich habe jede Angabe so gelassen, wie sie dasteht. Bitte prüfen, ob das Absicht ist.
- Punkt 2: Am Freitag steht „4 × 1 je 10–15 s/mi schneller“. Mögliche Bedeutungen: (a) alle vier Läufe so viel schneller als das Halbmarathon-Tempo, (b) jeder Lauf so viel schneller als der davor. Der neue Text sagt „jeweils 10–15 s pro Meile schneller“ und lässt das offen.
- Punkt 3: Woche 16, Dienstag: „6–8 mi H je nach Erholung, gewählt 6 mi“. Ich lese „gewählt“ als „der Plan rechnet mit 6 Meilen“, das passt zur hinterlegten Dauer von 48 Minuten.
- Punkt 4: Woche 2, Freitag: Als einziger Lauftext nennt er kein Einlaufen. Ich habe keins ergänzt.
- Punkt 5: Sollen die Meilen in Kilometer umgerechnet werden? Siehe auch K2.

### K14 steamroller: „innerhalb fester Zeitfenster“

- Fundstelle: `struct` („Zubehör folgt in Paaren und Dropsätzen innerhalb fester Zeitfenster.“).
- Unklar ist, welche Zeitfenster gemeint sind. In den Plandaten finde ich nur einzelne Hinweise wie „6 min“.
- Stand: Der neue Text sagt „in festen Zeitfenstern“ und erklärt nichts dazu.

### K15 checkpoint: „Pro-Gewicht“

- Fundstelle: `P8_N` Nr. 83 („Pro-Gewicht rechts, dann links, danach 0–30 s Pause.“), beim Tragen.
- Mögliche Bedeutungen: (a) das Gewicht der höchsten Wettkampfklasse, (b) ein anderes festes Gewicht.
- Stand: Der neue Text sagt „Mit dem Pro-Gewicht“ und erklärt es nicht. Im Russischen stand schon „Вес категории Pro“, das habe ich gelassen.

### K16 dailybread: „Ohne Gürtel, Ketten oder Halt bis 90 %.“

- Fundstelle: `P8_N` Nr. 259, Kniebeuge 1×1 mit 90 %.
- Mögliche Bedeutungen: (a) ohne Gürtel, ohne Ketten und ohne Halt, bis 90 %, (b) ohne Gürtel, dafür mit Ketten oder mit Halt, bis 90 %.
- Stand: unverändert.

## Beobachtungen zum Planinhalt (nicht geändert)

- crosswind, Mittwoch Ausdauer: Die Einheit ist als gleichmäßige Ausdauer angelegt, steht aber in Woche 4 bis 6 bei RPE 9 bis 10 über 20 bis 45 Minuten. Das passt nicht zu „gleichmäßig“. Zahlen unverändert.
- cleansweep: Die Einheiten heißen nur „Montag“ bis „Samstag“.
- pressurecooker: Auch hier heißen die Einheiten nur „Montag“ bis „Samstag“. Der Inhalt wechselt jede Woche, ein fester Titel wie „Brust und Rücken“ würde nicht stimmen.
- milemarker, Woche 16: Laut Text tauschen Freitag und Samstag. In der App bleibt die Krafteinheit aber am Samstag und der lockere Lauf am Freitag stehen. Der Text weist jetzt darauf hin.
