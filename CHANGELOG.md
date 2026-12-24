# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-05

### Added

- First version of the Zepp (Amazfit) integration, created from the Gladys JavaScript template.
- `watch` webhook (relayed by Gladys Plus): one device per watch with battery, charging, steps, heart rate, calories and sleep.
- Scene triggers `watch_synced` and `battery_low`, scene action `get_watch_data`, dashboard widget `watch_status`.
- Low battery threshold setting; manifest texts and docs in English, French, German and Spanish; new cover.

### Removed

- The template demo devices, Open-Meteo weather example, and their manifest entries, tests and docs.

[Unreleased]: https://github.com/gboulvin/gladys-zepp-amazfit/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-zepp-amazfit/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-zepp-amazfit/releases/tag/v1.1.0
