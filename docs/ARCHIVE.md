# Archive and Reproduction

This document explains how to preserve, serve and rebuild the portal after the project ends on 31 December 2026. The project plans no maintenance after that date.

The tests in this document ran on 15 December 2026 with Node 22.22.0 and pnpm 9.15.9.

## Table of Contents

- [Components](#components)
- [Build Chain](#build-chain)
- [External Services](#external-services)
- [Preserve the Accepted Build](#preserve-the-accepted-build)
- [Serve the Preserved Site](#serve-the-preserved-site)
- [Rebuild From Preserved Inputs](#rebuild-from-preserved-inputs)
- [Verified Results](#verified-results)
- [Open Decisions](#open-decisions)

## Components

| Component                   | What it is                                                                                           | Where it is                                                        |
| --------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Tagged software source      | SvelteKit code, build scripts, static data (`src/lib/data`), fonts (`static/fonts`), documentation   | This repository. A GitHub–Zenodo release archives the tagged tree. |
| Imported CMS content        | Pages and posts as Markdown in `src/pages` and `src/posts`. Git ignores them.                        | Hypotheses (`sgb.hypotheses.org`). The input bundle holds a copy.  |
| Downloaded media            | Files in `static/files`. Git ignores them. Raster images are WebP files (maximum width 1600 pixels). | Hypotheses. The input bundle holds a copy.                         |
| Rendered static website     | The directory `build/` after `pnpm run build`                                                        | GitHub Pages. The site bundle holds a copy.                        |
| Services that stay external | See [External Services](#external-services)                                                          | Third parties                                                      |

The Zenodo archive of a release holds the first row only. It does not hold the CMS content, the media or the rendered website.

## Build Chain

`pnpm run build` does these steps in order:

1. `prebuild` runs `src/lib/downloadPostsPagesAssets.mjs`. The script deletes `static/files`. Then it reads the Hypotheses REST API (`wp-json/wp/v2`): posts, pages, categories and media. It reads the post pages to get the DOI (`citation_doi`). It downloads each file under `/files/` and converts raster images to WebP. It writes `src/pages/*.md` and `src/posts/*.md`.
2. `vite build` pre-renders all routes to `build/`. Two routes read the network at this step:
   - `agenda.json` reads `https://agendabasel.ch/xmlexport/kzexport-basel.xml`. The build fails if the export is older than 14 days or not available.
   - `credits` reads the contributors from the GitHub API. If this fails, the page shows an empty list.
3. `postbuild` runs Jampack on `build/`.

The CI workflow (`.github/workflows/sveltekitci.yml`) then audits the build, runs the tests and deploys `build/` to GitHub Pages. It runs on every push to `main` and every day at 00:00 UTC.

## External Services

### At build time

| Input                 | Used for                   | If it is gone                                                                   |
| --------------------- | -------------------------- | ------------------------------------------------------------------------------- |
| Hypotheses REST API   | Pages, posts, categories   | The normal build fails. Use [preserved inputs](#rebuild-from-preserved-inputs). |
| Hypotheses post pages | DOI of each post           | The DOI is missing from the post.                                               |
| Hypotheses `/files/`  | Media                      | The normal build fails. Use preserved inputs.                                   |
| Agendabasel XML       | Agenda page                | The normal build fails. Use `AGENDA_XML_FILE`.                                  |
| GitHub API            | Contributors on `/credits` | The list is empty.                                                              |

### At run time (in the visitor's browser)

A test with Chromium on 15 December 2026 loaded the preserved site from `localhost`. These requests went to other hosts:

| Feature                  | Host                                                                                  | If it is gone                                                      |
| ------------------------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Partner map              | `vectortiles.geo.admin.ch` (swisstopo)                                                | No map background. The selector and the list work.                 |
| Data stories (8)         | `storymaps.arcgis.com` (7 stories), `das-juedische-basel.stadtgeschichtebasel.ch` (1) | The story is empty. The portal does not hold the stories.          |
| Radio X posts (6)        | `sgb.hypotheses.org` (6 audio files, about 46 MB)                                     | The audio does not play. The build does not download `.m4a` files. |
| Embedded videos in posts | Vimeo (19 references), YouTube (14 references)                                        | The video does not play.                                           |
| Credits page             | `avatars.githubusercontent.com`                                                       | The avatars are missing.                                           |

Fonts (`static/fonts`), CSS, JavaScript and all other media are local. The pages send no tracking requests. Links to other sites, share links and links to the research platform need the live web.

## Preserve the Accepted Build

The authoritative archive comes from CI, not from a local computer. The local build environment can differ from the defined software state (Node version, operating system, dependency cache). The workflow `.github/workflows/archive.yml` builds from the tag with the locked dependencies, Node 22 and the pinned actions.

The workflow runs only when someone publishes a release. It does not run on a pre-release (for example a release candidate), on a push or on a schedule. It checks out the tag of the release, builds it, and attaches the files to that same release. It also keeps them as a workflow artifact for 90 days. If the build no longer reads the agenda, set the repository variable `ARCHIVE_NO_AGENDA` to `true` before you publish the release. To repeat a failed run, use "Re-run" on the workflow run in the Actions tab.

The workflow does the same steps as a local run: `pnpm install --frozen-lockfile`, `pnpm run build`, `pnpm run audit:build --strict` and `pnpm run archive:build`. A local run is for tests only. Its `MANIFEST.json` shows `"madeBy": "local"`. The CI run shows `"madeBy": "ci"` and the link to the run.

`archive:build` fetches the Agendabasel export first. If the export is not available or not usable, the script stops with an error before it writes any file. It also stops if the rendered website lacks a PDF of the downloaded media. It writes these files to `archive/`. Git ignores the directory.

| File                                | Content                                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `sgb-portal-inputs-<commit>.tar.gz` | `src/pages`, `src/posts`, `static/files` (including all PDFs) and `archive/agendabasel-export.xml`              |
| `sgb-portal-site-<commit>.tar.gz`   | The complete rendered website (`build/`), including all PDFs                                                    |
| `MANIFEST.json`                     | Commit, tag description, origin (CI or local), versions, counts (including PDFs), size and SHA-256 of each file |
| `SHA256SUMS`                        | Checksums. Check them with `shasum -a 256 -c SHA256SUMS`.                                                       |

On 15 December 2026 the bundles held 11 pages, 207 posts, 724 media files (16 PDFs) and 1453 rendered files. The input bundle was 145 MB and the site bundle was 150 MB.

Notes:

- A GitHub–Zenodo release archives the source tree only. It does not take release files. The bundles stay on the GitHub release. Copy them to a second place that you control (see [Open Decisions](#open-decisions)).
- The repository is public, so the release files are public. The rights of the CMS media are not part of the AGPL grant. Clear the rights before you publish the final release, because publishing starts the workflow.
- The build reads the live CMS. Publish the final release after the final editorial switch, so that the archive holds the accepted state.
- Do not commit the bundles to this repository. The central GitHub backup already holds the repository, so do not copy the source again.

## Serve the Preserved Site

This needs Node 20 or newer. It needs no dependencies and no network.

```bash
mkdir site && tar -xzf sgb-portal-site-<commit>.tar.gz -C site
node <path-to-repository>/src/lib/serveBuild.mjs site/build 4173
```

Open `http://127.0.0.1:4173/`. The server adds `.html` to a URL without extension, as GitHub Pages does. It answers an unknown URL with `404.html` and status 404. Do not use `python3 -m http.server`: it returns 404 for `/blog`.

The run-time limits in [External Services](#at-run-time-in-the-visitors-browser) apply.

## Rebuild From Preserved Inputs

Use the tagged source and the input bundle. The steps do not contact Hypotheses.

```bash
git clone https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch.git
cd stadtgeschichtebasel.ch
git checkout <accepted tag>
pnpm install --frozen-lockfile
tar -xzf sgb-portal-inputs-<commit>.tar.gz
AGENDA_XML_FILE=archive/agendabasel-export.xml pnpm run build:preserved
node src/lib/serveBuild.mjs build
```

- Do not run `pnpm run build`. Its `prebuild` step deletes `static/files` and downloads the content again.
- `AGENDA_XML_FILE` makes the agenda route read the saved export. It also skips the 14-day check. Without the variable, the build fetches the live export.
- Use Node 22. The engines field allows Node 20 to 24. Use the pnpm version in `packageManager` (9.15.9).

## Verified Results

On 15 December 2026, a fresh clone of commit `e27d9ae` rebuilt the site with all network access blocked (macOS `sandbox-exec`). The only network error was the expected one on `/credits`.

- The rebuilt `build/` and the original `build/` had 1193 files outside `_app/`.
- 1189 of them were identical after the hashes of the JavaScript file names were removed.
- The 4 different files were `credits.html` (no contributors), `rss.xml` and `sitemap.xml` (build timestamps) and `404.html` (names of minified variables).
- The rebuild is not byte-identical. File names in `_app/immutable` and `_app/version.json` differ between builds. Rendered pages are equal.

## Open Decisions

- Where the team stores a second copy of the two bundles, and whether the media may be published on the release. The rights of the CMS media are not part of the AGPL grant.
- Whether to stop the daily schedule in the workflow after the final deployment. The schedule runs the build against the live CMS and the live agenda.
- Whether to download the six audio files. The build does not support `.m4a` today.
- The final editorial switch (agenda, feed, closure articles). It is not part of this change.
