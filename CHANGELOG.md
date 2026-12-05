# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

### Added

- First version of the Zepp (Amazfit) integration, created from the Gladys JavaScript template.
- `watch` webhook (relayed by Gladys Plus): one device per watch with battery, charging, steps, heart rate, calories and sleep.
- Scene triggers `watch_synced` and `battery_low`, scene action `get_watch_data`, dashboard widget `watch_status`.
- Low battery threshold setting; manifest texts and docs in English, French, German and Spanish; new cover.

### Removed

- The template demo devices, Open-Meteo weather example, and their manifest entries, tests and docs.

[Unreleased]: https://github.com/gboulvin/gladys-zepp-amazfit/commits/main
