import { Activity, BatteryMedium, Bolt, ClipboardList, Gauge, History, Thermometer, Zap } from 'lucide-react'
import { EmptyState, MetricCard, Status, Table } from '../components/ui'

import type { Session } from '../telemetry/model'
import { Traces } from '../components/Charts'

const cyan = '#42d9f5'
const violet = '#ad9aff'
const metrics = [
  {label: 'Voltage', unit: 'V', icon: BatteryMedium, color: cyan},
  {label: 'Current', unit: 'A', icon: Zap, color: '#ffc370'},
  {label: 'Power', unit: 'W', icon: Gauge, color: violet},
  {label: 'Energy consumed', unit: 'Wh', icon: Bolt, color: '#51d4b7'},
  {label: 'Temperature', unit: '°C', icon: Thermometer, color: '#ff9977'},
]

export function Overview({session}: {session?: Session}) {
  const last = session?.samples.at(-1)
  const values = [last?.voltage, last?.current, undefined, undefined, last?.temperature]
  const duration = last && session ? Number((last.timestamp - session.samples[0]!.timestamp).toPrecision(10)) : null
  const summary = {
    Session: session?.id ?? 'None selected',
    Source: session?.source ?? '—',
    Duration: duration === null ? '—' : duration + ' s',
    'Total samples': session?.samples.length ?? '—',
    'Latest sensor status': last?.status ?? '—',
  }
  return <>
    {last && <div className="sample-label">Latest sample · {last.timestamp} s · Power and energy calculations pending</div>}
    <div className="metrics">{metrics.map((m, i) =>
      <MetricCard key={m.label} {...m} value={values[i]?.toString()} />)}</div>
    <Traces session={session} />
    <div className="details">
      <section className="panel">
        <div className="panel-head"><h2><History />Diagnostic timeline</h2><Status>Not run</Status></div>
        <Table label="Diagnostic events" columns={['Time', 'Severity', 'Event']} rows={[]}
          empty={<EmptyState icon={Activity} title="No diagnostic events">Diagnostics are unavailable in this version.</EmptyState>} />
      </section>
      <section className="panel">
        <div className="panel-head"><h2><ClipboardList />Test session summary</h2></div>
        <dl>{Object.entries(summary).map(([name, value]) =>
          <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
        )}</dl>
      </section>
    </div>
  </>
}
