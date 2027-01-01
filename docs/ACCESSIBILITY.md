# Accessibility

The public statement is the page [Barrierefreiheitserklärung](https://stadtgeschichtebasel.ch/barrierefreiheitserklaerung). The page is CMS content in Hypotheses (page ID 5467). This repository cannot change it. This document records the tests and the limits of the portal. The test target is WCAG 2.2 level AA. The project does not claim conformity. The project ends on 31 December 2026. After that date, nobody maintains the portal or repeats these tests.

[barrierefreiheitserklaerung-entwurf.md](barrierefreiheitserklaerung-entwurf.md) is a German draft of the updated statement. It uses the results of 16 December 2026. The editors must paste it into the Hypotheses page after this pull request is deployed. The repository does not publish it.

## Test Record of 16 December 2026

- **Basis:** a local build of this repository (pull request #253, commit `53591e4`) with the Hypotheses content of 16 December 2026. For comparison, the same automated checks ran on the published website (`main`) on the same day.
- **Tools:** axe-core 4.14.1 (tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), Playwright 1.64.1, Chrome 156.0.8078.4, SvelteKit 2.70.4. The build ran in Docker `node:22` (Node 22.24.0, pnpm 9.15.9).
- **Widths:** 1280 pixels and 320 CSS pixels (400 % zoom). A second check for horizontal scrolling used 640 CSS pixels (200 % zoom).

### Automated Results

| Page                                                                       | Published website (`main`) | Pull request build       |
| -------------------------------------------------------------------------- | -------------------------- | ------------------------ |
| `/`                                                                        | no violation               | no violation             |
| `/partner`                                                                 | `select-name` (1)          | no violation             |
| `/blog/basel-digital-stadtgeschichte-entdecken-und-erforschen`             | no violation               | no violation             |
| `/data-stories`                                                            | `list` (1)                 | no violation             |
| `/agenda`                                                                  | `nested-interactive` (3)   | `nested-interactive` (3) |
| `/baende`, `/blog`, `/credits`, `/projekt`, `/barrierefreiheitserklaerung` | no violation               | no violation             |

The results at 1280 pixels and at 320 CSS pixels are the same. No page scrolls horizontally at 320 or 640 CSS pixels. These states also have no violation: the open navigation drawer at 375 and 320 CSS pixels, and `/partner` after a partner is selected.

### Manual Checks with Scripts

- **Keyboard:** the first 45 presses of Tab on `/` (1280 and 320 pixels), `/partner`, one article and `/data-stories`. Each stop has a visible focus outline. Each stop is in the viewport and no other element covers it.
- **Skip link:** it receives the focus first and moves to `#page-content`.
- **Navigation drawer:** it is a dialog with the name «Menü». The focus stays in the dialog. Escape closes it and returns the focus to the menu button.
- **Landmarks and headings:** `/`, `/partner`, the article and `/data-stories` each have a banner, a main area, a navigation «Hauptmenü», a footer navigation «Fusszeile» and one `h1`. Their language is `de-CH`.
- **Partner page:** the selector has a name and lists the full partner names. The map and its controls have German names. A list below the map shows all 36 partners with name, address and website.
- **Data stories:** each of the 8 frames has the title of its story.
- **Images in links:** the build has 0 linked images without a name. The image of the research platform on the home page has the alternative text «Screenshot der Forschungsdatenplattform.».
- **Agenda filter:** Tab and Enter operate the filter buttons.

### Not Performed

- Screen readers (for example VoiceOver or NVDA).
- Touch screens and browsers other than Chrome.
- Text resize without zoom.
- PDF files and audio files.
- Third-party content: ArcGIS StoryMaps, Vimeo, YouTube, Agendabasel and swisstopo.

Automated tests find only part of the problems. These tests do not prove accessibility.

## What the Regression Tests Cover

`tests/accessibility.test.js` runs in CI with Playwright and axe-core (same tags as above).

- Complete pages: home, volumes (`/baende`), blog list, one article, `/partner`, `/data-stories` and the statement page. Each page has no axe violation.
- The same pages do not scroll horizontally at 320 CSS pixels.
- The skip link receives focus first and moves to `#page-content`.
- On a 375-pixel screen, the hidden sidebar takes no focus. The menu dialog has a name. Escape closes it and returns the focus to the menu button.
- The partner selector has a name. The map and its zoom button have German names. A list shows the same partners as the map.
- Each data story frame has the title of its story.

`tests/test.js` also tests the footer, the project notice (including focus after closing it) and the landmarks.

## Where Content Comes From

| Content                                                                                  | Source                                                                              |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Pages (`src/pages`) and posts (`src/posts`), including images and alternative texts      | Hypotheses. The prebuild step overwrites them.                                      |
| Agenda events                                                                            | Agendabasel. The build reads the export. This repository cannot correct the events. |
| Data story content                                                                       | ArcGIS StoryMaps. This repository holds only the links, titles and frames.          |
| Base map of the partner page                                                             | swisstopo                                                                           |
| Navigation, footer, project notice, partner page, agenda page, data story pages, credits | This repository                                                                     |

Do not edit `src/pages` or `src/posts` in this repository.

## Known Limits

The agenda is not on the website after version 1.0.0. Its limit applies to the archive of version 1.0.0 only.

| Barrier                                                                                                                                                           | Effect                                                                       | Alternative                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| The agenda filter buttons (Skeleton `RadioGroup`) have the axe violation `nested-interactive` (3). The preselected button reports `aria-checked="false"` on load. | Screen readers can announce the filter incompletely or with the wrong state. | The same events are on [Agendabasel](https://agendabasel.ch/).                                    |
| The map on `/partner` shows the partners only as graphics. The keyboard cannot reach the markers.                                                                 | The map is not usable with a screen reader or without a mouse.               | The list below the map has the same names, addresses and websites. A skip link leads to the list. |
| 515 of 1045 images in the build have an empty alternative text (68 HTML files). Most of them are in older posts and are probably decorative.                      | Screen readers do not describe images that have content.                     | Captions and text describe many images. The editors can add alternative texts in Hypotheses.      |
| The data stories are external pages (ArcGIS StoryMaps).                                                                                                           | Not tested.                                                                  | None in the portal.                                                                               |
| Embedded videos (Vimeo, YouTube).                                                                                                                                 | Not tested.                                                                  | None in the portal.                                                                               |

## Editorial Task

The owner must update the portal statement in Hypotheses («Portal-Erklärung in Hypotheses aktualisieren»). Use the draft [barrierefreiheitserklaerung-entwurf.md](barrierefreiheitserklaerung-entwurf.md). Paste it only after pull request #253 is merged and deployed, because the draft describes that state.
