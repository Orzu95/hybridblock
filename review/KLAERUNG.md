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
- Dieselbe Frage bei den Hinweisen zu dawntodusk: „800 oder 700 m“, „500 oder 420 m“, „300 oder 250 m“, „1 oder 0,8 Meilen“, „21/16 cal“, „60/40 lb“, „53/35 lb“, „70/53 lb“, „24/20 Zoll“. Alle unverändert übernommen.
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

### K17 dawntodusk: unklare Kurzhinweise

Unverändert gelassen, weil die Bedeutung nicht sicher ist:

- Nr. 399 „Fortlaufend lang.“ beim Plank über 15 s. Lange Hebel, lange Strecke oder lange Haltezeit?
- Nr. 404 „2–3 Runden Trap 3 mit isometrischer KH leicht langsam.“ beim Y-Raise. Hält die andere Hand eine Kurzhantel still?
- Nr. 407 „Diagonal.“ beim halbknienden Drücken, beim Landmine Press und beim Kreuzheben mit Kurzhantel. Arm und Bein über Kreuz?
- Nr. 425 „Elbowing Row.“ beim Kurzhantelrudern. Welche Variante ist gemeint?
- Nr. 448 „Maximal auch Pike assistiert.“ bei Klimmzügen 3×20, Nr. 450 „Maximal auch Pike.“ bei Handstand-Liegestützen 3×20, Nr. 458 „Maximal.“ bei Liegestützen 3×20 (auch in groundfloor und pressurecooker). Höchstens 20 oder so viele wie möglich?
- Nr. 467 „Zwischen Beinen.“ beim Hip Thrust und beim Good Morning im B-Stance. Wo ist das Gewicht?
- Nr. 486 „Einarmig diagonal.“ beim Kreuzheben mit Kurzhantel (siehe Nr. 407).
- Nr. 490 bis 492 „RNT“ bei Ausfallschritten rückwärts. Ist ein Band gemeint, das das Knie nach innen zieht? Die Abkürzung steht weiter ohne Erklärung im Text.
- Nr. 506 „Kontralateral halten.“ beim einarmigen Ringrudern.
- Nr. 554 „Chainsaw Row.“ beim Kurzhantelrudern. Welche Variante ist gemeint?
- Nr. 562 „41A1.“ und Nr. 567 „61A1.“ beim Kurzhantel-Curl. Vermutlich ein Tempo, bei dem „A“ für „mit Hilfe nach oben“ steht, der Hinweis daneben nennt den Hang Muscle Clean. Bitte bestätigen.
- Nr. 360 „Locker 50 %.“ und Nr. 362/363 „bei 70–75 %“: Prozent wovon (siehe K5)?
- Nr. 415 hieß „Oben laut Erläuterung 1 s.“. Die Erläuterung gibt es in der App nicht, der Hinweis heißt jetzt „Oben 1 s halten.“. Das Tempo daneben ist 21X0, also ohne Halten oben. Was gilt?

Meine Lesart von „Fortlaufend“: Die Übungen eines Blocks laufen ohne Pause im Kreis, bis die Runden oder die Zeit des Blocks um sind. Bitte prüfen.

### K18 dailybread: „Cluster“ und Bandfarben

- Nr. 354, 355, 357, 358 („Alternativ Cluster“, „Auch als Cluster“) beim Thruster. Mögliche Bedeutungen: (a) die Übung Cluster, also Umsetzen und Thruster in einem, (b) Cluster-Sätze mit kurzen Pausen im Satz. Unverändert, die Übersetzungen sind jetzt neutral („cluster“, «кластер»).
- Nr. 313, 314 „grünes oder violettes Band“: Farben stehen je nach Hersteller für andere Stärken. Soll eine Stärke dazu?
- Nr. 324 hieß „bei guter Form bis 1RM“. Technik oder Tagesform? Jetzt: „Wenn es gut läuft, geh weiter bis zum Tagesmaximum.“

### K19 doubledown und evergreen: einzelne Hinweise

- doubledown Nr. 711 „Abschlussserie geschätzt.“ bei den Curls am Kabel. Was ist geschätzt, die Wiederholungszahl? Unverändert.
- doubledown Nr. 712 „Mit Blutflussrestriktion.“ Das ist ein Gesundheitsthema: Der Plan sagt nicht, wie stark und wie lange abgebunden wird. Unverändert, bitte entscheiden, ob ein Warnhinweis oder eine Anleitung dazu soll.
- doubledown Nr. 659 „Laufband auf Stufe 12“: Steigung 12 % oder Stufe 12 am Gerät? Wortlaut behalten.
- evergreen Nr. 746 „Vorfuß erhöht“: Fußballen erhöht oder vorderer Fuß erhöht? Wortlaut behalten.
- evergreen Nr. 730 „Abwechselnd mit Halt“: Hält der andere Arm oben, während ein Arm arbeitet? Jetzt: „Im Wechsel links und rechts, mit Halten.“
- evergreen Nr. 721 „Winkelgriff“: Ist eine Stange mit schrägen Griffen gemeint? Wortlaut behalten.

### K20 Hinweise, die wie Arbeitsnotizen klingen

Diese Texte sehen Nutzer im Plan. Sie lesen sich wie Notizen aus der Umwandlung der Vorlage. Ich habe sie nicht geändert, weil ich den gemeinten Inhalt nicht kenne. Bitte zuerst entscheiden:

- evergreen Nr. 787 „Nicht erklärte 3-2-1-Folge.“ bei Liegestützen 5×5–10.
- fastbreak Nr. 824 „Test Testmodus offen.“ bei Bankdrücken 1×1 und Klimmzug 1×1 in der Testwoche.
- lowrider Nr. 1208 „Trainingsmaximum Kniebeuge, Fußnote nennt Ziel 5.“
- doubledown Nr. 711 „Abschlussserie geschätzt.“ (siehe K19).

Dazu unklare Mengenangaben in frontrunner:

- Nr. 873 „5–6 Runden maximal.“ beim Burpee Pull-Up 5×30 und Nr. 875 „Maximal 95/65 lb.“ beim Power Snatch 6×30: höchstens oder so viele wie möglich?
- Nr. 828 und 832 „bis schwerer Einzelwdh. mit Dreierlast“: Was ist die Dreierlast? Das Wort steht weiter im Text.
- Nr. 846 „Bei jeder Unterbrechung.“ bei 10 Klimmzügen und 20 Liegestützen: Unterbrechung welcher Übung?

### K21 frontrunner und fullswing: unklare Kurzhinweise

- frontrunner Nr. 951 „Lasten addieren.“ beim Front Rack Hold 4×15: Welche Lasten werden addiert?
- frontrunner Nr. 933 „Meilentest 90 % mit Reserve.“: 90 % wovon (siehe K11)? Ich habe nur den Satzbau geändert.
- frontrunner Nr. 953, 955, 956 „Rennlast“: Ich habe „Wettkampfgewicht“ geschrieben. Welcher Wettkampf gemeint ist, sagt der Plan nicht.
- fullswing Nr. 989 „Versetzt auf Kettlebell, Rechts laut Tabelle.“: Die Tabelle gibt es in der App nicht.
- fullswing Nr. 1043 und 1046 „Druckgriff“: Ist der Griff gemeint, bei dem die Kettlebell mit dem Boden nach oben steht, oder ein anderer?
- fullswing Nr. 961 „Nach innen.“ und Nr. 962 „Nach außen.“ beim Dip: Was zeigt nach innen oder außen, die Hände oder die Ellenbogen?
- fullswing Nr. 967, 968, 1032, 1033, 1039 „Geräteeinheiten“: Sind Kalorien gemeint? Das Wort steht weiter als „Einheiten laut Anzeige am Gerät“ im Text.

### K22 fullswing, groundfloor, headstart, kickoff: offene Punkte aus Paket 8

- „1¼“ (doubledown Nr. 655 und 657, fullswing Nr. 1024 und 1042, groundfloor Nr. 1091): Wo liegt die Viertelbewegung, unten oder oben? Beim Hip Thrust und beim Seitheben ist das nicht dasselbe wie bei der Kniebeuge. Der Text sagt jetzt nur, dass auf jede ganze Wiederholung eine Viertelwiederholung folgt.
- sandstorm Nr. 1803 „Tempo 3–1–1.“ beim Goblet Squat: Welche Reihenfolge gilt, Ablassen–Halten–Heben oder wie bei groundfloor Heben–Halten–Ablassen? Der Text ist unverändert.
- fullswing Nr. 1053 „Tief mit Griffwechsel.“: Welcher Griff wechselt?
- fullswing Nr. 1054 „Tief mit Griffwechsel, Zusatzangabe 5–6 je Bein.“ bei 4×8–10: Was gilt, 8–10 oder 5–6 je Bein?
- groundfloor Nr. 1107 „Letzter Satz einzeln.“ beim Schulterdrücken: einarmig oder ohne die zweite Übung des Supersets?
- groundfloor Nr. 1101 „20-kg-Scheibe.“ bei Goblet Squat mit erhöhten Fersen und beim Kreuzheben im Defizit: Ich lese die Scheibe als Unterlage. Geschrieben habe ich nur „Mit einer 20-kg-Scheibe.“
- headstart Nr. 1117 und 1123 „Aufbau geschätzt“: Ich habe „Die Sätze bis dahin sind ein Richtwert.“ geschrieben. Bitte bestätigen.
- kickoff Nr. 1149 „entfällt vor Kreuzheben“: in derselben Einheit oder am Tag davor? Der Text sagt weiter nur „Vor dem Kreuzheben fällt die Übung weg.“
- groundfloor Nr. 1088 „Duck Stance“: Ich habe „Fersen zusammen, Zehen nach außen“ ergänzt. Bitte bestätigen.

### K23 lowrider, milemarker, pressurecooker: offene Punkte aus Paket 9

- milemarker Nr. 1310 „Auf 1–2 Scheiben mit Pause oben und unten, Ziel über zwölf, RPE 8 laut Tabelle mit zugleich einer angegebenen Reserve, 120–180 s Pause.“: Der Teil mit der Tabelle ist eine Arbeitsnotiz. Was gilt, RPE 8 oder eine Wiederholung Reserve?
- milemarker Nr. 1323 „Je 2,3–4,5 kg mehr.“ beim Goblet Squat 3×20: je Woche oder je Satz?
- milemarker Nr. 1248 „ab Woche 12 steigern“: Gewicht oder Boxhöhe? Der Text sagt nur „Steigere ab Woche 12.“
- milemarker Nr. 1272 „Startlast“: Ich habe „Leg hier dein Startgewicht fest.“ geschrieben. Bitte bestätigen.
- lowrider Nr. 1193, 1200, 1204, 1210 „1A“ und „1B“: Ich lese das als zwei Teile der Einheit (erst 85 %, dann 80 %) und habe „Teil 1A“ und „Teil 1B“ geschrieben.
- pressurecooker Nr. 1348 „Ca. 50 % des strikten Drückmaximums.“ beim Push Press: Ich habe „deines Maximums im strikten Schulterdrücken“ geschrieben.

### K24 pressurecooker und sandstorm: offene Punkte aus Paket 10

Unverändert, weil unklar:

- pressurecooker Nr. 1394 „8 min maximale Runden breit 115/75 lb im Wechsel oder gleiche Pause danach nach Bedarf.“ beim Hang High Pull 1×5: Was heißt „im Wechsel oder gleiche Pause“? Mit einer zweiten Person abwechseln oder so lange pausieren, wie die Runde gedauert hat?
- sandstorm Nr. 1442 „Zweiphasig.“ bei den Dehnübungen: erst bewegen, dann halten?
- sandstorm Nr. 1461 und 1463 „Rundenziel bei 70–75 % Herzfrequenz“: 70–75 % der maximalen Herzfrequenz? Und was ist das Rundenziel?

So gelesen und umformuliert, bitte bestätigen:

- pressurecooker Montag Woche 5 (Nr. 1345, 1351, 1352, 1358): 50 Wiederholungen Bankdrücken mit etwa fünf Unterbrechungen. In jeder Unterbrechung Klimmzüge. Danach dasselbe mit Rudern und Double Unders.
- pressurecooker Dienstag Woche 2 (Nr. 1367, 1373, 1375, 1379, 1380, 1383): Fünf Drückübungen zu je 20 Wiederholungen. Die erste am Stück, ab der zweiten darf man aufteilen. „10 % mehr“ bezieht sich jeweils auf die Drückübung davor.
- pressurecooker Freitag Woche 3 (Nr. 1401, 1404, 1408, 1410): „Minute 1“ bis „Minute 4“ lese ich als Minuten einer Runde von vier Minuten, zehn Runden.
- pressurecooker Nr. 1363 „Etwas enger als schulterbreit oder KH Sit-up.“ beim Liegestütz: Sind Sit-ups mit Kurzhantel wirklich die Alternative zum Liegestütz? Das klingt nach einer verrutschten Zeile.
- pressurecooker Nr. 1360 „Langhantel Beine gestreckt“ beim Reverse Crunch: Wozu dient die Langhantel?
- pressurecooker Nr. 1423 „bei nur einer offenen Station entfällt die Blockpause“: Ich lese es so, dass die Pause wegfällt, sobald nur noch eine der beiden Übungen offen ist.
- pressurecooker Nr. 1426 und 1428 „ab 50 % Einsatz“: Ich habe „bei etwa halber Anstrengung“ geschrieben.
- sandstorm Nr. 1453 „Jefferson-Haltung“: Ich habe „mit der Hantel zwischen den Beinen“ ergänzt.
- sandstorm Nr. 1495 „Hamburger Squats“: Den Namen kenne ich nicht. Er steht weiter im Text.
- sandstorm Nr. 1490 „bei Bedarf 2–4 Zoll erhöht“: Liegt die Hantel erhöht oder steht man erhöht? Der Text sagt weiter nur „Wenn nötig 2–4 Zoll erhöht.“
- sandstorm Nr. 1462 bis 1468 und 1480 bis 1486 „ca. 70 % Puls“, „ca. 60 % Puls“: Prozent der maximalen Herzfrequenz? Das Wort steht weiter so im Text.

### K25 steamroller und throwback: offene Punkte aus Paket 11

Unverändert, weil unklar:

- throwback, Tempo mit Schrägstrich: Nr. 1549 „Tempo 1010/2012.“, Nr. 1566 „Tempo 1010/1112.“, Nr. 1573 „Tempo 1010/3011.“, Nr. 1575 „Tempo 3011/1010.“ Alle vier stehen bei Übungen mit Dropsets („12+10“). Mögliche Bedeutungen: erstes Tempo für die Wiederholungen vor dem Plus, zweites für die danach. Oder ein Wechsel von Satz zu Satz. Oder von Woche zu Woche.
- throwback Nr. 1645 „Einschließlich Abwürfen 15, 12+15, 10+15, 8+15, Pausen in s 45–60/1–1,5/60–90/90.“: Die zweite Pause „1–1,5“ passt nicht zu Sekunden. Vermutlich sind Minuten gemeint, also 60–90 s.
- steamroller Nr. 1523 „Pulsierend.“ bei Kniebeuge und Front Squat: unten nachfedern? Wie oft?

So gelesen und umformuliert, bitte bestätigen:

- throwback „Pausen in s a/b/c“: Ich lese die Werte als Pause nach Satz 1, 2, 3. Die Anzahl stimmt überall mit der Satzzahl überein.
- throwback „Einschließlich Abwürfen 15, 12+10“: Ich lese „12+10“ als 12 Wiederholungen, dann weniger Gewicht und noch einmal 10.
- steamroller Nr. 1517 „Teilbewegung.“: Welcher Teil der Bewegung? Der Text sagt jetzt nur „Nur Teilwiederholungen, also nicht der ganze Bewegungsweg.“
- steamroller Nr. 1535 „Tiefe Zuglinie.“ beim Chest-Supported Row: Ich habe „Zieh in einer tiefen Linie.“ geschrieben. Gemeint ist vermutlich: zum Bauch ziehen statt zur Brust.
- steamroller Nr. 1528 „Mit Haltephase.“: Wo wird gehalten, und wie lange? Unverändert.
- steamroller Nr. 1516 „Squeeze Press.“: Ich habe ergänzt, dass man die Kurzhanteln zusammendrückt.
- sandstorm Nr. 1501 „Band, schulterbreit explosiv alle 30 s.“: Band als Widerstand oder als Hilfe? Der Text sagt weiter nur „Mit Band.“

### K26 throwback, thunderclap, upperhand, weekdaywarrior: offene Punkte aus Paket 12

Unverändert, weil unklar:

- throwback Nr. 1669 „Tempo 2011/1010.“: wie die vier Angaben in K25.
- upperhand Nr. 1700 „21er Version 2, Aufteilung und Gerät offen.“ beim Langhantel-Curl 1×21: Was ist Version 2?

Im Plan steht „offen“. Ich habe „ist nicht vorgegeben“ geschrieben. Bitte ergänzen, was dort gelten soll:

- upperhand Nr. 1709 „Je Teil zehn, Bewegungen offen.“ (3-Way Shoulder Shocker): Welche drei Bewegungen?
- upperhand Nr. 1715 und 1719 „Fangtiefe offen“ beim Hang Clean.
- upperhand Nr. 1762 „Umfang der Miniserien und Pausen offen“ beim Latzug mit Rest-Pause.
- upperhand Nr. 1768 „Modifizierte Rotation, genauer Ablauf offen.“ beim Arnold Press.

So gelesen und umformuliert, bitte bestätigen:

- upperhand Nr. 1760, 1764, 1769 „(20–25 / 10–20)“: Ich lese das als Wiederholungen im ersten und im zweiten Satz. Dazu passt Nr. 1695 „zunächst etwa 20–25 Wiederholungen“.
- upperhand Nr. 1690: „Stange×10“ lese ich als zehn Wiederholungen mit der leeren Stange, „vorher“ als die Sätze vor dem Test.
- upperhand Nr. 1759 „ersatzweise 2–4 × 3–5 negative Klimmzüge“: Gilt der Ersatz für alle, die noch keinen Klimmzug schaffen? Der Text sagt nur „Als Ersatz gehen …“.
- upperhand Nr. 1753 „Haltehänge“: mit gebeugten Armen oder gestreckt?
- upperhand Nr. 1771 „Im Stand seitlich drücken.“: unverändert. Zur Seite drücken oder seitlich stehen?
- upperhand Nr. 1786 und 1790 „Füße aufgestellt“ und „Beine bei 90°“ beim Weighted Crunch: Beides zugleich?
- thunderclap Nr. 1681 „Erste Lochhöhe.“: Ist das erste Loch das unterste?
- weekdaywarrior Nr. 1802 „21er-Methode.“: Ich habe ergänzt „21 Wiederholungen in drei Gruppen zu je 7“. Welche Teilbewegungen gemeint sind, steht nicht im Plan.
- weekdaywarrior Nr. 1798 „1 s unten und 3 s absenken.“ und Nr. 1799 „3 s absenken und 1 s unten halten.“ haben jetzt denselben Wortlaut.

## Teil 3: Sprachen und Übersetzung

### K27 AV-Vertrag auf Russisch

`www/avv.html` hatte den Vertrag auf Deutsch und eine englische Kurzfassung. Ich habe eine russische Kurzfassung ergänzt.
Sie sagt Satz für Satz dasselbe wie die englische, auch „Die deutsche Fassung ist verbindlich“ und „Entwurf“.

- Der Text ist ein Rechtstext. Bitte von jemandem prüfen lassen, der Russisch und Datenschutzrecht kann.
- Reicht eine Kurzfassung, oder braucht es den ganzen Vertrag auf Englisch und Russisch?

### K28 Platzhalter in den Rechtstexten

In den öffentlichen Seiten stehen noch Platzhalter. Ich habe keinen gefüllt.

- `privacypolicy.html`: Name, Anschrift und Kontakt-E-Mail des Verantwortlichen, je einmal auf Deutsch, Englisch und Russisch.
- `konto-loeschen.html`: Kontakt-E-Mail, je einmal pro Sprache.
- `avv.html`: Name oder Firma, Anschrift und Kontakt-E-Mail des Auftragsverarbeiters.

Geändert habe ich nur die Sprache der Platzhalter: Im russischen Teil der Datenschutzerklärung standen englische, im englischen und russischen Teil von „Konto löschen“ deutsche.

### K29 Plan-Editor: Namen der Einheiten

Im Plan-Editor des Coaches stehen die Namen der Einheiten eines Bibliotheksplans auf Deutsch, auch wenn die App auf Englisch oder Russisch läuft (zum Beispiel „Ganzkörper A“).
Das Eingabefeld zeigt den gespeicherten Text. Würde der Editor hier die Übersetzung zeigen, würde beim Speichern der übersetzte Text in den Plan geschrieben.

- So lassen, oder soll der Editor beim Öffnen eines Bibliotheksplans die Namen einmal in die Sprache des Coaches übertragen?

Im Test ist die Stelle als Ausnahme eingetragen (`.cs-sess b`).

### K30 Android: zwei feste deutsche Texte im Code

`android/app/src/main/java/de/orzu/hybridblock/HbWorkoutPlugin.kt`, Zeile 51 und 54: Der Benachrichtigungskanal heißt fest „Training“, die Beschreibung lautet fest „Aktuelle Übung und Pause auf dem Sperrbildschirm“.
Beides sieht man in den Android-Einstellungen der App.

Nicht geändert: Ich kann Kotlin-Code hier nicht bauen und nicht auf einem Gerät prüfen, und der Build läuft nur auf `main` und `dev`.
Vorschlag: beide Texte nach `strings.xml` verschieben und per `context.getString(...)` holen. Die Übersetzungen wären „Workout“ und „Current exercise and rest on the lock screen“, «Тренировка» und «Текущее упражнение и отдых на экране блокировки».

### K31 Nur auf Deutsch vorhanden (nur Meldung)

- Wissensbasis `evidence.json`: 4.680 gefüllte Felder in 670 Einträgen sind nur deutsch (a 670, p 670, z 665, t 670, f 665, n 670, q 670). Titel und Lernkarten gibt es je Sprache.
- Neue Wissenskarten `wissen-de.json`: 545 Einträge, nur deutsch. Auf Englisch und Russisch zeigt die App stattdessen die älteren Lernkarten.
- Übungsvarianten `exvar.js`: 467 Beschreibungen „Unterschied zur Basis“ zeigt die App nur auf Deutsch. Auf Englisch und Russisch blendet sie sie aus.
- Fehlerprotokoll in den Einstellungen: Die Einträge sind deutsche Diagnosetexte für den Support.

### K32 Ein deutsches Wort, zwei Bedeutungen

Die Wörterbücher nutzen den deutschen Text als Schlüssel. Ein Wort kann deshalb nur eine Übersetzung haben.
Bei den Gruppen-Bezeichnungen der Übungen hat das nicht gepasst: „Schwer“ heißt dort „Heavy“, sonst in der App „Hard“. „Sandsack“ ist dort der Sandbag, sonst der Boxsack.
Lösung: Für Gruppen-Bezeichnungen schaut die App zuerst unter „Gruppe: <Wort>“ nach. Das betrifft Schwer, Sandsack, Runde, Abschluss, Zubehör und Zeit.

- Der gleiche Fall war in Teil 1 die Überschrift „Aufbau“. Weitere Fälle suche ich in Teil 2.

### K33 Russisch: zwei Namen für „Strain“

Im Wörterbuch heißt die Kennzahl «Индекс нагрузки (Strain)», im Glossar (`glossary.js`) «Напряжение (strain)». Ich gleiche das in Teil 2 an und trage den Begriff ins Glossar ein.

## Ältere Pläne (Teil 1, Punkt 2)

### K34 hightide: „6 Wdh. mit 3 s Absenken, dann 6 ohne Pause.“

Fundstelle: `www/plans7.js`, hightide, Calf Raise stehend (`hig_a5`), Wiederholungen „6+6“. Text unverändert.

Mögliche Bedeutungen: (a) erst 6 Wiederholungen mit 3 s Absenken, dann direkt 6 weitere ohne Satzpause, (b) dann 6 Wiederholungen ohne das langsame Absenken, (c) dann 6 ohne Halt in der Dehnung.

### K35 hightide: „Als 21er.“

Fundstelle: `www/plans7.js`, hightide, EZ-Curl (`hig_dp4`), Wiederholungen „7/7/7“. Text unverändert.

Der Begriff ist nicht erklärt. Bei den Cable Flys im selben Plan steht die Reihenfolge („7 obere, 7 untere Hälfte, 7 komplett“), hier nicht. Frage: gleiche Reihenfolge, oder erst die untere Hälfte?

### K36 bedrock: Trainingsmaximum der Zusatzübungen

Fundstelle: `www/plans7.js`, bedrock, zweite Übung jedes Tages (enges Bankdrücken, Frontkniebeuge, Schrägbankdrücken, Stiff-Leg Deadlift), Hinweise wie „10 @ 50 %, 60 %, 70 % TM.“

Die Hinweise sind jetzt ausgeschrieben („mit 50 %, 60 % und 70 % deines Trainingsmaximums“). Offen bleibt, von welcher Übung das Trainingsmaximum gemeint ist: von der Zusatzübung selbst oder von der Hauptübung des Tages.

### K37 „Im Original …“ und Nachteile, die der Plan schon ausgleicht

Fundstellen: Evidenz-Check, Liste der Nachteile. hightide: „Im Original zu wenig Waden und hintere Schulter“. bedrock: „Zu wenig Volumen für Quadrizeps, Seitschulter und Waden“. Ähnlich in vier weiteren Plänen („Im Original extremes Volumen für Brust und Arme“, „Im Original keine Progressionsregel“, „Im Original sehr kurze Pausen bei Beinübungen“, „Im Original keine Last-/RPE-Vorgaben“, „Im Original kein Krafttraining“). Texte unverändert.

Zwei Fragen: (1) Wer den Plan liest, kennt kein „Original“. Soll der Hinweis bleiben? (2) Die Pläne enthalten inzwischen Übungen genau für diese Lücken (Hinweis „Diese Übung kam nach dem Evidenz-Check dazu.“). Gilt der Nachteil dann noch, oder soll dort stehen, dass der Plan die Lücke schließt?

### K38 broadside: Trainingsmaximum und „Gegenübung“

Fundstelle: `www/plans7.js`, broadside, Aufbau des Plans und alle Hinweise mit Prozenten.

1. Der Plan rechnet mit dem Trainingsmaximum, sagt aber nicht, wie hoch es ist. bedrock nennt 90 % des 1RM. Gilt das auch hier? Dann kann die Erklärung wie bei bedrock in die Hinweise.
2. „5 × 10 derselben Übung (oder der Gegenübung)“: In den Plandaten folgt immer dieselbe Übung. Was ist mit „Gegenübung“ gemeint, und wann soll man sie nehmen? Das Wort steht unverändert im Text.
3. „Das Trainingsmax steigt nach jedem Zyklus um 2,5 bzw. 5 kg“: Bei bedrock heißt es 2,5 kg für den Oberkörper und 5 kg für den Unterkörper. Hier steht jetzt „um 2,5 kg oder 5 kg“, weil der Plan die Zuordnung nicht nennt.

### K39 dualdrive: Hinweise und Wochenwerte nennen verschiedene Satzzahlen

Fundstelle: `www/plans7.js`, dualdrive, sieben Hauptübungen, 64 Wochenwerte. Nichts geändert.

In der App stehen die Sätze aus den Wochenwerten, der Hinweis darunter nennt eine andere Zahl:

- Kraft B, Kniebeuge und Bankdrücken (`dua_c1`, `dua_c2`): in jeder Woche 2 Sätze, Hinweise „3 × 7“ bis „6 × 5“.
- Zug & Kreuzheben, Kreuzheben (`dua_d1`): in jeder Woche 2 Sätze, Hinweise „3 × 5“, „4 × 4“, „4 × 3“.
- Kraft C, Kniebeuge und Bankdrücken (`dua_e1`, `dua_e2`), Schultern & Arme, Schulterdrücken (`dua_f1`): ab Woche 5 immer 3 Sätze, Hinweise „4 × 4“ und „4 × 3“.
- Schultern & Arme, Sumo-Kreuzheben (`dua_f2`): in jeder Woche 3 Sätze, Hinweise „2 × 9“ bis „5 × 7“.

Frage: Was gilt, die Wochenwerte oder die Hinweise? Je nach Antwort müssen die Hinweise oder die Wochenwerte angepasst werden.

### K40 dualdrive: „Sätze steigen bis Woche 3 auf 3.“

Fundstelle: `www/plans7.js`, dualdrive, Kraft A, Kniebeuge (`dua_a1`). Text unverändert.

Die Wochenwerte lauten 2 × 9, 3 × 9, 4 × 9. In Woche 3 sind es also 4 Sätze. Der Wochenverlauf nennt für Woche 3 ebenfalls „Kraft A 3 × 9“.

### K41 springloaded: Deload-Woche und Woche 7

Fundstelle: `www/plans7.js`, springloaded. Nichts geändert.

Drei Aussagen passen nicht zusammen: (1) Der Wochenverlauf nennt Woche 7 „Pflicht-Deload“, und Woche 7 ist als Deload-Phase markiert. (2) Der Evidenz-Check nennt als Nachteil „Deload nur optional“. (3) Die Hinweise der Phase 3 geben für Woche 7 einen schweren Satz vor („in Woche 7 drei Wiederholungen, in Woche 8 zwei, in Woche 9 eine“). Laut Aufbau hat der Plan drei Phasen von je 3 Wochen, also Phase 3 in Woche 7 bis 9.

Frage: Ist Woche 7 Deload-Woche oder die erste Woche von Phase 3?

### K42 springloaded: „Top-Sätze bis RPE 10“

Fundstelle: Evidenz-Check, Nachteile. Text unverändert.

Im Aufbau, im Wochenverlauf und in den Hinweisen steht höchstens RPE 9. Frage: Gilt RPE 10 oder RPE 9?

### K43 springloaded: „2+2 → 2+1 → 1+1, jede Runde schwerer.“

Fundstelle: `www/plans7.js`, springloaded, Reißen-Komplex (`spr_ap8`), 4 Sätze, Wiederholungen „2+2“. Text unverändert.

Mögliche Bedeutungen: (a) von Satz zu Satz weniger Wiederholungen und mehr Gewicht, (b) von Woche zu Woche (Woche 7, 8, 9). „Runde“ kommt in der Übung sonst nicht vor.

### K44 tripleplay: 45 oder 50 Minuten, 90 s oder 2 Minuten

Fundstelle: `www/plans7.js`, tripleplay. Zahlen unverändert.

1. Kurztext und Beschreibung nennen 45 Minuten, die Plandaten 50 Minuten.
2. Wochenverlauf ab Woche 9: „Hauptübung 5 × 5, alle 2 Minuten ein Satz“. Die Hinweise der drei Hauptübungen sagen „Alle 90 s ein Satz.“, die Pause steht auf 90 s.

### K45 tripleplay: Cluster ohne Angaben

Fundstelle: tripleplay, Y-Raise am Kabel (`tri_ap14`) und Overhead-Kabel-Trizeps (`tri_ap16`), je 2 × 10–15.

„Als Cluster.“ ist jetzt erklärt („mit kurzen Pausen mitten im Satz“). Wie lang die Pausen sind und nach wie vielen Wiederholungen sie kommen, steht nirgends.

### K46 temposhift: „Tempo 3131“ beim Kreuzheben mit Pausen

Fundstelle: `www/plans7.js`, temposhift, Kreuzheben (`tem_b1`: „Umsetzgriff, mit Pausen. Tempo 3131, Halte unter Knie und am Oberschenkel.“, `tem_bp1`: „Reißgriff, drei Pausen. Tempo 3131.“). Texte unverändert.

Nach der Tempo-Regel hieße 3131: 3 s ablassen, 1 s unten halten, 3 s heben, 1 s oben halten. Die Hinweise nennen aber Halte unter dem Knie und am Oberschenkel, einmal zwei, einmal drei Pausen. Beides zusammen ergibt keine eindeutige Anweisung. Frage: Wo und wie lange wird gehalten, beim Heben, beim Ablassen oder in beiden Richtungen?

### K47 razor: „Kombi-Cardio“

Fundstelle: `www/plans7.js`, razor, Wochenverlauf Woche 3 bis 8 („Kombi-Cardio 10 Runden“, „12 Runden“, dann „Kombi-Cardio 14“, „15“, „16“, „17“). Begriff und Zahlen unverändert.

Keine Einheit im Plan heißt so. Mögliche Bedeutungen: (a) die Zone-4-Intervalle am Mittwoch (dort stehen aber fest „10–12 × 1 Minute“), (b) ein eigener Block, der im Plan fehlt. Ab Woche 5 steht hinter der Zahl keine Einheit mehr (Runden oder Minuten).

### K48 razor: Medball-Scoop-Toss „5+20“

Fundstelle: razor, `raz_a1` und `raz_a21`, 3 Sätze, Wiederholungen „5+20“, Hinweis „Einsteiger: nur Würfe.“ Text unverändert.

Wofür die 20 stehen, sagt der Plan nicht (Sprünge, Sekunden, Meter?). Der Untertitel der Einheit nennt „Kontrastsprünge“.

### K49 razor: „Anti-Rotation in drei Varianten.“

Fundstelle: razor, Pallof Press in Phase 2 (`raz_kp5`, `raz_k2p5`, `raz_k3p5`), 3 × 6. Text unverändert.

Welche drei Varianten gemeint sind und wie sie auf die 3 Sätze verteilt werden, steht nirgends.

### K50 longhaul: „Aufwärm-Test“, „Pyramiden“, „Fahrtspiel 30/30“

Fundstelle: `www/plans7.js`, longhaul. Begriffe unverändert übernommen.

1. Aufbau: „Ruhetage flexibel nach Aufwärm-Test.“ Der Test ist nirgends beschrieben. Was wird getestet, und ab welchem Ergebnis ist Ruhetag?
2. Wochenverlauf Woche 5: „Pyramiden im Wasser“. Strecken und Pausen fehlen.
3. Wochenverlauf Woche 13: „Fahrtspiel 30/30“. Vermutlich 30 s schnell und 30 s locker. Die Sportart (Lauf oder Rad) und die Dauer stehen nicht da.
4. Wochenverlauf Woche 23: „Sa 3 h + 20 min“. In Woche 17 und 21 steht hinter dem Plus ein Koppellauf. Hier fehlt das Wort, und die App zeigt für diesen Samstag 200 Minuten Rad. Sind die 20 Minuten ein Koppellauf?

### K51 Dips: „Ellbogen bis knapp unter Schulterhöhe.“

Fundstelle: `www/data.js`, Übung „Dips mit Zusatzgewicht“ (`dip_w`), Hinweis zur Übung. Der Satz ist unverändert, davor steht jetzt „Trag das Zusatzgewicht in kg ein.“

Üblich ist die umgekehrte Angabe (Schultern bis knapp unter Ellbogenhöhe). Mögliche Bedeutungen: (a) so gemeint wie geschrieben, also eine geringere Tiefe, (b) Schulter und Ellbogen sind vertauscht.

## Oberfläche (Teil 1, Punkt 3)

### K52 Gruppenname „Zubehör“ bei Übungen

Fundstelle: `www/plans8.js`, Gruppenfeld bei 53 Übungen der neuen Pläne, dazu `www/plans7.js`, hightide, Wochenverlauf (dort als Überschrift). Text: „Zubehör“.

In allen Sätzen der App heißen diese Übungen „Zusatzübungen“. „Zubehör“ liest man im Deutschen als Ausrüstung. In `plans8.js` ist das Feld zugleich die Kennung der Gruppe (`superset.js` fasst Übungen mit gleichem Wert zusammen), deshalb habe ich es nicht umbenannt. Mögliche Lösungen: (a) „Zusatz“ als Gruppenname, der alte Schlüssel bleibt für begonnene Pläne, (b) so lassen.

### K53 „Reps“ und „Wdh.“ für dasselbe

Fundstelle: `www/app.js` Zeile 1854 und 1919 (Eingabefeld und Spaltenkopf im Training), `www/settypes.js` Zeile 116, 148, 152: „Reps“. Überall sonst steht „Wdh.“ (Schlüssel „Wdh.“ in 16 Dateien), in Sätzen „Wiederholungen“.

Beides ist verständlich, aber es sind zwei Wörter für dieselbe Sache. Mögliche Lösungen: (a) im Training auch „Wdh.“, (b) „Reps“ bleibt als kurzer Gym-Begriff im Eingabefeld.

Erledigt mit dem Nachschlagewerk (Paket 59): Dort ist „Wdh.“ der bestätigte Begriff. „Reps“ ist an allen 6 Stellen durch „Wdh.“ ersetzt. Beide Wörter sind gleich lang, die Spaltenbreite bleibt.

### K54 „Maximalpuls“, „HFmax“ und „maximale Herzfrequenz“

Fundstelle: „Maximalpuls“ in den Einstellungen und in `rules.js`, `cloud.js`, `runzones.js`, `glossary.js`. „HFmax“ ohne Erklärung in `app.js` („90 % HFmax“, „Zonen in % von HFmax“), `results.js`, `zeit.js`, `spowi.js`. In den Plantexten steht seit Teil 1 beim ersten Vorkommen „maximale Herzfrequenz (HFmax)“.

Gemeint ist immer derselbe Wert. Vorschlag: überall „Maximalpuls“ als Wort und „HFmax“ nur als Abkürzung dahinter, also „Maximalpuls (HFmax)“. Das würde auch die Plantexte noch einmal ändern. Bis zur Entscheidung unverändert.

### K55 „Eiweiß“ und „Protein“

Fundstelle: „Protein“ in 26 Texten (Ziele, Check-in, Regeln, Coach-Bereich: `app.js`, `nutri.js`, `macro.js`, `rules.js`, `cloud.js` und weitere). „Eiweiß“ in 15 Texten (Rezepte, Essensplan, KI-Erkennung, Fasten: `dietplan.js`, `shop.js`, `aifood.js`, `fasting.js`, `carbs.js`, `zeit.js`).

Beides ist richtig und üblich, es sind aber zwei Wörter für denselben Nährstoff. Mögliche Lösungen: (a) überall „Protein“, weil das Tagesziel so heißt, (b) überall „Eiweiß“, (c) so lassen. Nicht geändert.

### K56 Aufwärmphase „Potenzieren“

Fundstelle: `www/warmup.js` Zeile 53, Namen der vier Aufwärmphasen: „Erwärmen“, „Mobilisieren“, „Aktivieren“, „Potenzieren“.

„Potenzieren“ ist der Fachbegriff aus dem RAMP-Schema und für die meisten nicht verständlich. Gemeint ist die letzte Phase, in der man sich mit schnellen oder schwerer werdenden Wiederholungen an die Belastung der Einheit herantastet. Mögliche Namen: (a) „Steigern“, (b) „Herantasten“, (c) so lassen. Nicht geändert, weil der Name eine Festlegung ist.

## Begriffe nach dem Nachschlagewerk (Paket 59)

### K57 Englische Namen bei Übungsvarianten

Fundstelle: Übungskatalog (`www/data.js`, `www/library.js`, `www/exvar.js`, `www/plans8.js`), 1.027 Übungen.

Die Tabelle „Festgelegt von Orzu“ ist umgesetzt: Klimmzug, Beinbeuger, Beinstrecker, Romanian Deadlift. Dazu „Wadenheben“ statt „Calf Raise“, weil das Nachschlagewerk den Begriff bestätigt. Viele Varianten haben aber weiter einen englischen Namen, obwohl es für die Grundübung einen bestätigten deutschen Begriff gibt:

- „Lunge“ in 21 Namen (Reverse Lunge, Walking Lunges, Jump Lunges), bestätigt ist „Ausfallschritt“.
- „Push-up“ in 11 Namen (Ring Push-up, Handstand Push-up, Scapular Push-up), bestätigt ist „Liegestütz“.
- „Pulldown“ in 6 Namen (Straight-Arm Pulldown), bestätigt ist „Latzug“.
- „Row“ in 33 Namen (Chest-Supported Row, Inverted Row, Upright Row), bestätigt ist „Rudern“.
- „Deadlift“ außerhalb von „Romanian Deadlift“ (Stiff-Leg Deadlift, Suitcase Deadlift), bestätigt ist „Kreuzheben“.
- „Stretch“ in 12 Namen (Glute Stretch, Quad Stretch, Hamstring Stretch), bestätigt ist „Dehnen“.

Nicht geändert: Das Nachschlagewerk bestätigt nur die Grundbegriffe, nicht diese Varianten. Eine wörtliche Übersetzung wäre bei manchen Namen erfunden („Scapular Push-up“).

Mein Vorschlag: Varianten umbenennen, bei denen nur das Grundwort englisch ist und der Rest schon deutsch gebildet werden kann (Reverse Lunge → Ausfallschritt rückwärts, Walking Lunges → Ausfallschritte im Gehen, Ring Push-up → Liegestütz an Ringen, Chest-Supported Row → Rudern mit Brustauflage). Feste Eigennamen bleiben englisch (Upright Row, Inverted Row, Straight-Arm Pulldown). Wenn du zustimmst, mache ich eine Liste mit allen Namen zum Abhaken.

### K58 „Chin-Up“ neben „Klimmzug“

Fundstelle: 6 Übungen (Chin-Up, Weighted Chin-Up, Chin-Up assistiert, Ring Chin-Up, Enger Chin-Up, Negativer Chin-Up).

„Pull-Up“ heißt jetzt „Klimmzug“. „Chin-Up“ steht nicht in deiner Tabelle und ist geblieben. Im Katalog gibt es außerdem schon „Latzug eng (Untergriff)“, also die deutsche Schreibweise für den Griff.

Mein Vorschlag: „Klimmzug im Untergriff“ statt „Chin-Up“, passend zu „Klimmzug Neutralgriff“. Dann ist an jedem Namen zu sehen, dass es dieselbe Übung mit anderem Griff ist.

### K59 Englische Gerätenamen in der Geräteliste

Fundstelle: `www/equipment.js`, zweite Zeile unter dem Gerätenamen, zum Beispiel „Leg Extension, Beinstreckmaschine“, „Lying Leg Curl, liegender Beinbeuger“, „Seated Leg Curl, sitzender Beinbeuger“, „Assisted Pull-up, Klimmzughilfe“, „Pull-up Bar, Reckstange, Türreck“.

Die Zeile nennt andere Namen für dasselbe Gerät. Die englischen Namen stehen oft so auf dem Gerät im Studio. Nicht geändert.

Mein Vorschlag: so lassen. Der Titel ist deutsch („Beinstrecker“, „Klimmzugstange“), die englische Aufschrift hilft beim Wiederfinden.

### K60 „Hamstrings“ und „Beinbeuger“ für denselben Muskel

Fundstelle: Muskelname in `www/data.js` Zeile 6 („Hamstrings“), Körperkarte in `www/app.js` („Beinbeuger“), dazu Plantexte wie „Beinbeuger: wenig Volumen.“ und 8 Texte mit „Hamstring“.

Die App nennt den Muskel mal „Hamstrings“, mal „Beinbeuger“. Seit Paket 59 heißt außerdem die Übung „Beinbeuger“ (liegend, sitzend). Das Nachschlagewerk lässt „Hamstrings“ offen und warnt, dass „Beinbeuger“ Übung und Muskel zugleich ist. Nicht geändert. In vier Technik-Hinweisen hatte ich in Paket 56 „Hamstring“ durch „Beinbeuger“ oder „Oberschenkel“ ersetzt, das habe ich zurückgenommen.

Mein Vorschlag: Muskel überall „Beinbeuger“ (deutsch, wird im Gym verstanden), „Hamstrings“ nur noch in festen Übungsnamen. Dass Übung und Muskel gleich heißen, stört nicht, weil der Zusammenhang es klärt: In der Muskelliste ist es der Muskel, im Plan die Übung.

### K61 „Curl“ und „Latziehen“

Fundstelle: Übungsnamen wie „EZ-Curl“, „KH-Curl“, „Kabel-Curl“ und „Hammer Curl“ in `www/data.js`, dazu „Latziehen“ in 3 Plantexten.

Das Nachschlagewerk nennt „Bizepscurl“ und „Latzug“. Ich habe „Curl“ und „Latziehen“ als Wortform derselben Begriffe gewertet und nicht geändert.

Mein Vorschlag: „Curl“ so lassen, weil das Gerät im Namen den Bizeps schon klarmacht. „Latziehen“ in den 3 Plantexten auf „Latzug“ umstellen, so heißt die Übung im Katalog.

## Beobachtungen zum Planinhalt (nicht geändert)

- crosswind, Mittwoch Ausdauer: Die Einheit ist als gleichmäßige Ausdauer angelegt, steht aber in Woche 4 bis 6 bei RPE 9 bis 10 über 20 bis 45 Minuten. Das passt nicht zu „gleichmäßig“. Zahlen unverändert.
- cleansweep: Die Einheiten heißen nur „Montag“ bis „Samstag“.
- pressurecooker: Auch hier heißen die Einheiten nur „Montag“ bis „Samstag“. Der Inhalt wechselt jede Woche, ein fester Titel wie „Brust und Rücken“ würde nicht stimmen.
- milemarker, Woche 16: Laut Text tauschen Freitag und Samstag. In der App bleibt die Krafteinheit aber am Samstag und der lockere Lauf am Freitag stehen. Der Text weist jetzt darauf hin.
- squatlab, Wochenverlauf Woche 5: Der Text sagt „Nur 2 Beintage“. In den Plandaten stehen in Woche 5 weiter alle vier Unterkörper-Einheiten, drei davon mit Deload-Hinweis. Text und Daten unverändert. Frage: Sollen in Woche 5 zwei Beintage entfallen, oder soll der Satz im Wochenverlauf weg?
- squatlab, Wochenverlauf Woche 10: Der Text sagt „Donnerstag 2 × 3 mit 80 %, Freitag Test“. In den Plandaten steht der Test in der Donnerstags-Einheit („Unterkörper Volumen“), am Freitag steht die Frontkniebeuge mit 4 × 6. Eine Einheit mit 2 × 3 bei 80 % gibt es in Woche 10 nicht. Text und Daten unverändert.
- squatlab, Wochenverlauf Woche 6 bis 9: Dort stand „(A)“ und „Tag B“. Gemeint sind die Montags- und die Donnerstags-Einheit, das zeigen die Plandaten (Montag 1 × AMRAP mit 85 %, Donnerstag 5 × 3 mit 80 %). Jetzt steht wie in Woche 1 bis 4 „(Mo)“ und „Donnerstag“.
- squatlab, „Oberkörper“: Die Übung heißt „Schulterdrücken stehend (LH)“, der Hinweis dazu lautet „Sitzend. Rücken an der Lehne.“ Beides unverändert. Frage: stehend oder sitzend?
- hightide, Woche 7: Die Phase ist als Deload markiert. Die Plandaten sind in Woche 7 nicht leichter (Kniebeuge 3 × 4 mit 80 %, RPE 7), und laut Evidenz-Check hat der Plan keine feste Deload-Woche.
- hightide, Wochenverlauf „Zubehör“ (siehe K52): Laut Text steigt die Anstrengung der Zusatzübungen in jeder Welle von RPE 7–8 auf 9–10. In den Plandaten hat jede Zusatzübung in allen Wochen denselben RPE-Wert.
- bedrock, „Kurze Sprints (optional)“: Die Einheit ist als Intervall-Einheit angelegt, die Wochenwerte stehen aber als lockere Ausdauer mit 20 Minuten (Deload-Wochen 12 Minuten). Zahlen unverändert.
- dualdrive, Wochenverlauf: Die Angaben zu den Muskeltagen (4 × 6, 3 × 8 mit 60 s Pause, 3 × 9, 3 × 5) stimmen nur für einen Teil der Übungen. Je nach Übung sind es 2 bis 4 Sätze und 45 bis 90 s Pause.
- dualdrive, Woche 4 und 8: Die Wechselwochen sind als Deload-Phase markiert.
- springloaded, Wochenverlauf: Für Woche 2 und 3 nennt der Text schwerere Top-Sätze (RPE 8,5 und 9) und andere Back-off-Sätze (2 × 5, 2 × 3). Die Plandaten haben keine Wochenwerte, in der App steht in allen drei Wochen 1 × 5 bei RPE 7 und 2 × 7.
- temposhift, Wochenverlauf: Laut Text ändern sich Sätze und Pausen alle 2 Wochen (3 Sätze mit 75 s, dann 60 s, ab Woche 6 4 Sätze, ab Woche 8 45 s). Die Plandaten haben keine Wochenwerte. In der App stehen in allen Wochen 3 Sätze mit den Pausen aus Woche 1 (60 bis 90 s).
- razor, Wochenverlauf und Zone 2: Der Text nennt 3 × 20, 25, 30 und 35 Minuten (Woche 1 bis 4). In der App stehen 20, 22, 24, 26, 29, 31, 33 und 35 Minuten (Woche 1 bis 8).
- razor, Wochenverlauf und Zone 5: Der Text steigert von 10 × 15 s auf 15 × 20 s. Die Einheit „Zone-5-Sprints“ zeigt in allen Wochen „10–12 × 15 s“ und 12 Minuten.
- razor, Woche 2: „Rudern mit 10 Wiederholungen, Curls mit 15“. Die Plandaten haben keine Wochenwerte, in der App bleiben 3 × 8 und 3 × 12 stehen.
- razor, Phase 3 (ab Woche 5): Der Wochenverlauf nennt eine Aufteilung in Unterkörper- und Oberkörpertage. Die Einheiten heißen weiter „Ganzkörperkraft A/B“ und „Rumpf & Beweglichkeit“.
- longhaul: Der Plan ist mit 6 Tagen pro Woche angegeben. Die Einheiten liegen auf 7 Tagen (Montag bis Sonntag, am Donnerstag nur Kraft A).
- longhaul, Wochenverlauf Woche 5: „Donnerstag Rad 1 Stunde“. Am Donnerstag liegt laut Plan nur Kraft A, die Radeinheiten liegen am Dienstag und Samstag.
- longhaul, Wochenverlauf Woche 17 und 23: „Kraft nur 1-mal“ und „Kein Krafttraining“. In der App stehen in allen Wochen beide Krafteinheiten.
- longhaul, Untertitel der Ausdauereinheiten: Die Zeiten gelten nur für die ersten Wochen („Rad lang: 1:30–1:45 h“, „Lauf lang: 1:00–1:15 h“, „Laufen locker: 30–45 min“). Die App zeigt später bis zu 300, 135 und 65 Minuten, der Untertitel bleibt gleich.
- longhaul, Hinweise „Ab Phase 3: 4 × 4–6 bei RPE 8.“ und „Ab Phase 3 schwerer mit Langhantel.“: Die Plandaten haben keine Wochenwerte, in der App bleiben 3 × 5–8 und der Goblet Squat stehen.
- longhaul, Evidenz-Check: Als Nachteil steht „Keine Deload-Wochen“, der Plan hat jede 4. Woche eine leichtere Woche (wie K37).
- irongrip, Wochenverlauf: Die zusätzlichen Sätze ab Woche 3, 5 und 7 und der Deload in Woche 9 stehen nur im Text. Die Plandaten haben keine Wochenwerte, in der App bleiben überall 2 Sätze.
- hybrid (Hybrid Block), Aufbau: „1 HIIT-Einheit mit 4 × 4 Minuten“. In Phase 1 (Woche 1 bis 3) zeigt die App 4 × 3 Minuten, 4 × 4 erst ab Phase 2.
