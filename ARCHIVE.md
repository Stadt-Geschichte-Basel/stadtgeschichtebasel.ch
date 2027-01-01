# Archive and rebuild guide

This guide explains how to preserve, serve and rebuild the portal after the project ends on 31 December 2026.
The project plans no maintenance after that date.
Hypotheses (`sgb.hypotheses.org`) is the content management system (CMS) of the portal.
This repository holds the software only.

## Contents

- [What the archives contain](#what-the-archives-contain)
- [Build chain](#build-chain)
- [Create the website archive](#create-the-website-archive)
- [Verify the website archive](#verify-the-website-archive)
- [Rebuild from preserved inputs](#rebuild-from-preserved-inputs)
- [Serve a preserved site](#serve-a-preserved-site)
- [External dependencies](#external-dependencies)
- [Zenodo and long-term deposit](#zenodo-and-long-term-deposit)
- [Final release](#final-release)
- [Open decisions](#open-decisions)
- [What was tested](#what-was-tested)

## What the archives contain

| Component                   | What it is                                                                                           | Where it is                                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Tagged software source      | SvelteKit code, build scripts, static data (`src/lib/data`), fonts (`static/fonts`), documentation   | This repository. A GitHub–Zenodo release archives the tagged tree.   |
| Imported CMS content        | Pages and posts as Markdown in `src/pages` and `src/posts`. Git ignores them.                        | Hypotheses. The website archive holds a copy.                        |
| Downloaded media            | Files in `static/files`. Git ignores them. Raster images are WebP files (maximum width 1600 pixels). | Hypotheses. The website archive holds a copy.                        |
| Agendabasel export          | The XML file that the build reads for the agenda page                                                | Agendabasel. The website archive holds the copy that the build used. |
| Rendered static website     | The directory `build/` after `pnpm run build`                                                        | GitHub Pages. The website archive holds a copy.                      |
| Services that stay external | See [External dependencies](#external-dependencies)                                                  | Third parties                                                        |

### Source archive

The source archive is the Git tag of the software release.
Zenodo archives this tag.
It holds the first row of the table above, the lock file `pnpm-lock.yaml` and this guide.
It does not hold the CMS content, the media, the Agendabasel export or the rendered website.
It does not hold installed packages (`node_modules/`).
The lock file pins all versions.
`pnpm install --frozen-lockfile` downloads the packages from the npm registry.

The AGPL licence covers the code.
The texts and media from the CMS belong to their authors and rights holders.
They are not part of the AGPL grant.

### Website archive

The website archive is complete.
It holds the whole rendered website, the CMS inputs, all downloaded media (including all PDFs) and the Agendabasel export that the build used.
The workflow `.github/workflows/archive.yml` builds it in CI, only when a final release is published.
It skips a pre-release.
The workflow attaches it to the GitHub release of the same tag, as the file `sgb-portal-archive.tar.gz` with the checksum file `sgb-portal-archive.tar.gz.sha256`.
The Git tag and its source zip stay source-only.
Zenodo archives only the source zip of a GitHub release. It does not archive release assets.
See [Zenodo and long-term deposit](#zenodo-and-long-term-deposit) for the plan for the website archive.

The website archive has this layout:

```text
sgb-portal-archive/
  ARCHIVE.md                     this guide
  PROVENANCE.txt                 repository, release tag, commit, CI run, creation time (UTC), tools, upstream sources
  SHA256SUMS                     checksums of all other files
  build/                         complete rendered website, including all PDFs
  src/pages/*.md                 pages from the CMS
  src/posts/*.md                 posts from the CMS
  static/files/                  downloaded media, including all PDFs
  archive/agendabasel-export.xml Agendabasel export that the build used
```

The folders have the same paths as in the source tree.
Thus you can copy them into a checkout of the tag to rebuild.

The minimum file set to rebuild the site is:

1. The source of the tag in `PROVENANCE.txt`.
2. `src/pages/`, `src/posts/` and `static/files/`.
3. `archive/agendabasel-export.xml`.

The minimum to inspect the site is `build/` alone.

## Build chain

`pnpm run build` does these steps in order:

1. `prebuild` runs `src/lib/downloadPostsPagesAssets.mjs`. The script deletes `static/files`. Then it reads the Hypotheses REST API (`wp-json/wp/v2`): posts, pages, categories and media. It reads the post pages to get the DOI (`citation_doi`). It downloads each file under `/files/` and converts raster images to WebP. It writes `src/pages/*.md` and `src/posts/*.md`.
2. `vite build` pre-renders all routes to `build/`. Two routes read the network at this step:
   - Version 1.0.0 only: `agenda.json` reads `https://agendabasel.ch/xmlexport/kzexport-basel.xml`. The build fails if the export is older than 14 days or not available. If `AGENDA_XML_FILE` names a file, the route reads that file and skips the 14-day check.
   - `credits` reads the contributors from the GitHub API. If this fails, the page shows an empty list.
3. `postbuild` runs Jampack on `build/`.

The CI workflow (`.github/workflows/sveltekitci.yml`) then audits the build, runs the tests and deploys `build/` to GitHub Pages.
It deploys only after a manual start on `main`. There is no schedule.
The archive workflow does not use its artifacts.

## Create the website archive

The workflow `.github/workflows/archive.yml` creates the website archive.
It runs only when a GitHub release is published, and not for a pre-release.
It has no manual trigger. Normal pushes and pull requests create no website archive.
The workflow does these steps:

1. Check out the release tag.
2. Install the locked packages with `pnpm install --frozen-lockfile` (Node 22).
3. Fetch the Agendabasel export one time with `pnpm run archive:agenda`.
4. Build with `AGENDA_XML_FILE=archive/agendabasel-export.xml pnpm run build`.
5. Audit the build with `pnpm run audit:build --strict`.
6. Pack and check the archive with `pnpm run archive:build`.
7. Attach `sgb-portal-archive.tar.gz` and `sgb-portal-archive.tar.gz.sha256` to the release with `gh release upload --clobber`.

`archive:agenda` writes `archive/agendabasel-export.xml` only if these checks pass:

- The server answers with an HTTP success status.
- The file contains `<kdz:exportActivities`.
- The export is not older than 14 days. This is the same rule as in `src/routes/agenda.json/+server.js`. The build skips this rule when it reads `AGENDA_XML_FILE`, so `archive:agenda` applies it.

If a check fails, the step stops and writes nothing.
Thus the archive holds the exact export that the build rendered.

`archive:build` runs all checks before it writes a file.
It stops if `src/pages`, `src/posts` or `static/files` is empty, if `build/index.html` is missing, or if `build/` lacks a PDF of `static/files`.
It also stops if `archive/agendabasel-export.xml` is missing or is not an Agendabasel export.
Then it writes `PROVENANCE.txt` and `SHA256SUMS`, packs the archive and writes the `.sha256` file to `archive/`.
At the end, it checks the external checksum, unpacks the archive to a temporary folder, checks `SHA256SUMS` and checks the required paths.
A failed check stops it with a non-zero exit code.
Git ignores `archive/`.

The archive comes from this CI run, not from a local build.
A local build environment can differ from the defined software state (Node version, operating system, dependency cache).
`PROVENANCE.txt` names the CI run and the commit. A local run writes `CI run: local build`.

To repeat a failed run, use "Re-run all jobs" on the workflow run in the Actions tab.
The upload replaces files of the same name.
Publish the final release as a release, not as a pre-release. Changing a pre-release to a release does not start the workflow.
The build reads the live CMS. Publish the final release after the final editorial switch, so that the archive holds the accepted state.

After version 1.0.0, the agenda is a saved copy in `static/agenda.json`. It comes from the website archive of version 1.0.0. The event texts come from Agendabasel. The AGPL does not cover them. The build no longer reads the Agendabasel export. For a later release, set the repository variable `ARCHIVE_NO_AGENDA` to `true` before you publish the release.
Then the workflow skips `archive:agenda` and passes `--no-agenda` to `archive:build`.
The archive then holds no Agendabasel export.
The build step keeps `AGENDA_XML_FILE`. The code after version 1.0.0 ignores it.
For a local build of this later code, skip `archive:agenda`, omit `AGENDA_XML_FILE` and run `pnpm run archive:build --no-agenda`. A rebuild then has no `archive/` folder to copy.

To test the steps on a local computer, use Node 22 and pnpm 9.15.9. Run them from the repository root:

```bash
pnpm install --frozen-lockfile
pnpm run archive:agenda
AGENDA_XML_FILE=archive/agendabasel-export.xml pnpm run build
pnpm run audit:build --strict
pnpm run archive:build
```

The steps need `git`, `tar`, and `sha256sum` or `shasum`.

## Verify the website archive

`archive:build` runs these checks. You can repeat them in the folder that holds the archive, after the copy to its final place:

```bash
shasum -a 256 -c sgb-portal-archive.tar.gz.sha256
mkdir check && tar -xzf sgb-portal-archive.tar.gz -C check
(cd check/sgb-portal-archive && shasum -a 256 -c SHA256SUMS | grep -v ': OK')
```

The first command must print `OK`. The last command must print nothing.
On Linux, use `sha256sum` instead of `shasum -a 256`.

## Rebuild from preserved inputs

A rebuild needs no access to Hypotheses or Agendabasel.
It needs Node 22, pnpm 9.15.9 and access to the npm registry for `pnpm install`.
The engines field allows Node 20 to 24. Use the pnpm version in `packageManager`.

```bash
# 1. Unpack the website archive and check out the tag in PROVENANCE.txt.
tar -xzf sgb-portal-archive.tar.gz
git clone https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch.git
cd stadtgeschichtebasel.ch
git checkout <tag>
pnpm install --frozen-lockfile

# 2. Copy the inputs into the source tree.
cp -R ../sgb-portal-archive/src/pages ../sgb-portal-archive/src/posts src/
cp -R ../sgb-portal-archive/static/files static/
cp -R ../sgb-portal-archive/archive .

# 3. Build without the CMS download.
AGENDA_XML_FILE=archive/agendabasel-export.xml pnpm run build:preserved
```

The result is in `build/`.
Do not run `pnpm run build`. Its `prebuild` step deletes `static/files` and downloads the content again.
`AGENDA_XML_FILE` makes the agenda route read the saved export. It also skips the 14-day check. Without the variable, the build fetches the live export.

The rebuild is not byte-identical.
File names in `build/_app/immutable` and `build/_app/version.json` differ between builds.
`credits.html` has no contributors without access to the GitHub API.
`rss.xml` and `sitemap.xml` hold the build time.
See [What was tested](#what-was-tested) for the comparison.

## Serve a preserved site

The preserved `build/` is static.
`src/lib/serveBuild.mjs` serves it. It needs Node 20 or newer, no dependencies and no network:

```bash
node <path-to-repository>/src/lib/serveBuild.mjs sgb-portal-archive/build 4173
```

Open `http://127.0.0.1:4173/`.
The server adds `.html` to a URL without extension, as GitHub Pages does.
It answers an unknown URL with `404.html` and status 404.
Do not use `python3 -m http.server`: it returns 404 for `/blog`.

Serve the folder from the root of a host, not from a sub-folder.
Canonical links and feed links still name `https://stadtgeschichtebasel.ch`.
A local copy does not change them.
The limits in [At run time](#at-run-time-in-the-visitors-browser) apply.

## External dependencies

### At build time

| Input                 | Used for                    | If it is gone                                                                   |
| --------------------- | --------------------------- | ------------------------------------------------------------------------------- |
| Hypotheses REST API   | Pages, posts, categories    | The normal build fails. Use [preserved inputs](#rebuild-from-preserved-inputs). |
| Hypotheses post pages | DOI of each post            | The DOI is missing from the post.                                               |
| Hypotheses `/files/`  | Media                       | The normal build fails. Use preserved inputs.                                   |
| Agendabasel XML       | Agenda page                 | The normal build fails. Use `AGENDA_XML_FILE`.                                  |
| GitHub API            | Contributors on `/credits`  | The list is empty.                                                              |
| npm registry          | Packages for `pnpm install` | No build is possible. Use the preserved `build/`.                               |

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

## Zenodo and long-term deposit

The GitHub–Zenodo integration archives the tagged source and keeps its DOIs. This guide does not change it.
The website archive and its `.sha256` file stay attached to the GitHub release.
At project closure, the project team deposits the three website archives and their three `.sha256` files by hand in ONE collective Zenodo record.
The proposed title is "Stadt.Geschichte.Basel – Website Archives (2026)".
The record has one DOI. No website archive has its own DOI.
The project uses no Zenodo API automation and stores no Zenodo credentials in GitHub Actions.
The DOI of the collective record does not exist yet.
The decision is in [issue 213](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/issues/213#issuecomment-7763428466).
The three website archives are `sgb-portal-archive.tar.gz` (this repository), `sgb-documentation-archive.tar.gz` (documentation) and `sgb-research-archive.tar.gz` (research platform).

## Final release

1. Publish the closure article on Hypotheses.
2. Merge the release change (version and date). This starts a deploy of `sveltekitci.yml` on `main`.
3. Wait for the deploy to finish. Then check and accept the live site.
4. Publish the final release for the tag (not as a pre-release). The archive workflow builds the website archive and attaches it.
5. Check the archive as described in [Verify the website archive](#verify-the-website-archive).
6. After the check, replace the live agenda with a saved copy. Switch off the feed and the automatic deployment. The archive holds the agenda and the feed as they were at the release.
7. At project closure, deposit the archive in the collective Zenodo record (see [Zenodo and long-term deposit](#zenodo-and-long-term-deposit)).

Version 1.0.0 of 1 January 2027 followed steps 1 to 6.

Do not commit the website archive to this repository.

## Open decisions

- Whether to download the six audio files. The build does not support `.m4a` today.

## What was tested

On 16 December 2026, these checks ran in the container image `node:22` (Node 22.24.0, pnpm 9.15.9) on a copy of the branch with the changes of this pull request.

- The CI steps of [Create the website archive](#create-the-website-archive), with the live CMS and the live agenda. `archive:agenda` saved an export of 16 December 2026 (3.4 MB). The build, `audit:build --strict` and `archive:build` passed. The archive was 293 MB and held 2402 files: 1454 rendered files (16 PDFs), 11 pages, 207 posts, 724 media files (16 PDFs) and the agenda export. The packed export was byte-identical to the saved export.
- The self-check of `archive:build` passed. The commands in [Verify the website archive](#verify-the-website-archive) also passed with `shasum` on macOS.
- Changed archive: one changed byte in the `.tar.gz` file failed the external check. A changed and a deleted file in the unpacked folder failed the internal check.
- `archive:agenda` with a replaced `fetch`: an export older than 14 days, an HTML page, HTTP 500, an export without a valid date and a network error. Each run stopped with exit code 1. The saved export stayed unchanged.
- `archive:build` with a PDF removed from `build/files`, without the agenda export, with an HTML file as agenda export, with an empty `src/posts` and without `build/index.html`. Each run stopped with exit code 1 before it wrote a file. The earlier archive stayed unchanged.
- `pnpm run archive:build --no-agenda` exited with code 0. The archive held no agenda export. `PROVENANCE.txt` named the Agendabasel XML as not used.
- `serveBuild.mjs` on the unpacked `build/`. `/`, `/blog`, `/agenda`, `/credits`, `/partner`, `/rss.xml`, `/sitemap.xml`, `/agenda.json` and a PDF returned status 200. Two unknown URLs returned status 404 with `404.html`.
- The steps in [Rebuild from preserved inputs](#rebuild-from-preserved-inputs), with a local clone of commit `6a3964a` instead of the GitHub URL and the tag. The container had no network during the build. The build exited with code 0. The only network error was the expected one on `/credits`.
- The rebuilt `build/` and the preserved `build/` had the same 1454 file names. 1193 files are outside `_app/`. 1190 of them were identical after the removal of the build hashes. The 3 different files were `credits.html` (no contributors), `rss.xml` and `sitemap.xml` (build time). `agenda.json` was byte-identical.
- `pnpm run lint` passed. `pnpm run test:unit --run` passed (21 tests, 1 skipped). `pnpm run check` reported 58 errors in the same files as before this change. None is in `archiveInputs.mjs`.
- actionlint found no issue in `.github/workflows/archive.yml`.

Not tested: the archive workflow on GitHub, the upload to a release, and the repository variable `ARCHIVE_NO_AGENDA`.
GitHub allows 2 GiB for each release asset.

Earlier result: on 15 December 2026, a Chromium test of the preserved site found the external requests in [At run time](#at-run-time-in-the-visitors-browser).
