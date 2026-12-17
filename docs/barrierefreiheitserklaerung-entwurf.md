# Draft: accessibility statement of the portal

This file is a draft for the editors. It is not published by this repository.
Paste the German text below into the Hypotheses page «Barrierefreiheitserklärung» (page ID 5467).
Paste it only after pull request #253 is merged and deployed. The results describe that state, not the current website.
Copy the rendered text from GitHub, not the Markdown source, so that the headings and the table stay intact.
The portal shows the page at <https://stadtgeschichtebasel.ch/barrierefreiheitserklaerung> after the next build.
The test record in English is in [ACCESSIBILITY.md](ACCESSIBILITY.md).

---

## Einleitung

Stadt.Geschichte.Basel hat sich während des Projekts um ein barrierefreies Webangebot bemüht. Alle Inhalte und Dienstleistungen sollten möglichst einfach und uneingeschränkt für Besucher\*innen mit unterschiedlichen Fähigkeiten oder Einschränkungen zugänglich sein. Diese Erklärung gilt für das Portal stadtgeschichtebasel.ch und dokumentiert die umgesetzten Massnahmen.

Das Projekt endet am 31. Dezember 2026. Diese Erklärung beschreibt den Abschlussstand vom 16. Dezember 2026. Danach wird die Website nicht mehr gewartet oder weiterentwickelt. Es gibt keine Zusage zu Schulungen, regelmässigen Prüfungen oder Verbesserungen. Die Website liegt danach als Archiv vor (Quellcode und Website-Archiv auf GitHub und Zenodo). Die Erklärung sichert keine Konformität zu.

## Geltungsbereich

Diese Erklärung gilt für das Portal stadtgeschichtebasel.ch (Startseite, Bände, Blog, Agenda, Partnerseite, Data Stories und die übrigen Informationsseiten). Ausgenommen sind Inhalte externer Dienste, die das Portal einbettet oder verlinkt: die Data Stories auf ArcGIS StoryMaps, Videos von Vimeo und YouTube, die Veranstaltungsdaten von Agendabasel und die Kartengrundlage von swisstopo. Die beiden anderen Websites haben eigene Erklärungen: [Dokumentationsplattform](https://dokumentation.stadtgeschichtebasel.ch/products/interna/barrierefreiheit/) und [Forschungsdatenplattform](https://forschung.stadtgeschichtebasel.ch/barrierefreiheitserklaerung.html).

## Standards und Richtlinien

Stadt.Geschichte.Basel hat sich bei der Entwicklung an den [Web Content Accessibility Guidelines (WCAG) 2.1](https://www.w3.org/WAI/standards-guidelines/wcag/glance/) orientiert. Als Zielvorgabe für den Abschlussstand gilt WCAG 2.2, Stufe AA. Diese Erklärung sichert keine Konformität zu. Die von der Web Accessibility Initiative des World Wide Web Consortiums (W3C) erarbeiteten WCAG-Richtlinien umfassen als Grundlagen für uneingeschränkten Zugang und Nutzung einer Website die vier Grundprinzipien Wahrnehmbar, Bedienbar, Verständlich und Robust.

### Wahrnehmbar (_perceivable_)

Dieses Grundprinzip garantiert den Umstand, dass Informationen und Komponenten der Benutzeroberfläche so dargestellt werden, dass sie wahrnehmbar sind. Beispielsweise reichen Bildbeschreibungen eines Bildes nicht aus, um vollständig sichtbar für alle Nutzer\*innen zu sein. Es ist daher zentral, jeweils neben den Bildunterschriften auch passende Alternativtexte zu schreiben, um für den Screenreader erkennbar zu sein.

### Bedienbar (_operable_)

Die Komponenten der Benutzeroberfläche und die Navigation müssen bedienbar sein. Das bedeutet konkret, dass die gesamte Funktionalität des Inhalts über eine Tastatur bedienbar ist. Bestenfalls wird ausserdem darauf geachtet, dass die Verwendung anderer Hilfsmittel möglich ist. Ausserdem soll die Website so konzipiert sein, dass die Navigation und das Auffinden von Inhalten möglichst einfach für alle Nutzer\*innen ist.

### Verständlich (_understandable_)

Informationen und die Bedienung der Benutzeroberfläche müssen verständlich sein. So müssen einerseits die Textinhalte lesbar und verständlich sein. Andererseits muss die Navigation innerhalb der Website nachvollziehbar für alle sein. Zuletzt sollen Eingabehilfen den Nutzer\*innen dabei helfen, unter anderem mit Identifikationsmechanismen Fehler zu vermeiden und zu korrigieren.

### Robust

Der Inhalt muss so robust sein, dass er von einer Vielzahl von user agents, einschliesslich assistierender Technologien, zuverlässig interpretiert werden kann. Dies bedeutet, dass Benutzer\*innen in der Lage sein müssen, auf den Inhalt zuzugreifen, auch wenn sich die Technologien weiterentwickeln.

## Aktueller Status

### Schulung der Mitarbeitenden

Die Mitarbeiter\*innen von Stadt.Geschichte.Basel haben sich während des Projekts im Bereich Barrierefreiheit weitergebildet. So wurde beispielsweise ein Kurs von der ETH Zürich besucht, welcher den Umgang mit Alternativtexten vermittelte. Die Frage «Wie schreibt man gute Alternativtexte?» stand dabei im Zentrum. Anhand von Beispielen unterschiedlicher Bildtypen wurden die Unterschiede zwischen den Alternativtexten analysiert und besprochen. Die Erkenntnisse der Schulung flossen aktiv in die Bildbearbeitungen der Website hinein.

### Verwendete Technologien

Das Portal ist eine statische Website. Sie wird mit SvelteKit erzeugt und auf GitHub Pages veröffentlicht. Die Seiten und Blogbeiträge stammen aus dem Redaktionssystem Hypotheses. Die Partnerkarte nutzt MapLibre mit einer Kartengrundlage von swisstopo. Die Agenda zeigt Veranstaltungen von Agendabasel. Die Data Stories sind eingebettete Seiten von ArcGIS StoryMaps.

### Prüfung vom 16. Dezember 2026

- **Grundlage:** lokaler Build des Repositorys [stadtgeschichtebasel.ch](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch) (Arbeitsstand von Pull Request #253, Commit `53591e4`) mit den Inhalten aus Hypotheses vom 16. Dezember 2026. Zum Vergleich wurde am selben Tag die veröffentlichte Website automatisch geprüft.
- **Werkzeuge:** axe-core 4.14.1 (Regeln für WCAG 2.0, 2.1 und 2.2, Stufen A und AA), Playwright 1.64.1, Chrome 156.0.8078.4. Generator der Website: SvelteKit 2.70.4.
- **Geprüfte Seiten:** `/`, `/baende`, `/blog`, `/blog/basel-digital-stadtgeschichte-entdecken-und-erforschen`, `/blog/radioserie-studierende-berichten-ueber-die-umnutzung-und-den-wandel-der-basler-kaserne`, `/partner`, `/data-stories`, `/agenda`, `/credits`, `/projekt` und `/barrierefreiheitserklaerung`. Die acht Data-Story-Seiten wurden nur auf den Titel des eingebetteten Rahmens geprüft.
- **Geprüfte Zustände:** geöffnetes Navigationsmenü (375 und 320 CSS-Pixel), benutzte Partnerauswahl auf der Karte.
- **Breiten:** 1280 Pixel und 320 CSS-Pixel (entspricht 400 % Zoom). Horizontales Scrollen wurde zusätzlich bei 640 CSS-Pixeln geprüft (entspricht 200 % Zoom).
- **Manuelle, skriptgestützte Prüfungen:** Tastaturbedienung mit der Tabulatortaste und Sichtbarkeit des Fokus auf `/`, `/partner`, einem Blogbeitrag und `/data-stories`; Sprunglink zum Seiteninhalt; Fokus im Navigationsmenü und Rückgabe des Fokus mit Escape; Fokus nach dem Schliessen des Projekthinweises; Landmarks und Überschriftenstruktur aus dem Accessibility Tree; Titel der eingebetteten Data Stories; Alternativtexte verlinkter Bilder im ganzen Build.
- **Ergebnis:** axe-core meldet auf allen geprüften Seiten und in allen geprüften Zuständen keine Verstösse, ausser bei den Filtern der Agenda (siehe unten). Keine Seite scrollt bei 320 oder 640 CSS-Pixeln horizontal. Jeder geprüfte Tabulatorstopp hat einen sichtbaren Fokus und liegt im sichtbaren Bereich. Alle verlinkten Bilder haben einen Namen.
- **Nicht geprüft:** Screenreader (zum Beispiel VoiceOver oder NVDA), Bedienung mit Touch, andere Browser als Chrome, Textvergrösserung ohne Zoom, PDF-Dateien, Audiodateien und die Inhalte Dritter (ArcGIS StoryMaps, Vimeo, YouTube, Agendabasel, swisstopo).

Automatische Werkzeuge finden nur einen Teil der Probleme. Diese Prüfung ist kein Nachweis der Konformität.

## Nicht barrierefreie Funktionen

### Bekannte Barrieren und Alternativen

| Barriere                                                                                                                                              | Auswirkung                                                                                                                                               | Alternative                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Filter der Agenda (Komponente «RadioGroup» der Bibliothek Skeleton): axe-core meldet drei verschachtelte interaktive Elemente (`nested-interactive`). | Screenreader geben die Filter möglicherweise unvollständig oder doppelt aus. Der vorausgewählte Filter meldet beim Laden den Zustand «nicht ausgewählt». | Die Filter sind mit der Tastatur bedienbar. Dieselben Veranstaltungen stehen auf [Agendabasel](https://agendabasel.ch/).                                                                      |
| Partnerkarte auf der Seite «Partner»: Die Orte auf der Karte sind nur grafisch dargestellt und nicht mit der Tastatur erreichbar.                     | Personen mit Screenreader oder ohne Maus können die Karte nicht nutzen.                                                                                  | Unter der Karte steht eine Liste aller Partner mit Namen, Adresse und Website. Ein Sprunglink führt von der Karte zur Liste. Ein beschriftetes Auswahlfeld zeigt einen Partner auf der Karte. |
| Bilder in älteren Blogbeiträgen: 515 von 1045 Bildern im Build haben einen leeren Alternativtext. Viele davon sind vermutlich dekorativ.              | Bei Bildern mit Inhalt fehlt für Screenreader die Bildbeschreibung.                                                                                      | Bildunterschriften und Fliesstext beschreiben viele Bilder. Auf Anfrage beschreiben wir ein Bild per E-Mail, solange die Adresse erreichbar ist.                                              |

### Einschränkungen externer Dienste und Komponenten Dritter

- Die Data Stories sind externe Seiten von ArcGIS StoryMaps. Das Portal bettet sie mit einem Titel ein. Ihre Barrierefreiheit wurde nicht geprüft.
- Eingebettete Videos von Vimeo und YouTube wurden nicht geprüft.
- Die Partnerkarte nutzt MapLibre und die Kartengrundlage von swisstopo. Die Bedienelemente der Karte haben deutsche Namen. Die Karte selbst ist nicht barrierefrei (siehe oben).
- Die Veranstaltungsdaten der Agenda stammen von Agendabasel. Das Portal kann diese Inhalte nicht korrigieren.

## Erstellung der Erklärung zur Barrierefreiheit

Die Erklärung wurde am 5. März 2024 auf Grundlage der Barrierefreiheitserklärungen der [Stiftung «Zugang für Alle»](https://access-for-all.ch/barrierefreiheitserklaerung/) und der [ETH Zürich](https://ethz.ch/de/footer/barrierefreiheitserkl%C3%A4rung.html) verfasst und am 16. Dezember 2026 aktualisiert.

## Feedback und Kontaktinformationen

Für Feedback und Mängel in Bezug auf die Anforderungen an die Barrierefreiheit können Sie sich per E-Mail an uns wenden: [info@stadtgeschichtebasel.ch](mailto:info@stadtgeschichtebasel.ch). Die Adresse bleibt voraussichtlich bis Ende 2031 erreichbar. Eine Antwort oder eine Behebung von Mängeln nach Projektende ist nicht zugesichert.
