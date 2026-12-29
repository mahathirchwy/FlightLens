# FlightLens

**An independent, civilian engineering prototype for offline analysis of recorded UAV telemetry.**

FlightLens helps an engineer review a flight log without opening several spreadsheets or connecting to an aircraft. It puts voltage, current, temperature, power and energy on the same time axis. Select a flagged reading to inspect the measurements that produced it.

![FlightLens Overview with synthetic voltage, current, temperature, power and energy traces](docs/overview.png)

## Why this exists

A peak current value alone does not show whether voltage fell at the same moment. Irregular sampling makes a simple average misleading, and treating a missing reading as zero can distort an energy estimate. FlightLens keeps each sample tied to its timestamp, displays gaps and reports how much of the recording contributes to its energy calculation.

## Explore a recording

The first visit opens a simulated session. Choose **Voltage sag** from the session selector, open **Diagnostics** and select an event timestamp. The cursor and measurement cards follow that sample across all four views.

| View | What to inspect |
| --- | --- |
| Overview | Selected readings, synchronized charts, event timeline and session summary |
| Telemetry Explorer | Expandable plots, keyboard-accessible sample scrubber and the first ten records |
| Electrical Analysis | Peak and time-weighted power, sensor extrema, energy and valid interval coverage |
| Diagnostics | Editable illustrative thresholds, flagged samples and missing measurements |

**Clear Demo** returns to an empty workspace. **Try Demo** reopens the normal session. **Import Telemetry** accepts a file by browsing or drag-and-drop. Review the preview before loading. Importing the same session ID again offers replacement in memory. Reloading clears imports and threshold changes.

### CSV format

Try [the synthetic example](examples/synthetic.csv) in either the browser or CLI. A template is also available in the import dialog.

```csv
timestamp_s,voltage_v,current_a,temperature_c,sensor_status,session_id
0,24,10,25,ok,synthetic-bench
2,24,12,26,ok,synthetic-bench
5,,11,27,partial,synthetic-bench
```

- Use one UTF-8 CSV per session, one record per line, up to 5 MiB, 20,000 samples and 100 columns. Column order and header capitalization can vary.
- Supply unique non-negative timestamps in seconds. Both tools sort by timestamp. Voltage must be non-negative. Current can be signed. Temperature is in degrees Celsius.
- Use empty cells, `NA`, `N/A` or `null` for missing measurements. Zero is a valid reading. Sensor status and session ID are required text fields up to 100 characters each.

## Electrical methodology

1. **Power** at sample *i* is `Pᵢ = Vᵢ × Iᵢ` in watts. Negative current contributes negative power.
2. **Energy** uses trapezoidal integration. Each valid interval contributes `(Pᵢ₋₁ + Pᵢ) / 2 × (tᵢ − tᵢ₋₁) / 3600` watt-hours.
3. **Average power** divides integrated watt-seconds by covered seconds. Extrema use the available measurements of each channel independently.

An interval counts only when both endpoints have valid power. The cumulative trace resumes from the known subtotal after a gap. Missing temperature alone does not interrupt integration. With no valid interval, total energy and average power are unavailable. A long interval between valid rows is integrated as recorded. Neither tool infers missing rows from an assumed sample rate.

Power and energy readings display two decimals. Calculations use unrounded values. The [shared test fixture](examples/synthetic.csv) covers five of ten seconds and integrates to 840 watt-seconds, displayed as **0.23 Wh** of partial energy.

## Run locally

Use Node.js 24 and npm 11. Installation requires package registry access.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The React and TypeScript frontend uses Recharts, Lucide React, Tailwind CSS and local CSS. Data processing runs in the browser. No account, API key, Python runtime or backend is required. Only the first-visit flag is stored in browser storage.

## Standalone Python CLI

Use Python 3.11 or later. The CLI uses only the standard library and reads the file without modifying it.

```sh
python tools/flightlens.py examples/synthetic.csv
python tools/flightlens.py --help
```

Substitute your CSV path to print measurement ranges, missing counts, coverage, peak and mean power, and signed energy. Invalid input produces an error and a nonzero exit status.

## Verification

Run from the repository root.

```sh
npm test
npm run lint
npm run build
python -m unittest discover -s tools -v
npm audit
```

Vitest and Python unittest exercise the same example recording. The build runs TypeScript checks before bundling. The audit needs registry access. See [SECURITY.md](SECURITY.md) for verification limits.

## Static deployment

The [Vercel configuration](vercel.json) selects Vite, runs `npm run build` and serves `dist/`. Use the repository root as the project directory. Hash navigation keeps all four views on the same static entry point. The standalone Python tools are outside the web bundle. Run `npm run preview` to check the built site locally.

## Scope and limitations

The five deterministic demonstrations cover normal operation, voltage sag, current spikes, elevated temperature and missing measurements. They simulate electrical patterns independently of real aircraft specifications. The initial thresholds of 22 V, 25 A and 55 °C illustrate comparisons only. Flags identify individual readings strictly outside those thresholds or missing measurements. They do not establish a fault cause or airworthiness.

FlightLens is read-only and has no aircraft communication or control capability. It is unaffiliated with aircraft manufacturers and is intended for civilian engineering demonstrations.
