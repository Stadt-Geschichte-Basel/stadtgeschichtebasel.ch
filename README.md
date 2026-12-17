# stadtgeschichtebasel.ch

The open-source code of the digital portal of Stadt.Geschichte.Basel.

[![GitHub issues](https://img.shields.io/github/issues/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch.svg)](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/issues)
[![GitHub forks](https://img.shields.io/github/forks/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch.svg)](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/network)
[![GitHub stars](https://img.shields.io/github/stars/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch.svg)](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/stargazers)
[![GitHub license](https://img.shields.io/github/license/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch.svg)](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/blob/main/LICENSE.md)

## Archive and Reuse

The project Stadt.Geschichte.Basel ends on 31 December 2026. This repository holds the final source of the portal. It has no maintenance or support commitment after that date.

- **Cite:** use the concept DOI [10.5281/zenodo.25003657](https://doi.org/10.5281/zenodo.25003657) (see [Archive and citation](#archive-and-citation) and `CITATION.cff`).
- **Source archive:** the GitHub–Zenodo integration archives the source code of each release. This does not change. The source archive holds no CMS content (Hypotheses), media or rendered website. See [ARCHIVE.md](ARCHIVE.md).
- **Website archive:** the workflow `Archive` builds `sgb-portal-archive.tar.gz` in CI when a final release is published. It holds the complete rendered website (with all PDFs), the CMS inputs and the Agendabasel export that the build used. The workflow attaches the archive and its `.sha256` file to that release. See [Create the website archive](ARCHIVE.md#create-the-website-archive).
- **Zenodo deposit:** at project closure, the project team deposits the website archive by hand in one collective Zenodo record, together with the website archives of the research platform and the documentation. The website archive gets no DOI of its own. See [Zenodo and long-term deposit](ARCHIVE.md#zenodo-and-long-term-deposit).
- **Serve the preserved website:** it needs only Node. No CMS is needed. See [Serve a preserved site](ARCHIVE.md#serve-a-preserved-site).
- **Rebuild:** use the tagged source and the inputs in the website archive. See [Rebuild from preserved inputs](ARCHIVE.md#rebuild-from-preserved-inputs).
- **External services:** the partner map, the data stories, six audio files and embedded videos need external services. See [External dependencies](ARCHIVE.md#external-dependencies).
- **Accessibility:** see [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) (test record of 16 December 2026) and the [accessibility statement](https://stadtgeschichtebasel.ch/barrierefreiheitserklaerung). A draft of the updated statement is in [docs/barrierefreiheitserklaerung-entwurf.md](docs/barrierefreiheitserklaerung-entwurf.md).

## Overview

Welcome to [Stadt.Geschichte.Basel](https://stadtgeschichtebasel.ch/), a historical research project at the University of Basel in Switzerland, funded with over 9 million Swiss Francs from public and private sources, which ran from 2017 to 2026. It is a comprehensive digital and print project that aims to present the multifaceted history of Basel from its earliest beginnings to the present day. Visit [Stadt.Geschichte.Basel](https://stadtgeschichtebasel.ch) to see how our digital portal brings Basel's history to life. The live site shows the practical application of this code until the end of 2026.

[Stadt.Geschichte.Basel](https://stadtgeschichtebasel.ch/) seeks to bridge research gaps and present historical findings in accessible formats. Our project encompasses an [extensive nine-volume book series](https://www.merianverlag.ch/buecher/stadt.geschichte.basel.html), an overview volume, a digital portal, and a digital platform for research data. The project made historical research and insights accessible to scholars and the public.

This project is the open-source code of the digital portal of Stadt.Geschichte.Basel. It is a static website built with [SvelteKit](https://kit.svelte.dev/) and hosted on [GitHub Pages](https://docs.github.com/en/pages). It uses [hypotheses.org](https://sgb.hypotheses.org/) as CMS and reads the agenda from [Agendabasel](https://agendabasel.ch/) at build time.

The digital platform for research data can be found at [forschung.stadtgeschichtebasel.ch](https://forschung.stadtgeschichtebasel.ch/). The source code for the digital platform can be found [here](https://github.com/Stadt-Geschichte-Basel/forschung.stadtgeschichtebasel.ch).

## Key Features

- **Fast Static Website**: The website is built with SvelteKit, providing a fast and responsive user experience.
- **Interactive Features**: The website includes an interactive map and agenda.
- **Accessibility Testing**: Automated axe-core tests (WCAG 2.2 AA as the target) and keyboard checks cover representative pages. The project does not claim conformity. See [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) and the [accessibility statement](https://stadtgeschichtebasel.ch/barrierefreiheitserklaerung/).

![Lighthouse Score](/assets/images/pagespeed-insights.svg)

## Getting Started

### Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js**: Version 22 (tested in CI and set in `.nvmrc`). The engines field allows Node 20 to 24.
  - Download from [nodejs.org](https://nodejs.org/)
  - Check your version: `node --version`
- **pnpm**: Version 9.15.9 (set in `packageManager`)
  - Install globally: `npm install -g pnpm@9.15.9`
  - Check your version: `pnpm --version`
- **Git**: For version control
  - Download from [git-scm.com](https://git-scm.com/)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch.git
   cd stadtgeschichtebasel.ch
   ```

2. **Install dependencies**

   Use the package manager [pnpm](https://pnpm.io/installation) to install all dependencies.

   ```bash
   pnpm install --frozen-lockfile
   ```

3. **Download content from CMS**

   Run the prebuild script to download the pages, posts, and assets from [hypotheses.org](https://sgb.hypotheses.org/).

   ```bash
   pnpm run prebuild
   ```

   This script fetches all necessary content from the CMS and prepares it for the static site generation.

### Quick Start

Once installation is complete, you can start the development server:

```bash
pnpm run dev
```

The development server will start at `http://localhost:5173` (or another port if 5173 is in use). The site will automatically reload when you make changes to the source files.

## Repository Structure

Understanding the project layout will help you navigate and contribute more effectively:

```
stadtgeschichtebasel.ch/
├── .github/              # GitHub Actions workflows and templates
│   ├── workflows/        # CI/CD pipelines (build, test, deploy)
│   └── ISSUE_TEMPLATE/   # Issue templates for bugs and features
├── assets/               # Static assets and images
├── src/                  # Source code
│   ├── lib/              # Reusable libraries and utilities
│   │   ├── components/   # Svelte components
│   │   ├── data/         # Data utilities and helpers
│   │   └── images/       # Image processing utilities
│   ├── pages/            # Generated pages from CMS (created by prebuild)
│   ├── posts/            # Generated posts from CMS (created by prebuild)
│   ├── routes/           # SvelteKit routes and pages
│   ├── params/           # Route parameter matchers
│   └── app.html          # HTML template
├── static/               # Static files served as-is
│   └── files/            # Downloaded CMS files (WebP images and documents)
├── tests/                # Test files
├── svelte.config.js      # SvelteKit configuration
├── vite.config.js        # Vite build tool configuration
├── tailwind.config.ts    # Tailwind CSS configuration
├── package.json          # Project dependencies and scripts
└── README.md             # This file
```

### Key Directories and Files

- **`src/routes/`**: Contains the application routes following SvelteKit's file-based routing system
- **`src/lib/`**: Shared libraries, components, and utilities
- **`src/lib/downloadPostsPagesAssets.mjs`**: Script that fetches content from hypotheses.org CMS. It converts each CMS image to one WebP file (see [CMS Images](docs/ARCHITECTURE.md#cms-images)).
- **`src/pages/` and `src/posts/`**: Auto-generated from CMS (don't edit manually)
- **`static/`**: Public files served directly (images, fonts, etc.)
- **`.github/workflows/`**: CI/CD pipelines for testing and deployment to GitHub Pages

## Usage

### Development Commands

Run the development server with hot module replacement:

```bash
pnpm run dev
```

Access the site at `http://localhost:5173` and make changes to see them reflected immediately.

### Building for Production

Build the static site for production:

```bash
pnpm run build
```

This creates an optimized production build in the `build/` directory.

Check the size and the references of the build:

```bash
pnpm run audit:build
```

Check the critical, sitemap and legacy URLs of a deployed site (see [Deployment](docs/DEPLOYMENT.md#audit-a-deployment)):

```bash
pnpm run audit:deployment [baseURL]
```

`pnpm run build` also runs [Jampack](https://jampack.divriots.com/) (`postbuild`) on the build.

Build from preserved CMS inputs, without the CMS download (see [ARCHIVE.md](ARCHIVE.md)):

```bash
AGENDA_XML_FILE=archive/agendabasel-export.xml pnpm run build:preserved
```

Serve a build without dependencies and without the CMS:

```bash
node src/lib/serveBuild.mjs build
```

Preview the production build locally:

```bash
pnpm run preview
```

### Code Quality

Check TypeScript types and Svelte components:

```bash
pnpm run check
```

Watch mode for continuous checking:

```bash
pnpm run check:watch
```

Lint your code (runs Prettier and ESLint):

```bash
pnpm run lint
```

Format your code with Prettier:

```bash
pnpm run format
```

### Testing

Run end-to-end tests with Playwright:

```bash
pnpm run test
```

Run unit tests with Vitest:

```bash
pnpm run test:unit
```

### Cleaning Generated Content

If you need to reset the downloaded content from the CMS:

```bash
pnpm run clean
```

This removes all downloaded pages, posts, and assets. Run `pnpm run prebuild` again to re-download them.

## Development Workflow

### Typical Development Cycle

1. **Fetch latest changes**

   ```bash
   git pull origin main
   ```

2. **Update dependencies** (if package.json changed)

   ```bash
   pnpm install
   ```

3. **Download latest content** (if CMS content changed)

   ```bash
   pnpm run prebuild
   ```

4. **Start development server**

   ```bash
   pnpm run dev
   ```

5. **Make your changes** in the `src/` directory

6. **Test your changes**

   ```bash
   pnpm run lint      # Check code quality
   pnpm run check     # Check types
   pnpm run test      # Run tests
   ```

7. **Commit your changes**
   ```bash
   git add .
   pnpm run commit    # Uses Commitizen for conventional commits
   ```

## Troubleshooting

### Common Issues and Solutions

#### Port Already in Use

**Issue**: Development server fails to start with "Port 5173 is already in use"

**Solution**: Either stop the process using that port or use a different port:

```bash
pnpm run dev -- --port 3000
```

#### Prebuild Script Fails

**Issue**: `pnpm run prebuild` fails or times out

**Solution**:

- Check your internet connection
- Verify that hypotheses.org is accessible
- Try running the script again (sometimes it's a temporary network issue)
- Clear the generated content and try again:
  ```bash
  pnpm run clean
  pnpm run prebuild
  ```

#### Build Errors After Pulling Changes

**Issue**: Build fails after pulling new changes

**Solution**:

1. Clean install dependencies:
   ```bash
   rm -rf node_modules
   pnpm install --frozen-lockfile
   ```
2. Re-download CMS content:
   ```bash
   pnpm run clean
   pnpm run prebuild
   ```

#### Playwright Tests Fail

**Issue**: Tests fail with browser-related errors

**Solution**: Install Playwright browsers:

```bash
pnpm exec playwright install --with-deps
```

#### Jampack Errors During Build

**Issue**: `pnpm run postbuild` fails

**Solution**: Clear the jampack cache and rebuild:

```bash
rm -rf build/_jampack/
pnpm run build
pnpm run postbuild
```

#### Node Version Mismatch

**Issue**: Errors related to incompatible Node.js version

**Solution**: Use Node.js version 22. Use [nvm](https://github.com/nvm-sh/nvm) to manage versions:

```bash
nvm install 22
nvm use 22
```

## Technology Stack

This project is built with modern web technologies:

- **[SvelteKit](https://kit.svelte.dev/)**: Application framework for Svelte
- **[Svelte](https://svelte.dev/)**: UI component framework
- **[Vite](https://vitejs.dev/)**: Build tool and development server
- **[Tailwind CSS](https://tailwindcss.com/)**: Utility-first CSS framework
- **[Skeleton UI](https://www.skeleton.dev/)**: UI component library
- **[MDsveX](https://mdsvex.pngwn.io/)**: Markdown preprocessor for Svelte
- **[Playwright](https://playwright.dev/)**: End-to-end testing framework
- **[Vitest](https://vitest.dev/)**: Unit testing framework
- **[Jampack](https://jampack.divriots.com/)**: Post-build optimization tool
- **[GitHub Pages](https://docs.github.com/en/pages)**: Hosting platform

## Additional Documentation

- **[FAQ](docs/FAQ.md)**: Frequently asked questions and answers
- **[Architecture](docs/ARCHITECTURE.md)**: Technical architecture and design decisions
- **[Archive](ARCHIVE.md)**: Website archive, local serving and rebuild from preserved inputs
- **[Accessibility](docs/ACCESSIBILITY.md)**: Tests and known limits
- **[Deployment](docs/DEPLOYMENT.md)**: GitHub Pages deployment (the cutover and rollback sections are historical)
- **[Contributing Guidelines](CONTRIBUTING.md)**: How to contribute to this project
- **[Code of Conduct](CODE_OF_CONDUCT.md)**: Our community guidelines
- **[Security Policy](SECURITY.md)**: How to report security vulnerabilities
- **[Changelog](CHANGELOG.md)**: Project version history

## Support and Contributions

The project ends on 31 December 2026. After that date, nobody maintains this repository. The project gives no support and reviews no issues or pull requests. Contact for questions about the project: info@stadtgeschichtebasel.ch (expected to work until the end of 2031). Report a security issue as described in [SECURITY.md](SECURITY.md). You may fork the code under its licence.

## Archive and citation

This repository holds the source code of the portal. The Zenodo archive of a tagged release holds source code only. It does not hold the rendered website, the content management system, the Hypotheses blog content, or the research data. The website archive `sgb-portal-archive.tar.gz` holds the rendered website and the CMS content. It is attached to the GitHub release. At project closure, it goes into one collective Zenodo record without a DOI of its own (see [ARCHIVE.md](ARCHIVE.md#zenodo-and-long-term-deposit)).

Cite the software with the concept DOI [10.5281/zenodo.25003657](https://doi.org/10.5281/zenodo.25003657). Cite a specific release with its version DOI. The release v1.0.0-rc.1 has the version DOI [10.5281/zenodo.25003658](https://doi.org/10.5281/zenodo.25003658). See `CITATION.cff`.

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25003657.svg)](https://doi.org/10.5281/zenodo.25003657)
[![Software Heritage](https://archive.softwareheritage.org/badge/origin/https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/)](https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch)

### Rights

- Code: GNU Affero General Public License v3.0.
- Fonts: `static/fonts` holds Euclid Circular B. The project holds a licence for this commercial font. The licence does not pass to third parties. Third parties need their own licence for Euclid Circular B. Remove or replace the font files before you reuse the code.
- Content: texts and images from the blog belong to their authors and rights holders. They are not part of the AGPL grant.
- Dependencies: build-time packages in `devDependencies` have open audit findings. See [SECURITY.md](SECURITY.md).

## Versioning

We use [SemVer](http://semver.org/) for versioning. For the versions available, see the [tags on this repository](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/tags).

## Authors and acknowledgment

- **Moritz Mähr** - [maehr](https://github.com/maehr)
- **Nico Görlich** - [koilebeit](https://github.com/koilebeit)
- **Moritz Twente** - [mtwente](https://github.com/mtwente)

See also the list of [contributors](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/graphs/contributors) who participated in this project.

## License

This project is licensed under the GNU Affero General Public License v3.0 - see the [LICENSE.md](LICENSE.md) file for details.
