# YouTube Smart Subtitle Downloader

[English](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader#readme) | [Español](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.es.md) | [Português (BR)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.pt.md) | [हिन्दी](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.hi.md) | [Bahasa Indonesia](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.id.md) | [Deutsch](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.de.md) | [Français](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.fr.md) | [Русский](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.ru.md)

[![Firefox](https://img.shields.io/badge/Firefox-supported-d9480f.svg?logo=firefox&logoColor=white)](#)
[![Chrome](https://img.shields.io/badge/Chrome-supported-1a73e8.svg?logo=googlechrome&logoColor=white)](#)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-2e7d32.svg?logo=tampermonkey&logoColor=white)](https://www.tampermonkey.net/)
[![GreasyFork installs](https://img.shields.io/greasyfork/dt/610376?color=1a7f37&logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![GreasyFork version](https://img.shields.io/greasyfork/v/610376?logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![Release](https://img.shields.io/github/v/release/OlyoshaOlyosha/youtube-smart-subtitle-downloader?logo=github&logoColor=white)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE)

Ein Tampermonkey-Userscript, das YouTube ein Untertitel-Panel hinzufügt und jede verfügbare Untertitelspur als **TXT** oder **SRT** herunterladen lässt - auch Untertitel aus dem VOT-Sprachübersetzungsskript, die YouTube selbst nie herausgibt - mit einem optionalen [SponsorBlock](https://sponsor.ajay.app/)-Filter.

Funktioniert bei normalen Videos und Shorts.

![Subtitle panel on a YouTube video](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/panel.png)

## Funktionen

- YouTube-Untertitel mit einem Klick herunterladen
- TXT (reiner Text) oder SRT (Untertitel mit Zeitangaben)
- Alle Untertitelspuren werden aufgelistet: manuelle Untertitel (blau), automatische (grau), VOT-Sprachübersetzung (orange)
- Holt das PoToken aus den Anfragen des Players selbst, sodass der Download auch dann klappt, wenn eine einfache Untertitel-URL eine leere Antwort liefert
- Übersteht die SPA-Navigation von YouTube und funktioniert bei Shorts
- Oberfläche auf Englisch, Russisch, Spanisch, Portugiesisch, Hindi, Indonesisch, Deutsch und Französisch: aus dem Browser erkannt, in den Einstellungen umschaltbar
- Optionaler Kopiermodus: ein Klick auf eine Sprache kopiert die Untertitel in die Zwischenablage statt eine Datei herunterzuladen
- Optionaler [SponsorBlock](https://sponsor.ajay.app/)-Filter: Sponsor-, Intro-, Outro- und andere Abschnitte beim Download nativer Untertitel überspringen (standardmäßig aus, Kategorien wählbar)
- Optionale Mehrfachauswahl: mehrere Spuren markieren und auf einmal herunterladen oder kopieren
- Optionales Bereinigen des Textes in den Einstellungen: eine Filterliste für Anmerkungen wie [Musik] oder (Applaus) und eigene Regex-Filter

## Installation

[![Install](https://img.shields.io/badge/Install-Tampermonkey-green.svg)](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js)

1. Installiere [Tampermonkey](https://www.tampermonkey.net/) oder [Violentmonkey](https://violentmonkey.github.io/) in deinem Browser - nur einen Manager, nicht beide.
2. Öffne die Skriptdatei und bestätige die Installation:

   https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js

> **Nach der Installation oder einem Update die YouTube-Seite hart neu laden: Ctrl+Shift+R (auf dem Mac Cmd+Shift+R).** Ein normales Neuladen oder der Reload-Knopf im Player kann die alte Version aus dem Cache behalten - nur ein hartes Neuladen garantiert das neue Skript.

Tampermonkey prüft dieselbe URL auf Aktualisierungen.

> **Chrome, Edge, Brave (Tampermonkey 5.2+, MV3):** aktiviere den Entwicklermodus unter `chrome://extensions` und ab Chrome 138 zusätzlich „Allow user scripts“ in den Erweiterungsdetails - sonst kann das Skript gar nicht laufen.

## Nutzung

Öffne ein YouTube-Video (oder einen Short). Unter dem Video erscheint ein kompaktes Panel - `Untertitel:` mit Formatauswahl und einem Button pro Sprache.

- Klick auf eine Sprache lädt diese Spur herunter.
- Ist der Kopiermodus in den Einstellungen an, kopiert der Klick den Text stattdessen in die Zwischenablage.
- `TXT` / `SRT` wechselt das Ausgabeformat.
- Das Zahnrad öffnet die Einstellungen: Panel-Position, Oberflächensprache, SponsorBlock-Filter, Farblegende und Diagnose.

Der Entwicklermodus in den Einstellungen gibt das `[Sub]`-Log in der Browserkonsole aus; **Diagnose kopieren** sammelt es ein (mit maskierten PoToken- und Signaturwerten), ohne die Konsole zu öffnen.

![Subtitle download settings: format, placement, SponsorBlock filter, language and diagnostics](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/settings.png)

Dateien werden als `<Videotitel> - <Sprache>.<ext>` gespeichert.

## Formate

| Format | Inhalt |
|---|---|
| TXT | Reiner Text, eine Untertitelzeile pro Zeile |
| SRT | Nummerierte Cues mit Zeitangaben `HH:MM:SS,mmm --> HH:MM:SS,mmm` |

## So funktioniert es

1. Das Skript läuft bei `document-start` und umhüllt drei Browser-APIs: `XMLHttpRequest.open`, `fetch` und `URL.createObjectURL`.
2. Wenn der YouTube-Player Untertitel anfordert (`/api/timedtext`), merkt sich der Wrapper diese URL - sie enthält das **PoToken**, das YouTube inzwischen verlangt; ohne es antwortet der Untertitel-Endpunkt mit `200` und leerem Body.
3. Die Spurenliste kommt aus der Player-Antwort (`ytInitialPlayerResponse` / `getPlayerResponse()`) - jede Spur hat eine signierte Basis-URL.
4. Ein Klick auf eine Sprache baut diese URL neu zusammen (`fmt=json3` + das erfasste Token), lädt sie per `GM_xmlhttpRequest`, parst XML / VTT / JSON3 und speichert TXT oder SRT.
5. Bei Shorts passiert dasselbe im Shorts-Player; eine Prüfung ignoriert Spuren, die zum vorgeladenen nächsten Video gehören.

Die zweite Abfangstelle (`URL.createObjectURL`) macht die VOT-Integration möglich: Das Sprachübersetzungsskript erzeugt seine Untertitel als Blobs im Speicher, und dieses Skript liest sie, bevor sie verschwinden.

## VOT-Integration

Ist das [VOT (voice-over-translation)](https://github.com/ilyhalight/voice-over-translation)-Userscript aktiv, werden seine Untertitel automatisch erfasst und erscheinen als oranger `VOT`-Button. Die Integration funktioniert durch Abfangen der Blob-URLs, die das Skript auf der Seite erzeugt - keine gemeinsame API oder Konfiguration nötig.

## Häufige Fragen

### Wie lade ich Untertitel von einem YouTube-Video herunter?
Öffne das Video, finde das Panel darunter, wähle TXT oder SRT und klicke die Sprache an. Der Browser speichert die Datei im Download-Ordner.

### Funktioniert es bei YouTube Shorts?
Ja. Bei Shorts liegt das Panel in der Videobeschreibung, öffne also zuerst die Beschreibung. Shorts nutzen denselben Untertitel-Endpunkt wie normale Videos.

### Warum ist die heruntergeladene Datei leer?
YouTube begrenzt Untertitelanfragen (`HTTP 429`). Das Skript zeigt die verbleibende Wartezeit - warte und versuche es erneut; wiederholte Versuche verlängern die Sperre. Wenn der YouTube-Player selbst keine Untertitel für das Video anzeigen kann, gibt es nichts herunterzuladen.

### Kann ich automatische oder übersetzte Untertitel herunterladen?
Ja: automatische Untertitel sind eine eigene graue Spur, und Untertitel aus dem VOT-Sprachübersetzungsskript erscheinen als orange VOT-Spur.

### Warum fehlt das Panel?
Lade die Seite neu. Stelle in Chromium-Browsern sicher, dass Entwicklermodus und „Allow user scripts“ aktiv sind (siehe Installation). Bei Shorts öffne die Beschreibung.

### Wird der SponsorBlock-Filter auf Downloads angewendet?
Optional: in den Einstellungen aktivieren und Kategorien wählen; gefiltert werden nur native Untertitel mit Zeitangaben.

### Es wurde keine Datei gespeichert, nachdem ich eine Sprache angeklickt habe
Prüfe den Schalter für den Kopiermodus in den Einstellungen (⚙️): ist er an, kopiert der Klick die Untertitel in die Zwischenablage, statt eine Datei zu speichern.

## Mitmachen

Issues und Pull Requests sind willkommen.

- **Bug-Reports** - öffne ein [Issue](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues) mit Browser, Tampermonkey-Version, Link zum Video oder Short und Konsolen-Log (`[Sub]`-Zeilen). Der Entwicklermodus in den Einstellungen zeigt dieselbe Diagnose auf der Seite.
- **Code** - nur `src/` bearbeiten, `dist/` wird generiert. Führe `npm install` aus, mach die Änderung, dann `npm test` und `npm run lint`, und baue mit `npm run build` neu.
- **Pull Requests** - klein und fokussiert; Code, Kommentare und Commit-Nachrichten auf Englisch (Conventional Commits).

Mehr Details in [CONTRIBUTING.md](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/CONTRIBUTING.md).

## Entwicklung

```bash
npm install
npm run build   # bundle src/ -> dist/youtube-smart-subtitle-downloader.user.js
npm run watch   # rebuild on change
npm test        # node:test suites for the parsers
npm run lint    # eslint
```

Der Quellcode liegt in `src/` als ES-Module; die gebündelte Datei in `dist/` ist das einzige Artefakt, das Nutzer installieren. Der UserScript-Metadaten-Header ist `src/header.txt`, seine `@version` kommt aus `package.json`.

## Lizenz

MIT - siehe [LICENSE](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE).
