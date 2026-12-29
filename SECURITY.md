# FlightLens security notes

## Phase 5 verification

The project uses Vite 8.4.6, typescript-eslint 8.79.0 and Vitest 4.1.12. These installed versions supersede the older toolchain discussed in the Phase 3 review. The Phase 5 work left the dependency manifest and lockfile intact.

**Audit status is unverified.** The review environment denied access to the npm advisory endpoint. No current vulnerability count is available. Passing tests and a successful build do not establish dependency security.

To check the locked dependency tree with registry access, run these commands from the repository root.

```sh
npm ci
npm audit
npm audit --omit=dev
```

Review both development-tool and runtime findings. Keep Vite development and preview servers on loopback. Publish only the static contents of `dist/`.

## Data handling

- Browser imports are read locally and kept in memory. Refreshing removes them. The application stores a first-visit flag in local storage.
- The optional Python CLI reads a local CSV and writes the summary to standard output. It has no network or server component.
- Both paths validate the recording before analysis. Treat input files and terminal output as potentially sensitive. Keep private logs outside the repository or in the ignored `local-data/` directory.
- Hosted pages require network access to retrieve static assets. For disconnected use, serve the built assets locally. FlightLens sends no telemetry to an analysis service and has no aircraft interface.

Report suspected vulnerabilities privately to the repository maintainer. Use a minimal synthetic CSV to reproduce input-related issues and omit sensitive flight records.
