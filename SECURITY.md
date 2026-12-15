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

`pnpm audit` on 15 December 2026 (after [#252](https://github.com/Stadt-Geschichte-Basel/stadtgeschichtebasel.ch/pull/252)) reports 13 findings: 1 high, 10 moderate and 2 low. No finding is critical. `pnpm audit --prod` reports none, but this result says little: the project lists all packages as `devDependencies`, including packages that the build bundles into the browser code (for example `svelte`, `svelte-maplibre` and the SvelteKit client). The audit covers them like all others. The findings below are in code paths that the website does not use or that run at build time. The published website is static HTML, CSS, JavaScript and media. It has no server runtime.

| Package                                                        | Findings                                                                   | Fix needs                                   | Risk for the static website                                                                          |
| -------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `@sveltejs/kit` 2.70.4                                         | 1 high, 1 moderate, 2 low (remote functions, form handling, cache headers) | SvelteKit 3 (needs Vite 8 and TypeScript 6) | The code does not use remote functions or form actions. The site ships no server.                    |
| `glob`, `minimatch` (under `vite-plugin-tailwind-purgecss`)    | 4 moderate                                                                 | New major versions                          | Build time only. They process the project files, not visitor input.                                  |
| `css-what`, `esbuild`, `file-type` (under `@divriots/jampack`) | 5 moderate                                                                 | New major versions                          | Build time only. `esbuild` has a finding for its development server, which the build does not start. |

The project did not upgrade these packages, because the upgrades are migrations. Do not run a build with untrusted input. If you reuse the code, update the dependencies first.
