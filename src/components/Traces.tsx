import { Activity } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartPanel, EmptyState } from './ui'
import type { TraceProps } from './Charts'
import { format, units, type Sensor } from '../telemetry/analysis'

const channels = {
  voltage: ['Voltage', '#42d9f5'],
  current: ['Current', '#ffc370'],
  temperature: ['Temperature', '#ff9977'],
  power: ['Power', '#ad9aff'],
  energy: ['Cumulative energy', '#51d4b7'],
} as const

type Channel = keyof typeof channels

function Trace({rows, timestamp, keys, title}: TraceProps & {keys: Channel[], title: string}) {
  const available = keys.filter(key => rows.some(s => s[key] !== null))
  const flagged = available.filter((key): key is Sensor => key !== 'power' && key !== 'energy'
    && rows.some(s => s.flags[key] !== undefined))
  return <ChartPanel title={title} legend={keys.map(key => {
    const [label, color] = channels[key]
    return <span key={key}><i style={{background: color}} />{label} ({units[key]})</span>
  })}>
    {available.length ?
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={rows} syncId="recording" syncMethod="value" margin={{top: 14, right: 14, bottom: 0, left: 0}}>
          <CartesianGrid stroke="#243345" />
          <XAxis type="number" dataKey="timestamp" domain={['dataMin', 'dataMax']} fontSize={11}
            stroke="#96a8be" minTickGap={20} />
          <Tooltip contentStyle={{background: '#111b28', borderColor: '#34465a'}} labelFormatter={t => t + ' s'}
            isAnimationActive={false} formatter={(value, name) => [format(Number(value), name === 'Cumulative energy' ? 5 : 3), name]} />
          {available.map(key => <YAxis key={key} yAxisId={key} width={46} fontSize={11}
            orientation={key === 'current' ? 'right' : 'left'} stroke={channels[key][1]} domain={['auto', 'auto']} />)}
          {available.map(key => <Line key={key} dataKey={key} yAxisId={key} name={channels[key][0]}
            unit={' ' + units[key]} stroke={channels[key][1]} strokeWidth={1.8}
            dot={rows.length < 50 ? {r: 2} : false} connectNulls={false} isAnimationActive={false} />)}
          {flagged.map(key => <Line key={'flag-' + key} dataKey={'flags.' + key} yAxisId={key}
            stroke="#fc8181" strokeWidth={2} dot={{r: 2.4, fill: '#fc8181'}} activeDot={false}
            tooltipType="none" isAnimationActive={false} />)}
          <ReferenceLine x={timestamp} yAxisId={available[0]} stroke="#e9eff7" strokeDasharray="4 3" />
        </LineChart>
      </ResponsiveContainer> :
      <EmptyState icon={Activity} title="No measurements for this chart">
        This session contains only gaps for these channels.
      </EmptyState>}
  </ChartPanel>
}

export default function LoadedTraces(props: TraceProps) {
  const electrical = <>
    <Trace {...props} title="Instantaneous power" keys={['power']} />
    <Trace {...props} title="Cumulative energy" keys={['energy']} />
  </>
  return <div className="charts">
    {props.mode === 'electrical' && electrical}
    <Trace {...props} title="Voltage & current" keys={['voltage', 'current']} />
    <Trace {...props} title="Temperature" keys={['temperature']} />
    {props.mode !== 'electrical' && props.mode !== 'diagnostics' && electrical}
  </div>
}
