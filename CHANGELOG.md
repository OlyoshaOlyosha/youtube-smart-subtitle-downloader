# Changelog

All notable changes to this project are documented here.

## [1.7.0] - 2026-12-21

### Added

- Text cleanup in the settings: a list of filters, each can be switched off, edited or deleted. It starts with one built-in filter for sound annotations like `[music]`, `(applause)` or `♪ … ♪`; add your own regex filters, either removing just the match or whole matching lines.
- The filter list lives on its own page inside the settings modal, with quick on/off switches and a filter count in the cleanup card; the list scrolls with a draggable scrollbar and always keeps one empty row to type into.
- Reset all settings to defaults from the diagnostics card (with a confirmation).

### Changed

- The settings modal is wider and laid out in two columns; text cleanup has its own card next to SponsorBlock.
- The SponsorBlock hint says that only caption tracks with timings (native YouTube captions) can be filtered.

### Fixed

- The old single-filter settings are migrated into the filter list, so nothing is lost on update.
- The settings grid keeps its two-column layout after leaving the filter page.

## [1.6.0] - 2026-12-20

### Added

- SponsorBlock categories use SponsorBlock's own translated names and show a short explanation on hover.

### Fixed

- The panel no longer renders twice when the script is installed in two userscript managers at once.

### Changed

- The install instructions offer Tampermonkey or Violentmonkey (one manager only) and tell you to hard-reload YouTube (Ctrl+Shift+R) after installing or updating.

## [1.5.0] - 2026-12-19

### Added

- READMEs in all 8 UI languages: English at the root, translations in `docs/`.
- Optional multi-select in the panel: click several language chips to select them, then download or copy all of them at once; in copy mode the selection lands in the clipboard as one text with a `# <language>` header per track.

### Changed

- One language order everywhere (en, es, pt, hi, id, de, fr, ru) - the UI select and the README switchers match.
- `npm run check:docs` and a locale parity test keep the READMEs and the dictionaries in sync.

## [1.4.1] - 2026-12-15

### Added

- README translations into Spanish, Portuguese, Hindi, Indonesian, German and French; the English README stays in the root and the others live in `docs/`.

### Changed

- The UI language list starts with English and ends with Russian, the same order as the README switchers.

## [1.4.0] - 2026-12-13

### Added

- Optional copy mode: a language click copies the subtitles to the clipboard instead of saving a file.

### Changed

- On/off settings (copy mode, developer mode, SponsorBlock) use switches instead of checkboxes.

## [1.3.1] - 2026-12-13

### Changed

- The script description (also shown on GreasyFork) mentions the SponsorBlock filter.

## [1.3.0] - 2026-12-13

### Added

- Caption downloads in Firefox/Waterfox: the script switches the player to the clicked track, replays the player's exact request, and falls back to the `srv3`/`vtt` formats and to the transcript InnerTube endpoint when YouTube answers with an empty body.
- Diagnostics list the available captions, and warnings/errors are included in the copied report with `WARN`/`ERROR` markers.
- Developer mode keeps its label in the settings.

### Changed

- The panel and the settings follow YouTube's light or dark theme.
- System notifications appear only when the tab is hidden; the in-page toast covers the rest.
- `[dev]` messages are shown once per video instead of on every click.

## [1.2.0] - 2026-12-12

### Added

- Optional SponsorBlock filter: downloaded native captions skip the segments the user selects (sponsor, self-promotion, intro, outro, interaction, music off-topic and more). Off by default; the video ID is hashed before the request, so the server never learns which video is watched.
- Redesigned settings modal grouped into Interface, SponsorBlock and Diagnostics cards, with icons and a "Suggest an idea" button.
- The settings modal stays open and re-renders when the language or the panel placement changes.

## [1.1.0] - 2026-12-12

### Added

- Diagnostics in the settings: a log buffer of the last 30 `[Sub]` lines, a "Copy diagnostics" button (PoToken and signature values are masked) and a "Report an issue" button that copies them and opens the bug report form.
- The `[Sub]` console output is printed only in developer mode; the buffer fills either way.

### Changed

- The subtitle panel is placed left of the likes by default.

### Fixed

- The panel and the settings did not render at all in Chrome: YouTube enforces Trusted Types and rejects string HTML in `innerHTML`. The UI is now built with DOM APIs.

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
