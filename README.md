# FlightLens

FlightLens is a read-only UAV flight-test workspace. It works with recorded CSV files and deterministic synthetic data. It has no aircraft connection, control commands or write access to recordings.

## Phase 3

On first visit, Overview opens a synthetic normal-operation session. **Clear Demo** empties the workspace. **Try Demo** reopens it. The session selector also offers voltage sag, current spikes, elevated temperature and missing measurements. All five scenarios are illustrative, independent of Colony aircraft specifications. Each contains 241 samples spaced one second apart.

**Import Telemetry** accepts a file by browsing or dropping it into the dialog. Download the example there, review the first ten time-ordered rows and confirm loading. A matching imported ID prompts replacement in memory. The current selection follows navigation. Telemetry Explorer shows the traces and preview. Refreshing discards imports. Only the first-visit flag is stored locally.

Overview displays the latest sample, including gaps. Power, energy, replay, anomaly detection, test comparisons and reports remain planned.

## CSV format

Use UTF-8, comma separators, one record per line and one session per file. Maximum 5 MiB, 20,000 samples and 100 columns. Headers are case insensitive and can appear in any order. Extra columns are ignored.

```csv
timestamp_s,voltage_v,current_a,temperature_c,sensor_status,session_id
0,24.61,11.7,25.1,ok,synthetic-example
1,,12.1,25.2,partial,synthetic-example
```

Timestamps must be unique, non-negative seconds. Voltage must be non-negative. Signed current is allowed. Temperature is in degrees Celsius. Use blank cells, NA, N/A or null for missing measurements. These values remain gaps. Sensor status and session ID are required text fields up to 100 characters each. Quote fields containing commas and double embedded quotes.

## Development

Use Node.js 24 and npm 11. Review [dependency risks](SECURITY.md) before running local tooling. Keep the development server on loopback.

```sh
npm ci
npm test
npm run lint
npm run build
npm run dev
```

The build checks TypeScript and produces static assets in `dist/`. Use `npm run preview` for a local production preview.

## Layout

- `src/app/` contains navigation, shared session selection and Overview.
- `src/telemetry/` defines the model, CSV validation and synthetic scenarios.
- `src/components/` contains reusable controls, import preview and Recharts plots.
- `src/styles/` contains Tailwind CSS and workspace styles.
- `tests/` covers parsing, synthetic data, session rendering and empty states.

Keep local recordings in the ignored `local-data/` directory and out of version control.
