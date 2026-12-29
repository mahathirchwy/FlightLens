import { Activity, BatteryMedium, Bolt, ChartSpline, ClipboardList, Gauge, History, Thermometer, Zap } from 'lucide-react'
import { ChartPanel, EmptyState, MetricCard, Status, Table } from '../components/ui'

const cyan = '#42d9f5'
const violet = '#ad9aff'
const metrics = [
  {label: 'Voltage', unit: 'V', icon: BatteryMedium, color: cyan},
  {label: 'Current', unit: 'A', icon: Zap, color: '#ffc370'},
  {label: 'Power', unit: 'W', icon: Gauge, color: violet},
  {label: 'Energy consumed', unit: 'Wh', icon: Bolt, color: '#51d4b7'},
  {label: 'Temperature', unit: '°C', icon: Thermometer, color: '#ff9977'},
]

// Decorative paths only. No samples, measurements or diagnostic results.
const sketches = [
  '0,91 32,91 52,79 84,82 104,40 115,51 130,48 150,63 189,60 215,32 228,38 241,28 277,45 290,84 340,89 380,78 400,80',
  '0,119 43,115 69,127 89,102 120,109 133,99 164,102 185,91 210,105 222,89 248,93 267,70 289,78 311,64 322,73 361,65 400,72',
  '0,120 47,120 70,88 88,96 98,76 118,79 145,47 156,67 181,59 193,75 217,49 228,56 254,22 264,42 288,37 301,64 330,72 348,112 400,121',
]

export function Overview({preview}: {preview: boolean}) {
  return <>
    <div className="metrics">{metrics.map(m => <MetricCard key={m.label} {...m} />)}</div>
    <div className="charts">
      {[[0, 1], [2]].map((series, index) =>
        <ChartPanel key={index} title={index ? 'Power draw' : 'Voltage & current'}
          legend={series.map(i => {
            const m = metrics[i]!
            return <span key={i}><i style={{background: m.color}} />{m.label} ({m.unit})</span>
          })}>
          {preview ? <>
            <span className="preview-label">Illustrative preview</span>
            <svg width="100%" height="100%" viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden>
              {series.map(i => <polyline key={i} points={sketches[i]} stroke={metrics[i]!.color}
                fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
            </svg>
          </> : <EmptyState icon={index ? Activity : ChartSpline}
            title={index ? 'No power data' : 'No telemetry loaded'}>
            {index ? 'Power traces will appear here.' : 'Try Demo to preview the chart layout.'}
          </EmptyState>}
        </ChartPanel>)}
    </div>
    <div className="details">
      <section className="panel">
        <div className="panel-head"><h2><History />Diagnostic timeline</h2><Status>Not run</Status></div>
        <Table label="Diagnostic events" columns={['Time', 'Severity', 'Event']} rows={[]}
          empty={<EmptyState icon={Activity} title="No diagnostic events">Diagnostics are unavailable in this version.</EmptyState>} />
      </section>
      <section className="panel">
        <div className="panel-head"><h2><ClipboardList />Test session summary</h2></div>
        <dl>{['Session', 'Aircraft', 'Duration', 'Sample rate', 'Total samples'].map((name, i) =>
          <div key={name}><dt>{name}</dt><dd>{i ? '—' : preview ? 'Illustrative demo' : 'None selected'}</dd></div>
        )}</dl>
      </section>
    </div>
  </>
}
