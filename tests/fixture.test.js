import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { analyze, reading } from '../src/telemetry/analysis'
import { parseCsv } from '../src/telemetry/csv'

test('shared CLI fixture uses signed power and excludes gaps', () => {
  const session = parseCsv(readFileSync('examples/synthetic.csv', 'utf8'))
  const result = analyze(session.samples)
  expect(result).toMatchObject({covered: 5, averagePower: 168, peakPower: 288, duration: 10})
  expect(result.totalEnergy).toBeCloseTo(840 / 3600, 12)
  expect(reading(result.averagePower, 'power')).toBe('168.00')
  expect(reading(result.totalEnergy, 'energy')).toBe('0.23')
  expect(reading(null, 'energy')).toBe('—')
  expect(reading(0, 'power')).toBe('0.00')
})
