# Accessibility

The public statement is the page [Barrierefreiheitserklärung](https://stadtgeschichtebasel.ch/barrierefreiheitserklaerung). It is CMS content (Hypotheses page 5467). This document records the tests and the limits of the portal. The test target is WCAG 2.2 level AA. The project does not claim conformity.

## What the Tests Cover

`tests/accessibility.test.js` runs in CI with Playwright and axe-core (tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`).

- Complete pages: home, volumes (`/baende`), blog list, one article, `/partner`, `/data-stories` and the statement page. Each page has no axe violation, with one exception: the test skips the link around the `FDP_Screenshot.webp` image on the home page. This link has a known `link-name` violation, because the CMS image has no alternative text (see [Changes Needed in the CMS](#changes-needed-in-the-cms)). The test does not show that the complete home page is free of violations.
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

## Changes Needed in the CMS

Do not make these changes in the repository. An editor with access makes them in the Hypotheses back end. Run the build after the change.

### 1. Home page: alternative text of the screenshot

- Page: `startseite` (ID 4550).
- Image: `FDP_Screenshot` (media ID 8596). The media library has no alternative text for it.
- Problem: the image is the only content of the link to the research platform. Its empty `alt` gives the link no name (axe `link-name`).
- Change: in the page editor, select the image and set the alternative text to `Screenshot der Forschungsdatenplattform.` The next image on the page uses the same pattern.

### 2. Accessibility statement: align it with the research platform

- Page: `barrierefreiheitserklaerung` (ID 5467). Compare with the [statement of the research platform](https://forschung.stadtgeschichtebasel.ch/barrierefreiheitserklaerung.html) of 14 December 2026.
- Publish the changes after the pull request with the fixes is deployed. Some sentences describe these fixes.

Replace or add the following text. Text that is not listed stays as it is.

**Einleitung.** Replace the first two paragraphs and the second part of the third with:

> Das Team der Stadt.Geschichte.Basel ist der Überzeugung, dass der Zugang zu Informationen und Kommunikation ein grundlegendes Menschenrecht ist. Stadt.Geschichte.Basel hat sich daher während des Projekts um ein barrierefreies Webangebot bemüht: Alle Inhalte und Dienstleistungen des Webangebots von Stadt.Geschichte.Basel sollten möglichst einfach und uneingeschränkt für Besucher\*innen mit unterschiedlichen Fähigkeiten oder Einschränkungen zugänglich sein.
>
> Die Erklärung ist ausserdem eine Dokumentation der Schritte, die bereits im Bereich Barrierefreiheit umgesetzt wurden. Seit Beginn des Projektes wurde darauf geachtet, Webseite und Inhalte mit der Barrierefreiheitserklärung abzugleichen.
>
> Das Projekt Stadt.Geschichte.Basel endet am 31. Dezember 2026. Diese Erklärung beschreibt den Abschlussstand vom [Datum der Veröffentlichung]. Nach Projektende werden die Websites nicht mehr gewartet oder weiterentwickelt. Die Ergebnisse früherer Prüfungen stehen im Abschnitt «aktueller Status».

**Standards und Richtlinien.** Replace the first sentence with:

> Stadt.Geschichte.Basel hat sich bei der Entwicklung an den international anerkannten Richtlinien für barrierefreie Webinhalte (Web Content Accessibility Guidelines, WCAG 2.1) orientiert. Als Zielvorgabe für den Abschlussstand gilt WCAG 2.2, Stufe AA. Diese Erklärung sichert keine Konformität zu.

**Aktueller Status → Schulung der Mitarbeitenden.** Replace the first sentence with: `Die Mitarbeiter*innen von Stadt.Geschichte.Basel haben sich während des Projekts im Bereich Barrierefreiheit weitergebildet.`

**Aktueller Status → new subsection «Prüfungen des Portals»:**

> Das Portal wurde automatisch mit axe-core und Playwright geprüft. Die Prüfung umfasst die Startseite, die Bände, die Blogübersicht, einen Blogbeitrag, die Partnerseite, die Data Stories und diese Erklärung. Geprüft wurden ausserdem die Bedienung mit der Tastatur, der Sprunglink zum Seiteninhalt, die mobile Navigation und die Darstellung bei einer Breite von 320 CSS-Pixeln (400 % Zoom). Diese Prüfungen belegen keine vollständige Konformität. Eine Prüfung mit Screenreadern liegt nicht vor.

**Nicht barrierefreie Funktionen → Unvereinbarkeit.** Replace the paragraph about the partner map with:

> Auf der Portal-Seite «Partner» ist eine Karte eingebunden, die nicht barrierefrei ist: Sie verwendet Komponenten von Drittanbietern. Unter der Karte zeigt eine Liste Name, Adresse und Webseite aller Partner als Text.

Add these paragraphs after it:

> Die Data Stories sind externe Seiten (ArcGIS StoryMaps). Das Portal bettet sie ein. Ihre Barrierefreiheit wurde nicht geprüft. Dasselbe gilt für eingebettete Videos von Vimeo und YouTube.
>
> In älteren Blogbeiträgen fehlen bei einem Teil der Bilder Alternativtexte.
>
> Die Forschungsdatenplattform liest ihre Daten seit Dezember 2026 aus der Plattform DaSCH. Objekte ohne frei nutzbares Bild zeigen ein Platzhalterbild. Der Platzhalter ersetzt keine Bildbeschreibung. Die Metadaten bleiben als Text zugänglich. Originaldateien (Bilder, PDF, CSV, GeoJSON) lädt Ihr Browser direkt von DaSCH. Für die Angebote von DaSCH gilt diese Erklärung nicht.

If the agenda stays online, add: `Die Filter der Agenda sind für Screenreader nur eingeschränkt bedienbar.`

**Erstellung der Erklärung.** Replace the last sentence with: `Die Erklärung wurde am 5. März 2024 auf Grundlage der Barrierefreiheitserklärungen der Stiftung «Zugang für Alle» und der ETH Zürich verfasst und am [Datum der Veröffentlichung] aktualisiert.`

**Feedback und Kontaktinformationen.** Add: `Die Adresse bleibt voraussichtlich bis Ende 2031 erreichbar.`

The editor sets `[Datum der Veröffentlichung]` to the real date. Do not change the wording of the project banner or the scheduled closure articles.
