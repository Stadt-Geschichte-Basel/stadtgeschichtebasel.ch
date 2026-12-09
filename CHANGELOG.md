# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/compare/v1.0.0-rc.1...HEAD)

## [1.0.0-rc.1](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/releases/tag/v1.0.0-rc.1) - 2026-12-09

First release candidate. It prepares the long-term archiving of the source code.

### Added

- `CITATION.cff` with authors, licence, and archive scope
- Citation and archive sections in `README.md`
- Project-status banner and updated footer for the project closure (#245, #246)

### Changed

- Remove Umami web analytics (#243, #244)
- Set the package version to `1.0.0-rc.1` and the commit tag format to `v$version`

### Known limits

- The archive holds source code only. It does not hold the rendered site, the CMS, or the Hypotheses content.
- The repository tracks the font Euclid Circular B (`static/fonts`). The right to pass on these files is not clear.
- Open dependency alerts remain. See the release notes.

### Initial feature set

- feat: architecture by @maehr, @flicksolutions and @thgie
- feat: UX by @maehr, @amaehr and @thgie
- feat: implementation with SvelteKit and Skeleton-UI by @maehr
- feat: blog via MDsveX and Wordpress API (https://sgb.hypotheses.org/wp-json/wp/v2/) by @maehr and @flicksolutions
- feat: agenda via agendabasel.ch API (https://www.kulturzueri.ch/xmlexport/kzexport-basel.xml) by @maehr
- feat: map via svelte-maplibre by @koilebeit and @maehr
- feat: archive with archive.org preview by @maehr
