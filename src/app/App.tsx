import { useEffect, useRef, useState } from 'react'
import { Activity, Cable, ChartNoAxesCombined, ChevronDown, ChevronRight, FileText, FolderOpen,
  GitCompare, LayoutDashboard, LockKeyhole, Layers, Play, ScanLine, Upload, X } from 'lucide-react'
import { Button, EmptyState, Status } from '../components/ui'
import { generate, scenarios, missingCount, type Session } from '../telemetry/model'
import { ImportDialog, Preview } from '../components/ImportDialog'
import { Traces } from '../components/Charts'
import { Overview } from './Overview'

const pages = [
  {id: 'overview', name: 'Overview', icon: LayoutDashboard, description: ''},
  {id: 'telemetry', name: 'Telemetry Explorer', icon: ChartNoAxesCombined, description: 'Channel selection and interactive flight replay'},
  {id: 'electrical', name: 'Electrical Analysis', icon: Cable, description: 'Power, energy and electrical load calculations'},
  {id: 'diagnostics', name: 'Diagnostics', icon: Activity, description: 'Anomaly detection and event review'},
  {id: 'comparison', name: 'Test Comparison', icon: GitCompare, description: 'Side-by-side test session comparisons'},
  {id: 'reports', name: 'Reports', icon: FileText, description: 'Engineering report generation'},
]

const demos = scenarios.map(generate)

function currentPage() {
  return pages.find(p => typeof window !== 'undefined' && '#' + p.id === window.location.hash) ?? pages[0]!
}

function Airframe() {
  return <svg viewBox="0 0 200 170" className="airframe" fill="none" stroke="currentColor" aria-hidden>
    <path strokeDasharray="3 5" d="M100 0V170M0 85H200" />
    <circle cx="100" cy="85" r="73" opacity=".35" />
    {[0, 90, 180, 270].map(angle => <g key={angle} transform={`rotate(${angle} 100 85)`}>
      <path d="M84 76L54 44Q49 33 59 39L91 69" />
      <circle cx="55" cy="40" r="34" />
      <circle cx="55" cy="40" r="6" />
      <path d="M55 40Q59 27 82 28L55 40Q51 53 28 52Z" />
    </g>)}
    <path d="M84 66L100 57L116 66V104L100 113L84 104ZM90 72L100 67L110 72V98L100 103L90 98Z" />
  </svg>
}

export function App() {
  const [page, setPage] = useState(currentPage)
  const [imports, setImports] = useState<Session[]>([])
  const [selected, setSelected] = useState(() => {
    if (typeof window === 'undefined') return ''
    try { return localStorage.getItem('flightlens.visited') ? '' : 'demo:0' }
    catch { return 'demo:0' }
  })
  useEffect(() => {
    try { localStorage.setItem('flightlens.visited', '1') } catch { /* Storage may be disabled. */ }
  }, [])
  const synthetic = selected.startsWith('demo:')
  const session = synthetic ? demos[Number(selected.slice(5))] :
    imports.find(item => 'csv:' + item.id === selected)
  const missing = session ? missingCount(session) : 0
  function accept(item: Session) {
    setImports(previous => [...previous.filter(s => s.id !== item.id), item])
    setSelected('csv:' + item.id)
  }
  const modal = useRef<HTMLDialogElement>(null)
  const overview = page.id === 'overview'
  useEffect(() => {
    function navigate() {
      setPage(currentPage())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  return <>
    <aside>
      <a className="brand" href="#overview"><ScanLine size={29} />Flight<span>Lens</span></a>
      <div className="nav-label">Workspace</div>
      <nav aria-label="Workspace">{pages.map(p =>
        <a key={p.id} href={'#' + p.id} aria-label={p.name} aria-current={p === page ? 'page' : undefined}>
          <p.icon size={18} aria-hidden /><span>{p.name}</span>
        </a>)}</nav>
      <Airframe />
      <div className="mode"><LockKeyhole size={15} />Read-only workspace</div>
    </aside>
    <div className="workspace">
      <header>
        <div className="breadcrumb"><Layers size={16} aria-hidden />Flight test <ChevronRight size={14} /> <span>{page.name}</span></div>
        <a className="mobile-brand" href="#overview"><ScanLine />FlightLens</a>
        <label><FolderOpen size={16} /><span>Test session</span>
          <select aria-label="Test session" value={selected} onChange={e => setSelected(e.target.value)}>
            <option value="">No session selected</option>
            <optgroup label="Synthetic datasets">
              {demos.map((s, i) => <option key={s.id} value={'demo:' + i}>Synthetic · {s.id}</option>)}
            </optgroup>
            {imports.length > 0 && <optgroup label="Imported CSV">
              {imports.map(s => <option key={s.id} value={'csv:' + s.id}>CSV · {s.id}</option>)}
            </optgroup>}
          </select><ChevronDown size={14} />
        </label>
      </header>
      <main>
        <div className="heading">
          <div><h1>{page.name}</h1><p>UAV flight test &amp; electrical diagnostics</p></div>
          {overview && <div className="actions">
            <Button icon={synthetic ? X : Play} onClick={() => setSelected(synthetic ? '' : 'demo:0')}>
              {synthetic ? 'Clear Demo' : 'Try Demo'}
            </Button>
            <Button icon={Upload} className="primary" onClick={() => modal.current?.showModal()}>Import Telemetry</Button>
          </div>}
        </div>
        {synthetic && <div className="notice" role="status"><Status tone="warning">Synthetic</Status>
          {session?.id} · Independent of Colony aircraft specifications.
        </div>}
        {missing > 0 && <div className="notice" role="status">
          {missing} missing measurements · Gaps are preserved.
        </div>}
        {overview ? <Overview session={session} /> : page.id === 'telemetry' ? <>
          <Traces session={session} />
          {session && <section className="panel"><Preview session={session} /></section>}
        </> :
          <section className="panel placeholder">
            <div className="panel-head"><h2>{page.name}</h2><Status>Planned</Status></div>
            <EmptyState icon={page.icon} title="Not available yet">{page.description} will be available in a future release.</EmptyState>
          </section>}
      </main>
    </div>
    <ImportDialog modal={modal} onImport={accept} sessions={imports} />
  </>
}
