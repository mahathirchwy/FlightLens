import { Activity } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartPanel, EmptyState } from './ui'
import type { TraceProps } from './Charts'
import { reading, units, type Sensor } from '../telemetry/analysis'

const channels = {
  voltage: ['Voltage', '#B8CC9B'],
  current: ['Current', '#EEECE2'],
  temperature: ['Temperature', '#DFC399'],
  power: ['Power', '#CEC2AC'],
  energy: ['Cumulative energy', '#A5B58D'],
} as const

type Channel = keyof typeof channels

function Trace({rows, timestamp, keys, title}: TraceProps & {keys: Channel[], title: string}) {
  const available = keys.filter(key => rows.some(s => s[key] !== null))
  const flagged = available.filter((key): key is Sensor => key !== 'power' && key !== 'energy'
    && rows.some(s => s.flags[key] !== undefined))
  return <ChartPanel title={title} legend={keys.map(key => {
    const [label, color] = channels[key]
    return <span key={key} className={key}><i style={{background: color}} />{label} ({units[key]})</span>
  })}>
    {available.length ?
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart aria-label={title + " by timestamp in seconds"} accessibilityLayer data={rows} syncId="recording" syncMethod="value" margin={{top: 14, right: 14, bottom: 0, left: 0}}>
          <CartesianGrid stroke="#353631" />
          <XAxis type="number" dataKey="timestamp" domain={['dataMin', 'dataMax']} fontSize={12}
            stroke="#B4B5AB" minTickGap={20} />
          <Tooltip contentStyle={{background: '#1B1C19', borderColor: '#55584F'}} labelFormatter={t => t + ' s'}
            isAnimationActive={false} formatter={(value, name, item) => [reading(Number(value), item.dataKey as Channel), name]} />
          {available.map(key => <YAxis key={key} yAxisId={key} width={56} fontSize={12}
            tickFormatter={v => reading(v, key)}
            orientation={key === 'current' ? 'right' : 'left'} stroke={channels[key][1]} domain={['auto', 'auto']} />)}
          {available.map(key => <Line key={key} dataKey={key} yAxisId={key} name={channels[key][0]}
            unit={' ' + units[key]} stroke={channels[key][1]} strokeWidth={2} strokeDasharray={key === 'current' ? '6 3' : undefined}
            dot={rows.length < 50 ? {r: 2} : false} connectNulls={false} isAnimationActive={false} />)}
          {flagged.map(key => <Line key={'flag-' + key} dataKey={'flags.' + key} yAxisId={key}
            stroke="#D97842" strokeWidth={2} dot={{r: 2.4, fill: '#D97842'}} activeDot={false}
            tooltipType="none" isAnimationActive={false} />)}
          <ReferenceLine x={timestamp} yAxisId={available[0]} stroke="#EEECE2" strokeDasharray="4 3" />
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
