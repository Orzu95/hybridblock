# Bericht zum Review

Stand: 29.12.2026. Ausgangspunkt war `main` mit hb-v211 (`3f9b423`).

## Kurzfassung

- Alle vier Teile des Auftrags und der Nachtrag mit dem Nachschlagewerk sind erledigt. Es gibt vier Zweige mit je einem Pull Request gegen `main`. Gemergt ist nichts, auf `main` und `dev` ist nichts gepusht.
- Trainingsinhalte sind unverändert: Übungen, Sätze, Wiederholungen, RPE, Prozente, Pausen, Wochen, Reihenfolge und Bewertung. Das ist nach jedem Paket gegen `main` verglichen worden. Plan-Namen sind in allen Sprachen gleich. In `P8_N` sind Reihenfolge und Nummern der Einträge gleich, ein Hinweis ist hinten angehängt. IDs sind nicht umbenannt.
- Jeder geänderte deutsche Text aus den Plänen hat seinen alten Wörterbuchschlüssel behalten. Wer einen Plan schon begonnen hat, sieht also weiter eine Übersetzung.
- Offene Fragen stehen in `review/KLAERUNG.md`, jede mit meinem Vorschlag. Dort ist nichts ohne dich geändert.

## Die vier Pull Requests

Die Zweige bauen aufeinander auf. Bitte in dieser Reihenfolge mergen:

| Reihenfolge | Zweig | Inhalt | `VERSION` |
|---|---|---|---|
| 1 | `review/1-deutsch` | Teil 1: alle deutschen Texte | hb-v212 |
| 2 | `review/3-unuebersetzt` | Teil 3: unübersetzte Stellen, neuer Test | hb-v213 |
| 3 | `review/2-uebersetzung` | Teil 2: Englisch und Russisch, Glossar, Schlussprüfung mit dem Nachschlagewerk | hb-v214 |
| 4 | `review/4-code` | Teil 4: Code-Durchsicht, neun behobene Fehler mit Tests | hb-v215 |

Jeder Pull Request zeigt gegen `main` auch die Änderungen der Zweige davor. Nach dem Mergen des jeweils vorigen bleibt nur der eigene Teil übrig. Teil 3 liegt vor Teil 2, weil die Übersetzung auf den neu erfassten Texten aufbaut.

## 1. Geänderte Texte je Sprache

Gezählt durch Vergleich von `main` mit dem Endstand (`review/4-code`). Die Wörterbücher hatten 9.805 Einträge je Sprache und haben jetzt 12.184. Davon verwendet die App rund 9.400, die übrigen sind alte Schlüssel für begonnene Pläne.

| Sprache | Was | Anzahl |
|---|---|---|
| Deutsch | Texte neu formuliert, die über das Wörterbuch laufen (Pläne, Hinweise, Oberfläche) | 2.338 |
| Deutsch | Beschreibungen der Übungsvarianten in `exvar.js` (gibt es nur auf Deutsch) | 467 |
| Deutsch | Technik-Hinweise in `cues.js` | 54 |
| Deutsch | Wissensbasis, nur Begriffe („Superset“, „Dropset“) | 23 Stellen |
| Deutsch | Mobility und Aufwärmen | 8 |
| Englisch | Übersetzung zu einem neuen deutschen Text neu geschrieben | 2.288 |
| Englisch | Übersetzung zu einem neuen deutschen Text unverändert übernommen | 201 |
| Englisch | Bestehende Übersetzung korrigiert, deutscher Text gleich | 120 |
| Englisch | Alte Planschlüssel, die jetzt die neue Übersetzung zeigen | 2.007 |
| Englisch | Eingebettete Texte außerhalb des Wörterbuchs | 1 Rezeptschritt, 2 Stellen im Aufwärmen, 1 Satz auf der Seite „Konto löschen“ |
| Russisch | Übersetzung zu einem neuen deutschen Text neu geschrieben | 2.299 |
| Russisch | Übersetzung zu einem neuen deutschen Text unverändert übernommen | 190 |
| Russisch | Bestehende Übersetzung korrigiert, deutscher Text gleich | 759 |
| Russisch | Alte Planschlüssel, die jetzt die neue Übersetzung zeigen | 2.027 |
| Russisch | Eingebettete Texte außerhalb des Wörterbuchs | 85 Technik-Hinweise, 101 Rezepttexte, 24 in Mobility und Aufwärmen, 11 in „Begriffe erklärt“, 6 in `cues-ru.js`, 2 in der Wissensbasis, je 1 auf zwei HTML-Seiten und in der Lebensmittelliste |

Dazu:

- Teil 1 hat alle Hinweise in `P8_N` (1.803, jetzt 1.804), die Texte aller 32 neuen und 18 älteren Pläne, `library.js`, `covers.js`, `data.js` und alle übrigen sichtbaren Texte in `www/` gelesen. Die `desc` der 32 Pläne ist je genau ein Satz mit Wochen, Tagen pro Woche und Minuten. Am Endstand per Skript geprüft: 32 von 32, die längste `desc` hat 260 Zeichen, der längste `tag` 127.
- Teil 2 hat alle 9.362 verwendeten Einträge in Deutsch, Englisch und Russisch nebeneinander gelesen. Das Protokoll dazu hat 1.465 Korrekturen (Russisch 1.336, Englisch 129). Es zählt auch Korrekturen an Übersetzungen, die erst in Teil 1 entstanden sind. Deshalb ist die Zahl größer als die Zeile „Bestehende Übersetzung korrigiert“.
- Ein Teil der Korrekturen lief nach einer Regel über alle Texte, nachdem ich die Regel an den gelesenen Texten festgelegt hatte. Das waren: britische Schreibweise im Englischen (10 Texte), typografische Anführungszeichen im Englischen (13), „chilli“ (2), „пульс покоя“ (3), die russischen Übungsnamen nach den Regeln im Glossar (226 Namen), der Abgleich der alten Planschlüssel (45), in der Schlussprüfung „лента“ für das Band und die Schreibweise mit „ё“ in den Rezepten. Jede so geänderte Zeile habe ich danach gelesen.
- `review/GLOSSAR.md` enthält die Begriffe in Deutsch, Englisch und Russisch. Bei Widersprüchen gilt dein Nachschlagewerk, das Glossar ist daran angepasst.

## 2. Die 40 wichtigsten Vorher/Nachher

Jede Zeile ist gegen `main` und den Endstand geprüft. Lange Texte stehen ganz da, damit du sie vergleichen kannst.

| Nr. | Sprache | Wo | Vorher | Nachher | Warum |
|---|---|---|---|---|---|
| 1 | DE | Plan, Für wen | Für technisch versierte Mehrkämpfer mit Zeit für Doppeltage. | Für dich, wenn du die Technik im Gewichtheben beherrschst, Kraft und Ausdauer zusammen trainierst und Zeit für zwei Einheiten am Tag hast. | Nominalkette, „Doppeltage“ nicht erklärt |
| 2 | DE | Plan, Aufbau | Vier Wiederholungsbereiche in drei aufeinanderfolgenden Wellen. | Jede Woche weniger Wiederholungen und mehr Gewicht: meist von 12–15 runter auf 3–5. Nach vier Wochen geht es von vorn los. | sagte nicht, was man tut; gegen die Plandaten geprüft |
| 3 | DE | Plan, Voraussetzungen | Mindestens 2 Jahre regelmäßiges Krafttraining. Sichere Grundübungen und zuverlässige Einschätzung der Reserve. | Du trainierst seit mindestens 2 Jahren regelmäßig Kraft. Du beherrschst die Grundübungen sicher und kannst gut einschätzen, wie viele Wiederholungen du noch schaffen würdest. | Sätze ohne Verb, „Reserve“ nicht erklärt |
| 4 | DE | Plan, Lauftext | Laufen 5-10 min Tempo aufbauen / Laufen 30 min 90 %, größte Distanz erfassen / Laufen 5-10 min erholen. | Lauf dich 5–10 min ein und steigere das Tempo. Dann 30 min bei 90 %: Lauf so weit wie möglich und schreib die Strecke auf. Danach 5–10 min locker auslaufen. | Stichworte mit Schrägstrich |
| 5 | DE | Plan, Lauftext | Laufen 90-100 min Tempo für zwei Stunden, Obergrenze nur bei guter Verfassung RPE 6. | Lauf 90–100 min in einem Tempo, das du zwei Stunden halten könntest, RPE 6. Die 100 min läufst du nur, wenn du dich gut fühlst. | nicht beim ersten Lesen verständlich |
| 6 | DE | Hinweis im Plan | EMOM, bis 85 %. | Starte zu jeder vollen Minute einen Satz (EMOM). Steigere bis 85 %. | Begriff beim ersten Vorkommen erklärt |
| 7 | DE | Hinweis im Plan | 4040+3030+2020. | Drei Tempi nacheinander: erst 4 s ablassen und 4 s heben, dann je 3 s, dann je 2 s (4040+3030+2020). | Tempo nach der Regel aus dem Auftrag ausgeschrieben |
| 8 | DE | Hinweis im Plan | Bei 4 RIR stoppen. | Hör auf, wenn du noch 4 Wiederholungen schaffen würdest (4 RIR). | RIR im Satz erklärt |
| 9 | DE | Hinweis im Plan | Seiten getrennt. | Erst alle Wiederholungen auf einer Seite, dann die andere. | mehrdeutig |
| 10 | DE | Hinweis im Plan | Zusatzlast für 12–15RM im freien 20-Minuten-Wechsel. | Nimm ein Zusatzgewicht, mit dem du 12–15 Wiederholungen schaffst. Du wechselst 20 Minuten lang mit der anderen Übung ab, die Rundenzahl ist frei. | Nominalkette |
| 11 | DE | Hinweis im Plan | Unter Parallelhöhe. | Box so niedrig, dass die Oberschenkel unter die Waagerechte kommen. | sagte nicht, was unter die Waagerechte soll |
| 12 | DE | Hinweis im Plan | Wettkampfpause. | Mit Pause auf der Brust wie im Wettkampf. | Fachwort ohne Erklärung |
| 13 | DE | Hinweis, älterer Plan | 5 @ 65 %, 75 %, 85 % TM. | 3 Sätze mit je 5 Wiederholungen: mit 65 %, 75 % und 85 % deines Trainingsmaximums (90 % deines Maximums). | Kürzel „@“ und „TM“ ausgeschrieben, Zahlen gleich |
| 14 | DE | Hinweis, älterer Plan | Pro Arm. Tempo 31X0. | Pro Arm. 3 s ablassen, 1 s halten, so schnell wie möglich heben (Tempo 31X0). | Tempo ausgeschrieben, Zahl bleibt in Klammern |
| 15 | DE | Plan-Kurztext, älterer Plan | 3× Kraft, 1× HIIT, 1× Z2. Schwerpunkt-Muskeln wählst du selbst. | Drei Krafteinheiten, eine HIIT-Einheit und eine lockere Ausdauereinheit in Zone 2 (Z2) pro Woche. Deine Schwerpunkt-Muskeln wählst du selbst. | Z2 erklärt, ganzer Satz |
| 16 | DE | Oberfläche, Kürzung | Hauptübungen und Schwerpunkt bleiben, Zubehör ist gekürzt. | Hauptübungen und Schwerpunkt bleiben, die Zusatzübungen sind gekürzt. | „Zubehör“ liest man als Ausrüstung |
| 17 | DE | Oberfläche, Belastung | Vorher ist der Quotient verzerrt | Vorher ist das Verhältnis verzerrt | einfacheres Wort |
| 18 | DE | Coach-Bereich | Gewichte als Startgewichte beim Athleten verbuchen | Gewichte als Startgewichte beim Athleten eintragen | Buchhaltungswort |
| 19 | DE | Oberfläche, Energie | Nach dem Training bleibt wenig Energie. Das kann Hormone, Erholung und Leistung bremsen. Iss an Trainingstagen mehr oder plane langsamer ab. | Nach dem Training bleibt wenig Energie. Das kann Hormone, Erholung und Leistung bremsen. Iss an Trainingstagen mehr oder nimm langsamer ab. | „abplanen“ gibt es nicht |
| 20 | DE | Fazit nach dem Training | Neuer Bestwert bei {e}. | Neuer PR bei {e}. | Tabelle „Festgelegt von Orzu“: PR |
| 21 | DE | Übungsname | Banded Leg Curl | Beinbeuger mit Band | Tabelle „Festgelegt von Orzu“: Beinbeuger |
| 22 | DE | Gruppenname im Plan | Versagen | Muskelversagen | Nachschlagewerk: Muskelversagen |
| 23 | RU | Sicherheitstext Schmerzen | Приложение не может оценить, насколько серьёзна боль. Пропусти упражнения, которые её вызывают, или перенеси тренировку. Если боль сильная, появилась недавно или не проходит, обратись к врачу. | Приложение не может оценивать боль. Пропусти затронутые упражнения или перенеси тренировку. Если боль сильная, новая или не проходит, обратись к врачу. | Sicherheitstext wich vom Deutschen ab („betroffene Übungen“, „neu“) |
| 24 | RU | Sicherheitstext Fasten | Таймер пауз в еде тебе не подходит. Соблюдать цели по калориям и белку можно с любым расписанием приёмов пищи. Если есть вопросы, обсуди их с врачом. | В таком случае таймер пауз в еде тебе не подходит. Цели по калориям и белку работают так же и без фиксированного окна. Если есть вопросы, обсуди их с врачом. | die Bedingung „Dann“ fehlte |
| 25 | RU | Fragebogen | {n} вопросов, около 2 минут. | Вопросов: {n}, около 2 минут. | Zahlform bei 2 bis 4 war falsch |
| 26 | RU | Auswahlfeld Schuh | без обуви | обувь не выбрана | „без обуви“ heißt barfuß |
| 27 | RU | Summe einer Mahlzeit | Все | Всего | „Все 540 ккал“ war falsch |
| 28 | RU | Plan, Titel | Жим лёжа и комплекс с гантелями | Жим лёжа и комплекс со штангой | Sinnfehler: Der Komplex nutzt die Langhantel |
| 29 | RU | Hinweis im Plan | 1–2 разминочных подхода на грифе. | 1–2 разминочных подхода со штангой. | „на грифе“ hieß „auf der Stange“ |
| 30 | RU | Hinweis im Plan | Отдых 2–3 мин. | Отдых 120–180 с. | Zahl wie im Deutschen |
| 31 | RU | Konto, Wiederherstellungscode | С этим кодом можно сбросить забытый пароль. Код показывается один раз. | С этим кодом ты самостоятельно сбросишь пароль, если его забудешь. Код показывается только в этот раз. | „selbst“ und „nur dieses eine Mal“ fehlten |
| 32 | RU | Ernährung, Fettanteil | Рекомендуемая доля жиров — 20–35 %. Ниже 20 % у мужчин может снижаться тестостерон, поэтому приложение не задаёт меньшую долю. Долю жиров можно увеличить, и приложение пересчитает углеводы. | Рекомендуется 20–35 %. Ниже 20 % у мужчин может снижаться тестостерон, поэтому приложение никогда не задаёт меньше 20 %. Больше жиров можно всегда, углеводы подстроятся. | die zweite Zahl „20 %“ fehlte |
| 33 | RU | Aufzeichnung | Записать | Записать сейчас | ohne „сейчас“ heißt es auch „nachtragen“ |
| 34 | RU | Plan, Kurztext | Для тех, кто уже имеет опыт и может тренироваться 6 дней в неделю, чтобы одновременно набирать мышцы и становиться сильнее в базовых упражнениях. | Для спортсменов среднего уровня, которые тренируются 6 дней в неделю и хотят одновременно набирать мышцы и становиться сильнее в базовых упражнениях. | Nachschlagewerk: Fortgeschrittene = средний уровень |
| 35 | RU | Technik-Hinweis | После хорошей разминки, полный отдых между | Сначала хорошо разомнись, отдыхай полностью | der Satz brach mitten ab |
| 36 | RU | Rezept | Добавь шпинат с черри и прогрей 2 минуты. | Добавь шпинат с черри и коротко прогрей, пока шпинат не осядет. | Zeitangabe stand nicht im Deutschen |
| 37 | RU | Begriffe erklärt, RIR | Сколько повторений ты ещё мог бы сделать. | Сколько повторений у тебя ещё оставалось в запасе. | männliche Form |
| 38 | EN | Coach, leere Liste | Load your athletes and send invites. | Add your athletes and send invites. | „Load your athletes“ ergab keinen Sinn |
| 39 | EN | Sicherheitstext Schmerzen | This applies mainly to the injured area. Follow the pain traffic light: 0–3 out of 10 is fine, 4–5 hold progression, 6 or more stop. | This applies mainly to the affected area. Follow the pain traffic light: 0–3 out of 10 is fine, 4–5 hold progression, 6 or more stop. | „betroffen“ ist nicht „verletzt“ |
| 40 | EN | Intervalle, Feldname | Reps | Count | das Feld zählt Intervalle, nicht Wiederholungen |

## 3. Unübersetzte Stellen (Teil 3)

Behoben:

- Gruppen-Bezeichnungen der Übungen („Paar“, „Runde 1“, „Zirkel“) erschienen in Englisch und Russisch auf Deutsch. Die Daten bleiben gleich, die Anzeige läuft jetzt über das Wörterbuch. Wörter, die als Gruppe etwas anderes bedeuten als sonst in der App („Schwer“, „Sandsack“, „Runde“, „Abschluss“, „Zubehör“, „Zeit“), stehen unter „Gruppe: …“ im Wörterbuch.
- Einheiten im Russischen („min“, „kcal“, „kg“, „km“, „cm“, „kJ“, „km/h“, „Wo.“) standen an 30 Stellen fest im Code, verteilt auf 17 Dateien.
- Die Spaltenköpfe der drei CSV-Dateien im Trainer-Export waren fest deutsch.
- Einzelne feste Texte: „Strg K“, Sitzungstitel beim Verschieben, „Strain“, eine Fehlermeldung.
- Statische Seiten: `datenquellen.html` hat einen russischen Abschnitt, `avv.html` eine russische Kurzfassung, die Platzhalter in `privacypolicy.html` und `konto-loeschen.html` stehen in der jeweiligen Sprache.
- Android: `values-en/strings.xml` und `values-ru/strings.xml` für den Namen des Benachrichtigungskanals.
- 57 neue Wörterbucheinträge je Sprache.

Neuer Test `tests/untranslated.cjs`: Er prüft, dass jeder feste Text in `$t()`, `$tf()` und `$tp()` in beiden Wörterbüchern steht, und klickt sich in Englisch und Russisch durch alle Ansichten, alle Plan-Seiten und die Einheiten aller 32 neuen Pläne. Auf dem Stand davor schlägt er fehl (Englisch 23 deutsche Reste in 8.084 Texten, Russisch 49 in 8.149).

Nur gemeldet, siehe `review/KLAERUNG.md` (K27 bis K31): die Wissensbasis und die Varianten-Beschreibungen gibt es nur auf Deutsch, zwei feste Texte im Android-Code, Namen der Einheiten im Plan-Editor.

## 4. Fehler im Code (Teil 4)

Alle Funde mit Beleg, die Stufe der Prüfung je Datei und die Liste der nicht vollständig gelesenen Dateien stehen in `review/CODE-STAND.md`. Die Datei liegt nur im Zweig `review/4-code`.

### Behoben, je mit eigenem Commit und Test

Die Einstufung ist meine Einschätzung.

| Schwere | Fehler | Commit |
|---|---|---|
| Hoch | CSV-Import: 57 Übungen kamen im Deutschen bei einer anderen Übung an, in Englisch und Russisch je 4. Im Russischen wurden deutsche und englische Namen gar nicht erkannt. | `04a50b9` |
| Mittel | Hauptübung ohne Ziel-RPE: Die App rechnete mit RPE 0 und zeigte einen falschen Gewichtsvorschlag (`springloaded`, Woche 1 bis 3). | `45717ba` |
| Mittel | Der russische Zahlformen-Umbau änderte richtige Texte („в течение 2 часов“ wurde zu „2 часа“). | `a9697b8` |
| Mittel | Fazit bei Wiederholungslisten: Wer bei „20/15/12“ nur 12/12/12 schaffte, las „Nächstes Mal mehr Gewicht“. | `c8dc83c` |
| Mittel | Coach-Export: Ein Satz um 00:30 Uhr stand am Vortag, weil das Datum in UTC gerechnet wurde. | `5a5a2fc` |
| Mittel | Der Geräte-Filter der Kurzprogramme zeigte „Laufband“ statt „Widerstandsband“. | `ba5acf7` |
| Niedrig | Mittelwerte wie 419,6 Minuten erschienen als „6:60 h“. | `bf42f15` |
| Niedrig | 60 Eingabefelder der Körpermaße hatten keinen Namen für Screenreader. | `d6a8cec` |
| Niedrig | CSV-Import: Die Meldung zählte auch Sätze aus übersprungenen Trainings. | `4fdd3da` |

Jeder neue Test schlägt auf dem Stand vor der Korrektur fehl. Acht der neun Tests stehen in `tests/review4.cjs`, einer in `tests/csvnames.cjs`.

### Nur gemeldet

| Schwere | Anzahl | Worum es geht |
|---|---|---|
| Hoch | 1 | Abmelden mit „Daten auf diesem Gerät löschen“ löscht auch Änderungen, die noch nicht in der Cloud sind, wenn der letzte Abgleich fehlschlägt (H1). |
| Mittel | 6 | Eigene Steigerungsregel bei Wiederholungslisten (M1), CSV-Import mit Gerät in Klammern (M2), `schema.sql` älter als die Migrationen (M3), Kontenliste in `hb-admin` endet bei 1.000 (M4), `food-ai` zählt den Versuch vor dem Aufruf (M5), kurzes Fenster beim Abgleich zweier Geräte (M6). |
| Niedrig | 15 | Kleinere Punkte zu Texten aus dem Code, Bedienhilfen, doppeltem Code und Tests (N1 bis N15). |

Das sind größere Umbauten, Verhaltensänderungen oder Punkte rund um Datenbank und Anmeldung. Hier ist nichts geändert.

## 5. Prüfung mit dem Nachschlagewerk

Geprüft nach dem Abschnitt „Prüfauftrag für das andere Modell“. Jede Änderung steht mit Stelle, altem Text, neuem Text und Regel in `review/NACHSCHLAGEWERK-LISTE.md` (510 Einträge: Deutsch 136, Russisch 364, Englisch 10). Die Liste liegt in den Zweigen `review/2-uebersetzung` und `review/4-code`.

- Die Tabelle „Festgelegt von Orzu“ ist im Deutschen überall umgesetzt: Superset, Romanian Deadlift, PR, Beinstrecker, Beinbeuger, Klimmzug. „Einsteiger“ und „Po“ sind geblieben. „Top-Set“ und „Back-off“ bleiben englisch.
- Russisch: Deload ist „разгрузка“, Split Squat „сплит-приседания“, 1RM „1ПМ“, Dropset „дроп-сет“, PR „личный рекорд“, „Fortgeschrittene“ sind „средний уровень“.
- Für die Schlussprüfung habe ich alle russischen Texte außerhalb des Wörterbuchs Zeile für Zeile gelesen: 2.127 Technik-Hinweise, 76 Einträge in `cues-ru.js`, „Begriffe erklärt“, Mobility, Aufwärmen, die Lebensmittelnamen, die vier HTML-Seiten und alle 355 Rezepte.
- Übungsnamen: Pläne und Trainingsprotokolle speichern IDs, keine Namen. Nur der CSV-Import arbeitet mit Namen. Er erkennt alte deutsche Namen weiter, weil die alten Schlüssel im Wörterbuch bleiben (`tests/csvnames.cjs`).
- Begriffe, die das Nachschlagewerk offen lässt (🟡, ⚪), sind nicht geändert und stehen in `review/KLAERUNG.md` (K57 bis K73).
- Das Nachschlagewerk liegt nicht im Repo.

## 6. Tests

Gelaufen auf dem Endstand jedes Zweigs: `tests/rules_check.py`, `tests/globals_check.mjs` und jede `tests/*.cjs` außer `dpsim.cjs`, je mit `de`, `en` und `ru`. Das Netz ist in allen Tests gesperrt, wie in den vorhandenen Tests. Keine Datenbank, keine Edge Function und kein Konto wurden angesprochen.

| Zweig | Stand | Läufe bestanden | Läufe mit Prüfzahl | Prüfungen zusammen |
|---|---|---|---|---|
| `review/1-deutsch` | `f1a74df` | 170 von 170 | 165 | 4.496 |
| `review/3-unuebersetzt` | `7e3523b` | 173 von 173 | 168 | 4.599 |
| `review/2-uebersetzung` | `f3a75a8` | 173 von 173 | 168 | 4.599 |
| `review/4-code` | `49d569b` | 176 von 176 | 171 | 4.666 |

Kein Lauf ist fehlgeschlagen, zusammen 692 von 692. „Stand“ ist der getestete Commit. Danach kamen auf jedem Zweig nur noch Dateien in `review/` dazu. Fünf Läufe je Zweig melden keine Prüfzahl: `rules_check.py`, `globals_check.mjs` und `smoke.cjs` in drei Sprachen.

Einzelne Ergebnisse auf `review/4-code`:

- `rules_check.py`: 44 Regeln geprüft, 0 Fehler
- `globals_check.mjs`: 141 Dateien, 2395 globale Namen, 288 Filter, 49 Alias-Wrapper, 0 Fehler
- `smoke.cjs`: Smoke-Test ok: 159 Ansichten in 3 Sprachen ohne Fehler
- `plans8.cjs`: 586, 587, 587 Prüfungen (de, en, ru)
- `untranslated.cjs`: 9, 47, 47 Prüfungen
- `review4.cjs`: 12, 12, 14 Prüfungen
- `csvnames.cjs`: 20, 20, 20 Prüfungen

Zum Vergleich `main` (hb-v211) zu Beginn: 165 von 165 Läufen bestanden, 162 mit Prüfzahl, zusammen 4.465 Prüfungen. Die zusätzlichen Läufe kommen von den neuen Tests `csvnames.cjs` (ab Zweig 1), `untranslated.cjs` (ab Zweig 3) und `review4.cjs` (Zweig 4). Außerdem lief `smoke.cjs` damals einmal für alle drei Sprachen, jetzt je Sprache. Die Tests, die es schon auf `main` gab, melden auf jedem Zweig dieselbe Prüfzahl wie dort. Einer davon ist angepasst: `gaps4.cjs` erwartet die Kilometer-Angabe seit Teil 3 als „km“ oder «км».

Zusätzlich nach jedem Paket: `node --check` für jede geänderte Datei und ein Vergleich der Trainingsdaten mit `main`. Endstand: die 18 älteren Pläne unverändert (64.059 Zeichen Trainingsdaten). In `plans8.js` weichen nur Texte ab, dazu zwei Dinge: der Gruppenname „Muskelversagen“ an 3 Stellen und ein angehängter Hinweis in `P8_N` (Nr. 1803). Der Text „Tempo 3–1–1.“ stand bei zwei Plänen, die das Tempo verschieden lesen. Ein Plan zeigt jetzt den alten Text aus dem neuen Eintrag (K22).

Die CI läuft nur bei einem Push auf `main` oder `dev` und ist deshalb für diese Zweige nicht gelaufen.

## 7. Nicht geprüft und warum

Texte:

- Die russische Wissensbasis `evidence-ru.json` (rund 300.000 Zeichen) und die deutsche Wissensbasis (`evidence.json`, `wissen-de.json`) sind nicht vollständig gelesen, nur nach Begriffen durchsucht. Das Nachschlagewerk verlangt dort nur Begriffe und grobe Fehler.
- Die englischen Technik-Hinweise in `cues.js` und die englischen Rezepte sind nicht Zeile für Zeile gelesen. Geprüft ist der Zahlenabgleich aller 355 Rezepte gegen das Deutsche, danach 0 Abweichungen. Der Auftrag für die Schlussprüfung nennt Deutsch und Russisch.
- `docs/PLAY_STORE.md` und andere Texte außerhalb von `www/` und den Android-Ressourcen.
- Die Rechtstexte sind sprachlich nicht umgeschrieben. Dort stehen noch Platzhalter (K28), der AV-Vertrag ist ein Entwurf (K27).

Code, Einzelheiten in `review/CODE-STAND.md`:

- Rund 125 Dateien in `www/` sind nur über Mustersuche und Läufe im Browser geprüft, nicht Zeile für Zeile. Gelesen wurde zuerst, was der Auftrag nennt: Abgleich und Speicher, Service Worker, Import und Export, die Planlogik.
- Android-Build, Benachrichtigungen, Health Connect und GPS sind nicht auf einem Gerät gelaufen, nur gelesen.
- Datenbank und Edge Functions sind nur gelesen, nicht ausgeführt. Der Auftrag schließt Tests gegen die echte Datenbank aus.
- Fremdbibliotheken in `www/vendor/`.

## 8. Offen

`review/KLAERUNG.md` hat 72 Punkte, jeder mit Vorschlag. Die wichtigsten:

- K1: Die Wörterbücher gelten laut Kopfzeile als automatisch erzeugt. Im Repo gibt es keinen Erzeuger. Bitte vor dem Mergen klären, sonst überschreibt ein späterer Lauf diese Arbeit.
- K17 bis K26: Kurzhinweise in den neuen Plänen, die ohne die Vorlage nicht zu deuten sind. Sie stehen unverändert im Plan.
- K20: vier Hinweise, die wie Arbeitsnotizen klingen und die Nutzer sehen.
- K39 bis K44 und K74: Stellen, an denen Text und Plandaten verschiedene Zahlen nennen.
- K64: Die Sicherheitsfrage zum Fasten fragt im Deutschen nach „Verhütung“, in Englisch und Russisch nach „hormoneller Verhütung“.
- K57 bis K61: englische Übungsnamen, die über deine Tabelle hinausgehen.
