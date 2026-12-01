# BaseBug – Quelltext, Tests und Build

Das Spiel liegt ausgeliefert in `spiele/basebug/`. Dieser Ordner enthält die Werkzeuge drumherum: Tests, Build-Gerüst, Capacitor-Entwurf und das Konzept für später ([KONZEPT.md](KONZEPT.md)).

## Tests (laufen schon jetzt, ohne Node.js)

1. Lokalen Server im Repo-Ordner starten, z. B. den Vorschau-Server `base-b-lokal` (Port 8765).
2. Diese Seiten öffnen:
   - `http://localhost:8765/_werkstatt/basebug-src/tests/index.html` (Deutsch)
   - `http://localhost:8765/_werkstatt/basebug-src/tests/index.html?sprache=en` (Englisch)

Die Seite lädt das Spiel in einem Rahmen und prüft Spielstand, Belohnungen, Balancing-Formeln, Sprachen und den QR-Code. Der echte Spielstand des Browsers wird vorher gesichert und danach zurückgelegt.

Den Spielablauf prüft der Balance-Test: `spiele/basebug/index.html?balance` spielt Level 1 bis 30 durch und zeigt auch, wie schnell die Spielerstufe steigt.

## Build mit Node.js (Paket 2.1, sobald Node installiert ist)

Node.js LTS installieren, dann in diesem Ordner:

```powershell
npm ci
```

```powershell
npm run build
```

`npm run build` führt erst die Tests aus (Vitest mit jsdom, dieselben Tests wie im Browser) und baut dann mit Vite nach `spiele/basebug/`. Die gebaute Fassung wird mit eingecheckt.

Die Pakete haben feste Versionen (`package.json`):

- vite 5.4.11
- typescript 5.6.3
- vitest 2.1.8
- jsdom 25.0.1

`npm ci` legt beim ersten Mal die `package-lock.json` an.

### Noch offen: Umstellung auf TypeScript-Module

Zum Zeitpunkt des großen Updates war auf dem Rechner kein Node.js installiert. Deshalb liegt der Quelltext noch als normale Skripte in `spiele/basebug/js/` und ist nicht gebaut. Geplante Umstellung, sobald Node da ist:

1. `spiele/basebug/js/*.js` nach `src/` verschieben, als ES-Module mit `import`/`export` (Reihenfolge wie in `index.html`).
2. Schrittweise nach `.ts` umbenennen: zuerst `daten`, `stand`, `texte`, dann der Rest. `npm run typecheck` muss grün sein.
3. `src/index.html` lädt nur noch `main.ts`; Vite baut `spiele/basebug/index.html` und `assets/`.
4. `sw.js` muss danach die gebauten Dateinamen kennen: die Liste beim Build erzeugen.
5. Tests und Balance-Test laufen lassen, im Browser bei 390 × 844 und am Desktop prüfen.

## Capacitor (Android/iOS, später)

`capacitor.config.json` zeigt mit `webDir` auf `spiele/basebug`. Die Capacitor-Pakete kommen erst dazu, wenn die App-Fassung gebaut wird (siehe BaseBite als Vorbild).
