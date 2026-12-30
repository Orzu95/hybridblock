# Hybridblock

Eigene Trainings- und Ernährungs-App: 12-Wochen-Hybridplan mit Autoregulation, adaptiver Kalorienbedarf, Barcode-Scanner und Zepp-Gesundheitsdaten.

## Zwei Versionen, ein Code

- **Web-App** (`www/`): läuft im Browser und lässt sich auf dem Startbildschirm installieren. Zepp-Daten kommen per Export-Import.
- **Android-App** (`android/`): dieselbe App in einer Capacitor-Hülle. Liest Schritte, Puls, Ruhepuls, Schlaf, Gewicht, VO₂max und Workouts direkt aus Health Connect, wohin Zepp synchronisiert.

## Installieren

- **Android:** [Neueste APK herunterladen](https://github.com/Orzu95/hybridblock/releases/latest/download/Hybridblock.apk) und installieren (einmalig „Installation aus unbekannten Quellen“ für den Browser erlauben).
- **Web:** [orzu95.github.io/hybridblock](https://orzu95.github.io/hybridblock/) öffnen und „Zum Startbildschirm hinzufügen“.

## Bauen

**Automatisch (GitHub):** Jeder Push auf `main` baut die APK und legt sie unter *Releases → latest* ab. Die Web-App landet auf GitHub Pages (einmalig unter *Settings → Pages → Source: GitHub Actions* einschalten).

**Lokal:** Node 22 und Android Studio (JDK 21) installieren, dann:

```
npm ci
npx cap sync android
npx cap open android   # in Android Studio auf Run tippen
```

## Zepp verbinden (Android-App)

1. Health Connect installieren (bei Android 14+ schon dabei).
2. Zepp-App: Profil → Mit Drittanbietern verbinden → Health Connect einschalten.
3. Hybridblock: Einstellungen → Zepp über Health Connect → Verbinden.

## Signaturschlüssel

`android/app/hybridblock.jks.enc` ist der verschlüsselte Signaturschlüssel. Der Build entschlüsselt ihn mit dem Secret `HB_KEYSTORE_PASSWORD`, damit jede Version gleich signiert ist und Updates über die alte App laufen. Ohne Secret entsteht nur ein Probe-Build ohne Release.

## Konten, Coaching und Sprachen

- Backend: Supabase-Projekt `hybridblock` (Tabellen `profiles`, `invites`, `plans`, `user_state` mit Row Level Security, Edge Function `hb-auth` für Einladungscodes und Passwort-Reset).
- Anmeldung per Einladungscode: Der Coach erstellt im Team-Bereich einen Code, der Athlet löst ihn beim ersten Start ein und wählt Benutzername und Passwort.
- Pläne sind Daten (`S.plan`): Vorlage (Hybridblock, Ganzkörper 3×, leer) plus Anpassungen pro Übung. Der Coach bearbeitet sie im Plan-Editor, die App des Athleten holt sie beim Öffnen.
- Sprachen: Deutsch (Quelle), Englisch, Russisch. Alle Anzeige-Texte laufen durch `$t()`, Wörterbücher in `www/lang-en.js` und `www/lang-ru.js`.

## Pläne, Planung und Geräte

- **Einladung mit drei Wegen:** frei dem Athleten überlassen (er wählt Bibliothek, generierten Plan, eigenen Plan oder freies Training), nach fertigem Plan aus der Bibliothek, oder vom Coach erstellen lassen (Fragebogen mit Körperkarte für Beschwerden → Anfrage in `plan_requests` → Coach bekommt eine Benachrichtigung beim nächsten Abruf).
- **Plan-Bibliothek** (`library.js`): 14 Pläne aus freien Quellen (T Nation, jimwendler.com, GZCL, r/Fitness, r/bodyweightfitness, NHS, Helgerud 2007 …) mit Zielgruppe, Voraussetzungen, Evidenz-Bewertung A/B/C, Vor- und Nachteilen. Prozentangaben der Originale sind als RPE umgesetzt. Beschreibungen sind eigene Zusammenfassungen mit Quellenlink.
- **Empfehlung und Generator:** `recommendPlans()` bewertet Pläne nach Ziel, Erfahrung, Tagen, Zeit und Ort; `generatePlan()` baut aus denselben Angaben einen Plan und meidet Übungen, die markierte Beschwerdestellen belasten.
- **Training planen:** einzelne Trainings zusammenstellen, speichern und jederzeit starten, auch ohne festen Plan.
- **Mein Studio:** fehlende Geräte und ausgeschlossene Übungen; betroffene Übungen werden automatisch durch die nächste passende Alternative ersetzt. Bei jeder Übung unter „Varianten“: Alternativen, leichter, schwerer.
- **Planwechsel:** der alte Plan wird archiviert, Verlauf und Vorschläge bleiben erhalten.

## Verbindungen, GPS-Tracking, Datenschutz

- **Verbindungen** (`connect.js`): alle Uhren und Apps über Health Connect. Dropdown „Deine Uhr oder App“ mit Hinweis zum Einschalten, pro Datenart wählbare Quelle (Automatisch bevorzugt die gewählte Uhr), keine Doppelten bei Schlaf, Ruhepuls, Gewicht usw., doppelte Trainings (z. B. Uhr und Strava) werden über die Zeitüberlappung erkannt.
- **Live-Tracking** (`track.js`): über 40 Sportarten (`ACT_TYPES` in `data.js` mit GPS-Flag, Anzeige Pace/km/h/100 m/500 m, MET-Wert). Android: GPS im Vordergrund-Dienst (`@capacitor-community/background-geolocation`), Pulsgurt über Bluetooth (`@capacitor-community/bluetooth-le`, Standard-Profil Heart Rate), Sprachansagen (`@capacitor-community/text-to-speech`), Karte mit Leaflet + MapLibre (Kacheln von OpenFreeMap) und OpenStreetMap, Auto-Pause, Runden, km-Abschnitte, Zielzonen-Warnung, Intervalle aus dem Plan, GPX-Export, Wiederherstellung nach Absturz. Browser: GPS bei eingeschaltetem Bildschirm, Pulsgurt über Web Bluetooth.
- **Health Connect schreiben**: eigenes Kotlin-Plugin `HbHealthPlugin` (Sitzung, Strecke, Distanz, Kalorien, Puls).
- **Datenschutz** (`privacy.js`, `privacypolicy.html`): Einwilligung nach Art. 9 DSGVO vor der ersten Eingabe, Datenschutzerklärung DE/EN, Daten exportieren, lokal löschen, Konto löschen (Edge Function `hb-auth`, Aktion `delete`). Play-Store-Vorlage in `docs/PLAY_STORE.md`.
- **Probe-Builds** laufen auf dem Branch `dev` ohne Release, veröffentlicht wird nur von `main`.

## Frauen: Zyklus und Pläne mit Schwerpunkt Beine und Po

- **Zyklus** (`cycle.js`, nur bei Geschlecht weiblich, eigene Einwilligung): Periode und Beschwerden im Check-in auf „Heute“, starke Beschwerden senken die Bereitschaft und die RPE-Ziele, Hinweis mit Ersatz (lockeres Cardio, Mobility), gelerntes Muster pro Zyklustag ab 2 Zyklen, Prognose der nächsten Periode. Bleibt die Periode über 90 Tage aus (natürlicher Zyklus), Warnhinweis RED-S und kein weiteres Kaloriendefizit. Import aus Health Connect (`HbHealth.readCycle`). Cloud: getrennte Tabelle `private_state`, nur für die Person selbst; der Coach sieht Zyklusdaten nur mit Freigabe.
- **Schwerpunkt Beine und Po**: Generator und Empfehlung lesen `focus` (Standard bei Frauen `lower`). Bleibt Ganzkörper, Gesäß in jeder Einheit zuerst, Arme ohne eigene Sätze. Neue Bibliothekspläne `curves` (nach Strong Curves) und `lowerfb` (eigener Plan, 4× Ganzkörper), neue Übungen für Gesäß und Abduktion.

## Wochen-Check-in

`review.js`: Nach jeder Trainingswoche wertet die App Leistung (e1RM der Hauptübungen, ohne Deload- und Testwochen), Ermüdung (RPE über Ziel, Bereitschaft, Ruhepuls), Belastung (Dauer × RPE gegen die Vorwochen), Umsetzung und Gewichtstrend aus. Daraus entstehen feste Vorschläge mit Begründung und Quelle: +1 Satz für Schwerpunkt-Muskeln, Übung tauschen bei Stillstand, Deload vorziehen oder Volumen senken, Woche auf Erhaltungskalorien, weniger Trainingstage, Hinweise zu Belastung und RPE. Änderungen landen im Plan (`setAdj`, `volAdj`, `phases`, `dietBreak`, Übungstausch) und werden mit Konto hochgeladen. Der Coach sieht den Check-in in der Athletenansicht und kann Vorschläge für den Athleten übernehmen (`plan.revDecisions`). Schwellenwerte sind vorläufig (`REV_EV`) und werden durch die geprüften Wissens-Snippets ersetzt.

## SpoWi-Ansicht

`spowi.js`, Schalter unter Einstellungen (Standard aus). Ohne SpoWi-Ansicht sind Evidenzgrade, Quellen, Evidenz-Check, „Warum?“ und Berechnungshinweise ausgeblendet (Klasse `sw-only`). Mit SpoWi-Ansicht zusätzlich: Kennzahlen im Verlauf (ACWR 7/28 Tage, akute und chronische Last, Monotonie und Strain nach Foster, ln rMSSD mit Variationskoeffizient, Ruhepuls-Basis, Intensitätsverteilung im 3-Zonen-Modell mit Polarisationsindex, beste e1RM und relative Kraft), Messwerte im Wochen-Check-in (e1RM gegen Referenz, RPE-Abweichung, Wochenlast, harte Sätze pro Muskel gegen 10–20), TRIMP nach Banister und Edwards sowie aerobe Entkopplung bei Aktivitäten, harte Sätze und Ø RPE im Abschluss-Fenster.

## Passwort vergessen, Betreiber-Konsole, Essen

- **Wiederherstellungscode**: Bei der Registrierung zeigt die App einmalig einen Code (XXXX-XXXX-XXXX). Damit setzt man unter „Anmelden → Passwort vergessen?“ das Passwort selbst zurück. Gespeichert wird nur ein Hash; nach 5 Fehlversuchen ist das Konto 1 Stunde gesperrt, nach jeder Nutzung gibt es einen neuen Code. Bestehende Konten erzeugen ihren Code unter Einstellungen → „Passwort und Wiederherstellung“, dort lässt sich auch das Passwort ändern.
- **E-Mail-Link (optional)**: Funktion `hb-auth` (Aktionen `set_email`, `forgot_email`, `reset_token`, Link `#reset/<token>`, 1 Stunde gültig). Aktiv erst, wenn in Supabase die Secrets `RESEND_API_KEY` und `MAIL_FROM` (Absender mit bei Resend verifizierter Domain) gesetzt sind; vorher blendet die App das E-Mail-Feld aus.
- **Betreiber-Konsole** (`#ops`, Link in den Einstellungen): nur für Konten in der Tabelle `operators`. Kennzahlen, Kontosuche, Coach- und Nutzereinladungen, Rolle ändern, Coach zuweisen, sperren/entsperren, Einmal-Passwort, Konto löschen. Funktion `hb-admin`; Trainings- und Gesundheitsdaten sind dort bewusst nicht sichtbar. Weitere Betreiber: `insert into operators(user_id) select id from profiles where username = '…';`
- **Essen**: Pro Mahlzeit „⋯“ → alle Einträge löschen (mit Rückgängig), in andere Mahlzeit verschieben, Mahlzeit ausblenden (z. B. Frühstück auslassen; gilt für alle Tage). Unten „Alle Einträge dieses Tages löschen“. Die Lebensmittelsuche läuft über die Funktion `food-search` (Open-Food-Facts-Proxy mit 7-Tage-Cache), weil direkte Browser-Anfragen an Open Food Facts oft an CORS und Ratenlimits scheitern.

## Supersätze, Triple-Sets, Füllsätze

- **In der laufenden Einheit**: Bei jeder Übung „Supersatz“ → Partner wählen (auch eine neue Übung dazunehmen), Ablauf „Im Wechsel“ (Supersatz/Triple-Set/Riesensatz) oder „In der Pause“ (Füllsatz, z. B. Seitheben in den Front-Squat-Pausen), gültig „Nur heute“ oder „Dauerhaft im Plan“. Unten „+ Übung hinzufügen (nur heute)“.
- **Timer**: Im Wechsel springt die App nach jedem Satz zur nächsten Übung, die Pause (längste Pause der Gruppe) startet erst nach der Runde. Beim Füllsatz läuft die Pause der Hauptübung weiter.
- **Plan-Editor, geplante Trainings, freies Training**: zwischen zwei Übungen „+ als Supersatz verbinden“, mehrfach verbinden ergibt Triple-Set oder Riesensatz, Modus umschaltbar.
- Daten: Gruppen-Kennung `sup` und Modus `gm` (`ss`, `fill`, `fa` = Anker) am Plan-Eintrag bzw. als Override; heutige Änderungen in `sess.grp` und `sess.extra`; im freien Training `grp`/`gm` je Übung.

## Wissen (geprüfte Studienlage)

- Unter Einstellungen → Wissen: 321 Aussagen aus 19 Themenblöcken (Training, Ernährung, Steuerung und Erholung, Zielgruppen), jede mit Evidenzgrad A–D, Zahlen, Einschränkungen und Quelle mit Link.
- Suche über Aussage, Unterthema, Schlagworte und Quelle; Filter nach Evidenzgrad.
- „Warum?“ im Wochen-Check-in, der Supersatz-Dialog, die Zyklus-Hinweise und die SpoWi-Kennzahlen verlinken auf die passenden Einträge. In der SpoWi-Ansicht zeigt jeder Eintrag zusätzlich die Praxisregel, Studientyp und Effektgröße.
- Daten: `www/evidence.json` (aus `docs/evidenz/wissensbasis.csv` erzeugt). Alle 265 Quellen wurden gegen Crossref und PubMed geprüft, die Korrekturen stehen in `docs/evidenz/KORREKTUREN.md`. Inhalte bisher nur auf Deutsch.

## Einführung, Fakt des Tages, Lernkarten, Geräte-Erklärung

- Beim ersten Start ein kurzer Rundgang in 8 Schritten (überspringbar, unter Einstellungen → Einführung wiederholbar).
- SpoWi-Fakt des Tages aus der Wissensbasis (Grad A/B, passend zum Ziel): als Karte auf „Heute“, als Pop-up einmal am Tag oder aus.
- Lernkarten unter Wissen: Thema sehen, umdrehen, „Wusste ich“ / „Neu für mich“ (Leitner-System mit 5 Stufen).
- Mein Studio: „?“ neben jedem Gerät öffnet eine Skizze (eigene Zeichnungen), Erklärung, andere Namen und Übungen damit.
- Wasser: eigene Menge in ml oder Tagesmenge setzen.
- Fett: Start-Ziel 25 % der Kalorien oder 0,8 g/kg (der höhere Wert), nie unter 20 % der Kalorien (ERN-109).


## Architektur für Entwickler

**Aufbau.** Die App ist eine Web-App ohne Framework und ohne Build-Schritt. `www/index.html` lädt rund 75 klassische Skripte nacheinander; alle teilen sich einen globalen Namensraum. Capacitor verpackt denselben Ordner als Android-App. Das Backend ist Supabase (Postgres mit Row Level Security, Edge Functions in `supabase/functions/`).

**Ladereihenfolge.** Die Reihenfolge der `<script>`-Tags in `index.html` ist verbindlich:

1. `csp.js`, `i18n.js` (lädt nur das Wörterbuch der gewählten Sprache), `errlog.js`, `hooks.js`
2. Daten und Regeln (`rules.js`, `data.js`, …), dann `app.js` (Zustand `S`, Router, Basisansichten) und `cloud.js` (Konto, Sync, Coach)
3. Funktionsmodule (Training, Ernährung, Coach, Wissen …)
4. `boot.js` als letztes: setzt `HB_READY` und zeichnet zum ersten Mal. Vorher zeichnet `render()` nicht.

Neue Dateien müssen in `index.html` **und** in die `SHELL`-Liste in `sw.js`; bei jeder Änderung die `VERSION` in `sw.js` hochzählen.

**Zustand.** Alles liegt im Objekt `S` (`S.settings`, `S.plan`, `S.sessions`, `S.days`, `S.activities`, `S.meta` …). `save()` schreibt lokal (localStorage, bei Platzmangel IndexedDB) und stößt den Sync an. `syncmerge.js` führt Stände pro Eintrag zusammen. `VIEW` ist gesetzt, wenn ein Coach die Daten eines Athleten nur ansieht.

**Ansichten.** `render()` in `app.js` wählt nach `route.name` eine `view…()`-Funktion, die HTML als String liefert. Nutzertexte immer durch `esc()` schicken. Klicks laufen über `data-act`-Attribute und delegierte Listener.

**Erweitern statt überschreiben.** Module erweitern Basisfunktionen über Filter (`hooks.js`):

```js
hbFilter('viewEssen', 'carbs', function (html) { /* … */ return html; });
```

Die Basisfunktion heißt `viewEssen__base`; `viewEssen()` ruft sie auf und reicht das Ergebnis durch alle Filter in Ladereihenfolge. Ein fehlerhafter Filter wird übersprungen und protokolliert. `node tests/globals_check.mjs --list` zeigt, wer was erweitert. Bei `currentTargets` ist die Reihenfolge fachlich wichtig: Energie-Untergrenze (`energy.js`) → Pause (`zeit.js`) → Kohlenhydrat-Stufen (`carbs.js`) → Eiweiß-Minimum beim Essenspausen-Timer (`fasting.js`).

Erweiterungen, die vor dem Aufruf eingreifen, Argumente ändern, den Aufruf auslassen oder asynchron sind, melden sich mit `hbWrap` an und bekommen `next` als erstes Argument:

```js
hbWrap('switchPlan', 'safety', function (next, id) { if (!ok(id)) return; return next(id); });
```

Nur noch 9 Stellen nutzen das alte Alias-Muster (`const _x = fn; fn = function () { … }`): `sessAdjust`, `exInfoSheet`, `coachLibOwn`, `errTxt`, `viewBar`. Neue Erweiterungen bitte nur über `hbFilter` oder `hbWrap`.

**Einfügepunkte.** Filter suchen im fertigen HTML nach einem Anker und fügen dort ein. Dafür `hbAt`, `hbAtLast` und `hbRep` aus `hooks.js` nehmen: Fehlt der Anker, steht das im Fehlerprotokoll und der Smoke-Test schlägt fehl.

**Formatierung.** `npx prettier --write "www/*.js"` (Einstellungen in `.prettierrc.json`, Daten-Dateien sind ausgenommen). Alle Skripte laufen im Strict-Modus.

**Fachregeln.** Zahlen stehen in `rules.js` (`RV('…')`) mit Evidenzgrad und Quellen; `tests/rules_check.py` gleicht sie mit der Wissensbank `evidence.json` ab.

**Übersetzungen.** Deutsch ist Quellsprache. Jeder sichtbare Text läuft durch `$t()` oder `$tf()` (mit Platzhaltern). `lang-en.js` und `lang-ru.js` werden von Hand gepflegt: Schlüssel ist der exakte deutsche Text. Ändert sich ein deutscher Text, kommt der neue Schlüssel in beide Dateien. Der alte bleibt stehen, damit begonnene Pläne und alte CSV-Dateien weiter übersetzt werden.

**Fehler.** `logErr(ctx, e)` schreibt ins Fehlerprotokoll auf dem Gerät (Datenschutz → Speicher). Leere `catch`-Blöcke nur für wirklich erwartbare Fehler.

**Tests (laufen auch im Build):**

- `node tests/globals_check.mjs`: Syntax, doppelte globale Funktionen, Wrapper- und Filter-Reihenfolge
- `node tests/smoke.cjs`: öffnet jede Ansicht in DE, EN und RU als Athlet und als Coach (braucht `playwright`)
- `python3 tests/rules_check.py`: Regel-Tabelle gegen Wissensbank

**Datenbank.** `supabase/schema.sql` ist ein Snapshot der Live-Datenbank (nur zum Lesen). Änderungen laufen über `supabase/migrations/`. Clients ohne Anmeldung haben keine Tabellenrechte; Rate-Limits der Edge Functions zählt die RPC `rate_hit`.
