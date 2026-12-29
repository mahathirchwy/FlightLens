import type { Sample } from './model'

export const limits = { voltage: 22, current: 25, temperature: 55 }
export type Limits = typeof limits
export const sensors = ['voltage', 'current', 'temperature'] as const
export type Sensor = typeof sensors[number]
export const units = { voltage: 'V', current: 'A', temperature: '°C', power: 'W', energy: 'Wh' }
export const warnings = { voltage: 'Low voltage', current: 'High current', temperature: 'Elevated temperature' }

export type Diagnostic = {
  index: number
  timestamp: number
  sensor: Sensor
  value: number | null
  threshold: number
}

export function reading(value: number | null, channel: keyof typeof units) {
  if (value === null || !Number.isFinite(value)) return '—'
  return channel === 'power' || channel === 'energy' ? value.toFixed(2) : format(value)
}

export function format(value: number | null) {
  const digits = 3
  if (value === null || !Number.isFinite(value)) return '—'
  if (value !== 0 && Math.abs(value) < 10 ** -digits) return value.toExponential(2)
  return String(Number(value.toFixed(digits)))
}

export function powerOf({voltage, current}: Sample) {
  if (voltage === null || current === null) return null
  const power = voltage * current
  return Number.isFinite(power) ? power : null
}

export function analyze(samples: Sample[], thresholds: Limits = limits) {
  const events: Diagnostic[] = []
  let wattSeconds = 0
  let covered = 0
  let skipped = 0
  let previous: number | null = null
  let peakPower: number | null = null
  let minVoltage: number | null = null
  let peakCurrent: number | null = null
  let maxTemperature: number | null = null

  const rows = samples.map((sample, index) => {
    const {timestamp, voltage, current, temperature} = sample
    const power = powerOf(sample)
    if (power !== null) peakPower = Math.max(peakPower ?? power, power)
    if (voltage !== null) minVoltage = Math.min(minVoltage ?? voltage, voltage)
    if (current !== null) peakCurrent = Math.max(peakCurrent ?? current, current)
    if (temperature !== null) maxTemperature = Math.max(maxTemperature ?? temperature, temperature)

    // Never join samples across a missing endpoint.
    if (index > 0) {
      const dt = timestamp - samples[index - 1]!.timestamp
      if (previous !== null && power !== null) {
        wattSeconds += (previous / 2 + power / 2) * dt
        covered += dt
      } else skipped++
    }
    previous = power
    const energy = power !== null && (index === 0 || covered > 0) ? wattSeconds / 3600 : null
    const flags: Partial<Record<Sensor, number>> = {}
    for (const sensor of sensors) {
      const value = sample[sensor]
      const threshold = thresholds[sensor]
      if (value === null || (sensor === 'voltage' ? value < threshold : value > threshold)) {
        events.push({timestamp, index, sensor, value, threshold})
        if (value !== null) flags[sensor] = value
      }
    }
    return {...sample, power, energy, flags}
  })
  const duration = samples.length ? samples.at(-1)!.timestamp - samples[0]!.timestamp : 0
  return {
    rows, events, covered, duration, skipped, peakPower, minVoltage, peakCurrent, maxTemperature,
    averagePower: covered ? wattSeconds / covered : null,
    totalEnergy: covered ? wattSeconds / 3600 : null,
  }
}

export type Analysis = ReturnType<typeof analyze>
