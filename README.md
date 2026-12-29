# FlightLens

FlightLens is a read-only UAV flight-test workspace. It works with recorded CSV files and deterministic synthetic data. It has no aircraft connection, control commands or write access to recordings.

## Phase 4

On first visit, Overview opens a synthetic normal-operation session. **Clear Demo** empties the workspace. **Try Demo** reopens it. The session selector also offers voltage sag, current spikes, elevated temperature and missing measurements. All five scenarios are illustrative, independent of Colony aircraft specifications. Each contains 241 samples spaced one second apart.

**Import Telemetry** accepts a file by browsing or dropping it into the dialog. Download the example there, review the first ten time-ordered rows and confirm loading. A matching imported ID prompts replacement in memory. The current selection follows navigation. Telemetry Explorer shows the traces and preview. Refreshing discards imports. Only the first-visit flag is stored locally.

Overview opens at the latest sample. Drag the scrubber or use its arrow keys to inspect recorded samples. The dashed chart cursor and cards follow the selection. Hovering synchronizes chart tooltips by timestamp. Changing sessions resets the selection to the latest sample.

Electrical Analysis shows session extrema and time-weighted power. Instantaneous power in watts is voltage times current. Signed energy in Wh sums the average power at each pair of consecutive endpoints multiplied by their elapsed seconds and divided by 3600. Missing voltage or current excludes both adjoining intervals. Energy resumes from the known subtotal, with incomplete coverage labelled. A missing temperature does not interrupt power. A recording with no covered intervals has no energy total or average power.

Diagnostics flags individual readings below 22 V, above 25 A or above 55 °C by default, plus each missing measurement. The thresholds are illustrative only and independent of aircraft specifications. Select a timestamp in the table to inspect that sample. Threshold changes apply across sessions until refresh.

## CSV format

Use UTF-8, comma separators, one record per line and one session per file. Maximum 5 MiB, 20,000 samples and 100 columns. Headers are case insensitive and can appear in any order. Extra columns are ignored.

```csv
timestamp_s,voltage_v,current_a,temperature_c,sensor_status,session_id
0,24.61,11.7,25.1,ok,synthetic-example
1,,12.1,25.2,partial,synthetic-example
```

Timestamps must be unique, non-negative seconds. Voltage must be non-negative. Signed current is allowed. Temperature is in degrees Celsius. Use blank cells, NA, N/A or null for missing measurements. These values remain gaps. Sensor status and session ID are required text fields up to 100 characters each. Quote fields containing commas and double embedded quotes.

## Development

Use Node.js 24 and npm 11. Use the checked-in lockfile. The Phase 3 security review predates the current dependency upgrades. Keep the development server on loopback.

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
