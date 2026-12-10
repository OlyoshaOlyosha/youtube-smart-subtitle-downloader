# Changelog

All notable changes to this project are documented here.

## [1.0.2] - 2026-12-10

### Added

- UI languages: Spanish, Portuguese (Brazil), Hindi, Indonesian, German and French.
- The language select shows native language names instead of two-letter codes.

### Fixed

- An unknown stored language value falls back to the detected language instead of leaving the select empty.

## [1.0.1] - 2026-12-10

### Added

- Developer mode setting: diagnostics are shown on the page instead of only in the console.

### Fixed

- No PoToken was captured when captions were already enabled: the script now toggles captions to force a fresh player request.
- A video without available captions now gets a clear message instead of a generic empty-response error.
- HTTP 429 from YouTube gets a clear message and a one-minute cooldown instead of more retries.

## [1.0.0] - 2026-12-10

First public release.

### Added

- Subtitle panel for YouTube videos and Shorts with one button per caption track.
- TXT and SRT output.
- PoToken capture from the player's own caption requests.
- VOT voice-translation captions captured from blob URLs and listed as a separate track.
- English UI (default) and Russian UI, auto-detected and switchable in the settings.
- Settings modal: format, panel placement, UI language.
- esbuild build from `src/` ES modules into a single userscript file; `node:test` suites for the parsers; eslint.
- Failures are shown in the page with the reason instead of failing silently; empty caption responses are retried with the exact URL the player itself requested.
- Shorts caption tracks are ignored when they belong to the preloaded next video.
