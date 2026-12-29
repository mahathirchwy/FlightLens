import { expect, test } from 'vitest'
import { analyze, limits, powerOf } from '../src/telemetry/analysis'
import { generate } from '../src/telemetry/model'

function sample(timestamp, current, voltage = 10, temperature = 20) {
  return {timestamp, voltage, current, temperature, status: 'recorded'}
}

test('instantaneous power is signed, including zero', () => {
  expect(powerOf(sample(0, -3, 12))).toBe(-36)
  expect(powerOf(sample(0, 0))).toBe(0)
  expect(powerOf(sample(0, null))).toBeNull()
  expect(powerOf(sample(0, 3, null))).toBeNull()
})

test('trapezoids use actual irregular intervals and time-weighted mean power', () => {
  const result = analyze([sample(11, 0), sample(11.5, 10), sample(15, 20)])
  expect(result.rows.map(s => s.power)).toEqual([0, 100, 200])
  expect(result.rows[0].energy).toBe(0)
  expect(result.rows[1].energy).toBeCloseTo(25 / 3600, 10)
  expect(result.totalEnergy).toBeCloseTo(550 / 3600, 10)
  expect(result.covered).toBe(4)
  expect(result.averagePower).toBe(137.5)
})

test('constant 24 W for one hour integrates to 24 Wh', () => {
  const result = analyze([sample(100, 2, 12), sample(3700, 2, 12)])
  expect(result.totalEnergy).toBe(24)
})

test('power gaps exclude both adjacent intervals while temperature gaps preserve power', () => {
  const result = analyze([sample(0, 1), sample(1, 1), sample(2, null),
    sample(5, 3), sample(7, 3, 10, null), sample(9, 1, null)])
  expect(result.covered).toBe(3)
  expect(result.skipped).toBe(3)
  expect(result.rows[2].energy).toBeNull()
  expect(result.rows[3].energy).toBeCloseTo(10 / 3600, 10)
  expect(result.totalEnergy).toBeCloseTo(70 / 3600, 10)
  expect(result.averagePower).toBeCloseTo(70 / 3)
  expect(result.events.filter(e => e.value === null).map(e => e.sensor))
    .toEqual(['current', 'temperature', 'voltage'])
})

test('no valid intervals yield unavailable totals and independent extrema', () => {
  const result = analyze([sample(0, -2, 20, null), sample(1, null, 19, 36), sample(2, 5, null, 31)])
  expect(result).toMatchObject({totalEnergy: null, averagePower: null, peakPower: -40,
    peakCurrent: 5, minVoltage: 19, maxTemperature: 36})
  expect(analyze([sample(0, 1)]).totalEnergy).toBeNull()
  expect(analyze([sample(0, null, null, null)]).peakPower).toBeNull()
})

test('thresholds are strict, configurable and independent per sensor', () => {
  const samples = [sample(0, 25, 22, 55), sample(2, 26, 21, 56)]
  const result = analyze(samples)
  expect(result.events.map(e => [e.timestamp, e.sensor])).toEqual([
    [2, 'voltage'], [2, 'current'], [2, 'temperature'],
  ])
  expect(result.rows[1].flags).toEqual({voltage: 21, current: 26, temperature: 56})
  expect(analyze(samples, {voltage: 20, current: 30, temperature: 60}).events).toEqual([])
  expect(samples[1]).not.toHaveProperty('power')
})

test('all five demo sessions produce the intended diagnostic categories', () => {
  expect(analyze(generate('Normal operation').samples, limits).events).toEqual([])
  for (const [scenario, sensor] of [['Voltage sag', 'voltage'], ['Current spikes', 'current'],
    ['Elevated temperature', 'temperature']]) {
    const {events} = analyze(generate(scenario).samples)
    expect(new Set(events.map(e => e.sensor))).toEqual(new Set([sensor]))
  }
  expect(analyze(generate('Missing measurements').samples).events).toHaveLength(43)
})
