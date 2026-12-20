# YouTube Smart Subtitle Downloader

[English](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader#readme) | [Español](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.es.md) | [Português (BR)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.pt.md) | [हिन्दी](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.hi.md) | [Bahasa Indonesia](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.id.md) | [Deutsch](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.de.md) | [Français](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.fr.md) | [Русский](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.ru.md)

[![Firefox](https://img.shields.io/badge/Firefox-supported-d9480f.svg?logo=firefox&logoColor=white)](#)
[![Chrome](https://img.shields.io/badge/Chrome-supported-1a73e8.svg?logo=googlechrome&logoColor=white)](#)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-2e7d32.svg?logo=tampermonkey&logoColor=white)](https://www.tampermonkey.net/)
[![GreasyFork installs](https://img.shields.io/greasyfork/dt/610376?color=1a7f37&logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![GreasyFork version](https://img.shields.io/greasyfork/v/610376?logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![Release](https://img.shields.io/github/v/release/OlyoshaOlyosha/youtube-smart-subtitle-downloader?logo=github&logoColor=white)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE)

A Tampermonkey userscript that adds a subtitle panel to YouTube and lets you download any available caption track as **TXT** or **SRT** - including captions produced by the VOT voice-translation script, which YouTube itself never exposes - with an optional [SponsorBlock](https://sponsor.ajay.app/) filter.

Works on regular videos and Shorts.

![Subtitle panel on a YouTube video](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/panel.png)

## Features

- Download YouTube subtitles / captions with one click
- TXT (plain text) or SRT (timed subtitles)
- Every caption track is listed: manual captions (blue), automatic captions (gray), VOT voice translation (orange)
- Captures the PoToken from the player's own requests, so downloads work even when a bare caption URL returns an empty response
- Survives YouTube SPA navigation and works on Shorts
- UI in English, Russian, Spanish, Portuguese, Hindi, Indonesian, German and French: auto-detected from the browser, switchable in the settings
- Optional copy mode: a language click copies the subtitles to the clipboard instead of downloading a file
- Optional [SponsorBlock](https://sponsor.ajay.app/) filter: skip sponsor, intro, outro and other segments when downloading native captions (off by default, categories selectable)
- Optional multi-select: tick several tracks and download or copy them all at once
- Optional text cleanup in the settings: a filter list for sound annotations like [music], (applause) or ♪ … ♪ plus your own regex filters

## Install

[![Install](https://img.shields.io/badge/Install-Tampermonkey-green.svg)](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js)

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/) in your browser - one manager, not both.
2. Open the script file and confirm the installation:

   https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js

> **After installing or updating, hard-reload the YouTube page: Ctrl+Shift+R (Cmd+Shift+R on Mac).** A normal reload or the player's reload button can keep the old version from cache - only a hard reload guarantees the new script.

Tampermonkey checks the same URL for updates.

> **Chrome, Edge, Brave (Tampermonkey 5.2+, MV3):** enable Developer mode on `chrome://extensions`, and on Chrome 138+ also turn on "Allow user scripts" in the extension details - otherwise the script cannot run at all.

## Usage

Open a YouTube video (or a Short). A compact panel appears under the video - `Subtitles:` with a format selector and one button per language.

- Click a language button to download that track.
- With copy mode enabled in the settings, the click copies the text to the clipboard instead.
- `TXT` / `SRT` switches the output format.
- The gear opens the settings: panel placement, UI language, SponsorBlock filter, color legend and diagnostics.

Developer mode in the settings prints the `[Sub]` log to the browser console; **Copy diagnostics** gathers it (with PoToken and signature values masked) without opening the console.

![Subtitle download settings: format, placement, SponsorBlock filter, language and diagnostics](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/settings.png)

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

## FAQ

### How do I download subtitles from a YouTube video?
Open the video, find the panel under it, choose TXT or SRT and click the language. The browser saves the file to your downloads folder.

### Does it work on YouTube Shorts?
Yes. In Shorts the panel is inside the video description, so open it first. Shorts use the same caption endpoint as regular videos.

### Why is the downloaded file empty?
YouTube rate-limits caption requests (`HTTP 429`). The script shows the remaining cooldown - wait and retry; repeated attempts extend the limit. If YouTube's own player cannot show captions for the video, there is nothing to download.

### Can I download auto-generated or translated captions?
Yes: auto captions are a separate gray track, and captions from the VOT voice-translation script appear as an orange VOT track.

### Why is the panel missing?
Reload the page. In Chromium browsers make sure Developer mode and "Allow user scripts" are enabled (see Install). In Shorts, open the description.

### Is SponsorBlock filtering applied to downloads?
Optionally: enable it and pick categories in the settings; only native captions with timings are filtered.

### No file was saved after I clicked a language
Check the copy mode switch in the settings (⚙️): when it is on, the click copies the subtitles to the clipboard instead of saving a file.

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
