import { Activity } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartPanel, EmptyState } from './ui'
import type { Session } from '../telemetry/model'

const channels = {
  voltage: ['Voltage', 'V', '#42d9f5'],
  current: ['Current', 'A', '#ffc370'],
  temperature: ['Temperature', '°C', '#ff9977'],
} as const

type Channel = keyof typeof channels

function Trace({session, keys, title}: {session: Session, keys: Channel[], title: string}) {
  const samples = session.samples
  const available = keys.filter(key => samples.some(s => s[key] !== null))
  return <ChartPanel title={title} legend={keys.map(key => {
    const [label, unit, color] = channels[key]
    return <span key={key}><i style={{background: color}} />{label} ({unit})</span>
  })}>
    {available.length ?
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={samples} margin={{top: 14, right: 14, bottom: 0, left: 0}}>
          <CartesianGrid stroke="#243345" />
          <XAxis type="number" dataKey="timestamp" domain={['dataMin', 'dataMax']} fontSize={11}
            stroke="#96a8be" minTickGap={20} />
          <Tooltip contentStyle={{background: '#111b28', borderColor: '#34465a'}} labelFormatter={t => t + ' s'} />
          {available.map(key => <YAxis key={key} yAxisId={key} width={46} fontSize={11}
            orientation={key === 'current' ? 'right' : 'left'} stroke={channels[key][2]} domain={['auto', 'auto']} />)}
          {available.map(key => <Line key={key} dataKey={key} yAxisId={key} name={channels[key][0]}
            unit={' ' + channels[key][1]} stroke={channels[key][2]} strokeWidth={1.8}
            dot={samples.length < 50 ? {r: 2} : false} connectNulls={false} isAnimationActive={false} />)}
        </LineChart>
      </ResponsiveContainer> :
      <EmptyState icon={Activity} title="No measurements for this chart">
        This session contains only gaps for these channels.
      </EmptyState>}
  </ChartPanel>
}

export default function LoadedTraces({session}: {session: Session}) {
  return <div className="charts">
    <Trace title="Voltage & current" keys={['voltage', 'current']} session={session} />
    <Trace title="Temperature" keys={['temperature']} session={session} />
  </div>
}
