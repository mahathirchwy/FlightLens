import { File } from 'node:buffer'
import { expect, test } from 'vitest'
import { parseCsv, readCsv, template } from '../src/telemetry/csv'
import { generate, missingCount, scenarios } from '../src/telemetry/model'

const header = template.split('\r')[0]
const csv = body => header + '\n' + body

test('download template is importable', async () => {
  const session = await readCsv(new File([template], 'Example.CSV'))
  expect(session.source).toBe('CSV')
  expect(session.samples[1]).toEqual({timestamp: 1, voltage: 24.59, current: 12.1, temperature: 25.2, status: 'ok'})
})

test('column order, BOM, quoting, sorting and signed current', () => {
  const session = parseCsv('\uFEFFsession_id,current_a,sensor_status,timestamp_s,temperature_c,voltage_v\r\n"test, A",-1,"bad ""sensor""",2,30,22\n"test, A",2,ok,0,22,23')
  expect(session.id).toBe('test, A')
  expect(session.samples[1]).toMatchObject({timestamp: 2, current: -1, status: 'bad "sensor"'})
})

test.each([
  ['', /missing columns/i],
  [header, /no data/i],
  [header + ',timestamp_s', /duplicate column/i],
  [csv('0,2,x,4,ok,A'), /Row 2: invalid number in current_a/],
  [csv('0,2,1e500,4,ok,A'), /invalid number/i],
  [csv('0,2,1,-274,ok,A'), /absolute zero/i],
  [csv('0,-1,1,4,ok,A'), /negative battery/i],
  [csv(',1,1,4,ok,A'), /timestamp_s/],
  [csv('0,1,1,4,ok,A\n0.0,1,1,4,ok,A'), /Row 3: duplicate timestamp/],
  [csv('0,1,1,4,ok,A\n1,1,1,4,ok,B'), /one session/],
  [csv('0,1,1,4,,A'), /sensor_status/],
  [csv('0,1,1,4,ok,'), /session_id/],
  [csv('0,1,1,ok,A'), /fields/],
  [csv('0,1,1,4,"ok,A'), /quoting/],
  ['\0binary', /UTF-8/],
])('invalid CSV %s', (text, message) => expect(() => parseCsv(text)).toThrow(message))

test('missing measurements remain distinct from zero', () => {
  const session = parseCsv(csv('0,,0,NA,partial,A\n1,22,null,N/A,partial,A'))
  expect(missingCount(session)).toBe(4)
  expect(session.samples[0]).toMatchObject({voltage: null, current: 0, temperature: null})
})

test('reject invalid files before reading', async () => {
  await expect(readCsv(new File([template], 'file.exe'))).rejects.toThrow('.csv')
  await expect(readCsv({name: 'big.csv', size: 6000000})).rejects.toThrow('5 MiB')
})

test.each(scenarios)('reproducible synthetic session %s', id => {
  const data = generate(id)
  expect(data).toEqual(generate(id))
  expect(data.source).toBe('Synthetic')
  expect(data.samples.every((s, i) => s.timestamp === i)).toBe(true)
  expect(missingCount(data) > 0).toBe(id === 'Missing measurements')
})

test('scenario variations are distinct from normal operation', () => {
  const normal = generate('Normal operation').samples
  expect(generate('Voltage sag').samples[115].voltage).toBeLessThan(normal[115].voltage - 3)
  expect(generate('Current spikes').samples[65].current).toBeGreaterThan(normal[65].current + 20)
  expect(generate('Elevated temperature').samples[240].temperature).toBeGreaterThan(normal[240].temperature + 30)
})
