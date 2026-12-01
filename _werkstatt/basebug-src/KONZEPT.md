# BaseBug – Konzept für später

Stand: 1. Dezember 2026 (Spiel v0.30). Dieses Dokument beschreibt, was **noch nicht** gebaut ist und unter welchen Bedingungen es kommen darf.

## Grundregel bis zur Gewerbeanmeldung

Nichts Kostenpflichtiges, nichts Externes:

- keine echten Zahlungen
- keine echte Werbung
- kein Tracking
- keine externen Dienste

Einzige Ausnahme sind die Links auf Wikipedia im Wiki. Der Store läuft als **TESTPHASE**: Alles ist gratis, und `ECHTGELD_AKTIV = false` (in `spiele/basebug/js/store.js`).

## Server: Supabase in der EU (später)

Ziel ist ein freiwilliges Konto zum Sichern des Spielstands auf mehreren Geräten und für eine Bestenliste über Geräte hinweg.

- **Region:** Supabase-Projekt in der EU, z. B. Frankfurt (eu-central-1). So läuft es schon bei BaseDays.
- **Daten:** nur Spielstand (JSON mit Prüfsumme), Anzeigename und Bestwerte. Keine E-Mail-Pflicht, wenn möglich anonyme Anmeldung.
- **Sicherheit:**
  - Row Level Security: Jede Person sieht nur ihren eigenen Stand.
  - Bestenliste nur lesend, Einträge serverseitig auf Plausibilität prüfen.
  - Im Code steht nur der öffentliche anon-Schlüssel.
- **Ohne Konto** bleibt alles wie jetzt: lokal speichern, Export/Import, QR-Übertragung.

## Echte Käufe und Werbung (erst nach diesen Schritten)

1. Gewerbe anmelden.
2. Impressum und Datenschutzerklärung erweitern: Zahlungsdienst, Werbepartner, Rechtsgrundlagen, Speicherdauer.
3. Einwilligung einholen (Consent-Dialog) für Werbung und alles, was nicht technisch nötig ist. Ohne Einwilligung gibt es keine personalisierte Werbung, das Spiel bleibt trotzdem voll spielbar.
4. **Zahlungen** nur über die Kauf-Schnittstellen der App-Stores (Google Play Billing, Apple In-App-Kauf) bzw. im Web über einen geprüften Zahlungsdienst. Eingebunden wird das an genau einer Stelle: `kaufen(produkt)` in `store.js`. Den Inhalt gibt es erst nach bestätigter Zahlung.
5. **Werbung** nur als freiwilliges Belohnungsvideo, angebunden an genau einer Stelle: `werbungAnsehen(angebot)` in `store.js`. Tageslimit bleibt, keine Werbung in Leveln.
6. **Wiederherstellen** nur für Dauerkäufe (z. B. „Großer Speicher“), über die Store-Schnittstelle.

## Jugendschutz

- **Zielgruppe:** Schulkinder und Jugendliche. Deshalb:
  - keine Lootboxen und keine Zufallskäufe; jedes Paket hat einen festen, sichtbaren Inhalt (schon heute so)
  - keine künstliche Verknappung mit Countdown-Druck bei Käufen
  - keine Werbung für Minderjährige ohne Einwilligung der Eltern
- **Ausgabenlimit:** Käufe nur mit Bestätigung, optional mit Eltern-PIN; ein monatliches Limit ist einstellbar.
- **Vor dem Start der App-Store-Fassung:** Altersfreigabe prüfen (IARC in Google Play, Altersangabe im App Store) und die Familienrichtlinien der Stores einhalten.
- **Presenter-Modus** für den Unterricht: speichert nichts und belohnt nichts. Er braucht einen Code (`PRESENTER_CODE` in `presenter.js`).

## Was schon vorbereitet ist

- Einstiege für Käufe und Werbung: `kaufen(produkt)`, `werbungAnsehen(angebot)`, `kaeufeWiederherstellen()`
- Saison-Pass mit Gratis- und Premium-Reihe (Premium in der Testphase per Klick)
- Prüfsumme für Spielstand und Export, QR-Übertragung ohne Server (Daten im Link-Anker)
- Capacitor-Entwurf: `_werkstatt/basebug-src/capacitor.config.json` mit `webDir` auf `spiele/basebug`
