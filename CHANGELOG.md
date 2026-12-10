# Changelog

All notable changes to this project are documented here.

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
