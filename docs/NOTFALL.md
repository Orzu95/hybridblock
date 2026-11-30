# Hybridblock – Notfall-Anleitung

Stand: 30.11.2026 (hb-v145). Für den Fall, dass der Betreiber (Orzu) längere Zeit nicht erreichbar ist, und als Zusage an Pilot-Coaches.

## Was Coaches jederzeit selbst tun können

- **Alle Athletendaten exportieren:** Team-Übersicht → Karte „Daten exportieren“ → „Alle Athleten exportieren“. Ergebnis ist eine ZIP-Datei mit
  - `uebersicht.csv` (alle Athleten, letzter Sync, Anzahl Trainings und Tage),
  - je Athlet `stand.json` (vollständiger Stand: Training, Ernährung, Körperdaten, Einstellungen), `plan.json`, `training.csv`, `koerper-ernaehrung.csv`.
  - CSV-Dateien öffnen sich in Excel oder Google Sheets (Trennzeichen Semikolon, UTF-8).
- **Athleten exportieren ihre eigenen Daten:** Mehr → Sicherung (JSON) bzw. „Ernährung als CSV“.
- Die App funktioniert offline weiter; Daten liegen zusätzlich auf jedem Gerät.

## Wo die Daten liegen

- Supabase-Projekt `eumwznaujhcradwvsblw`, Region eu-central-1 (Frankfurt).
- Tabellen: `user_state` (Stand je Konto, `state` + `summary`), `user_state_hist` (letzte 5 Stände), `plans`, `profiles`, `messages`, Buckets `chat` und `media`.
- Code: GitHub-Repo `Orzu95/hybridblock`, Branch `main` = live. Build und Veröffentlichung über GitHub Actions (`.github/workflows/build.yml`), Web-App unter GitHub Pages.

## Zugänge (nicht in diesem Dokument, nur Ort)

- Supabase-Konto, GitHub-Konto, Google-Cloud-Konto (Gemini/Vertex), Firebase (Push): Zugangsdaten im Passwort-Manager des Betreibers.
- Notfallkontakt mit Zugriff auf den Passwort-Manager: **[Name, Telefon – vom Betreiber einzutragen]**.
- Secrets der Edge Functions und von GitHub sind in `claude/offene-punkte-hybridblock.md` unter „Ablage-Orte“ aufgelistet (nur Namen, keine Werte).

## Wenn der Dienst eingestellt werden muss

1. Coaches mindestens 30 Tage vorher informieren und auf den Export hinweisen.
2. Nach Ablauf: Konten über die Betreiber-Konsole (hb-admin) löschen; das entfernt auch Dateien in `chat` und `media`.
3. Supabase-Projekt pausieren bzw. löschen, GitHub Pages abschalten.

## Wenn etwas kaputt ist

- Letzten funktionierenden Stand wiederherstellen: in GitHub `main` auf den vorherigen Commit zurücksetzen (Revert) und pushen; der Build veröffentlicht automatisch.
- Einzelnes Konto mit Datenverlust: Mehr → Sicherung → „Frühere Cloud-Stände“ (letzte 5 Stände).
- Android-App startet nach einem Update nicht: Sicherheitsrichtlinie (CSP) per `localStorage.setItem('hb_nocsp', '1')` abschalten (Fehlersuche über Chrome-Remote-Debugging).
