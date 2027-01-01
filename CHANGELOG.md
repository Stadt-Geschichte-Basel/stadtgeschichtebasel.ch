# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/compare/v1.0.0...HEAD)

### Changed

- The agenda is a saved copy of 1 January 2027 (`static/agenda.json`). A note on the page says that nobody updates it. The build no longer reads Agendabasel.

### Fixed

- The agenda shows the events on load. The two filter groups had the same name, so the preselection was lost.

### Removed

- RSS feed (`/rss.xml`). The website archive of version 1.0.0 holds it.
- Daily deployment, deployment on push and the `repository_dispatch` event. Only a manual start on `main` deploys the site.

## [1.0.0](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/releases/tag/v1.0.0) - 2027-01-01

Final release at the project end.

### Added

- `ARCHIVE.md`: components, external services, preservation, local serving and rebuild from preserved inputs
- `docs/ACCESSIBILITY.md`: tests and known limits
- `AGENDA_XML_FILE` to build with a saved Agendabasel export. The live build is unchanged.
- `pnpm run archive:build`, `pnpm run build:preserved` and `pnpm run serve:build`
- Workflow `archive.yml`: builds the accepted tag in CI and packs the rendered website (with all PDFs) and the CMS inputs. It runs only when a final release is published, and attaches the files to it.
- `tests/accessibility.test.js`: axe, keyboard and 320 pixel tests for representative pages

### Changed

- Name the partner selector. List all partners below the map.
- Hide the sidebar on small screens, so that its links no longer take focus.
- Name the navigation drawer. Return the focus to the menu button when it closes.
- Give each data story frame the title of its story.
- Document the Euclid Circular B decision: the project holds a licence. Third parties need their own licence.
- Remove support statements that conflict with the project end. Align the Node and pnpm versions and the accessibility description with the tests.
- Move Forschung after Bände in the main menu.
- Ignore `.claude/worktrees` in lint.

### Security

- Update `vite` to 6.4.6. This removes the critical finding.
- Update `@divriots/jampack` to 0.35.0. This brings `esbuild` 0.25.12 and `file-type` 21.3.4.
- Update `semver` to 7.8.6.
- List the 17 remaining findings in `SECURITY.md`.

### Known limits

- The build does not download the six Radio X audio files. They stay on Hypotheses.
- The data stories are external ArcGIS StoryMaps pages.
- `pnpm run check` reports 57 type errors.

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
- The repository tracks the font Euclid Circular B (`static/fonts`). The right to pass on these files was not clear at that time. The Unreleased section records the later decision.
- Open dependency alerts remain. See the release notes.

### Initial feature set

- feat: architecture by @maehr, @flicksolutions and @thgie
- feat: UX by @maehr, @amaehr and @thgie
- feat: implementation with SvelteKit and Skeleton-UI by @maehr
- feat: blog via MDsveX and Wordpress API (https://sgb.hypotheses.org/wp-json/wp/v2/) by @maehr and @flicksolutions
- feat: agenda via agendabasel.ch API (https://www.kulturzueri.ch/xmlexport/kzexport-basel.xml) by @maehr
- feat: map via svelte-maplibre by @koilebeit and @maehr
- feat: archive with archive.org preview by @maehr
