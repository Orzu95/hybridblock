# Code-Durchsicht (Teil 4): Stand

Stand: 29.12.2026. Branch `review/4-code`, baut auf `review/2-uebersetzung` auf. `VERSION` in `www/sw.js`: hb-v215.

Zu Sicherheit steht in dieser Datei nichts. Das läuft getrennt und privat.

## So wurde geprüft

Es gibt drei Stufen. Bei jedem Paket steht, welche gilt.

- **gelesen**: Zeile für Zeile gelesen.
- **Suche**: Mustersuche über die Datei, siehe Liste unten.
- **Lauf**: im Browser ausgeführt, Netz gesperrt wie in den vorhandenen Tests.

Nur „gelesen“ ist eine vollständige Durchsicht. Der größere Teil von `www/` ist nur über Suche und Lauf geprüft. Welche Dateien das sind, steht im Abschnitt „Nicht vollständig geprüft“.

## Pakete

| Paket | Dateien | Stufe |
|---|---|---|
| 1 | `www/sw.js`, `www/hooks.js`, `www/i18n.js`, `www/csvio.js`, `www/storage.js` | gelesen |
| 2 | `www/app.js` Zeilen 150–930 (Datum, Format, Planlogik mit `itemOn`, `scaleItem`, `repList`, `planSuggestion`, `setSuggestion`, freie Ausdauerwochen), `www/plans8.js` (Code), `www/syncmerge.js`, `www/wbmerge.js` | gelesen |
| 3 | `www/cloud.js` Zeilen 1–400 (Anmeldung, Abgleich), `www/fazit.js` Zeilen 1–78, `www/gaps2.js` Zeilen 36–84, `www/coachexp.js` Zeilen 1–60, `www/pace.js` Zeilen 1–150 | gelesen (nur diese Zeilen) |
| 4 | `supabase/schema.sql`, Migrationen `20261115_coach_pro`, `20261129_challenges_board`, `20261129_state_history`, `20261130_review_fixes` | gelesen |
| 5 | Migrationen `20261212_challenges_rls`, `20261212b_leave_coach_guard`, `20261212c_coach_auto2`, `20261212d_athlete_notes_cat`, `supabase/tests/rls_check.sql` | gelesen |
| 6 | Edge Functions `hb-auth`, `hb-admin`, `food-ai`, `food-search`, `hook-relay` | gelesen |
| 7 | Edge Function `push-send`, `.github/workflows/build.yml`, `android/app/src/main/AndroidManifest.xml`, `capacitor.config.json`, `android/app/build.gradle` mit `android/variables.gradle` | gelesen |
| 8 | `MainActivity.java`, `HbHealthPlugin.kt`, `HbWorkoutPlugin.kt`, `res/xml/file_paths.xml` | gelesen |
| 9 | `tests/smoke.cjs`, `tests/csvnames.cjs` gelesen. Alle 59 `tests/*.cjs`: Suche nach Netzsperre und Sprachparameter | gelesen, Suche |
| 10 | alle übrigen `www/*.js` (rund 125 Dateien) und der Rest von `app.js` und `cloud.js` | Suche, Lauf |

Die 11 Migrationen vor dem 13.11.2026 sind nicht einzeln gelesen. Ihr Ergebnis steht in `schema.sql`.

## Suchen und Läufe über den ganzen Code

Suche über alle `www/*.js` (ohne Wörterbücher und reine Datendateien):

- `JSON.parse` außerhalb von `try`: 37 Aufrufe, 2 außerhalb. `app.js:48` (`loadState`): alle drei Aufrufer fangen den Fehler ab. `coach.js:833`: liest nur selbst erzeugte Zeichenketten.
- Zeitgeber: 19 × `setInterval`. Elf starten einmal beim Laden. Acht hängen an einem Griff und werden vor dem Neustart oder beim Stoppen gelöscht.
- Datum über `toISOString()`: 1 Stelle (`coachexp.js`), behoben.
- Dateiliste des Service Workers gegen die Dateien auf der Platte und gegen `index.html`.

Läufe im Browser:

- alle 51 Pläne, jede Woche, jede Einheit: kein Absturz, keine doppelten Plätze, keine fehlende Übung, kein `NaN`.
- die 32 neuen Pläne aus `plans8.js`: 4.674 Übungszeilen. Die Wochen jeder Zeile ergeben die Planlänge. Alle Verweise auf Satzvorgaben, Hinweise und Übungen stimmen. Die Wochenlisten der Ausdauereinheiten sind so lang wie der Plan.
- alle Ansichten aus dem Smoke-Test in jeder Stufe und im Coach-Bereich, in DE, EN und RU: doppelte IDs, Bedienelemente ohne Namen, Texte mit `undefined` oder `NaN`, Einträge im Fehlerprotokoll.
- der russische Zahlformen-Umbau aus `i18n.js` gegen alle russischen Texte.
- CSV-Export und Wiedereinlesen für alle 1.027 Übungen in DE, EN und RU.
- Stand mit rund drei Jahren Daten (867 KB): Speichern 10–14 ms, Ansichten 2–13 ms.
- 300 Ansichtswechsel hintereinander: Speicher, Zahl der Stilblöcke und Zahl der Elemente bleiben gleich.

## Behoben

Neun Fehler, jeder mit eigenem Commit und Test. Jeder neue Test schlägt auf dem Stand vor der Korrektur fehl.

| Nr. | Commit | Datei | Fehler | Test |
|---|---|---|---|---|
| 1 | `bf42f15` | `www/app.js` (`fmtMin`) | Mittelwerte wie 419,6 Minuten erschienen als „6:60 h“. | `tests/review4.cjs` |
| 2 | `45717ba` | `www/app.js` (`planSuggestion`, `setSuggestion`) | Hauptübung ohne Ziel-RPE: Die App rechnete mit RPE 0 und zeigte „82,5 kg × 5 bei RPE –“. Betroffen: `springloaded`, Wochen 1–3. | `tests/review4.cjs` |
| 3 | `a9697b8` | `www/i18n.js`, `www/lang-ru.js` | Der russische Zahlformen-Umbau änderte richtige Texte: „в течение 2 часов“ wurde zu „2 часа“, „13 ноября 2026 года“ zu „2026 лет“. | `tests/review4.cjs` |
| 4 | `d6a8cec` | `www/app.js` (`viewMehr`) | 60 Eingabefelder der Körpermaße hatten keinen Namen für Screenreader. | `tests/review4.cjs` |
| 5 | `ba5acf7` | `www/ondemand.js` | Der Geräte-Filter der Kurzprogramme zeigte „Laufband“ (EN „Tread“) statt „Widerstandsband“. | `tests/review4.cjs` |
| 6 | `04a50b9` | `www/csvio.js` | CSV-Import: 57 Übungen kamen in DE bei einer anderen Übung an, in EN und RU je 4. Beispiel: „Romanian Deadlift (KH)“ landete bei der Langhantel-Variante. Im Russischen wurden deutsche und englische Namen gar nicht erkannt. | `tests/csvnames.cjs` |
| 7 | `4fdd3da` | `www/csvio.js` | CSV-Import: Die Meldung zählte auch Sätze aus Trainings, die schon vorhanden waren und übersprungen wurden. | `tests/review4.cjs` |
| 8 | `5a5a2fc` | `www/coachexp.js` | Coach-Export: Ein Satz um 00:30 Uhr stand am Vortag, weil das Datum in UTC gerechnet wurde. | `tests/review4.cjs` |
| 9 | `c8dc83c` | `www/fazit.js` | Fazit bei Wiederholungslisten: Wer bei „20/15/12“ nur 12/12/12 schaffte, las „Nächstes Mal mehr Gewicht“. Der Gewichtsvorschlag sagt im selben Fall „halten“. | `tests/review4.cjs` |

## Nur gemeldet

Das sind größere Umbauten, Verhaltensänderungen oder Punkte rund um Datenbank und Anmeldung. Hier ist nichts geändert.

### Hoch

**H1. Abmelden mit „Daten auf diesem Gerät löschen“ löscht auch Änderungen, die noch nicht in der Cloud sind.**
`www/storage.js`, Zeilen 186–204. Vor dem Löschen läuft ein letzter Abgleich. Schlägt er fehl, zum Beispiel ohne Netz, löscht die App trotzdem. Der Dialog sagt: „In der Cloud bleibt alles erhalten und kommt beim nächsten Anmelden zurück.“
Beleg: Lauf mit gesperrtem Netz. Ein neu eingetragenes Gewicht war noch nicht hochgeladen, der Abgleich meldete „Keine Verbindung zum Server.“, danach lief `wipeAll()`.
Vorschlag: Nach dem Abgleich prüfen, ob er geklappt hat. Wenn nicht, nachfragen statt löschen. Das braucht einen neuen Text in drei Sprachen.

### Mittel

**M1. Eigene Steigerungsregel und Wiederholungsliste passen nicht zusammen.**
`www/gaps2.js`, Zeilen 42–84. `pgPlan` rechnet mit `repRange`. Bei einer Liste ist das die kleinste Zahl.
Beleg: Plan `evergreen`, Übung mit „20/15/12“, Regel „linear“ oder „doppelt“, letzte Einheit 12/12/12. Die App schreibt „Letztes Mal alles geschafft, also +2,5 kg“ und schlägt für alle drei Sätze 12 Wiederholungen vor. Ohne eigene Regel bleibt es bei 20/15/12 und „halten“.
Vorschlag: Bei Listen jeden Satz gegen seine eigene Zahl prüfen und die Liste als Ziel behalten. Für „dreifach“ (zusätzlicher Satz) muss Orzu entscheiden, welche Zahl der neue Satz bekommt.

**M2. CSV-Import ordnet Namen mit Gerät in Klammern der Grundübung zu.**
`www/csvio.js` (`csvMatch`). Beleg: „Bench Press (Dumbbell)“ und „Bankdrücken (Kurzhantel)“ landen beide bei „Bankdrücken (LH)“. Nur die Schreibweisen der App selbst, etwa „(KH)“, werden seit Fehler 6 richtig erkannt.
Vorschlag: Die üblichen Gerätewörter in Klammern auf die Kürzel der App abbilden, bevor die Grundübung genommen wird.

**M3. `supabase/schema.sql` ist älter als die Migrationen.**
Der Stand ist vom 13.11.2026. Es fehlen die Tabellen `challenges`, `challenge_members`, `lift_board`, `user_state_hist`, `challenge_join_fails` und die Spalten `coach_cfg`, `audio`, `cat`, `pin`. Wer nur aus `schema.sql` aufsetzt, bekommt nicht die Datenbank, die die App erwartet.
Vorschlag: Stand neu erzeugen oder im Kopf der Datei auf die späteren Migrationen hinweisen.

**M4. `hb-admin`, Aktion `users`, liest höchstens 1.000 Konten.**
`supabase/functions/hb-admin/index.ts:138`. Ab dem 1.001. Konto fehlen letzte Anmeldung und Sperrstatus in der Liste.
Vorschlag: seitenweise lesen.

**M5. `food-ai` zählt den Versuch vor dem KI-Aufruf.**
Schlägt der Aufruf fehl, ist der Versuch des Tages trotzdem verbraucht. Außerdem meldet die Funktion jede Ausnahme als `ai_timeout` (`index.ts:297`). Die App kann den echten Grund so nicht unterscheiden.

**M6. Abgleich: kurzes Fenster zwischen Prüfen und Hochladen.**
`www/cloud.js`, Zeilen 188–203. Lädt ein zweites Gerät genau zwischen dem Prüfen und dem Hochladen hoch, überschreibt der Upload dessen Stand. Das zweite Gerät bringt seine Einträge beim nächsten Abgleich wieder ein. Verloren geht nur etwas, wenn es vorher gelöscht wird.
Vorschlag: Beim Hochladen `updated_at` als Bedingung mitgeben.

### Niedrig

- **N1.** `www/app.js` (`planSuggestion`): Nach einer geschafften Liste „20/15/12“ steht im Vorschlag „+2,5, zurück auf 12 Wdh.“. Das Ziel bleibt aber 20/15/12. Der Text nennt nur die kleinste Zahl.
- **N2.** `www/app.js` (`setSuggestion`): Bei Listen bekommt nur der Satz mit der kleinsten Zahl einen Gewichtsvorschlag. Die Anpassung während der Einheit greift bei Listen außerhalb der Hauptübung nicht. Das wirkt gewollt, steht aber nirgends.
- **N3.** `www/icons.js`, Zeilen 27 und 61: Vier Symbole tragen eine feste ID in der SVG-Maske. Steht ein Symbol zweimal auf einer Seite, gibt es die ID doppelt. Beleg: `#essen` mit zwei Suchsymbolen.
- **N4.** `www/evidence.js:248`: Das Suchfeld `#ev-q` hat nur einen Platzhalter, keinen Namen für Screenreader.
- **N5.** `www/acticons.js:59`: Screenreader lesen bei den Sportart-Symbolen die Kürzel vor, zum Beispiel „Geh“, „NW“ oder „Band“. Vorschlag: den vollen Namen nehmen und das Symbol verstecken, wo der Name ohnehin daneben steht.
- **N6.** `www/hooks.js:63` (`hbRep`): Der neue Text geht als Ersetzungsmuster in `replace`. Zeichenfolgen wie `$&` würden umgedeutet. Die sechs Aufrufer setzen heute nur festen App-Text ein.
- **N7.** `purgeUser` steht zweimal, in `hb-auth` und in `hb-admin`. Wer eine Stelle ändert, muss an die andere denken.
- **N8.** `food-search`: Auch Fehlerantworten tragen `Cache-Control: public, max-age=3600`. Die App fragt per POST, deshalb hat es heute keine Wirkung.
- **N9.** `www/fazit.js:42`: Die Übung zu einem Bestwert wird über den angezeigten Namen gesucht. Das klappt, solange Namen eindeutig sind. Stand heute: 0 doppelte Namen bei 1.027 Übungen in DE, EN und RU.
- **N10.** Wörterbuch: Mehrere deutsche Texte dienen als Schlüssel für zwei Bedeutungen, zum Beispiel „Privat“, „Kurs“, „Gesamt“, „Anzahl“, „Standard“, „Zuletzt“, „Tempo“, „Leicht“. Fehler 5 war ein solcher Fall. Vorschlag: eigene Schlüssel mit Zusatz, wie bei „Gruppe: …“.
- **N11.** Zusammengesetzte Sätze lassen sich nicht sauber übersetzen: `app.js:1586`, `app.js:2134`, `app.js:2149`, `symp.js:205`, `superset.js:421`.
- **N12.** 23 technische Zeichenketten laufen durch `$t()`, zum Beispiel `app.js:6448`. Das schadet nicht, füllt aber die Liste der unübersetzten Texte.
- **N13.** Erzeugter Hinweis bei einem einzelnen Zeitsatz: „1 × 20 s, dazwischen 10 s Pause.“ Bei einem Satz gibt es kein Dazwischen.
- **N14.** Tests: `tests/wissen2.cjs:74` wartet fest 250 ms und schlägt gelegentlich fehl. `tests/flows.cjs` läuft immer auf Deutsch, auch mit `en` oder `ru`. `tests/rules_check.py` meldet selbst: „Zahlenwert ohne Bereichsprüfung: monotony, hrv_leg, tdee_adapt, kcal_floor“.
- **N15.** Auf `main` stehen 366 Schlüssel in den Wörterbüchern, die der Code nicht mehr verwendet.

Auffälligkeiten in den Plandaten stehen in `review/KLAERUNG.md`. Dort ist nichts geändert, weil Trainingsinhalte nicht angefasst werden.

## Geprüft, kein Fehler gefunden

- Service Worker: 291 Einträge in der Dateiliste, keiner doppelt, keiner fehlt auf der Platte. Jede Datei aus `index.html` steht in der Liste. Bewusst nicht in der Liste: `build.json`, `push.json` und die Lizenztexte.
- Freie Ausdauerwochen mit `off` und Krafteinheiten ohne Übung in einer Woche: Die App zeigt „entfällt diese Woche“ und zählt die Einheit nicht als offen.
- Sicherung einlesen bei angemeldetem Konto: Geänderte Einträge bekommen einen neuen Zeitstempel und setzen sich beim nächsten Abgleich durch.
- Uhr-Einheit und App-Einheit zusammenführen: Die Uhr-Daten bleiben vollständig erhalten, „Uhr-Daten trennen“ stellt den Eintrag wieder her.
- Abnehmtempo (`pace.js`): Stufen, Deckel und Warnschwellen passen zu den Texten.
- Tests: 58 von 59 `.cjs` sperren die Cloud-Adresse. `tests/untranslated.cjs` sperrt alles außer `localhost`. Kein Test spricht einen fremden Dienst an.
- Native Teile (`HbHealthPlugin.kt`, `HbWorkoutPlugin.kt`): Rechte werden vor dem Schreiben geprüft, Fehler gehen als Ablehnung an die App zurück, Werte außerhalb des Zeitfensters werden verworfen.

## Nicht vollständig geprüft

- **Rund 125 Dateien in `www/`** sind nur über Suche und Lauf geprüft, nicht Zeile für Zeile gelesen. Dazu gehören die größten nach `app.js` und `cloud.js`: `track.js`, `planner.js`, `week.js`, `library.js`, `coach.js`, `results.js`, `dietplan.js`, `learn.js`, `review.js`, `appt.js`. Grund: `www/` hat ohne Wörterbücher rund 60.000 Zeilen. Gelesen wurde zuerst, was der Auftrag nennt: die Änderung hb-v197, Abgleich und Speicher, Service Worker, Import und Export.
- **`app.js` ab Zeile 930 und `cloud.js` ab Zeile 400**: nur einzelne Funktionen gelesen, sonst Suche und Lauf.
- **Die 11 Migrationen vor dem 13.11.2026**: nicht einzeln gelesen, nur ihr Ergebnis in `schema.sql`.
- **57 der 59 Testdateien**: nur auf Netzsperre und Sprachparameter durchsucht.
- **Fremdbibliotheken in `www/vendor/`**: nicht geprüft.
- **Echte Geräte**: Android-Build, Benachrichtigungen, Health Connect und GPS sind nicht ausgeführt, nur gelesen.
- **Datenbank und Edge Functions**: nur gelesen, nicht ausgeführt. Der Auftrag schließt Tests gegen die echte Datenbank aus.
