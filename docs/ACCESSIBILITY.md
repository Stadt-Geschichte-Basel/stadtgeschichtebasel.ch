# Accessibility

The public statement is the page [Barrierefreiheitserklärung](https://stadtgeschichtebasel.ch/barrierefreiheitserklaerung). It is CMS content (Hypotheses page 5467). This document records the tests and the limits of the portal. The test target is WCAG 2.2 level AA. The project does not claim conformity.

## What the Tests Cover

`tests/accessibility.test.js` runs in CI with Playwright and axe-core (tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`).

- Complete pages: home, volumes (`/baende`), blog list, one article, `/partner`, `/data-stories` and the statement page. Each page has no axe violation.
- The same pages do not scroll horizontally at 320 CSS pixels. This is the width of a 400 % zoom on a 1280-pixel screen.
- The skip link receives focus first and moves to `#page-content`.
- On a 375-pixel screen, the hidden sidebar takes no focus. The menu dialog has a name. Escape closes it and returns the focus to the menu button.
- The partner selector has a name. A list shows the same partners as the map.
- Each data story frame has the title of its story.

`tests/test.js` also tests the footer, the project notice (including focus after closing it) and the landmarks.

Automated tests do not prove accessibility. No test with a screen reader is on record for the portal.

## Where Content Comes From

| Content                                                                             | Source                                         | Who fixes it                      |
| ----------------------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------- |
| Pages (`src/pages`) and posts (`src/posts`), including images and alternative texts | Hypotheses. The prebuild step overwrites them. | CMS editors in Hypotheses         |
| Navigation, footer, project notice, partner page, agenda, data stories, credits     | This repository                                | Code (not after 31 December 2026) |

Do not edit `src/pages` or `src/posts` in this repository.

## Known Limits

- The map on `/partner` is not accessible to screen readers. The list below the map has the same names, addresses and websites.
- The agenda filter buttons (Skeleton `RadioGroup`) have an axe violation `nested-interactive`. The page is not part of the test set. The editorial switch removes or changes the agenda.
- Many images in older posts have an empty alternative text (516 `alt=""` attributes in the build of 15 December 2026). Most of them are probably decorative. The CMS editors did not review them.
- The data stories are external pages (ArcGIS StoryMaps). The portal does not test them.
- Embedded videos (Vimeo, YouTube) are not tested.

## Changes Made in the CMS

On 15 December 2026, the editors made two changes in Hypotheses. They did not change the project banner or the closure articles.

- **Home page (`startseite`, ID 4550):** the image `FDP_Screenshot` (media ID 8596) now has the alternative text "Screenshot der Forschungsdatenplattform." The empty text gave the link to the research platform no name (axe `link-name`). `tests/accessibility.test.js` checks the home page without any exclusion.
- **Statement (`barrierefreiheitserklaerung`, ID 5467):** the text now follows the [statement of the research platform](https://forschung.stadtgeschichtebasel.ch/barrierefreiheitserklaerung.html) of 14 December 2026: past tense, project end, WCAG 2.2 AA as the target without a promise of conformity, a section on the tests of the portal, the limits of data stories, videos, alternative texts, the agenda filter and DaSCH, the date of 15 December 2026 and the contact until about the end of 2031.

### Still open

The statement keeps its old paragraph on the partner map. After the pull request with the partner list is merged and deployed, replace that paragraph with:

> Auf der Portal-Seite «Partner» ist eine Karte eingebunden, die nicht barrierefrei ist: Sie verwendet Komponenten von Drittanbietern. Unter der Karte zeigt eine Liste Name, Adresse und Webseite aller Partner als Text.

Do not publish this sentence before the deployment. The live site has no such list until then.
