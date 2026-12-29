export type Sample = {
  timestamp: number
  voltage: number | null
  current: number | null
  temperature: number | null
  status: string
}

export type Session = {
  id: string
  source: 'CSV' | 'Synthetic'
  samples: Sample[]
}

export function missingCount({samples}: Session) {
  return samples.reduce((total, row) => total +
    [row.voltage, row.current, row.temperature].filter(x => x === null).length, 0)
}

export const scenarios = ['Normal operation', 'Voltage sag', 'Current spikes',
  'Elevated temperature', 'Missing measurements'] as const

export function generate(id: typeof scenarios[number]): Session {
  const samples = Array.from({length: 241}, (_, t): Sample => {
    const pulse = (center: number, width: number) => Math.exp(-(((t - center) / width) ** 2))
    const gap = id === 'Missing measurements'
    const load = 13 + 2 * Math.sin(t / 12) + Math.sin(t / 2.7) + 0.38 * Math.cos(17 * t)
    const current = load + (id === 'Current spikes' ? 23 * (pulse(65, 2) + pulse(155, 3)) : 0)
    const voltage = 25 - t / 190 - current * 0.035 + 0.04 * Math.sin(t * 7)
      - (id === 'Voltage sag' ? 3.6 * pulse(115, 8) : 0)
    const temperature = 24 + (id === 'Elevated temperature' ? 51 : 14) *
      (1 - Math.exp(-t / 100)) + 0.18 * Math.cos(t / 4)
    const missing = gap && t >= 85 && t <= 107
    return {
      timestamp: t,
      voltage: missing ? null : +voltage.toFixed(2),
      current: +current.toFixed(2),
      temperature: gap && t >= 170 && t < 190 ? null : +temperature.toFixed(1),
      status: missing || (gap && t >= 170 && t < 190) ? 'partial' : 'ok',
    }
  })
  return {id, source: 'Synthetic', samples}
}
