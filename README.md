# FlightLens

FlightLens is a read-only workspace for UAV flight testing and electrical diagnostics. Its data sources will be imported flight records and synthetic telemetry. The application must never connect to aircraft controls, transmit commands, or modify source recordings.

## Phase 2

The Overview includes a session selector, metric cards, expandable plots, a diagnostic timeline and a session summary. Try Demo displays illustrative chart shapes only. Import Telemetry explains the planned workflow without reading files. The other five destinations are layout previews. Navigation uses URL fragments and moves to the bottom on smaller screens.

Planned work includes recorded telemetry analysis, electrical calculations, anomaly detection, interactive replay, test comparisons, and engineering reports.

## Local development

Use Node.js 24 and npm 11. The initial install requires access to the npm registry.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The workspace should show **No telemetry loaded**.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check JavaScript and TypeScript with ESLint |
| `npm test` | Run the Vitest smoke test |
| `npm run build` | Check strict TypeScript types and produce static assets in `dist/` |
| `npm run preview` | Serve the production build locally |

## Project layout

- `src/main.tsx` mounts React.
- `src/app/` defines the application shell.
- `src/components/` contains reusable interface components.
- `src/styles/` contains Tailwind CSS and global styles.
- `tests/` contains shell checks.

Lucide React supplies interface icons. Recharts is reserved for future telemetry plots. Keep local recordings in the ignored `local-data/` directory and out of version control.
