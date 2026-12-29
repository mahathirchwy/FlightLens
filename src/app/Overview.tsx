import { useMemo, useState } from 'react'
import { Activity, BatteryMedium, Bolt, ClipboardList, Gauge, Thermometer, Zap } from 'lucide-react'
import { EmptyState, MetricCard } from '../components/ui'
import { Traces } from '../components/Charts'
import { Events, Thresholds } from '../components/Diagnostics'
import { Preview } from '../components/ImportDialog'
import { analyze, format, reading, limits, units, type Analysis, type Limits } from '../telemetry/analysis'
import type { Session } from '../telemetry/model'

const metrics = [
  {key: 'voltage', label: 'Voltage', icon: BatteryMedium, color: '#B8CC9B'},
  {key: 'current', label: 'Current', icon: Zap, color: '#EEECE2'},
  {key: 'power', label: 'Power', icon: Gauge, color: '#CEC2AC'},
  {key: 'energy', label: 'Cumulative energy', icon: Bolt, color: '#A5B58D'},
  {key: 'temperature', label: 'Temperature', icon: Thermometer, color: '#DFC399'},
] as const

function Statistics({data}: {data: Analysis}) {
  const stats = [
    ['Average power', reading(data.averagePower, 'power'), 'W'],
    ['Peak power', reading(data.peakPower, 'power'), 'W'],
    ['Minimum voltage', format(data.minVoltage), 'V'],
    ['Peak current', format(data.peakCurrent), 'A'],
    ['Maximum temperature', format(data.maxTemperature), '°C'],
    [data.skipped ? 'Partial energy' : 'Total energy', reading(data.totalEnergy, 'energy'), 'Wh'],
  ]
  return <section className="panel">
    <div className="panel-head"><h2>Session statistics</h2></div>
    <dl className="stats">{stats.map(([name, value, unit]) =>
      <div key={name}><dt>{name}</dt><dd>{value} {unit}</dd></div>)}</dl>
    <p className="note">Power = voltage × current. Energy adds (P₁ + P₂) / 2 × Δt / 3600 for each valid interval in seconds.
      Average power = integrated watt-seconds / covered seconds. Negative current subtracts energy.</p>
    <p className="note">Coverage · {format(data.covered)} of {format(data.duration)} s. Intervals with missing power are excluded.</p>
  </section>
}

type Props = {
  session?: Session
  page?: string
  thresholds?: Limits
  update?: (values: Limits) => void
}

export function Overview({session, page = 'overview', thresholds = limits, update}: Props) {
  const data = useMemo(() => analyze(session?.samples ?? [], thresholds), [session, thresholds])
  const [position, setPosition] = useState<number>()
  const index = position ?? data.rows.length - 1
  const sample = data.rows[index]
  if (!session || !sample) return <section className="panel">
    <EmptyState icon={Activity} title="No telemetry loaded">Try Demo or import a CSV to begin.</EmptyState>
  </section>

  const summary = {
    Session: session.id,
    Source: session.source,
    Duration: format(data.duration) + ' s',
    'Total samples': data.rows.length,
    [data.skipped ? 'Partial energy' : 'Total energy']: reading(data.totalEnergy, 'energy') + ' Wh',
  }
  function inspect(i: number) {
    setPosition(i)
    document.getElementById('inspection')?.scrollIntoView({block: 'start'})
  }
  const overview = page === 'overview'
  const diagnostics = page === 'diagnostics'
  const timeline = <Events key={JSON.stringify(thresholds)} events={data.events} inspect={inspect} compact={overview} />
  return <>
    {diagnostics && update && <Thresholds values={thresholds} update={update} />}
    {page === 'electrical' && <Statistics data={data} />}
    <div id="inspection">
      <div className="metrics" aria-live="polite">{metrics.map(m =>
        <MetricCard key={m.key} label={m.label} icon={m.icon} color={m.color}
          unit={units[m.key]} value={reading(sample[m.key], m.key)} />)}</div>
      <section className="panel inspector">
        <div className="sample-label">{index === data.rows.length - 1 ? 'Latest sample' : 'Selected sample'} · {sample.timestamp} s
          <span>Sensor · {sample.status}</span>
        </div>
        <input type="range" min={0} max={data.rows.length - 1} value={index} disabled={data.rows.length === 1}
          aria-label="Inspect recorded timestamp" aria-valuetext={sample.timestamp + ' seconds'}
          onChange={e => setPosition(e.target.valueAsNumber)} />
        <small>{data.rows[0]!.timestamp} s</small><small>{data.rows.at(-1)!.timestamp} s</small>
      </section>
    </div>
    {(data.skipped > 0 || !data.duration) && <div className="notice">
      {data.covered ? 'Partial energy' : 'No complete power intervals'} · {format(data.covered)} of {format(data.duration)} s covered.
      Missing endpoints are excluded.
    </div>}
    {!diagnostics && <a className="chart-key" href="#diagnostics">Illustrative thresholds · Configure ↗</a>}
    <Traces rows={data.rows} timestamp={sample.timestamp} mode={page} />
    {overview && <div className="details">
      {timeline}
      <section className="panel">
        <div className="panel-head"><h2><ClipboardList />Test session summary</h2></div>
        <dl>{Object.entries(summary).map(([name, value]) =>
          <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
        )}</dl>
      </section>
    </div>}
    {diagnostics && timeline}
    {page === 'telemetry' && <section className="panel"><Preview session={session} /></section>}
  </>
}
