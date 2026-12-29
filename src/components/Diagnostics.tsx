import { Activity, History, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { limits, sensors, units, warnings, type Diagnostic, type Limits } from '../telemetry/analysis'
import { Button, EmptyState, Status, Table } from './ui'

export function Thresholds({values, update}: {values: Limits, update: (v: Limits) => void}) {
  return <section className="panel">
    <div className="panel-head"><h2>Illustrative thresholds</h2>
      <Button icon={RotateCcw} onClick={() => update(limits)}>Reset</Button>
    </div>
    <div className="thresholds">
      {sensors.map(sensor => <label key={sensor}>
        {warnings[sensor]} ({units[sensor]})
        <input key={values[sensor]} type="number" step="any" required
          defaultValue={values[sensor]} min={sensor === 'voltage' ? 0 : sensor === 'temperature' ? -273.15 : undefined}
          onBlur={e => {
            if (e.target.validity.valid) update({...values, [sensor]: e.target.valueAsNumber})
            else e.target.value = String(values[sensor])
          }}
          onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} />
      </label>)}
    </div>
    <p className="note">For illustration only. These are not aircraft operating limits. Press Enter or leave a field to apply. Orange points mark readings strictly outside the thresholds.</p>
  </section>
}

export function Events({events, inspect, compact = false}: {
  events: Diagnostic[], inspect: (index: number) => void, compact?: boolean
}) {
  const [page, setPage] = useState(0)
  const size = compact ? 5 : 12
  const pages = Math.ceil(events.length / size)
  const current = Math.max(0, Math.min(page, pages - 1))
  const visible = events.slice(current * size, (current + 1) * size)
  return <section className="panel">
    <div className="panel-head"><h2><History />Diagnostic timeline</h2>
      <Status tone={events.length ? 'warning' : 'neutral'}>{events.length} flags</Status>
    </div>
    <div className="event-table">
      <Table label="Diagnostic events" columns={['Time (s)', 'Event', 'Reading']}
        rows={visible.map(({sensor, timestamp, index, value, threshold}) => [
          <button className="time-link" onClick={() => inspect(index)}>{timestamp}</button>,
          <span className={value === null ? 'warning' : 'error'}>{value === null ? 'Missing ' + sensor : warnings[sensor]}</span>,
          value === null ? '—' : [value, sensor === 'voltage' ? '<' : '>', threshold, units[sensor]].join(' '),
        ])}
        empty={<EmptyState icon={Activity} title="No flags">No missing readings or illustrative threshold violations.</EmptyState>} />
    </div>
    {pages > 1 && <div className="pager">
      <button disabled={!current} onClick={() => setPage(current - 1)}>Previous</button>
      {current + 1} / {pages}
      <button disabled={current + 1 >= pages} onClick={() => setPage(current + 1)}>Next</button>
    </div>}
  </section>
}
