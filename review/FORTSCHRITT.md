# Fortschritt

Hier steht nach jedem Paket: was erledigt ist, was offen ist und was als Nächstes kommt.
Nach einer Unterbrechung geht es beim letzten Eintrag weiter.

## Ausgangsstand

- Basis: `main` bei hb-v211 (Commit 3f9b423).
- Alle Tests des Builds vor der ersten Änderung gelaufen: 165 Läufe, 165 bestanden
  (`rules_check.py`, `globals_check.mjs`, `smoke.cjs`, dazu 54 `tests/*.cjs` je mit `de`, `en`, `ru`, ohne `dpsim.cjs`).
- Lokal mit Playwright 1.65.1 getestet. Der Build installiert `playwright@1` ohne feste Version.
- Umfang `plans8.js`: rund 2.450 verschiedene Texte, davon 1.803 Hinweise (`P8_N`).

## Reihenfolge

1. Teil 1, Punkt 1: die 32 neuen Pläne (`plans8.js`). Erst die Plantexte, dann alle Hinweise in `P8_N`.
2. Teil 3: unübersetzte Stellen und Test.
3. Rest von Teil 1, dann Teil 2 und Teil 4.

## Pakete

### Paket 1 bis 3 (Zweig `review/1-deutsch`)

Erledigt: Plantexte (`tag`, `desc`, `who`, `prereq`, `struct`), Titel und Ausdauertexte von 9 Plänen:
afterglow, cutglass, chainreaction, checkpoint, countdown, cleansweep, crosswind, dailybread, dawntodusk.

- 85 deutsche Texte neu formuliert, je mit Englisch und Russisch. Die alten Schlüssel bleiben in beiden Wörterbüchern erhalten und zeigen auf die neue Übersetzung.
- Kopfzeile von `plans8.js` angepasst, `VERSION` in `sw.js` auf hb-v212.
- Geprüft: `node --check` auf allen geänderten Dateien, Trainingsdaten gegen `main` unverändert (Satzvorgaben, Übungen, Wochen, IDs), `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden (586, 587, 587 Prüfungen).

### Paket 4 und 5

Erledigt: Plantexte und Ausdauertexte von deepend, doubledown, evergreen, fastbreak, firstdown, frontrunner.

- 56 deutsche Texte neu formuliert, je mit Englisch und Russisch.
- Der Sicherheitshinweis von doubledown (`notice`) ist geprüft und bleibt unverändert.
- Neue Punkte in der Klärungsliste: K8 bis K11.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Paket 6

Erledigt: Plantexte und Titel von fullswing, groundfloor, headstart.

- 19 deutsche Texte neu formuliert, je mit Englisch und Russisch.
- groundfloor nutzt ein eigenes Tempo-Format mit drei Zahlen (Heben, Halten, Ablassen). Der Aufbau-Text erklärt es jetzt mit Beispiel.
- Die Sicherheitshinweise von fullswing und groundfloor sind geprüft und bleiben unverändert.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Paket 7

Erledigt: Plantexte und Titel von kickoff, launchpad, longfuse.

- 17 deutsche Texte neu formuliert, je mit Englisch und Russisch.
- kickoff gilt für alle drei Stufen, die Beschreibung sagt jetzt „Einsteiger bis Erfahrene“.
- Neuer Punkt in der Klärungsliste: K12.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Paket 8

Erledigt: Plantexte und Titel von lowrider und nobrakes.

- 13 deutsche Texte neu formuliert, je mit Englisch und Russisch.
- Der Hinweis von lowrider (`notice`) ist geprüft und bleibt unverändert.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Paket 9

Erledigt: Plantexte, ein Titel und alle Lauftexte von milemarker.

- 49 deutsche Texte neu formuliert, je mit Englisch und Russisch. Sie stehen an 55 Stellen im Plan.
- Die Kürzel H, K und S sind ausgeschrieben („im Halbmarathon-Tempo“, „im 10-km-Tempo“).
- Meilen bleiben Meilen, in jedem Text steht einmal „1 Meile = 1,6 km“. Keine Strecke ist umgerechnet.
- Gehpausen von 0,5, 1,5 und 2,5 Minuten heißen jetzt 30 s, 90 s und 2:30 min.
- Neuer Punkt in der Klärungsliste: K13.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Paket 10

Erledigt: Plantexte, Titel und Radtexte von overland, pressurecooker und sandstorm.

- 26 deutsche Texte neu formuliert, je mit Englisch und Russisch.
- pressurecooker: Die Tagesnummern im Aufbau-Text („Tag 4, 7, 11 …“, „Tag 10 und 16“) sind jetzt Wochentage und Wochen. Geprüft gegen die Plandaten: frei sind Donnerstag und Sonntag, die beiden Steigerungen betreffen das Kreuzheben und betragen laut Hinweis je 5 %.
- overland: „Schwelle“ ist im Intervalltext in einem Satz erklärt.
- Titel genauer: „Heben“ heißt „Kreuzheben“, „Schwere Beuge“ heißt „Schwere Frontkniebeuge“, „Schnelles Heben“ heißt „Schnelles Kreuzheben“, „Grundlagenfahrt“ heißt „Ausdauerfahrt“.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Paket 11

Erledigt: Plantexte und Titel von steamroller, throwback, thunderclap, upperhand und weekdaywarrior. Damit sind die Plantexte aller 32 Pläne durch.

- 27 deutsche Texte neu formuliert, je mit Englisch und Russisch.
- Die Warnhinweise „Sehr hohes Volumen …“ (steamroller, throwback, weekdaywarrior) sind geprüft und bleiben unverändert.
- Der Hinweis von thunderclap sagt jetzt „Zusatzübungen“ statt „Zubehörübungen“, sonst gleich.
- upperhand: Der Satz zur Aufsicht bei schweren Tests steht mit allen Bedingungen weiter in den Voraussetzungen.
- throwback: Tempo 1010 ist im Aufbau-Text erklärt.
- Neuer Punkt in der Klärungsliste: K14.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

Stand Plantexte: 292 deutsche Texte in 11 Paketen neu formuliert (Kurztext, Beschreibung, Für wen, Voraussetzungen, Aufbau, Titel, Ausdauertexte).

Offen: die 1.803 Hinweise in `P8_N`, die Stichpunkte der Bewertung (`ev`) und die Überschrift „Aufbau“ auf der Planseite.

Nächster Schritt: Hinweise Nr. 0 bis 149.

## Teil 1, Punkt 1: Hinweise in `P8_N`

Regeln für alle Pakete:

- Reihenfolge und Anzahl der Hinweise bleiben gleich, geändert wird nur der Wortlaut.
- Kurze Angaben wie „Pro Seite.“, „30 min.“ oder „400 m.“ bleiben, sie sind klar.
- „@ 70 %.“ heißt jetzt „Nimm 70 % deines Maximums.“. Welches Maximum gemeint ist, sagt ein zweiter Hinweis („Gemeint ist dein Maximum im Reißen.“) oder der Aufbau-Text des Plans.
- Zeiten ab 120 s stehen in Minuten (150 s wird 2:30 min).
- „Tageswert“ heißt „Tagesmaximum“.

### Hinweise Paket 1 (Nr. 0 bis 149)

Erledigt: 150 Hinweise gelesen, 93 davon neu formuliert. Dazu alle 47 Prozent-Hinweise („@ N %“) aus der ganzen Liste, weil es derselbe Satz mit anderer Zahl ist. Zusammen 140 Texte, je mit Englisch und Russisch.

- cleansweep: 30 Hinweise zu den Starts im festen Abstand folgen jetzt dem Muster aus dem Auftrag („Starte alle 2:30 min einen Satz. Beginn mit 65 % deines Maximums im Reißen und geh bis höchstens 80 %.“).
- checkpoint: „Zeitfenster“ und „Restzeit“ sind ausgeschrieben („Für diesen Block hast du 7 min.“).
- Unverändert und in der Klärungsliste: Nr. 2 (K3), Nr. 10 und 19 (K2, K6), Nr. 83 (K15).
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Hinweise Paket 2 (Nr. 150 bis 299)

Erledigt: 150 Hinweise gelesen, 128 neu formuliert, je mit Englisch und Russisch.

- cleansweep: restliche Hinweise zu Starts im festen Abstand und zum Bezug der Prozentwerte („Beginn mit 65 % deines Maximums im Stoßen und geh bis höchstens 78 %.“).
- countdown: Die beiden Schlusssätze sind ausgeschrieben („Nach dem letzten Satz 15 s Pause, dann noch einmal so viele Wiederholungen, wie du schaffst.“). Sie passen zum Aufbau-Text des Plans.
- dailybread: „Bis 1RM“ heißt „Steigere bis zum Tagesmaximum.“, „x % unter Tageswert“ heißt „x % unter dem Tagesmaximum“. EMOM ist im Hinweis erklärt.
- Unverändert, weil klar: kurze Angaben wie „10–15 s Pause.“, „5 s halten.“, „Aufwärmsatz.“.
- Unverändert und in der Klärungsliste: Nr. 210 (K2), Nr. 259 (K16).
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Hinweise Paket 3 (Nr. 300 bis 449)

Erledigt: 150 Hinweise gelesen, 129 neu formuliert. Dazu alle 49 reinen Tempo-Hinweise aus der ganzen Liste. Zusammen 167 Texte, je mit Englisch und Russisch.

- Tempo: „Tempo 21X1.“ heißt jetzt „2 s ablassen, 1 s halten, so schnell wie möglich heben, 1 s halten (Tempo 21X1).“ Die Reihenfolge der Schritte zeigt, wann gehalten wird. Das passt auch für Zugübungen und Übungen am Kabel, bei denen „oben“ und „unten“ missverständlich wären.
- dailybread: „Bis 3RM“ heißt „Steigere bis zum schwersten Satz mit 3 Wiederholungen.“, „Brettlagen“ sind „Bretter auf der Brust“, „ohne Halt“ ist „ohne Halten unten“.
- dawntodusk: „Fortlaufend“ heißt „Ohne Pause, Runde für Runde.“ Kurzformen wie „6s-ab.“ sind ausgeschrieben („6 s ablassen.“).
- Unverändert und in der Klärungsliste: Nr. 399, 404, 407, 425, 448 (K17), die Angaben mit zwei Werten (K6), „Cluster“ und die Bandfarben (K18).
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

Für Teil 3 und 4 vorgemerkt: Die Gruppenbezeichnungen der Übungen (`sup`, zum Beispiel „Fortlaufend“, „0–10 min“, „Start“) zeigt `app.js` ohne Übersetzung an.

### Hinweise Paket 4 (Nr. 450 bis 599)

Erledigt: 150 Hinweise gelesen, 112 neu formuliert, je mit Englisch und Russisch. Alle gehören zu dawntodusk.

- Abkürzungen sind ausgeschrieben: KH, KB, „Halb supiniert“, „optional Last“, „Seitenwechsel“.
- Die beiden wiederkehrenden Bausteine heißen jetzt „6–8 Runden bei 75–80 %. Pass die Belastung an.“ und „Steigere von 75 auf 85 %. Pass die Belastung an. Danach gehst du.“
- Zusammengesetzte Tempi sind erklärt („Drei Tempi nacheinander: erst 4 s ablassen und 4 s heben, dann je 3 s, dann je 2 s (4040+3030+2020).“).
- Unverändert und in der Klärungsliste (K17): Nr. 450, 458, 467, 486, 506, 554, 562, 567. „RNT“ steht weiter ohne Erklärung in Nr. 490 bis 492.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Hinweise Paket 5 (Nr. 600 bis 749)

Erledigt: 150 Hinweise gelesen, 85 neu formuliert, je mit Englisch und Russisch (dawntodusk, deepend, doubledown, evergreen).

- „Abwurf“ und „Lastabwurf“ heißen jetzt „Dropset: Nimm danach weniger Gewicht …“. „bis zum Limit“ heißt „bis zum Muskelversagen“.
- „1¼.“ ist erklärt („1¼ Wiederholungen: ganz runter, ein Viertel hoch, wieder runter, dann ganz hoch.“).
- Mengenangaben wie „1×21“ sind mit dem Hinweis abgeglichen (evergreen Nr. 729: 1 bis 6 Wiederholungen pro Seite ergeben 21).
- deepend Nr. 629: Die 15 Minuten gehen auf (3 min leicht, dreimal 1 min hart mit 3 min leicht danach).
- Unverändert, weil klar: die Intervallangaben („12 × 20 s, dazwischen 75 s Pause.“), kurze Angaben zu Griff und Stand.
- Unverändert und in der Klärungsliste (K19): Nr. 613, 711, 712.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Hinweise Paket 6 (Nr. 750 bis 899)

Erledigt: 150 Hinweise gelesen, 118 neu formuliert, je mit Englisch und Russisch (evergreen, fastbreak, firstdown, frontrunner).

- „12–15RM“ heißt „Nimm ein Gewicht, mit dem du 12–15 Wiederholungen schaffst.“
- „Minutenwechsel“ heißt „Wechsle jede Minute die Übung.“, „submaximal“ heißt „mit Reserve“, „Gesamtzeit halten“ ist ausgeschrieben.
- frontrunner: „Tempo für zwei Stunden“ heißt „in einem Tempo, das du zwei Stunden halten könntest“.
- Unverändert und in der Klärungsliste (K20): Nr. 787, 824, 873, 875 sowie „Dreierlast“ in Nr. 828 und 832.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Hinweise Paket 7 (Nr. 900 bis 1049)

Erledigt: 150 Hinweise gelesen, 112 neu formuliert, je mit Englisch und Russisch (frontrunner, fullswing).

- Zusammengezogene Angaben wie „Start alle 4 min 50/35 lb maximal bis 150 s.“ sind in einzelne Sätze getrennt.
- Die acht langen Cardio-Hinweise von fullswing („Optional, Zehnmal 30 s Rudern …“) sind in nummerierte Teile oder Blöcke gegliedert. Inhalt und Zahlen sind gleich.
- „Geräteeinheiten, Zeit geschätzt“ heißt „Einheiten laut Anzeige am Gerät. Die angegebene Zeit ist geschätzt.“
- Unverändert und in der Klärungsliste (K21): Nr. 951, 989, 1043, 1046, 961, 962.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Hinweise Paket 8 (Nr. 1050 bis 1191)

Erledigt: 142 Hinweise gelesen, 107 neu formuliert, je mit Englisch und Russisch (fullswing, groundfloor, headstart, kickoff, launchpad, longfuse).

- groundfloor: Die elf Tempo-Hinweise mit drei Zahlen sind ausgeschrieben. Der Plan legt die Reihenfolge selbst fest (Heben, Halten, Ablassen): „1 s heben, 1 s halten, 3 s ablassen (Tempo 1–1–3).“
- Eigener Hinweis für sandstorm: „Tempo 3–1–1.“ nutzten groundfloor und sandstorm gemeinsam. sandstorm legt die Reihenfolge nicht fest. Deshalb hat sandstorm den neuen Hinweis Nr. 1803 mit dem alten Text bekommen (hinten angehängt), und die eine Vorgabe von sandstorm zeigt jetzt darauf. An Sätzen, Wiederholungen, RPE und Pausen ändert das nichts.
- Korrektur an eigenen Texten: Bei „1¼“ hatte ich in Paket 5 und 7 beschrieben, wo die Viertelbewegung liegt. Das steht nicht im Plan. Die fünf Hinweise (Nr. 655, 657, 1024, 1042, 1091) sagen jetzt nur noch: „Auf jede ganze Wiederholung folgt eine Viertelwiederholung.“ Die Frage steht in K22.
- launchpad: „1+1“ heißt „Zwei einzelne Wiederholungen (1+1): Setz nach der ersten neu an.“, „Bezug Kniebeuge 1RM“ heißt „Die Prozente beziehen sich auf dein Maximum in der Kniebeuge.“
- headstart: „bis 1RM“ heißt „Steigere bis zum Tagesmaximum.“, „Aufbau geschätzt“ heißt „Die Sätze bis dahin sind ein Richtwert.“
- Unverändert und in der Klärungsliste (K22): Nr. 1053, 1054, 1107.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert bis auf den einen Verweis auf Nr. 1803, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Hinweise Paket 9 (Nr. 1192 bis 1349)

Erledigt: 158 Hinweise gelesen, 135 neu formuliert, je mit Englisch und Russisch (lowrider, milemarker, nobrakes, overland, pressurecooker).

- lowrider: Neben „Nimm 85 % deines Maximums.“ steht jetzt „Gemeint ist dein Trainingsmaximum in der Kniebeuge, nicht dein echtes Maximum.“ In der Testwoche heißt es umgekehrt „Gemeint ist jetzt dein echtes Maximum“. „1A“ und „1B“ heißen „Teil 1A“ und „Teil 1B“.
- milemarker: Kurzformen wie „Last halten“, „Vorwochenlast“, „schwerer Fünfer“ oder „80 % des Sechsers“ sind ganze Sätze. „120–180 s Pause“ heißt „2–3 min Pause“.
- nobrakes: „60 s intensive Bewegung statt Pause“ und die Verlängerung des letzten Satzes sind ausgeschrieben, passend zum Text unter „Aufbau“.
- Unverändert und in der Klärungsliste: Nr. 1208 (K20), Nr. 1310 und 1323 (K23).
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Hinweise Paket 10 (Nr. 1350 bis 1499)

Erledigt: 150 Hinweise gelesen, 134 neu formuliert, je mit Englisch und Russisch (pressurecooker, sandstorm).

- pressurecooker: Viele Hinweise waren aus mehreren Tabellenzellen zusammengezogen („Etwa fünf Unterbrechungen je 50, danach Bedarfspause strikt je Drückpause.“). Ich habe sie anhand der Einheit in einzelne Sätze getrennt. „Tag 5“, „Tag 10“ und „Tag 17“ sind als Wochentag und Woche ausgeschrieben (Freitag Woche 1, Mittwoch Woche 2, Mittwoch Woche 3). Das passt zu den Kreuzheben-Terminen im Plan und zum Text unter „Aufbau“.
- sandstorm: „Ketten optional ca. 25 % 1RM“, „alternativ 5RM“, „Bandhilfe“, „submaximal“ sind ausgeschrieben.
- Gerätenamen: In neu geschriebenen Texten steht einheitlich „Airbike“ und „Skiergometer“, so wie die App die Übungen nennt. Das betrifft auch zehn Cardio-Texte von dawntodusk aus einem früheren Paket und den Titel „Airbike locker“. Glossar angepasst.
- Unverändert und in der Klärungsliste (K24): Nr. 1394, 1442, 1461, 1463.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Hinweise Paket 11 (Nr. 1500 bis 1649)

Erledigt: 150 Hinweise gelesen, 130 neu formuliert, je mit Englisch und Russisch (sandstorm, steamroller, throwback).

- throwback: „Pausen in s 60/60–90/60–90/90.“ heißt jetzt „Pausen nach den Sätzen: 60 s, 60–90 s, 60–90 s, 90 s.“ Sind alle Werte gleich, steht „Nach jedem Satz 60 s Pause.“ Eine 0 heißt „keine“. Ab 120 s stehen Minuten.
- throwback: „Einschließlich Abwürfen 15, 12+10, 10+10“ heißt jetzt „Mit Dropsets. Wiederholungen pro Satz: 15, 12+10, 10+10. Nach jedem Plus nimmst du weniger Gewicht.“ Die Zahlen übernimmt das Hilfsskript aus dem alten Text, damit sich keine vertippt.
- steamroller: Kurzangaben wie „4 s ab, 2 s unten, explosiv hoch.“, „Last reduzieren.“, „Partnerhilfe.“, „Täglicher Bauchblock.“ sind ausgeschrieben.
- Unverändert und in der Klärungsliste (K25): die vier Tempoangaben mit Schrägstrich (Nr. 1549, 1566, 1573, 1575), Nr. 1645 und Nr. 1523.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

### Hinweise Paket 12 (Nr. 1650 bis 1803)

Erledigt: 154 Hinweise gelesen, 128 neu formuliert, je mit Englisch und Russisch (throwback, thunderclap, upperhand, weekdaywarrior).

- throwback: Pausen und Dropsets wie in Paket 11.
- thunderclap: „Box oberhalb der Parallelen.“, „Unter Parallelhöhe.“, „Erste Lochhöhe.“ sind als Sätze ausgeschrieben.
- upperhand: Die Testanweisung fürs Bankdrücken (Nr. 1690) ist in drei Sätze zerlegt, alle Gewichte unverändert. „Fangtiefe offen“, „Bewegungen offen“ und ähnliche Stellen heißen jetzt „ist nicht vorgegeben“. Was dort stehen soll, entscheidet Orzu (K26).
- Unverändert und in der Klärungsliste (K26): Nr. 1669 (Tempo mit Schrägstrich), Nr. 1700.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert, `tests/plans8.cjs` mit `de`, `en`, `ru` bestanden.

Damit sind alle 1 804 Hinweise in `P8_N` gelesen.

### Paket 13: Evidenz-Check (`ev`) und Überschrift auf der Planseite

Erledigt: 55 verschiedene Texte unter `ev.pros` und `ev.cons` der 32 Pläne gelesen, 3 neu formuliert (23 Stellen), je mit Englisch und Russisch.

- „Lange ohne Entlastung.“ heißt jetzt „Lange Zeit ohne Deload-Woche.“, „Lasten sind in Prozent vom Maximum vorgegeben.“ heißt „Die Gewichte sind in Prozent deines Maximums vorgegeben.“ Damit stehen „Deload-Woche“ und „Gewicht“ überall in den Plantexten gleich.
- Die Überschrift „Aufbau“ über dem Abschnitt `struct` heißt jetzt „Aufbau des Plans“ (`www/planner.js`). Grund: Der Schlüssel „Aufbau“ ist im Wörterbuch schon für die Trainingsphase vergeben („Build“, «Развитие»). Auf Englisch und Russisch stand deshalb über dem Planaufbau das Wort für die Phase.
- Geprüft: `node --check`, Trainingsdaten gegen `main` unverändert.

Damit ist Teil 1, Punkt 1 fertig: Plantexte, Titel, Cardio-Texte, alle Hinweise und der Evidenz-Check der 32 neuen Pläne.

Alle Tests auf diesem Zweig (Stand `db5da6e`): 165 von 165 Läufen bestanden. 138 Läufe geben eine Prüfzahl aus, zusammen 3 550 Prüfungen. Das sind dieselben Zahlen wie auf `main`.

## Teil 3: unübersetzte Stellen (Zweig `review/3-unuebersetzt`)

Der Zweig baut auf `review/1-deutsch` auf (Stand `db5da6e`). 11 Commits, 36 Dateien: 26 Dateien in `www/*.js`, 4 statische Seiten, 3 Android-Dateien, 3 Testdateien.

Gefunden und behoben:

- Gruppen-Bezeichnungen der Übungen („Paar“, „Runde 1“, „Zirkel“ …) erschienen in EN und RU auf Deutsch. Die Daten bleiben unverändert, die Anzeige läuft jetzt über das Wörterbuch (`supTxt` in `www/app.js`, dazu `planner.js`, `cloud.js`). Sechs Wörter haben als Gruppe eine andere Bedeutung als sonst in der App und stehen deshalb unter „Gruppe: …“ im Wörterbuch (K32).
- Einheiten im Russischen: „min“, „kcal“, „kg“, „km“, „cm“, „kJ“, „km/h“ und „Wo.“ standen an 30 Stellen fest im Code. Sie laufen jetzt über `$t()` (17 Dateien).
- Trainer-Export: Die Spaltenköpfe der drei CSV-Dateien waren fest deutsch (`coachexp.js`).
- Einzelne feste Texte: „Strg K“, Sitzungstitel in `shift.js`, „Strain“ in `levels.js`, eine Fehlermeldung in `app.js`.
- Statische Seiten: `datenquellen.html` hat jetzt einen russischen Abschnitt, `avv.html` eine russische Kurzfassung (K27), die Platzhalter in `privacypolicy.html` und `konto-loeschen.html` stehen in der jeweiligen Sprache (K28).
- Android: `values-en/strings.xml` und `values-ru/strings.xml` für den Namen des Benachrichtigungskanals, technische Einträge sind als nicht übersetzbar markiert. Geprüft mit `aapt2 compile`.
- Wörterbuch: 57 neue Einträge je Sprache (11 543 auf 11 600), kein bestehender Wert geändert.

Neuer Test `tests/untranslated.cjs` mit Ausnahmeliste `tests/untranslated-ok.json`:

- Teil A (alle Sprachen): jeder feste Text in `$t()`, `$tf()`, `$tp()` hat einen Eintrag in beiden Wörterbüchern, beide Wörterbücher haben dieselben Schlüssel, Objekte der Form `{de, en, ru}` sind vollständig.
- Teil B (`en`, `ru`, im Browser): erster Start, 14 Ansichten in 3 Stufen, alle Schaltflächen aller Ansichten, Unterseiten, alle Plan-Detailseiten und Vorschaukarten, Einheiten aller 32 neuen Pläne in der ersten, mittleren und letzten Woche, Trainer-Ansichten. Geprüft werden sichtbare Texte und die Attribute `aria-label`, `title`, `placeholder`, `alt`.
- Ergebnis auf diesem Zweig: `de` 9, `en` 47, `ru` 47 Prüfungen bestanden. Gegenprobe auf dem Stand davor (`db5da6e`): `de` schlägt fehl (7 Texte ohne Eintrag je Sprache), `en` findet 23 deutsche Reste in 8 084 Texten, `ru` 49 in 8 149.
- Angepasster Test: `tests/gaps4.cjs` erwartet die Kilometer-Angabe jetzt als „km“ oder «км».

Nur gemeldet, nicht geändert (K27 bis K33): Wissensdatenbank mit 4 680 nur deutschen Feldern (a 670, p 670, z 665, t 670, f 665, n 670, q 670), 545 Karten in `wissen-de.json`, 467 Übungsvarianten in `exvar.js`, zwei feste Texte im Android-Code, Sitzungstitel im Plan-Editor.

`VERSION` in `www/sw.js`: hb-v213.

Alle Tests auf dem Zweig (Stand `19c1280`): 168 von 168 Läufen bestanden. 141 Läufe geben eine Prüfzahl aus, zusammen 3 653 Prüfungen.

## Teil 1, Punkt 2: ältere Pläne (`plans7.js`, `library.js`), `covers.js`, `data.js`

Umfang: 1 516 verschiedene Texte in den vier Dateien. 1 349 davon standen schon im Wörterbuch, 167 nicht (vor allem reine Zahlenhinweise wie „4 × 2 @ 85 %.“, die auf Englisch und Russisch bisher mit deutschem Komma erschienen).

Arbeitsweise wie bei den 32 neuen Plänen: Plan für Plan lesen, jede Aussage gegen die Plandaten prüfen, nur ändern, was unklar ist oder anders heißt als im Rest der App. Der alte deutsche Text bleibt als Schlüssel im Wörterbuch, damit begonnene Pläne übersetzt bleiben. Prüfung nach jedem Paket: Übungen, Sätze, Wiederholungen, RPE, Pausen, Wochen und Reihenfolge aller 18 älteren Pläne gegen den Stand vor Punkt 2 (`.work`-Hilfsskript, vergleicht 80 195 Zeichen Trainingsdaten).

### Paket 1: squatlab und alle reinen Prozent-Hinweise

Erledigt: 98 Texte neu formuliert, je mit Englisch und Russisch. squatlab ganz gelesen (92 Texte), 27 davon geändert. Dazu 71 Zahlenhinweise der Form „4 × 2 @ 85 %.“ in allen Plänen aus `plans7.js` (222 Stellen).

- „4 × 2 @ 85 %.“ heißt jetzt „4 × 2 mit 85 % deines Maximums.“ Die Zahlen übernimmt das Hilfsskript aus dem alten Text.
- AMRAP und 1RM sind beim ersten Vorkommen erklärt: „so viele Wiederholungen wie möglich (AMRAP)“, „dein Maximum für eine Wiederholung (1RM)“.
- squatlab, Aufbau des Plans: in kurze Sätze zerlegt, „Last“ heißt „Gewicht“, „Woche 10 spitzt zu“ heißt „In Woche 10 trainierst du leichter und machst am Ende den Test“. Das zeigen die Plandaten (Montag 3 × 5 mit 70 %, Hinweis „Testwoche: locker“).
- squatlab, Wochenverlauf: „@“, „Wo“ und Pfeile sind ausgeschrieben, die Zahlen stehen unverändert da. „(A)“ und „Tag B“ in Woche 6 bis 9 heißen jetzt „(Mo)“ und „Donnerstag“.
- Drei Widersprüche zwischen Text und Plandaten stehen in der Klärungsliste unter „Beobachtungen zum Planinhalt“ (Woche 5, Woche 10, Schulterdrücken stehend oder sitzend). Dort ist nichts geändert.
- Geprüft: `node --check`, Trainingsdaten unverändert, `tests/plans8.cjs`, `tests/covers.cjs`, `tests/flows.cjs` je mit `de`, `en`, `ru` bestanden.

### Paket 2: hightide und bedrock

Erledigt: 162 Texte gelesen (hightide 94, bedrock 68), 52 neu formuliert, je mit Englisch und Russisch.

- „TM“ und „Trainingsmax“ heißen jetzt „Trainingsmaximum“. Bei bedrock steht in jedem Hinweis dazu, was das ist: „90 % deines Maximums“. So legt es der Plan selbst fest. broadside nutzt dieselben Hinweise, nennt aber keinen Wert. Dort steht die Klammer deshalb nicht (Frage K38).
- bedrock, Hinweise wie „5 @ 65 %, 5 @ 75 %, 5+ @ 85 % TM. Letzter Satz AMRAP mit 1 Wdh. Reserve.“ stehen jetzt Satz für Satz da: „Satz 1: 5 Wiederholungen mit 65 % … Satz 3: mit 85 % so viele Wiederholungen wie möglich (AMRAP), mindestens 5.“ Alle Zahlen unverändert.
- hightide und bedrock, Wochenverlauf: „@“, „Wo“ und Pfeile sind ausgeschrieben („Woche 1 bis 3: 3 × 6, 3 × 7, 3 × 8 mit 70 % des Maximums“). Jede Zeile ist gegen die Wochenwerte der Übung geprüft.
- Arbeitsnotizen in den Übungshinweisen sind ausgeschrieben, in allen Plänen gleich: „Ergänzt nach Evidenz-Check.“ heißt „Diese Übung kam nach dem Evidenz-Check dazu.“, „Schwachstellen-Slot …“ heißt „Zusatzübung für eine Schwachstelle …“ (22 Stellen).
- Planbeschreibung, Voraussetzungen und Aufbau beider Pläne stehen in kurzen Sätzen, 1RM und e1RM sind erklärt.
- Unverändert und in der Klärungsliste: K34 bis K37, dazu drei Beobachtungen zum Planinhalt.
- Geprüft: `node --check`, Trainingsdaten unverändert, `tests/plans8.cjs` und `tests/covers.cjs` je mit `de`, `en`, `ru` bestanden.

### Paket 3: broadside und dualdrive

Erledigt: 109 Texte gelesen (broadside 51, dualdrive 58), 44 neu formuliert, je mit Englisch und Russisch.

- broadside: Kurztext, Beschreibung, Voraussetzungen und Aufbau stehen in kurzen Sätzen. „5 × 10 mit voller Wucht“ heißt jetzt „danach 5 × 10 mit derselben Übung“: Die 5 × 10 laufen mit 50 bis 70 % des Trainingsmaximums, das zeigen die Plandaten.
- broadside, Hinweise zu den 5 × 10: „Letzter Satz höchstens 4 Wdh. Reserve, sonst nächste Woche +5 % TM.“ ist in drei Sätze zerlegt.
- dualdrive, Aufbau des Plans: Die Wochentage und die drei Stufen (viele Wiederholungen, mittelschwer, schwer) stehen als Sätze da, geprüft gegen den Wochenplan (Montag Kraft A, Mittwoch Kraft B, Freitag Kraft C).
- dualdrive, Wochenverlauf: „A“, „B“, „C“ heißen jetzt wie die Einheiten („Kraft A“ …), „@“ ist ausgeschrieben, „Tempo 3-1-1-0“ ist erklärt.
- „Formtest“ hieß auf Russisch «Проверка техники» (Technikprüfung). Gemeint ist ein Test der aktuellen Form, jetzt «Тест формы».
- Neu: Ein Hilfsskript vergleicht jeden Hinweis, der mit „A × B“ beginnt, mit den Wochenwerten der Übung. Bei 17 Plänen passt alles. Bei dualdrive weichen 64 Wochenwerte ab (K39).
- Unverändert und in der Klärungsliste: K38 bis K40, dazu zwei Beobachtungen zum Planinhalt.
- Geprüft: `node --check`, Trainingsdaten unverändert, `tests/plans8.cjs` und `tests/covers.cjs` je mit `de`, `en`, `ru` bestanden.

### Paket 4: springloaded und tripleplay

Erledigt: 153 Texte gelesen (springloaded 91, tripleplay 62), 49 neu formuliert, je mit Englisch und Russisch.

- springloaded: Top-Satz, Back-off-Sätze und Komplex sind beim ersten Vorkommen erklärt. „@ 68 %.“ heißt „Nimm 68 % deines Maximums.“, „Zusatzlast“ heißt wie in den neuen Plänen „Zusatzgewicht“.
- springloaded, Wochenverlauf: Kurzformen wie „1×5 @ RPE 7 + 2×7 @ −20 % + AMRAP“ stehen als Sätze da.
- tripleplay: Beschreibung, Zielgruppe, Voraussetzungen und Aufbau in kurzen Sätzen, ohne Gedankenstriche. „Rampe“ heißt „Du steigerst das Gewicht von Satz zu Satz“, „Partner“ heißt „zweite Übung“. Cluster und 1¼-Wiederholungen sind erklärt wie in den neuen Plänen.
- Unverändert und in der Klärungsliste: K41 bis K45, dazu eine Beobachtung zum Planinhalt.
- Geprüft: `node --check`, Trainingsdaten unverändert, `tests/plans8.cjs` und `tests/covers.cjs` je mit `de`, `en`, `ru` bestanden.

### Paket 5: temposhift

Erledigt: 80 Texte gelesen, 51 neu formuliert, je mit Englisch und Russisch.

- 32 Hinweise mit Tempo-Code: Das Tempo steht jetzt ausgeschrieben da, der Code in Klammern, in derselben Schreibweise wie in den neuen Plänen: „3 s ablassen, 1 s halten, so schnell wie möglich heben (Tempo 31X0).“ Auf Englisch und Russisch war das bei reinen Tempo-Hinweisen schon so, auf Deutsch stand nur der Code. Zusätze wie „oben 1 s halten“ entfallen, wenn das Tempo dasselbe schon sagt.
- Beschreibung, Voraussetzungen und Aufbau in kurzen Sätzen. „Übungssatz A/B“ und „Satz A/B“ heißen jetzt „Auswahl A/B“, damit „Satz“ nur noch den Trainingssatz meint.
- Konditionsblöcke: Aufzählungen mit „+“ und Gedankenstrich sind Sätze („Erst Rudern und Handstand-Liegestütze, dann Airbike und GHD-Sit-ups.“). „Air-Bike“ heißt wie überall „Airbike“.
- Unverändert und in der Klärungsliste: K46, dazu eine Beobachtung zum Planinhalt.
- Geprüft: `node --check`, Trainingsdaten unverändert, `tests/plans8.cjs` und `tests/covers.cjs` je mit `de`, `en`, `ru` bestanden.

### Paket 6: razor

Erledigt: 80 Texte gelesen, 27 neu formuliert, je mit Englisch und Russisch.

- Beschreibung, Voraussetzungen, Aufbau und zwei Vorteile im Evidenz-Check in kurzen Sätzen.
- Wochenverlauf: „Z5“ und „Z2“ heißen „Zone 5“ und „Zone 2“, „Mo/Fr“ ist ausgeschrieben.
- Cardio-Untertitel: „20 → 35 min über die Phasen“ heißt „Die Dauer steigt über die Phasen von 20 auf 35 Minuten.“
- „Optional.“ heißt wie in den anderen Plänen „Kannst du weglassen.“
- „Als 21er.“ ist in razor erklärt („7 Wiederholungen in der unteren Hälfte, 7 in der oberen, 7 ganze“). Die Reihenfolge steht bei derselben Übung im selben Plan. In hightide bleibt der Text offen (K35).
- Der Hinweis zum Kurzhantel-Komplex nennt jetzt, was ein Komplex ist: drei Übungen direkt hintereinander, ohne abzusetzen.
- Unverändert und in der Klärungsliste: K47 bis K49, dazu vier Beobachtungen zum Planinhalt.
- Geprüft: `node --check`, Trainingsdaten unverändert, `tests/plans8.cjs` und `tests/covers.cjs` je mit `de`, `en`, `ru` bestanden.

### Paket 7: longhaul und irongrip

Erledigt: 86 Texte gelesen (longhaul 47, irongrip 39), 35 neu formuliert, je mit Englisch und Russisch.

- longhaul: Beschreibung, Zielgruppe, Voraussetzungen und Aufbau in kurzen Sätzen. Koppeleinheit und Taper sind erklärt. Der Hinweis auf die ärztliche Abklärung ist inhaltlich unverändert.
- longhaul, Wochenverlauf: Wochentage und Einheiten sind ausgeschrieben („Samstag 4:30–5:00 Stunden und direkt danach 20–30 Minuten Koppellauf“), „@ 50 U/min“ heißt „bei 50 Umdrehungen pro Minute“.
- irongrip: Aufbau und Evidenz-Check ohne Fachwörter wie „doppelte Progression“, „Volumenstufen“ und „Hypertrophie“. Der Brachioradialis hat jetzt seinen deutschen Namen dabei.
- Unverändert und in der Klärungsliste: K50, dazu sieben Beobachtungen zum Planinhalt.
- Geprüft: `node --check`, Trainingsdaten unverändert, `tests/plans8.cjs` und `tests/covers.cjs` je mit `de`, `en`, `ru` bestanden.

Damit sind die 11 Pläne aus `plans7.js` durch.

### Paket 8: die 7 Pläne aus `library.js`

Erledigt: 121 Texte gelesen (hybrid 17, gk3 15, fatloss 18, bwrr 18, c25k 13, vo2 14, lowerfb 26), 33 neu formuliert, je mit Englisch und Russisch. Zwei davon stehen in `data.js` (Beschreibung von hybrid und gk3).

- Kurzformen wie „3× Kraft, 1× HIIT, 1× Z2“ und „2× pro Woche 4×4 min bei 90–95 % HFmax“ sind ganze Sätze. „Z2“ heißt beim ersten Vorkommen „Zone 2 (Z2)“, „HFmax“ heißt „maximale Herzfrequenz (HFmax)“, „VO₂max“ heißt „maximale Sauerstoffaufnahme (VO₂max)“.
- „Volumen“ heißt „Sätze“, „doppelte Progression“ heißt „erst die Wiederholungen, dann das Gewicht“, „RPE-Autoregulation“ heißt „Das Gewicht steuerst du über RPE“.
- Die Hinweise zu Herzbeschwerden (vo2) und zur ärztlichen Abklärung (c25k) sind inhaltlich unverändert, der zweite auch im Wortlaut.
- c25k: nichts geändert außer einem Nachteil im Evidenz-Check. Die Lauf- und Gehzeiten stimmen mit den Plandaten überein.
- Die Namen in den Quellenlisten (`src`) sind unverändert.
- Geprüft: `node --check`, Trainingsdaten unverändert. `tests/plans8.cjs`, `covers`, `plancover`, `libfor`, `planswitch`, `planwide`, `planend`, `flows`, `smoke` und `core` je mit `de`, `en`, `ru` bestanden (30 von 30 Läufen).

Damit sind alle 18 älteren Pläne durch: 883 Texte gelesen, 389 neu formuliert (darin die 71 Zahlenhinweise aus Paket 1).

### Paket 9: `covers.js`, `data.js` und die Schreibweise „Air-Bike“

Erledigt:

- `covers.js`: 33 sichtbare Texte gelesen (18 Einzeiler der älteren Pläne, Namen, Beschriftungen), 4 Einzeiler neu formuliert: zwei ohne Gedankenstrich, zwei mit erklärter Welle („in drei Wellen von je 3 Wochen“). Diese Texte werden nicht in begonnenen Plänen gespeichert, deshalb sind die alten Schlüssel entfernt.
- `data.js`: 233 Texte gelesen (Muskeln, Übungen, Hinweise im Plan Hybrid Block, Aktivitäten, Lebensmittel), 19 Hinweise neu formuliert, je mit Englisch und Russisch. „3RM“ ist erklärt, „Top-Set“ heißt wie in den Plänen „Top-Satz“, „Reps“ heißt „Wiederholungen“, „Zusatzgewicht als kg.“ heißt „Trag das Zusatzgewicht in kg ein.“ Die alten Schlüssel bleiben.
- Schreibweise: In den Plantexten stand nach Teil 1.1 „Airbike“, in der Oberfläche „Air-Bike“. Die Oberfläche speichert den Gerätenamen in den Nutzerdaten und vergleicht ihn später, sie bleibt deshalb unverändert. Die Plantexte heißen jetzt auch „Air-Bike“: 20 Stellen in `plans8.js` und `plans7.js`, dazu der Übungsname „Air-Bike-Intervall“ in `exvar.js`. Die 21 Wörterbuchschlüssel sind umbenannt, die Übersetzungen unverändert.
- Unverändert und in der Klärungsliste: K51.
- Geprüft: `node --check`, Trainingsdaten unverändert, Wörterbücher mit je 12 014 Schlüsseln. `tests/plans8.cjs`, `covers`, `plancover`, `exscan`, `core`, `flows`, `smoke`, `training` und `einheit` je mit `de`, `en`, `ru` bestanden.

### Paket 10: Übungen, Ausrüstung und Beschriftungen in `library.js` und `plans7.js`

Erledigt: 246 Texte gelesen (`library.js`: 59 Übungsnamen und Übungshinweise, 44 Geräte und Gruppen, 26 Ziele, Stufen, Orte, Körperregionen und Einheitentitel; `plans7.js`: 117 Übungsnamen). 3 Übungshinweise neu formuliert, je mit Englisch und Russisch.

- Übungs- und Gerätenamen bleiben, wie sie sind. Sie stehen in Protokollen und Auswertungen.
- „BWS“ (Brustwirbelsäule) steht in zwei Übungsnamen und an weiteren Stellen der App (Mobility, Hinweise). Das kläre ich in Punkt 3 für die ganze App.
- Geprüft: `node --check`, Trainingsdaten unverändert.

Damit ist Teil 1 Punkt 2 fertig.

## Teil 1, Punkt 3: alle übrigen sichtbaren Texte in `www/`

Bestandsaufnahme: Die Wörterbücher haben 12 036 Schlüssel. 3 792 gehören zu den Plandateien aus Punkt 1 und 2, 2 152 sind alte Schlüssel für begonnene Pläne. Für Punkt 3 bleiben rund 5 500 Texte in 138 Dateien, dazu 573 Texte, die erst zur Laufzeit zusammengesetzt werden, und die HTML-Seiten. Reihenfolge: `app.js` (998 Texte), dann die übrigen Dateien nach Größe.

Arbeitsregel für diesen Punkt: Ich ändere einen Text nur, wenn er beim ersten Lesen nicht klar ist, wenn er ein Wort benutzt, das die App an anderer Stelle anders nennt, oder wenn er gegen den Stil aus dem Auftrag verstößt. Kurze Beschriftungen bleiben. Die alten Schlüssel entfallen hier, weil diese Texte nicht in begonnenen Plänen gespeichert sind.

Pakete:
- Paket 11: `app.js`, Texte 1–150 (Tagesansicht, Empfehlung für das nächste Gewicht). 150 gelesen, 6 geändert. Dazu ein Begriff für die ganze App: „loggen“ heißt jetzt überall „eintragen“ (12 Texte in `app.js`, `nutri.js`, `planend.js`, `planner.js`, `cloud.js`, `msgs3.js`, `rules.js`), „Top-Set“ heißt „Top-Satz“. Tests `smoke`, `flows`, `core` in de, en, ru bestanden.
- Paket 12: `app.js`, Texte 151–300 (Ernährungsziel, Heute, Gesundheit, Wochenabschluss). 150 gelesen, nichts geändert.
- Paket 13: `app.js`, Texte 301–450 (Einheit, Cardio, Aktivitäten, Essen). 150 gelesen, 3 geändert, darunter „(Bereitschaft −1)“ statt „(Readiness −1)“. Test `smoke` in de, en, ru bestanden.
- Paket 14: `app.js`, Texte 451–600 (Lebensmittelsuche, Barcode, Import, Auswertung). 150 gelesen, 4 geändert: „Essens-Log“ heißt „eingetragenes Essen“, „Wiederholungen im Tank“ heißt wie überall „in Reserve“, „Setzung der App“ ist ausgeschrieben. Test `smoke` in de, en, ru bestanden.
- Paket 15: `app.js`, Texte 601–750 (Einstellungen, Regeln und Evidenz, Aufwärmen, Plus-Menü). 150 gelesen, 2 geändert. Dazu für die ganze App: „Setzung der App“ heißt „von der App festgelegt“ (3 weitere Texte in `rules.js`, `plancheck.js`), und der Wert auf „Heute“ heißt überall „Bereitschaft“ statt einmal „Tagesform“ und einmal „Readiness“ (3 Texte in `rules.js`). Tests `smoke`, `core` in de, en, ru bestanden.
- Paket 16: `app.js`, Texte 751–900 (Plus-Menü, RPE-Skala, Meldungen, Bereitschaft, Zonen, Scheibenrechner). 150 gelesen, 1 geändert. Dazu für die ganze App: „Zubehör“ für Übungen heißt „Zusatzübungen“ (2 weitere Texte in `week.js`). Test `smoke` in de, en, ru bestanden.
- Paket 17: `app.js`, Texte 901–999 (Muskelkarte, Übungsanleitung, Fotos, Erinnerungen, Rezepte). 99 gelesen, 1 geändert. Tests `smoke`, `flows` in de, en, ru bestanden. Damit ist `app.js` durch: 999 Texte gelesen, 32 geändert.
- Paket 18: `exvar.js`, Varianten 1–120. Die Datei hat 467 Hinweise („Unterschied zur Basisübung“), die nur auf Deutsch erscheinen. Sie waren durchgehend im Nominalstil mit Fachwörtern geschrieben („Anti-Extensions-Kraft“, „Dehnungs-Verkürzungs-Zyklus“, „Sticking Point“). 120 gelesen, 120 neu formuliert: kurze Sätze, erst was du machst, dann was es bringt. Aussagen und Einschränkungen („kaum belegt“) sind gleich geblieben. Die Namen der Varianten bleiben. Tests `exscan`, `smoke` in de, en, ru bestanden.
- Paket 19: `exvar.js`, Varianten 121–240. 120 gelesen, 120 neu formuliert. Tests `exscan`, `smoke` in de, en, ru bestanden.
- Paket 20: `exvar.js`, Varianten 241–360. 120 gelesen, 120 neu formuliert. Tests `exscan`, `smoke` in de, en, ru bestanden.
- Paket 21: `exvar.js`, Varianten 361–467. 107 gelesen, 107 neu formuliert. „BWS“ ist in den Hinweisen als Brustwirbelsäule ausgeschrieben. Tests `exscan`, `smoke`, `core` in de, en, ru bestanden. Damit sind alle 467 Varianten-Hinweise neu geschrieben. Die 603 Namen in `exvar.js` sind gelesen und bleiben.
- Paket 22: `cloud.js`, Texte 1–150. 150 gelesen, 1 geändert (Einstiegssatz ohne „Autoregulation“ und „adaptiv“). Tests `smoke`, `flows` in de, en, ru bestanden.
- Paket 23: `cloud.js`, Texte 151–277. 127 gelesen, 2 geändert (Gedankenstriche raus, „adaptive Anpassung“ erklärt). Tests `smoke`, `coach` in de, en, ru bestanden.
- Paket 24: `rules.js`. 119 gelesen, 3 geändert („Gewicht senken“ statt „Last senken“, „Verhältnis“ statt „Quotient“, Regel zur Erhaltungsphase nach dem Code in `app.js` `effRate` klar formuliert). Tests `smoke`, `review` in de, en, ru und `rules_check.py` bestanden.
- Paket 25: `equipment.js`. 111 gelesen, 4 geändert („isoliert“ und „exzentrische Belastung“ ersetzt). Test `smoke` in de, en, ru bestanden.
- Paket 26: `results.js`. 107 gelesen, keine Änderung nötig (fast nur Feldnamen).
- Paket 27: `account.js`. 100 gelesen, keine Änderung nötig.
- Paket 28: `planner.js`. 96 gelesen, 3 geändert („Gewicht“ statt „Last“, Gedankenstrich raus, „Nach festen Regeln“ statt „Regelbasiert“). Neue Fragen K52 bis K54 in `KLAERUNG.md` (Gruppenname „Zubehör“, „Reps“ und „Wdh.“, „Maximalpuls“ und „HFmax“). Tests `smoke`, `planend`, `planswitch` in de, en, ru bestanden.
- Paket 29: `week.js`. 94 gelesen, 1 geändert („beste Investition“ ersetzt). Gesundheitstexte (Infekt, Schmerzen) unverändert. Tests `smoke`, `training` in de, en, ru bestanden.
- Paket 30: `appt.js`. 82 gelesen, 2 geändert („eintragen“ statt „verbuchen“). Test `smoke` in de, en, ru bestanden.
- Paket 31: `aifood.js` (80) und `track.js` (70). 150 gelesen, keine Änderung nötig. Die Datenschutz-Hinweise zur KI-Erkennung bleiben wörtlich.
- Paket 32: `community.js`. 78 gelesen, keine Änderung nötig. Texte zu Meldungen und Einspruch sind rechtlich und bleiben wörtlich.
- Paket 33: `mobility.js`. 78 gelesen, 3 geändert („Mit Gewicht“ statt „Mit Last“, Satz zum Messfehler ausgeschrieben, Gedankenstrich raus). Warnhinweise unverändert. Tests `smoke`, `mobility`, `warmup` in de, en, ru bestanden.
- Paket 34: `coachcfg.js`. 76 gelesen, keine Änderung nötig.
- Paket 35: `dietplan.js`. 72 gelesen, 1 geändert (Gedankenstrich raus). Neue Frage K55 („Eiweiß“ und „Protein“). Tests `smoke`, `dietplan` in de, en, ru bestanden.
- Paket 36: `recipes.js` (69, Zutaten) und `runzones.js` (68). 137 gelesen, keine Änderung nötig. Der Hinweis zum Maximaltest bleibt wörtlich.
- Paket 37: `zeit.js` (65) und `coachmedia.js` (65). 130 gelesen, keine Änderung nötig. Texte zu Krankheit, Verletzung, Warnzeichen und Gesundheits-Check bleiben wörtlich.
- Paket 38: `coachplan.js` (61) und `coach.js` (60). 121 gelesen, keine Änderung nötig.
- Paket 39: `challenges.js` (60) und `evidence.js` (54). 114 gelesen, 4 geändert („Bestenliste nach Übung“ statt „nach Lift“; „Wissensbank“ statt „Wissensbasis“ in `evidence.js`, `learn.js`, `tour.js`, weil die App sie an 8 anderen Stellen so nennt). Der Einwilligungstext zur Bestenliste bleibt wörtlich. Die Änderungen stehen im Commit von Paket 40. Tests `smoke`, `challenges`, `wissen2` in de, en, ru bestanden. Beobachtung für Teil 4: `tests/wissen2.cjs` Zeile 74 („Erklärung mit Quelle“) schlug in 1 von 8 Läufen fehl, ohne dass sich etwas geändert hatte. Das Quiz zieht die Fragen zufällig.
- Paket 40: `ondemand.js` (52) und `coachpro2.js` (53). 105 gelesen, keine Änderung nötig.
- Paket 41: `plancheck.js` (52) und `review.js` (51). 103 gelesen, 4 geändert in `review.js` („Gewicht“ statt „Last“, „Trag … ein“ statt „Logge“, „Verhältnis akut zu chronisch“ ausgeschrieben). Tests `smoke`, `review`, `review1` in de, en, ru bestanden.
- Paket 42: `libtabs.js` (49) und `fasting.js` (46). 95 gelesen, keine Änderung nötig. Die Sicherheitsfragen und Warnzeichen zum Essenspausen-Timer bleiben wörtlich.
- Paket 43: `cycle.js` (45), `connect.js` (45) und `libreview.js` (40). 130 gelesen, keine Änderung nötig. Einwilligung und Hinweise zum Zyklus bleiben wörtlich.
- Paket 44: `learn.js` (38), `noir.js` (39) und `cues.js` (38, nur die Schlüssel im Wörterbuch). 115 gelesen, keine Änderung nötig.
- Paket 45: `chat.js` (38), `warmup.js` (39), `ops.js` (37) und `nutri.js` (35). 149 gelesen, 1 geändert (Gedankenstrich raus). Neue Frage K56 (Aufwärmphase „Potenzieren“). Tests `smoke`, `warmup` in de, en, ru bestanden.
- Paket 46: `planend.js` (35), `confirm.js` (35), `gaps2.js` (35) und `modday.js` (35). 140 gelesen, keine Änderung nötig.
- Paket 47: `shop.js` (35), `coachseiten.js` (30), `macro.js` (29) und `gaps3.js` (29). 123 gelesen, 2 geändert in `shop.js` (Gedankenstriche raus). Tests `smoke`, `dietplan` in de, en, ru bestanden.
- Paket 48: `energy.js` (29), `today.js` (28), `kwins.js` (28), `levels.js` (27) und `d7b.js` (26). 138 gelesen, 5 geändert („nimm langsamer ab“ statt „plane langsamer ab“; „Belastung“ und „Wochenbelastung“ statt „Last“ und „Wochenlast“, weil sie im Check-in so heißt; „Die App plant“ statt „Die Woche plant“). Tests `smoke`, `d7`, `kwins` in de, en, ru bestanden.
- Paket 49: `teamtab.js` (26), `superset.js` (24), `msgs3.js` (25), `dashboard.js` (24), `consent3.js` (24) und `storage.js` (24). 147 gelesen, keine Änderung nötig. Einwilligungen und Lizenzangaben bleiben wörtlich.
- Paket 50: `gaps4.js` (24), `gaps5.js` (24), `pace.js` (23), `spowi.js` (22), `exscan.js` (22) und `gaps1.js` (21). 136 gelesen, keine Änderung nötig. Hinweise zum Abnehmtempo bleiben wörtlich.
- Paket 51: `planweeks.js` (20), `shift.js` (20), `kbver.js` (19), `carbs.js` (19), `symp.js` (19), `privacy.js` (18) und `queue.js` (18). 133 gelesen, 2 geändert („Gewichte“ statt „Lasten“ und klar gesagt, was halbiert wird; „fragt die App“ statt „fragen wir“). Einwilligung und „kein Medizinprodukt“ bleiben wörtlich. Tests `smoke`, `symp` in de, en, ru bestanden.
- Paket 52: `coachonb.js` (18), `planwide.js` (17), `glossary.js` (16, nur die Schlüssel im Wörterbuch), `fazit.js` (16), `passkey.js` (15), `exorder.js` (15), `csvio.js` (15), `plandays.js` (15) und `tour.js` (14). 141 gelesen, 3 geändert (2 Gedankenstriche raus, „empfiehlt die App“ statt „empfehlen wir“). Test `smoke` in de, en, ru bestanden.
- Paket 53: `food.js`, `home.js`, `gymfree.js`, `freefix.js`, `coachtabs.js`, `settypes.js`, `micro.js`, `seiten.js`, `einheit.js`, `mobility-data.js` (nur Schlüssel), `gpsfix.js`, `foodbase.js`, `coachexp.js`, `formpro.js`. 148 gelesen, 2 geändert in `settypes.js` (Grammatikfehler „Nach dem letzten vollen Wiederholung“, „Drop“ statt „Abwurf“, weil die Zeile daneben „Drop {n}“ heißt). Tests `smoke`, `einheit`, `formpro` in de, en, ru bestanden.
- Paket 54: die restlichen 30 kleinen JS-Dateien von `safety.js` bis `csp.js`. 137 gelesen, keine Änderung nötig. Der Text zum Vertrag zur Auftragsverarbeitung bleibt wörtlich.
- Paket 55: HTML-Seiten `index.html`, `avv.html`, `konto-loeschen.html`, `datenquellen.html` und `privacypolicy.html` vollständig gelesen (deutscher Teil). Keine Änderung: Vertrag zur Auftragsverarbeitung, Datenschutzerklärung und Löschhinweise sind Rechtstexte und bleiben wörtlich. Aufgefallen: Platzhalter wie „[Name / Firma]“ und „[Kontakt-E-Mail]“ sind noch nicht ausgefüllt, und in `konto-loeschen.html` fehlt der letzte deutsche Satz in der englischen und russischen Fassung (siehe Bericht).
- Paket 56: `cues.js`, Technik-Hinweise zu 709 Übungen (je 3 kurze Hinweise, deutsch). Alle gelesen, 56 Hinweise bei 49 Übungen geändert: „Gewicht“ statt „Last“, Fachjargon ersetzt („Lockout“, „im Rack“, „Front-Rack“, „Hamstring“, „Quads“, „BWS“, „Dip“ für das kurze Einknicken, „sperren“, „kontaktieren“, „hochcurlen“, „isometrisch“, „Außenrotation“), ein Grammatikfehler („Mit festen Rumpf“) und ein Sachfehler im Wort („Sehr breiter Handstand“ bei der Bogenschützen-Liegestütze, gemeint ist die Handposition). Alle Hinweise bleiben höchstens 60 Zeichen lang wie bisher. Englisch und Russisch stehen in derselben Datei und waren an diesen Stellen schon klar, sie bleiben. Tests `smoke`, `training`, `einheit` in de, en, ru bestanden.
- Paket 57: `glossary.js` (32 Fachbegriffe mit Erklärung), `mobility-data.js` (43 Übungen, 7 Tests) und `warmup-data.js` (40 Übungen, 5 Hinweise): alle deutschen Texte gelesen. Geändert: „Akute Belastung“ und „Chronische Belastung“ statt „Akute Last“ und „Chronische Last“ (im Glossar und in der Belastungs-Karte, damit es zu „Wochenbelastung“ passt; das Suchmuster des Glossars ist mit umgestellt), „ohne Gewicht auf dem Rücken“ in `equipment.js`, 2 Mobility-Hinweise („LWS“ ausgeschrieben, Beckenkippen verständlich) und 5 Warm-up-Texte („rpm“ ausgeschrieben, „Gesprächstempo“, Aufwärmsätze klarer, Gedankenstrich raus, auch in EN und RU). Der Hinweis „Kein Medizinprodukt“ und der Schmerz-Hinweis bleiben wörtlich. Tests `smoke`, `warmup`, `mobility`, `seiten`, `lernseiten` in de, en, ru bestanden.
- Paket 58: Schlüssel im Wörterbuch ohne feste Stelle im Code geprüft (2.726). Davon sind 2.158 alte Fassungen von Plantexten, die laut Regel 7 bleiben. 177 sind Zielgruppen und Themennamen aus der Wissensbank (`evidence.json`), gelesen und verständlich. 25 setzt die App zur Laufzeit zusammen („Einheit E“ bis „Einheit Z“, „Satz {n} kg“, „Satz {n} RPE“, „Satz {n} erledigt“), gelesen und in Ordnung. Die übrigen 366 hatten schon auf `main` keine Stelle im Code mehr (Reste früherer Fassungen, zum Beispiel alle Texte mit „Zepp“); sie werden nirgends angezeigt und stehen als Aufräumpunkt im Code-Bericht. Außerdem die Kurzbeschreibung der App in `index.html` und `manifest.webmanifest` verständlich gefasst und angeglichen (im Manifest stand noch „Zepp-Gesundheitsdaten“). Die 182 Lebensmittelnamen in `foodbase.js` gelesen, keine Änderung. Damit ist Teil 1 durch. Nicht vollständig gelesen: die Studientexte der Wissensbank (`wissen-de.json`, `evidence.json`), laut Auftrag nur bei echten Verständnisproblemen. Test `smoke` in de, en, ru bestanden.
- Paket 59: Deutsche Begriffe nach Orzus Nachschlagewerk (kam als Ergänzung zum Auftrag, liegt nicht im Repo). 119 Texte geändert. Tabelle „Festgelegt von Orzu“ überall umgesetzt: „Klimmzug“ statt „Pull-Up“ (17 Übungsnamen), „Beinbeuger“ statt „Leg Curl“ (9 Namen, 2 Sätze), „Beinstrecker“ statt „Leg Extension“ (3 Namen, 1 Satz), „Romanian Deadlift“ statt „Rumänisches Kreuzheben“ (2), „Supersets“ statt „Supersätze“ (1), „PR“ statt „Rekord“, „Bestleistung“ und „Bestwert“ (10). Dazu „Top-Set“ statt „Top-Satz“ (19, laut Prüfauftrag), „Wadenheben“ statt „Calf Raise“ (10 Namen), „Muskelversagen“ statt „Versagen“ (9), „Zirkel“ statt „Circuit“ (7), „Isolationsübungen“ (2), „Dropset“ statt „Dropsatz“ (2), „Wdh.“ statt „Reps“ im Training (6 Stellen, 1 Schlüssel), Muskelnamen „Po“ und „Quadrizeps“ statt „Glutes“ und „Quads“. 18 Listen mit Übungsnamen in den Plantexten nachgezogen. 4 Technik-Hinweise aus Paket 56 korrigiert (2 zurück auf „Hamstring“, 2 auf „Quadrizeps“). Vorher geprüft: Übungsnamen sind keine Kennung für gespeicherte Trainingsdaten, Pläne und Protokolle arbeiten mit IDs. Einzige Ausnahme ist der CSV-Import, siehe Paket 60. Alte Schlüssel der Plantexte bleiben im Wörterbuch (Regel 7), 4 alte Schlüssel der Oberfläche entfernt. Trainingsdaten unverändert: 18 ältere Pläne im Vergleich gleich, in `plans8.js` 28 Texte anders und sonst nichts. Nicht geändert und als Frage notiert: englische Namen bei Varianten, „Chin-Up“, Gerätenamen, „Hamstrings“ (K57 bis K61). K53 ist damit erledigt.
- Paket 60: Kleiner Fehler mit Test behoben, eigener Commit. Der CSV-Import erkennt Übungen am Namen. Nach den Umbenennungen aus Paket 59 hätte er ältere Exporte mit den früheren deutschen Namen („Pull-Up“, „Leg Curl liegend“) nicht mehr zugeordnet. `csvMatch` in `www/csvio.js` kennt jetzt auch die früheren Namen: Jeder deutsche Wörterbuchschlüssel mit derselben englischen Übersetzung zeigt auf dieselbe Übung. Neuer Test `tests/csvnames.cjs`. Zwei verwandte Fehler nur notiert (für Teil 4): Im russischen Modus erkennt der Import keine englischen Namen, und im englischen Modus trifft ein aktueller deutscher Name mit Klammervariante die falsche Übung.

## Teil 2: Übersetzungen EN und RU (Zweig `review/2-uebersetzung`)

Stand zu Beginn: 12.181 Schlüssel je Wörterbuch. 9.362 davon stehen im Quelltext und werden angezeigt, die übrigen 2.819 sind alte Fassungen von Plantexten (Regel 7) oder Reste. Geprüft wird jeder der 9.362 Einträge: deutscher Text, englische und russische Übersetzung nebeneinander gelesen, in Paketen von 150 in fester Reihenfolge (nach Quelldatei, Nummern 0 bis 9.361). Für Russisch gelten zusätzlich die Begriffe und der Abschnitt „Sauberes Russisch“ aus Orzus Nachschlagewerk. Vor dem Lesen markiert ein Skript mögliche Fehler (Zahlen, Platzhalter, HTML, Sie-Form, Dezimalzeichen, Gedankenstriche, Begriffe); entschieden wird beim Lesen.

- Paket 0: Version auf hb-v214. Glossar an das Nachschlagewerk angepasst (Dropset russisch „дроп-сет“, neue Zeilen für die Begriffe aus Orzus Tabelle). Russisch „дропсет“ überall durch „дроп-сет“ ersetzt: 78 Einträge, davon 40 angezeigte und 38 alte Fassungen.
- Paket 1: Einträge 0 bis 149 (`plans8.js`, Hinweise zu Übungen). Gelesen DE, EN, RU. EN: keine Änderung. RU: 1 Wortform angeglichen („рукоятками“). Dazu ein Muster in allen Wörterbuch-Einträgen bereinigt (110): „Начни с 70 % от максимума … и дойди максимум до 85 %“ enthielt „максимум“ zweimal mit zwei Bedeutungen, jetzt „… и поднимайся не выше 85 %“. Zahlen unverändert.
- Paket 2: Einträge 150 bis 299 (`plans8.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: Grammatikfehler „на 3 повторений“ in 20 Einträgen des Wörterbuchs behoben („на 3 повторения“), „nur“ in einem Hinweis ergänzt, „лыжного эргометра“ statt „лыжного тренажёра“ (Glossar).
- Paket 3: Einträge 300 bis 449 (`plans8.js`). Gelesen DE, EN, RU. EN: 2 unvollständige Sätze ergänzt („Alternatively as a cluster.“). RU: 4 Einträge an den Wortlaut der Nachbareinträge angeglichen („круг“ für Runde, „затем ходьба“).
- Paket 4: Einträge 450 bis 599 (`plans8.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: 4 Einträge sprachlich berichtigt (unklares „навесь“, „упор для плеч“ für Oberarmstütze, „Число указано всего“, „сжимай друг к другу“).
- Paket 5: Einträge 600 bis 715 (`plans8.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: Lehnübersetzungen berichtigt („Это общее время/число“ statt „указано всего“, „число кругов любое“, „прижимай гантели друг к другу“, „поднимайся до“), gleiche Muster im ganzen Wörterbuch mitgezogen.
- Paket 6: Einträge 716 bis 852 (`plans8.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: 16 Einträge (Zahlwort-Grammatik „53 фунта“, „2 единицы“; „в разножке“ für Schrittstand; einheitlicher Wortlaut für gleiche deutsche Sätze; „1–2 веса тела“). Zusätzlich alle russischen Einträge mit einem Skript auf Zahl-Nomen-Kongruenz durchsucht (6 Treffer, 4 echte Fehler behoben).
- Paket 7: Einträge 853 bis 959 (`plans8.js`). Gelesen DE, EN, RU. EN: „cross trainer“ einheitlich (vorher auch „elliptical“ und „cross-trainer“). RU: „эллипсоид“ einheitlich (vorher auch „эллипс“), 2 Einträge sprachlich berichtigt.
- Paket 8: Einträge 960 bis 1085 (`plans8.js`). Gelesen DE, EN, RU. EN: 3 Einträge („with the barbell“, „120–180 s rest“ wie im Deutschen). RU: „со штангой“ statt „на грифе“, „Stand“ einheitlich „постановка ног“, „заново прими исходное положение“ statt „встань заново“, weitere Lehnübersetzungen und 2 Grammatikfehler.
- Paket 9: Einträge 1086 bis 1174 (`plans8.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „длится в сумме 3 мин“ statt „длится всего 3 мин“ (hieß „nur 3 min“, gemeint ist „insgesamt“).
- Paket 10: Einträge 1175 bis 1266 (`plans8.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „Runde“ in den Plantexten einheitlich „круг“ (17 Einträge, vorher teils „раунд“), 1 Passivsatz aktiv formuliert.
- Paket 11: Einträge 1267 bis 1380 (`plans8.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „(дефицит)“ in 3 Einträgen ergänzt (fehlte gegenüber dem Deutschen), „с лентой в помощь“, „squeeze press“ einheitlich, eine Lehnübersetzung.
- Paket 12: Einträge 1381 bis 1473 (`plans8.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: 2 Einträge an den einheitlichen Wortlaut angeglichen („на возвышении“).
- Paket 13: Einträge 1474 bis 1623 (`plans8.js`, Hinweise und erste Übungsnamen). Gelesen DE, EN, RU. EN: keine Änderung (die drei Hinweise mit „chin-up“ gehören zur Übung Chin-Up, geprüft). RU: „брусок“ einheitlich für Brett wie im Übungsnamen (vorher „доска“ in den Hinweisen), Grammatik „со 2-й недели“.
- Paket 14: Einträge 1624 bis 1773 (`plans8.js`, Übungsnamen). Gelesen DE, EN, RU. EN: keine Änderung. RU: Hantelscheibe einheitlich „блин“ (8 Einträge, vorher teils „диск“), Mountain Climbers einheitlich „альпинист“ wie im Übungsnamen (3 Plantexte).
- Paket 15: Einträge 1774 bis 1908 (`plans8.js`, Übungsnamen und erste Plantexte). Gelesen DE, EN, RU. EN: keine Änderung. RU: Muskel „Beinbeuger“ einheitlich „задняя поверхность бедра“ (4 Einträge), 2 Übungsnamen geglättet, „длительный бег“ einheitlich.
- Paket 16: Einträge 1909 bis 1977 (`plans8.js`, Plantexte). Gelesen DE, EN, RU. Keine Änderung nötig.
- Paket 17: Einträge 1978 bis 2022 (`plans8.js`, Plantexte). Gelesen DE, EN, RU. EN: keine Änderung. RU: beim Imperativ „своего“ statt „твоего“ (12 Einträge), „PRs“ = „личные рекорды“, „im Knien“ = „на коленях“, „гало“ einheitlich.
- Paket 18: Einträge 2023 bis 2070 (`plans8.js`, Plantexte). Gelesen DE, EN, RU. EN: keine Änderung. RU: der Hinweis „Viele harte Sätze in einer Einheit“ lautet jetzt in allen Plänen gleich und kommt ohne Gedankenstriche aus, „Tempoläufe“ einheitlich „темповые отрезки“, ein Zusatz („остаётся“) entfernt.
- Paket 19: Einträge 2071 bis 2128 (`plans8.js`, Plantexte). Gelesen DE, EN, RU. EN: keine Änderung. RU: „длительный бег“ einheitlich, eine Nominalkette aufgelöst.
- Paket 20: Einträge 2129 bis 2179 (`plans8.js`, Plantexte). Gelesen DE, EN, RU. EN: keine Änderung. RU: „Tempoläufe“ nicht mehr „забеги“ (das heißt Wettlauf), Titel „… schwer“ einheitlich, „в сумме“ statt „всего“, eine Lehnübersetzung ersetzt.
- Paket 21: Einträge 2180 bis 2217 (`plans8.js`, Laufeinheiten). Gelesen DE, EN, RU. EN: keine Änderung. RU: „rechnet mit 6 Meilen“ genauer übersetzt.
- Paket 22: Einträge 2218 bis 2266 (`plans8.js`, Plantexte). Gelesen DE, EN, RU. EN: „noch 2 Tage“ richtig als nur noch zwei Tage (vorher „2 more days“), vier Titel mit „schwer“ einheitlich. RU: derselbe Sinnfehler behoben („только 2 дня“), „квадрицепс“ im Volumenhinweis einheitlich, eine Wortverbindung geglättet.
- Paket 23: Einträge 2267 bis 2316 (`plans8.js`, Plantexte). Gelesen DE, EN, RU. EN und RU: „Hantelkomplex“ ist ein Langhantelkomplex (vorher Kurzhanteln, gegen Plandaten geprüft). RU: „Box“ = „ящик“ statt „бокс“, „Bretter“ = „бруски“, Pull-Through und Glute Ham Raise wie die Übungsnamen.
- Paket 24: Einträge 2317 bis 2466 (`plans8.js`, Plantexte und erzeugte Hinweise zu Gewicht, Strecke, Dauer und Tempo). Gelesen DE, EN, RU. EN und RU: der Warnhinweis „Sehr hohes Volumen“ lautet in beiden Plänen gleich. RU: „в сумме“ statt „всего“ in zwei Hinweisen.
- Paket 25: Einträge 2467 bis 2538 (`plans8.js`, erzeugte Hinweise und Listen aus Übungsnamen). Gelesen DE, EN, RU. EN: keine Änderung; die gemischte Groß- und Kleinschreibung der Übungsnamen ist als Frage vorgemerkt. RU: „в сумме“ statt „всего“ in fünf Hinweisen.
- Paket 26: Einträge 2539 bis 2648 (`plans8.js`, Namenslisten und kurze Hinweise). Gelesen DE, EN, RU. EN: ein Titel angeglichen. RU: Haltehinweis oben einheitlich, ein Titel angeglichen. Uneinheitliche Übungsnamen sind für das Namenspaket vorgemerkt.
- Paket 27: Einträge 2649 bis 2761 (Ende `plans8.js`, Beginn `plans7.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: Übungsnamen statt Jargon („молотки“, „становых“), „в сумме“ statt „всего“, zwei Gedankenstriche durch „с весом“ ersetzt, ein Satz geglättet. Branch zum ersten Mal gepusht.
- Paket 28: Einträge 2762 bis 2885 (`plans7.js`, Hinweise). Gelesen DE, EN, RU. EN: keine Änderung. RU: „je Seite“ richtig (vorher „in jeder Hand“), Defizit-Hinweis wie in den anderen Plänen, „на RPE“ einheitlich, zwei kleine Glättungen.
- Paket 29: Einträge 2886 bis 3011 (`plans7.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „Kondition“ einheitlich „выносливость“, „Evidenz-Check“ als „проверка доказательности“ (auch in `planner.js`), fehlender Begriff Back-off-Sätze ergänzt, Übungsnamen statt Jargon, zwei Gedankenstriche entfernt.
- Paket 30: Einträge 3012 bis 3138 (`plans7.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „Fortgeschrittene“ nach dem Nachschlagewerk als „средний уровень“ (auch in `library.js`, `planend.js` und vier alten Planschlüsseln), PR als „личный рекорд“, vier Hinweise näher am Deutschen.
- Paket 31: Einträge 3139 bis 3257 (`plans7.js`). Gelesen DE, EN, RU. EN: einmal „advanced lifters“ zu „intermediates“. RU: Tagesnamen mit ausgeschriebenem Übungsnamen, „Beinbeuger“ als Muskel wie im Englischen, „средний уровень“, Pin-Kniebeuge einheitlich, zwei Gedankenstriche entfernt.
- Paket 32: Einträge 3258 bis 3375 (`plans7.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „Rennwoche“ einheitlich „неделя старта“, „N раза в неделю“ statt „N×“ (auch in `library.js` und `cloud.js`), Split Squat nach dem Nachschlagewerk, Übungsnamen ausgeschrieben, Pins und Box-Kniebeuge einheitlich.
- Paket 33: Einträge 3376 bis 3480 (Ende `plans7.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: PR als „личный рекорд“, zwei Texte näher am Deutschen, Titel angeglichen, „взятие на грудь“ einheitlich.
- Paket 34: Einträge 3481 bis 3584 (`library.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: fehlende Zahlen der Gehpausen ergänzt, „Athletik“ als „атлетическая подготовка“, eine Aussage war als Anweisung übersetzt, ein Name bleibt unübersetzt, zwei Schlusspunkte entfernt.
- Paket 35: Einträge 3585 bis 3734 (Ende `library.js`, `covers.js`, Beginn `data.js`). Gelesen DE, EN, RU. EN: einmal „advanced lifters“ zu „intermediates“. RU: Wortfehler „страховщик“ (Versicherer) zu „страхующий“, Titelzeilen der Pläne geglättet, PR als „личный рекорд“, Tagestitel „Зал A/B/C“, Kurzlabel fürs E-Bike gekürzt.
- Paket 36: Einträge 3735 bis 3884 (Ende `data.js`, Beginn `exvar.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: eine Genitivkette aufgelöst, „Leistung“ als „мощность“, zwei Namen angeglichen.
- Paket 37: Einträge 3885 bis 4034 (`exvar.js`, Übungsnamen). Gelesen DE, EN, RU. EN: keine Änderung, die gemischte Großschreibung der Namen kommt als Frage in die Klärungsliste. RU: Verweise auf den Tagestitel „Зал B/C“ nachgezogen. Uneinheitliche russische Übungsnamen sind gesammelt und werden in einem eigenen Namenspaket angeglichen.
- Paket 38: Einträge 4035 bis 4184 (`exvar.js`, Übungsnamen). Gelesen DE, EN, RU. EN: keine Änderung. RU: ein Übersetzungsfehler („halbkniend“ war „в полуприседе“), ein widersprüchlicher Name, vier Varianten an ihren Grundnamen angeglichen.
- Paket 39: Einträge 4185 bis 4334 (`exvar.js`, Übungsnamen). Gelesen DE, EN, RU. EN: keine Änderung. RU: eine ergänzte Zahl entfernt. Weitere uneinheitliche Namen für das Namenspaket gesammelt.
- Paket 40: Einträge 4335 bis 4484 (Ende `exvar.js`, Beginn `account.js`). Gelesen DE, EN, RU. EN: „Fortgeschrittene“ war „Advanced“, jetzt „Intermediate“ wie die Stufe. RU: „Fortgeschrittene“ nach dem Nachschlagewerk „Средний уровень“, zwei Hinweise zum Wiederherstellungscode genauer, zwei Angleichungen.
- Paket 41: Einträge 4485 bis 4634 (`account.js`, `acticons.js`, `aifood.js`, Beginn `app.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: Datenschutzhinweis zur KI-Erkennung genau wie im Deutschen, „Gesamt“ passte nicht zur Summe einer Mahlzeit, ein unrussischer Satz, ein fehlendes „trotzdem“.
- Paket 42: Einträge 4635 bis 4784 (`app.js`). Gelesen DE, EN, RU. EN: „Anzahl“ war „Reps“, obwohl der Schlüssel die Zahl der Intervalle und der Gewichtsstufen meint; „Standard“ und das Kurzlabel für Badminton angepasst; ein Gedankenstrich entfernt; zwei Fassungen desselben Satzes angeglichen. RU: dieselben drei Schlüssel, dazu ein ausgelassener Satz, drei fehlende Wörter („bewusst“, „langsam“, „zur Laufzeit“) und drei Kurzlabels.
- Paket 43: Einträge 4785 bis 4934 (`app.js`). Gelesen DE, EN, RU. EN: sechs Kurzlabels für Aktivitäten ausgeschrieben, weil sie auch vom Screenreader vorgelesen werden. RU: eine fehlende Zahl (Fettanteil), drei Sätze mit ausgelassenen Wörtern näher am Deutschen, Gedankenstriche durch Gleichheitszeichen wie im Deutschen ersetzt, acht Kurzlabels.
- Paket 44: Einträge 4935 bis 5084 (`app.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „PR“ nach dem Nachschlagewerk überall „личный рекорд“ (13 Texte, auch in anderen Dateien); die schmale Kachel „PR“ bleibt „Рекорд“. Dazu „live“ beim Aufzeichnen ergänzt, „egal an welchem Tag“ ergänzt, vier kleinere Angleichungen. „e1RM“ bleibt, weil es ein Glossarbegriff mit Erklärung ist.
- Paket 45: Einträge 5085 bis 5234 (`app.js`). Gelesen DE, EN, RU. EN: drei kleine Angleichungen. RU: „Schulter“ nach dem Nachschlagewerk „Плечи“, Schwierigkeitsstufen in einer Form (Лёгкий, Средний, Сложный), „Zubehör“ nicht mehr als Szenejargon, drei kleine Angleichungen.
- Paket 46: Einträge 5235 bis 5384 (`app.js`). Gelesen DE, EN, RU. EN: „Zusatzübung“ überall „accessory exercise“ (6 Texte, vorher auch „supplemental lift“ und „extra exercise“). RU: „Zusatzübung“ überall „вспомогательное упражнение“ (11 Texte, vorher auch „дополнительное“), RPE-Stufe überall „балл“, zwei Einzelkorrekturen.
- Paket 47: Einträge 5385 bis 5534 (`app.js`, viele Satzteile). Gelesen DE, EN, RU. EN: ein doppeltes „today“ in einem zusammengesetzten Satz. RU: eine dazuerfundene Zahl entfernt, Formeltext mit dem Glossarbegriff „e1RM“, drei kleine Korrekturen.
- Paket 48: Einträge 5535 bis 5684 (Ende `app.js`, Beginn `appt.js`). Gelesen DE, EN, RU. EN: „Neuer PR“ war „New record“. RU: im Knopf „Training planen“ stand das Trennzeichen „|“ der zweiteiligen Überschrift sichtbar im Text; eine falsche Aussage („in den Plan gestellt“ statt „eingetragen“); vier kleinere Korrekturen.
- Paket 49: Einträge 5685 bis 5834 (`appt.js`, `avv.html`, `avv.js`, `boot.js`, `carbs.js`, `challenges.js`, Beginn `chat.js`). Gelesen DE, EN, RU. EN: ein Gedankenstrich. RU: Einwilligungstext der Bestenliste genau am Deutschen, Ernährungshinweis im Aufbau des Deutschen, ein Gedankenstrich.
- Paket 50: Einträge 5835 bis 5984 (`cloud.js`). Gelesen DE, EN, RU. EN: „Load your athletes“ korrigiert (deutscher Satz geht in die Klärungsliste). RU: Formelhinweis mit „× Alltagsfaktor“ wie im Deutschen, drei kleinere Korrekturen.
- Paket 51: Einträge 5985 bis 6134 (Ende `cloud.js`, Beginn `coach.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „Athlet“ als betreute Person überall „атлет“ (8 Texte hatten „спортсмен“), ein Wort aus der Stoppliste, drei kleine Korrekturen.
- Paket 52: Einträge 6135 bis 6284 (`coach.js`, `coachcfg.js`, `coachctx.js`, `coachexp.js`, Beginn `coachmedia.js`). Gelesen DE, EN, RU. EN: „PR“ in zwei Texten, ein Gedankenstrich. RU: Hinweis zu Vorlagen genauer („nie“, „nur wenn ausdrücklich“), vier Gedankenstriche, ein Jargonwort, zwei Angleichungen.
- Paket 53: Einträge 6285 bis 6434 (`coachmedia.js`, `coachonb.js`, `coachplan.js`, Beginn `coachpro2.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: Einwilligung zum Teilen der Fotos genau am Deutschen, Coach überall „тренер“ (3 Texte hatten „коуч“), Mobility überall „мобильность“, eine Zahlform, sieben kleinere Korrekturen.
- Paket 54: Einträge 6435 bis 6584 (`coachpro2.js`, `coachseiten.js`, `coachtabs.js`, `cockpit.js`, Beginn `community.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: fünf Korrekturen (ein Zusatz gestrichen, ein Gedankenstrich, drei Formulierungen).
- Paket 55: Einträge 6585 bis 6734 (`community.js`, `confirm.js`, `connect.js`, `consent3.js`, `csp.js`, `csvio.js`, Beginn `cues.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: Einwilligungstexte zu Standort und Coach-Freigabe (ein Sinnfehler „nie sonst“, drei geschlechtsneutrale Formen, „eigener Verantwortlicher“), drei kleinere Korrekturen. Notiert: Schlüssel „Band“ steht für Laufband und für Widerstandsband.
- Paket 56: Einträge 6735 bis 6884 (`cues.js`, `cycle.js`, `d7b.js`, `dashboard.js`, `datenquellen.html`, `days.js`, `desktop.js`, Beginn `dietplan.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: Zyklus-Hinweis im Aufbau des Deutschen, „offene Einheiten“ richtig, zwei Kurznamen für Sportarten, vier kleinere Korrekturen.
- Paket 57: Einträge 6885 bis 7034 (`dietplan.js`, `einheit.js`, `energy.js`, Beginn `equipment.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: Hinweis zur Energieverfügbarkeit wieder wie im Deutschen, eine abgeschwächte Aussage korrigiert, drei Gedankenstriche, fünf kleinere Korrekturen.
- Paket 58: Einträge 7035 bis 7175 (`equipment.js`, `errlog.js`, `ev86.js`, `evidence.js`, `exorder.js`, Beginn `exscan.js`). Gelesen DE, EN, RU. EN: „Studienlage zu …“ einheitlich „Research on …“, Grundlagenausdauer einheitlich „aerobic base“, eine Kleinschreibung. RU: Quiz überall „квиз“ (10 Texte, vorher drei Wörter), Grundlagenausdauer überall „аэробная база“, „Studienlage zu …“ einheitlich, eine zusätzlich genannte Marke entfernt, „сплит-приседания“, sechs kleinere Korrekturen.
- Paket 59: Einträge 7176 bis 7315 (`exscan.js`, `exsearch.js`, `fasting.js`, `fazit.js`, `food.js`, `foodbase.js`, `formpro.js`, `freefix.js`, Beginn `gaps1.js`). Gelesen DE, EN, RU. EN: „eating break“ statt „fasting“ in zwei Texten; per Suche alle 10 restlichen Texte mit Leerzeichen vor dem Prozentzeichen korrigiert (auch aus früheren Paketen). RU: Sicherheitshinweis zum Essenspausen-Timer näher am Deutschen, Vergleich beim Essensfenster ergänzt, „пауза в еде“ einheitlich, fünf Gedankenstriche.
- Paket 60: Einträge 7316 bis 7455 (`gaps1.js` bis `gaps5.js`, `glossary.js`, Beginn `gpsfix.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: Progressionsregeln mit Verben wie im Deutschen, Gewichtsstapel „весовой стек“, PR „личный рекорд“, Auswahl „kein Schuh“ richtig, drei Gedankenstriche, sieben kleinere Korrekturen.
- Paket 61: Einträge 7456 bis 7595 (`gpsfix.js`, `gymfree.js`, `home.js`, `hooks.js`, `i18n.js`, `i18nattr.js`, `icons.js`, `index.html`, `kbver.js`, `konto-loeschen.html`, `kwins.js`, `learn.js`, Beginn `levels.js`). Gelesen DE, EN, RU. EN: 10 amerikanische Schreibweisen an das sonst britische Englisch der App angeglichen (per Suche über alle Texte), „PR“ in drei Texten. RU: Hinweis zur Belastungsquote genau am Deutschen, Strain wie im Glossar, eine geschlechtsneutrale Form, fünf Gedankenstriche, drei kleinere Korrekturen.
- Paket 62: Einträge 7596 bis 7735 (`levels.js`, `libreview.js`, `libtabs.js`, `lockctl.js`, `logger.js`, Beginn `macro.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: zwei Zusätze gestrichen bzw. Auslassungen ergänzt, „geteilte Pläne“ eindeutig, Makros überall „БЖУ“, zwei Gedankenstriche, sechs kleinere Korrekturen.
- Paket 63: Einträge 7736 bis 7875 (`macro.js`, `micro.js`, `mobility-data.js`, `mobility.js`, `modday.js`, Beginn `msgs3.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „nicht pro Tag“ bei den Referenzwerten ergänzt, Knopfname „Heute nicht“ im Hinweis richtig, sechs Gedankenstriche, Ø-Zeichen in drei Texten ersetzt, fünf kleinere Korrekturen.
- Paket 64: Einträge 7876 bis 8015 (`msgs3.js`, `noir.js`, `nutri.js`, Beginn `ondemand.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: ein Satz mit falschem Fall beim Namen, „лента“ für das Band, zwei Gedankenstriche, vier kleinere Korrekturen.
- Paket 65: Einträge 8016 bis 8155 (`ondemand.js`, `ops.js`, `pace.js`, `passkey.js`, `plancheck.js`, Beginn `plancover.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: drei Gedankenstriche in der Plan-Prüfung, „Leitlinien“ als medizinische Leitlinien, eine Zahlform, vier kleinere Korrekturen.
- Paket 66: Einträge 8156 bis 8295 (`plancover.js`, `plandays.js`, `planend.js`, `planmig.js`, Beginn `planner.js`). Gelesen DE, EN, RU. EN: „fixed rules“ ergänzt; per Suche über alle Texte 13 Texte mit geraden Anführungszeichen auf die sonst üblichen typografischen umgestellt. RU: Stufe „Fortgeschritten“ einmal noch „продвинутый“, fünf Texte wieder als Aussage statt als zusätzliche Aufforderung, zwei Zahlformen, zwei Zahlen wieder als Zahl, sieben kleinere Korrekturen.
- Paket 67: Einträge 8296 bis 8435 (`planner.js`, `planweeks.js`, `planwide.js`, `privacy.js`, `privacypolicy.html`, `pushfcm.js`, `queue.js`, `quick.js`, Beginn `recipes.js`). Gelesen DE, EN, RU. EN: „questionnaire“ statt „check-ins“ in einem Text, „chilli“ in britischer Schreibweise (per Suche). RU: „Alle Wochen ist der Standard“ richtig wiedergegeben, „Standard“ auf dem Knopf ergänzt, vier Gedankenstriche, zwei kleinere Korrekturen.
- Paket 68: Einträge 8436 bis 8575 (`recipes.js`, `report.js`, `results.js`, Beginn `review.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: Hinweis zum Schwimmen ohne Zusatz und mit „automatisch“, drei Auslassungen ergänzt, Runde einheitlich „круг“, HFmax als „ЧССмакс“, RPE-Skala mit Gleichheitszeichen statt Gedankenstrichen, fünf kleinere Korrekturen.
- Paket 69: Einträge 8576 bis 8704 (`review.js`, Beginn `rules.js`). Gelesen DE, EN, RU. EN: zwei Wortkorrekturen („deliberately“, „cautiously“). RU: Grammatikfehler im Deload-Text behoben und Passiv wie im Deutschen, vier Texte wieder als Aussage, Vorschlag einheitlich „предложение“, Ruhepuls einheitlich „пульс покоя“ (per Suche, 3 Texte), Formelname einheitlich geschrieben, zwei Gedankenstriche, sechs kleinere Korrekturen.
- Paket 70: Einträge 8705 bis 8834 (`rules.js`, `runzones.js`, `safety.js`, `search.js`, Beginn `seiten.js`). Gelesen DE, EN, RU. EN: Bereich „Verlauf“ in drei Regeltexten „History“ statt „Progress“, zwei kleinere Korrekturen. RU: derselbe Bereich einheitlich „История“, Sicherheitstext zum Maximaltest genau am Deutschen, Vorschlag als „предложение“, „Bestform“ ergänzt, ein fehlender Satzteil, drei Gedankenstriche, fünf kleinere Korrekturen.
- Paket 71: Einträge 8835 bis 8964 (`settings.js`, `settypes.js`, `shift.js`, `shop.js`, `spowi.js`, `storage.js`, Beginn `superset.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „Die App verschiebt nichts“ ergänzt, Hinweis zu fremden Kontodaten genau am Deutschen, Name der SpoWi-Ansicht einheitlich, Drop, Pulsgurt und HFmax wie sonst, vier Gedankenstriche, sieben kleinere Korrekturen.
- Paket 72: Einträge 8965 bis 9094 (`superset.js`, `symp.js`, `teamtab.js`, `today.js`, `tour.js`, `tplsync.js`, Beginn `track.js`). Gelesen DE, EN, RU. EN: keine Änderung. RU: „eingetragen“ war als „geplant“ übersetzt, Satz hinter dem Namen der Körperstelle ohne geschlechtsabhängige Verbform, eine Form „менял(а)“ ersetzt, drei Auslassungen ergänzt, ein Zusatz gestrichen, vier Texte ohne Gedankenstriche, sechs kleinere Korrekturen.
- Paket 73: Einträge 9095 bis 9224 (`track.js`, `training.js`, `voice.js`, `warmup-data.js`, `warmup.js`, `wbmerge.js`, Beginn `week.js`). Gelesen DE, EN, RU. EN: „More about this week“. RU: Pulsgurt in sechs Texten einheitlich „пульсометр“, Sicherheitstext zu Schmerzen genau am Deutschen, „Tipp:“ ergänzt, „лента“ für das Band, ein Gedankenstrich, vier kleinere Korrekturen.
- Paket 74: Einträge 9225 bis 9361 (`week.js`, `wissen2.js`, `zeit.js`). Damit sind alle 9.362 verwendeten Einträge gelesen. Gelesen DE, EN, RU. EN: „affected area“ in zwei Sicherheitstexten, Ausgleich einheitlich „top-up“, „fit again“. RU: Texte zu Krankheit, Verletzung und Wiedereinstieg genau am Deutschen (Schmerzskala gleich formuliert, „Intensität:“ ergänzt, HFmax als „ЧССмакс“), „kompakt“ in fünf Texten einheitlich, sieben Gedankenstriche, acht kleinere Korrekturen.
- Paket 75: Namen und Begriffe im Russischen angeglichen (Übungsnamen aus `data.js`, `exvar.js`, `plans8.js`, dazu die zusammengesetzten Namenslisten und Fließtexte mit denselben Begriffen). Regeln: Multipresse „тренажёр Смита“, Widerstandsband „лента“, Hip Thrust in allen Namen „Hip Thrust“ wie die Grundübung, Glute Bridge „ягодичный мост“, Pins „упоры“, Box beim Box Squat „ящик“, Kreuzheben in Namen immer „становая тяга“, Defizit „с возвышения“, Push Press „жимовой швунг“, Power-Varianten „в полуприсед“, SZ-Stange „EZ-гриф“, Schreibweisen „гуд-морнинг“ und „лендмайн“; Varianten von Seitheben, Schulterdrücken, Z-Press, Dips, Curls, Trizeps über Kopf, Pulldown und Reverse Pec Deck heißen wie ihre Grundübung. Jede Änderung einzeln gelesen. EN unverändert.
- Paket 76: Rest der russischen Namen (Reißgriff, Cossack, Dip-Stand, ein Personenname in einem Übungsnamen entfernt) und Abgleich der behaltenen alten Planschlüssel: 45 alte Schlüssel zeigen jetzt dieselbe EN- und RU-Übersetzung wie ihr Nachfolgetext (2.275 Paare verglichen; drei alte Schlüssel behalten ihre Übersetzung, weil der Nachfolgetext andere Zahlen nennt). „Присед“ und „приседания“ bleiben nebeneinander stehen, siehe KLAERUNG.
- Paket 77: Eingebettete Texte, drei bekannte Stellen: `konto-loeschen.html` (RU ohne Geschlechtsform, letzter deutscher Satz in EN und RU ergänzt), `warmup-data.js` (EN und RU nannten „2–4“ Sätze, die im Deutschen nicht stehen). `review/GLOSSAR.md` neu geschrieben mit allen Entscheidungen aus Teil 2 und nach dem Nachschlagewerk.

## Teil 4: Code

Branch `review/4-code`, baut auf `review/2-uebersetzung` auf. `VERSION` hb-v215. Alle Funde, die Stufe der Prüfung je Datei und alles, was nicht vollständig gelesen ist, stehen in `review/CODE-STAND.md`.

- Paket 1: `www/sw.js`, `www/hooks.js`, `www/i18n.js`, `www/csvio.js`, `www/storage.js` gelesen. Behoben: Zahlformen im Russischen (`a9697b8`), CSV-Import erkennt Namen mit Klammerzusatz und in jeder Sprache (`04a50b9`), Zählung der importierten Sätze (`4fdd3da`). `node --check` ok, `review4` und `csvnames` in DE, EN, RU ok.
- Paket 2: `www/app.js` Zeilen 150–930, `www/plans8.js` (Code), `www/syncmerge.js`, `www/wbmerge.js` gelesen. Behoben: Zeitangabe „6:60 h“ (`bf42f15`), Gewichtsvorschlag bei Hauptübung ohne Ziel-RPE (`45717ba`), Namen für die Felder der Körpermaße (`d6a8cec`). Lauf über alle 51 Pläne und die 4.674 Übungszeilen der 32 neuen Pläne ohne Fehler. `plans8` in DE, EN, RU ok.
- Paket 3: `www/cloud.js` Zeilen 1–400, Teile von `www/fazit.js`, `www/gaps2.js`, `www/coachexp.js`, `www/pace.js` gelesen. Behoben: Geräte-Filter der Kurzprogramme (`ba5acf7`), Datum im Coach-Export (`5a5a2fc`), Fazit bei Wiederholungslisten (`c8dc83c`). `ondemand` und `review4` in DE, EN, RU ok.
- Pakete 4 und 5: `supabase/schema.sql`, die acht Migrationen nach dem 13.11.2026 und `supabase/tests/rls_check.sql` gelesen. Nichts geändert, nichts ausgeführt.
- Pakete 6 und 7: die sechs Edge Functions, `.github/workflows/build.yml` und die Android-Einstellungen gelesen. Nichts geändert.
- Paket 8: `MainActivity.java`, `HbHealthPlugin.kt`, `HbWorkoutPlugin.kt`, `file_paths.xml` gelesen. Nichts geändert.
- Paket 9: `tests/smoke.cjs` und `tests/csvnames.cjs` gelesen, alle 59 `.cjs` auf Netzsperre und Sprachparameter durchsucht. Neu: `tests/review4.cjs`, erweitert: `tests/csvnames.cjs`.
- Paket 10: alle übrigen Dateien in `www/` nur über Mustersuche und Läufe im Browser geprüft, nicht Zeile für Zeile. Das ist keine vollständige Durchsicht, siehe `review/CODE-STAND.md`.

## Schlussprüfung mit dem Nachschlagewerk (Nachtrag, Punkt 3)

Geprüft nach dem Abschnitt „Prüfauftrag für das andere Modell“. Jede Änderung steht mit Stelle, altem Text, neuem Text und Regel in `review/NACHSCHLAGEWERK-LISTE.md` (510 Einträge, darin auch die Begriffsänderungen aus den früheren Paketen).

- Gelesen, Zeile für Zeile: alle 2.127 russischen Technik-Hinweise in `cues.js` (2.008 verschiedene), alle 76 Einträge in `cues-ru.js`, die russischen Texte in `glossary.js`, `mobility-data.js`, `warmup-data.js`, `foodbase.js`, `i18n.js`, den vier HTML-Seiten und alle 355 Rezepte (Namen und Schritte). Das Wörterbuch `lang-ru.js` war schon in Teil 2 vollständig gelesen.
- Deutsch, 17 Änderungen: Satztyp „Dropset“ in einem Wort wie in allen anderen Texten, Gruppenname „Muskelversagen“ statt „Versagen“ (3 Stellen in einem Plan, nur das Etikett), Übungsname „Beinbeuger stehend einbeinig“, „Beinbeuger“ statt „Beincurls“ in einem Plantext, fünf Texte ohne Gedankenstrich, in der Wissensbasis „Superset“ statt „Supersatz“ (6 Stellen) und „Dropset“ statt „Drop-Set“ (17 Stellen). Alte Planschlüssel bleiben.
- Russisch, 231 Änderungen. Technik-Hinweise (`cues.js` 80, `cues-ru.js` 6): Band überall „лента“ statt „резинка“ (45 Zeilen), Box Squat „на ящик“ (4), Power-Varianten „в полуприсед“ (3), Griffe „рукояти“ (5), 12 abgebrochene oder unvollständige Zeilen nach dem deutschen Text vervollständigt, Kanzleistil wie „по направлению к“ in 11 Zeilen gestrichen. Mobility und Aufwärmen (23): „лента“ statt „резинка/резина“ (15), „ягодичный мост“, „подконтрольно“, drei Gedankenstriche. „Begriffe erklärt“ (11): fünf Texte ohne männliche Form, Gedankenstriche als Stilmittel entfernt, Titel der Kennzahl Strain wie im Wörterbuch. Wörterbuch (7), Wissensbasis (2), Datenschutzseite (1, nur die Begriffe „пульс покоя“ und „ВСР“), Lebensmittel (1). Rezepte (100): 4 Zeitangaben gestrichen, die im Deutschen nicht stehen, 17 Tippfehler und uneinheitliche Schreibweisen, 79 Texte mit „ё“ wie in der übrigen App.
- Englisch, 6 Folgeänderungen: fünf Texte ohne Gedankenstrich wie im Deutschen, ein Rezeptschritt mit dazuerfundener Zeit.
- Zahlenabgleich Rezepte: Deutsch gegen Englisch und Russisch, 355 Rezepte, danach 0 Abweichungen.
- Nicht geändert und in `review/KLAERUNG.md` eingetragen: Begriffe, die das Nachschlagewerk offen lässt (Scheibe im Russischen, Band, Kniebeuge), und unklare Fälle.
- Nur per Mustersuche geprüft, nicht vollständig gelesen: `evidence-ru.json` (russische Wissensbasis) und die deutsche Wissensbasis (`evidence.json`, `wissen-de.json`). Das Nachschlagewerk verlangt dort nur Begriffe und grobe Fehler.
- Kontrolle: `node --check` für alle geänderten Dateien, JSON-Prüfung der drei Wissensdateien, Schlüsselmengen EN und RU gleich (12.184), Trainingsdaten gegen den Stand davor verglichen (nur die drei Gruppennamen weichen ab), Tests siehe Bericht.

## Abgabe

Alle Tests auf dem Endstand jedes Zweigs gelaufen (`rules_check.py`, `globals_check.mjs`, jede `tests/*.cjs` außer `dpsim.cjs` mit `de`, `en`, `ru`):

- `review/1-deutsch` (Stand `f1a74df`): 170 von 170 Läufen bestanden.
- `review/3-unuebersetzt` (Stand `7e3523b`): 173 von 173.
- `review/2-uebersetzung` (Stand `f3a75a8`): 173 von 173.
- `review/4-code` (Stand `49d569b`): 176 von 176.

Danach sind auf allen Zweigen nur noch Dateien in `review/` dazugekommen.

- `review/BERICHT.md` geschrieben, in allen vier Zweigen gleich.
- `review/KLAERUNG.md` neu gefasst: 72 Fragen, jede mit Vorschlag. K32, K33 und K53 sind erledigt und entfernt. Die 27 Beobachtungen zu Plandaten stehen jetzt zusammen unter K74.
- `review/GLOSSAR.md` in allen vier Zweigen auf dem Stand nach dem Nachschlagewerk.

Korrektur zu den früheren Einträgen: Die Summen „3 550 Prüfungen“ und „3 653 Prüfungen“ weiter oben zählten nur einen Teil der Tests mit. Einige Tests melden ihr Ergebnis in anderer Form („20/20“ oder mit vorangestelltem Namen) und fehlten in der Summe. Die Zahl der Läufe stimmte. Mit der Zählweise des Berichts sind es auf `main` 4.465 Prüfungen in 162 Läufen mit Prüfzahl, auf den Zweigen 4.496, 4.599, 4.599 und 4.666.

Offen: die Punkte in `review/KLAERUNG.md` und die nur gemeldeten Funde in `review/CODE-STAND.md`.
