# Security Policy

<!--
## Supported Versions

Use this section to tell people about which versions of your project are
currently being supported with security updates.

| Version | Supported          |
| ------- | ------------------ |
| 5.1.x   | :white_check_mark: |
| 5.0.x   | :x:                |
| 4.0.x   | :white_check_mark: |
| < 4.0   | :x:                |
-->

## Support Status

The project ends on 31 December 2026. After that date, nobody maintains this software and the project does not plan security updates. Only the last release is the reference. The published website is static and has no server component.

## Reporting a Vulnerability

<!--
Use this section to tell people how to report a vulnerability.

Tell them where to go, how often they can expect to get an update on a
reported vulnerability, what to expect if the vulnerability is accepted or
declined, etc.
-->

To report a security issue, please email info@stadtgeschichtebasel.ch with a description of the issue, the steps you took to create the issue, affected versions, and, if known, mitigations for the issue. This project follows a 90 day disclosure timeline. The address is expected to work until the end of 2031. After the end of the project, the project gives no answer time.

## Known Dependency Findings

`pnpm audit` on 27 December 2026 reports 17 findings: 4 high, 11 moderate and 2 low. No finding is critical. `pnpm audit --prod` reports none, but this result says little. The project lists all packages as `devDependencies`. The build puts some of them into the browser code, for example `svelte`, `svelte-maplibre` and the SvelteKit client. The full audit covers them.

The published website is static HTML, CSS, JavaScript and media. It has no server runtime.

| Package                   | Findings                  | Required upgrade                                 | Can the site reach the code?                                                                                                                                                 |
| ------------------------- | ------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@sveltejs/kit` 2.70.4    | 1 high, 1 moderate, 2 low | SvelteKit 3 (needs Vite 8 and TypeScript 6)      | The browser receives the SvelteKit client. The findings need remote functions, `use:enhance` or `setHeaders`. The code uses none of them.                                    |
| `domutils` 3.2.2          | 2 high, 4 moderate        | `domutils` 4.1.0, through new parent packages    | Not in the browser. The build reads CMS content with it, through `cheerio` and `jampack`. Harmful content can slow or stop a build. The project code reads no feeds with it. |
| `parse5` 7.3.0            | 1 high                    | `parse5` 8.1.1, through new parent packages      | Not in the browser. The build reads CMS content and the agenda data with it, through `cheerio` and `jsdom`. Harmful content can slow or stop a build.                        |
| `css-what` 6.2.2          | 3 moderate                | `css-what` 8.1.0, through new parent packages    | Not in the browser. The build parses CSS selectors with it, not visitor input.                                                                                               |
| `glob`, `minimatch` 9.0.9 | 3 moderate                | `glob` 13 and `minimatch` 11, through `purgecss` | Not in the browser. The build searches project files with patterns from the project configuration.                                                                           |

The remaining upgrades are new major versions, so the project did not make them. Do not run a build with untrusted input. If you reuse the code, update the dependencies first.
