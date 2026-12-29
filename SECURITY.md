# Phase 3 dependency review

## Audit scope

The original report listed 10 moderate findings and one critical finding. The live npm audit request failed because this workspace could not reach the registry advisory endpoint. The offline command returned no findings without live advisory data. That result cannot establish a clean audit or confirm the original counts.

The review matched local npm advisory records against package-lock.json and checked published GitHub advisories. npm can report several dependent packages for a single underlying issue. These findings concern development tools. The static production site does not run Vite, Vitest or ESLint servers. This review does not rule out other risks.

## Open findings

- **Critical — Vite 8.2.2.** A reachable development server can permit [remote code execution](https://github.com/advisories/GHSA-p4f5-76q4-ffq7). Development and preview default to 127.0.0.1. Do not override the host, forward the port or expose it through a tunnel. Loopback limits exposure and does not patch the vulnerability. The cached Vite 8.2.6 manifest requires Rolldown ~1.2.18, unavailable in the local registry cache. Update to a patched 8.2 release before sharing a development environment.
- Vite 8.2.2 also matches cached reports for [file disclosure](https://github.com/advisories/GHSA-vfpm-58rq-9qcg), [filesystem access restrictions](https://github.com/advisories/GHSA-rq7h-c2jc-7f22), [custom middleware](https://github.com/advisories/GHSA-9jrq-w75r-8gcw) and [editor launch handling](https://github.com/advisories/GHSA-r825-w8mm-5pxw). These can affect local files and editor commands on the development machine. No custom middleware is configured.
- **Moderate — minimatch 9.0.9** under TypeScript ESLint falls in the affected ranges for [pattern amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249) and [incorrect escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4). Untrusted glob patterns can consume resources or match unintended files. FlightLens does not pass CSV contents to the linter. Updating this chain needs a compatible parent release that supports patched minimatch. The local cache lacked the complete TypeScript ESLint dependency set. No cross-major override was applied.

## Lockfile updates

npm resolved these changes from cached registry metadata. Updated package archives were unavailable for installation. Tests therefore ran with installed Vitest 4.1.0, Vite 8.2.2 and semver 7.8.5. Until installation, the existing tools remain affected.

- Vitest and @vitest/mocker 4.1.0 → 4.1.12 address [mock redirect file access](https://github.com/advisories/GHSA-82fw-gwwq-j7x9) and [mock registration code injection](https://github.com/advisories/GHSA-qxg6-89mg-rqv8).
- semver 7.8.5 → 7.8.6 addresses [excessive work parsing crafted version ranges](https://github.com/advisories/GHSA-rfgr-cjwv-66j6).

## Connected verification

With registry access, update Vite and review the remaining lint dependency chain. Run a clean install and repeat both full and production-only audits. Review dependency changes before accepting them.

```sh
npm install --save-dev --save-exact vite@8.2.6
npm ci
npm audit
npm audit --omit=dev
npm test
npm run lint
npm run build
```
