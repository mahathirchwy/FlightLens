import type { Sample, Session } from './model'

const columns = ['timestamp_s', 'voltage_v', 'current_a', 'temperature_c', 'sensor_status', 'session_id']
export const template = [columns.join(','), '0,24.61,11.7,25.1,ok,synthetic-example',
  '1,24.59,12.1,25.2,ok,synthetic-example'].join('\r\n')

// A record is one physical line. Support quoted commas and doubled quotes.
function fields(line: string, row: number) {
  const values: string[] = []
  const pattern = /(?:[ \t]*"((?:[^"]|"")*)"[ \t]*|([^",]*))(?:,|$)/y
  let start = 0
  while (true) {
    const match = pattern.exec(line)
    if (!match) throw Error(`Row ${row}: malformed CSV quoting.`)
    values.push((match[1]?.replaceAll('""', '"') ?? match[2]!).trim())
    if (values.length > 100) throw Error(`Row ${row}: too many columns.`)
    if (pattern.lastIndex === line.length && !line.endsWith(',')) break
    if (start === line.length) break
    start = pattern.lastIndex
  }
  return values
}

function measurement(raw: string, name: string, row: number) {
  if (/^(?:na|n\/a|null)?$/i.test(raw)) return null
  const value = Number(raw)
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) || !Number.isFinite(value))
    throw Error(`Row ${row}: invalid number in ${name}.`)
  return value
}

export function parseCsv(text: string): Session {
  if (/[\0\uFFFD]/.test(text)) throw Error('Use a UTF-8 CSV text file.')
  const lines = text.trim().split(/\r\n?|\n/)
  const headers = fields(lines[0]!, 1).map(s => s.toLowerCase())
  const absent = columns.filter(c => !headers.includes(c))
  if (absent.length) throw Error('Missing columns: ' + absent.join(', '))
  if (new Set(headers).size !== headers.length) throw Error('Duplicate column names.')
  const indices = columns.map(c => headers.indexOf(c))
  const samples: Sample[] = []
  const seen = new Set<number>()
  let id = ''
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]!
    if (!line.trim()) continue
    const row = i + 1
    const values = fields(line, row)
    if (values.length !== headers.length) throw Error(`Row ${row}: expected ${headers.length} fields. Leave missing measurements blank.`)
    const [time, v, a, c, status, session] = indices.map(index => values[index]!)
    if (!session || !status) throw Error(`Row ${row}: session_id and sensor_status are required.`)
    if (session.length > 100 || status.length > 100) throw Error(`Row ${row}: limit ID and status to 100 characters.`)
    if (id && session !== id) throw Error(`Row ${row}: use one session_id per file.`)
    id = session
    const timestamp = measurement(time!, 'timestamp_s', row)
    if (timestamp === null || timestamp < 0) throw Error(`Row ${row}: timestamp_s must be non-negative.`)
    if (seen.has(timestamp)) throw Error(`Row ${row}: duplicate timestamp ${timestamp} s.`)
    seen.add(timestamp)
    const voltage = measurement(v!, 'voltage_v', row)
    const current = measurement(a!, 'current_a', row)
    const temperature = measurement(c!, 'temperature_c', row)
    if (voltage !== null && voltage < 0) throw Error(`Row ${row}: negative battery voltage.`)
    if (temperature !== null && temperature < -273.15) throw Error(`Row ${row}: below absolute zero.`)
    samples.push({timestamp, voltage, current, temperature, status})
    if (samples.length > 20000) throw Error('Limit each session to 20,000 rows.')
  }
  if (!samples.length) throw Error('No data rows found.')
  samples.sort((a, b) => a.timestamp - b.timestamp)
  return {id, source: 'CSV', samples}
}

export async function readCsv(file: File) {
  if (!/\.csv$/i.test(file.name)) throw Error('Choose a .csv file.')
  if (file.size > 5 * 1024 * 1024) throw Error('File exceeds 5 MiB.')
  return parseCsv(await file.text())
}
