# Accessibility

The public statement is the page [Barrierefreiheitserklärung](https://stadtgeschichtebasel.ch/barrierefreiheitserklaerung). The page is CMS content and is not part of this repository. This document records the tests and the limits of the portal. The test target is WCAG 2.2 level AA. The project does not claim conformity.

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

| Content                                                                             | Source                                         |
| ----------------------------------------------------------------------------------- | ---------------------------------------------- |
| Pages (`src/pages`) and posts (`src/posts`), including images and alternative texts | Hypotheses. The prebuild step overwrites them. |
| Navigation, footer, project notice, partner page, agenda, data stories, credits     | This repository                                |

Do not edit `src/pages` or `src/posts` in this repository.

## Known Limits

- The map on `/partner` is not accessible to screen readers. The list below the map has the same names, addresses and websites.
- The agenda filter buttons (Skeleton `RadioGroup`) have an axe violation `nested-interactive`. The page is not part of the test set. The editorial switch removes or changes the agenda.
- Many images in older posts have an empty alternative text (516 `alt=""` attributes in the build of 15 December 2026). Most of them are probably decorative.
- The data stories are external pages (ArcGIS StoryMaps). The portal does not test them.
- Embedded videos (Vimeo, YouTube) are not tested.
