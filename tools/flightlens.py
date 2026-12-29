"""Read one FlightLens recording and print a local electrical summary."""

import argparse
import csv
import math
import re
from pathlib import Path

COLUMNS = ("timestamp_s", "voltage_v", "current_a", "temperature_c", "sensor_status", "session_id")
CHANNELS = COLUMNS[1:4]
NUMBER = re.compile(r"[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?")


def measurement(text, column, line):
    if text.lower() in {"", "na", "n/a", "null"}:
        return None
    if not NUMBER.fullmatch(text) or not math.isfinite(float(text)):
        raise ValueError(f"Row {line}: invalid {column}")
    return float(text)


def parse(text):
    """Validate the single-session CSV before sorting by timestamp."""
    if "\x00" in text or "\ufffd" in text:
        raise ValueError("Expected UTF-8 CSV text")
    rows = {}
    session = None
    header = None
    for line, raw in enumerate(text.lstrip("\ufeff").splitlines(), 1):
        if not raw.strip():
            continue
        fields = [s.strip() for s in next(csv.reader([raw], strict=True, skipinitialspace=True))]
        if len(fields) > 100:
            raise ValueError(f"Row {line}: too many columns")
        if header is None:
            header = [s.lower() for s in fields]
            absent = [name for name in COLUMNS if name not in header]
            if absent:
                raise ValueError("Missing columns: " + ", ".join(absent))
            if len(header) != len(set(header)):
                raise ValueError("Duplicate column names")
            continue
        if len(fields) != len(header):
            raise ValueError(f"Row {line}: expected {len(header)} fields")
        row = dict(zip(header, fields))
        for key in ("session_id", "sensor_status"):
            if not 1 <= len(row[key]) <= 100:
                raise ValueError(f"Row {line}: invalid {key}")
        if session is not None and session != row["session_id"]:
            raise ValueError(f"Row {line}: mixed session IDs")
        session = row["session_id"]
        t, v, a, c = (measurement(row[k], k, line) for k in COLUMNS[:4])
        if t is None or t < 0 or t in rows:
            raise ValueError(f"Row {line}: invalid or duplicate timestamp")
        if (v is not None and v < 0) or (c is not None and c < -273.15):
            raise ValueError(f"Row {line}: invalid voltage or temperature")
        rows[t] = (v, a, c)
        if len(rows) > 20_000:
            raise ValueError("Limit each recording to 20,000 samples")
    if not rows:
        raise ValueError("No samples found")
    return session, sorted(rows.items())


def analyze(text):
    session, rows = parse(text)
    previous_power = previous_time = None
    covered = watt_seconds = 0.0
    powers = []
    for timestamp, (voltage, current, _) in rows:
        power = None
        if voltage is not None and current is not None:
            product = voltage * current
            if math.isfinite(product):
                power = product
                powers.append(power)
        if previous_power is not None and power is not None:
            dt = timestamp - previous_time
            watt_seconds += (previous_power / 2 + power / 2) * dt
            covered += dt
        previous_power, previous_time = power, timestamp

    missing = {}
    ranges = {}
    for index, key in enumerate(CHANNELS):
        values = [r[index] for _, r in rows if r[index] is not None]
        missing[key] = len(rows) - len(values)
        ranges[key] = (min(values), max(values)) if values else None
    return {
        "session": session, "samples": len(rows),
        "duration_s": rows[-1][0] - rows[0][0], "covered_s": covered,
        "ranges": ranges, "missing": missing,
        "peak_w": max(powers, default=None),
        "average_w": watt_seconds / covered if covered else None,
        "energy_wh": watt_seconds / 3600 if covered else None,
    }


def report(result):
    print(f"FlightLens | {result['session']!a} | {result['samples']} samples")
    for key, label, unit in zip(CHANNELS, ("Voltage", "Current", "Temperature"), ("V", "A", "deg C")):
        bounds = result["ranges"][key]
        span = f"{bounds[0]} to {bounds[1]} {unit}" if bounds else "unavailable"
        print(f"{label:12} {span} | missing {result['missing'][key]}")
    print(f"Coverage     {result['covered_s']} of {result['duration_s']} s")
    partial = result["missing"]["voltage_v"] or result["missing"]["current_a"]
    for key, label, unit in (("peak_w", "Peak power", "W"), ("average_w", "Mean power", "W"),
                             ("energy_wh", "Partial energy" if partial else "Energy", "Wh")):
        value = result[key]
        reading = f"{value:.2f} {unit}" if value is not None and math.isfinite(value) else "unavailable"
        print(f"{label:12} {reading}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path, help="UTF-8 recording with one session")
    args = parser.parse_args()
    try:
        if args.csv.suffix.lower() != ".csv" or args.csv.stat().st_size > 5 * 1024 * 1024:
            raise ValueError("Expected a .csv file up to 5 MiB")
        report(analyze(args.csv.read_text(encoding="utf-8-sig")))
    except (OSError, ValueError, csv.Error) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
