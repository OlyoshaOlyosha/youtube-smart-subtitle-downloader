# YouTube Smart Subtitle Downloader

[English](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader#readme) | [Русский](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/README.ru.md)

[![Firefox](https://img.shields.io/badge/Firefox-supported-d9480f.svg?logo=firefox&logoColor=white)](#)
[![Chrome](https://img.shields.io/badge/Chrome-supported-1a73e8.svg?logo=googlechrome&logoColor=white)](#)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-2e7d32.svg?logo=tampermonkey&logoColor=white)](https://www.tampermonkey.net/)
[![GreasyFork installs](https://img.shields.io/greasyfork/dt/610376?color=1a7f37&logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![GreasyFork version](https://img.shields.io/greasyfork/v/610376?logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![Release](https://img.shields.io/github/v/release/OlyoshaOlyosha/youtube-smart-subtitle-downloader?logo=github&logoColor=white)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE)

A Tampermonkey userscript that adds a subtitle panel to YouTube and lets you download any available caption track as **TXT** or **SRT** - including captions produced by the VOT voice-translation script, which YouTube itself never exposes.

Works on regular videos and Shorts.

![Subtitle panel on a YouTube video](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/panel.png)

## Features

- Download YouTube subtitles / captions with one click
- TXT (plain text) or SRT (timed subtitles)
- Every caption track is listed: manual captions (blue), automatic captions (gray), VOT voice translation (orange)
- Captures the PoToken from the player's own requests, so downloads work even when a bare caption URL returns an empty response
- Survives YouTube SPA navigation and works on Shorts
- UI in English, Russian, Spanish, Portuguese, Hindi, Indonesian, German and French: auto-detected from the browser, switchable in the settings
- Optional [SponsorBlock](https://sponsor.ajay.app/) filter: skip sponsor, intro, outro and other segments when downloading native captions (off by default, categories selectable)

## Install

[![Install](https://img.shields.io/badge/Install-Tampermonkey-green.svg)](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js)

1. Install [Tampermonkey](https://www.tampermonkey.net/) (or another userscript manager) in your browser.
2. Open the script file and confirm the installation:

   https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js

Tampermonkey checks the same URL for updates.

> **Chrome, Edge, Brave (Tampermonkey 5.2+, MV3):** enable Developer mode on `chrome://extensions`, and on Chrome 138+ also turn on "Allow user scripts" in the extension details - otherwise the script cannot run at all.

## Usage

Open a YouTube video (or a Short). A compact panel appears under the video - `Subtitles:` with a format selector and one button per language.

- Click a language button to download that track.
- `TXT` / `SRT` switches the output format.
- The gear opens the settings: panel placement, UI language, SponsorBlock filter, color legend and diagnostics.

Developer mode in the settings prints the `[Sub]` log to the browser console; **Copy diagnostics** gathers it (with PoToken and signature values masked) without opening the console.

![Subtitle settings](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/settings.png)

Files are saved as `<video title> - <language>.<ext>`.

## Formats

| Format | Content |
|---|---|
| TXT | Plain text, one caption line per row |
| SRT | Numbered cues with `HH:MM:SS,mmm --> HH:MM:SS,mmm` timings |

## How it works

1. The script runs at `document-start` and wraps three browser APIs: `XMLHttpRequest.open`, `fetch` and `URL.createObjectURL`.
2. When the YouTube player requests captions (`/api/timedtext`), the wrapper remembers that URL - it carries the **PoToken**, which YouTube now requires; without it the caption endpoint answers `200` with an empty body.
3. The caption track list comes from the player response (`ytInitialPlayerResponse` / `getPlayerResponse()`) - each track has a signed base URL.
4. Clicking a language button rebuilds that URL (`fmt=json3` + the captured token), downloads it with `GM_xmlhttpRequest`, parses XML / VTT / JSON3 and saves TXT or SRT.
5. For Shorts the same happens inside the Shorts player; a guard ignores caption tracks that belong to the preloaded next video.

The second interception (`URL.createObjectURL`) is what makes the VOT integration possible: the voice-translation script creates its captions as in-memory Blobs, and the script reads them before they disappear.

## VOT integration

If the [VOT (voice-over-translation)](https://github.com/ilyhalight/voice-over-translation) userscript is active, its subtitles are captured automatically and appear as an orange `VOT` button. The integration works by intercepting the blob URLs that script creates in the page - no shared API or configuration is needed.

## Troubleshooting

- **Nothing downloads and the page says the response is empty.** YouTube rate-limits caption requests (`HTTP 429`); the script shows the remaining cooldown. Wait (minutes up to hours) and try again - repeated attempts extend the limit. If YouTube's own player cannot show captions for the video, there is nothing to download.
- **Shorts.** They use the same caption endpoint as regular videos. If captions are visible in the Shorts player, the script can download them; if not, the issue is on YouTube's side.
- **The panel is missing.** Reload the page; on Shorts open the video description first.

## Contributing

Issues and pull requests are welcome.

- **Bug reports** - open an [issue](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues) with the browser and Tampermonkey version, the video or Short link, and the console log (`[Sub]` lines). Developer mode in the settings shows the same diagnostics on the page.
- **Code** - edit `src/` only, `dist/` is generated. Run `npm install`, make the change, then `npm test` and `npm run lint`, and rebuild with `npm run build`.
- **Pull requests** - keep them small and focused; code, comments and commit messages in English (Conventional Commits).

More details in [CONTRIBUTING.md](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/CONTRIBUTING.md).

## Development

```bash
npm install
npm run build   # bundle src/ -> dist/youtube-smart-subtitle-downloader.user.js
npm run watch   # rebuild on change
npm test        # node:test suites for the parsers
npm run lint    # eslint
```

Source lives in `src/` as ES modules; the bundled `dist/` file is the only artifact users install. The UserScript metadata header is `src/header.txt` and its `@version` comes from `package.json`.

## License

MIT - see [LICENSE](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE).
