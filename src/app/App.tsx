import { useEffect, useRef, useState } from 'react'
import { Activity, Cable, ChartNoAxesCombined, ChevronDown, ChevronRight, FolderOpen,
  LayoutDashboard, LockKeyhole, Layers, Play, Upload, X } from 'lucide-react'
import { Button } from '../components/ui'
import { generate, scenarios, missingCount, type Session } from '../telemetry/model'
import { ImportDialog } from '../components/ImportDialog'
import { limits } from '../telemetry/analysis'
import { Overview } from './Overview'

const pages = [
  {id: 'overview', name: 'Overview', icon: LayoutDashboard},
  {id: 'telemetry', name: 'Telemetry Explorer', icon: ChartNoAxesCombined},
  {id: 'electrical', name: 'Electrical Analysis', icon: Cable},
  {id: 'diagnostics', name: 'Diagnostics', icon: Activity},
]

const demos = scenarios.map(generate)

function currentPage() {
  return pages.find(p => typeof window !== 'undefined' && '#' + p.id === window.location.hash) ?? pages[0]!
}

function Airframe() {
  return <svg viewBox="0 0 220 168" className="airframe" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth=".65">
      <path strokeDasharray="3 5" d="M110 2V166M0 75H220" />
      <path d="M4 18V8H14M206 8H216V18M216 150V160H206M14 160H4V150" />
      <circle cx="110" cy="75" r="55" opacity=".45" />
    </g>
    <path fill="currentColor" d="M110 19Q116 24 117 56L202 76L206 88L117 80L114 124L140 135L141 142L113 139L110 148L107 139L79 142L80 135L106 124L103 80L14 88L18 76L103 56Q104 24 110 19Z" />
  </svg>
}

function Brand({mobile = false}: {mobile?: boolean}) {
  return <a href="#overview" className={mobile ? 'mobile-brand' : 'brand'}>
    <img src="/mark.svg" width="33" height="33" alt="" />FlightLens
  </a>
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
  const [revision, setRevision] = useState(0)
  function accept(item: Session) {
    setRevision(n => n + 1)
    setImports(previous => [...previous.filter(s => s.id !== item.id), item])
    setSelected('csv:' + item.id)
  }
  const modal = useRef<HTMLDialogElement>(null)
  const [thresholds, setThresholds] = useState(limits)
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
      <Brand />
      <div className="nav-label">Workspace</div>
      <nav aria-label="Workspace">{pages.map((p, i) =>
        <a key={p.id} href={'#' + p.id} aria-label={p.name} aria-current={p === page ? 'page' : undefined}>
          <p.icon size={18} aria-hidden /><span>{p.name}</span><small aria-hidden>0{i + 1}</small>
        </a>)}</nav>
      <Airframe />
      <div className="mode"><LockKeyhole size={15} />Read-only workspace</div>
    </aside>
    <div className="workspace">
      <header>
        <div className="breadcrumb"><Layers size={16} aria-hidden />Flight test workspace <ChevronRight size={14} /> <span>{page.name}</span></div>
        <Brand mobile />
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
          <div>
            <h1>{page.name}</h1>
            {synthetic ? <p role="status">Simulated data · Does not represent real aircraft specifications.</p>
              : <p>Recorded flight telemetry &amp; electrical diagnostics</p>}
          </div>
          <div className="actions">
            <Button icon={synthetic ? X : Play} onClick={() => setSelected(synthetic ? '' : 'demo:0')}>
              {synthetic ? 'Clear Demo' : 'Try Demo'}
            </Button>
            <Button icon={Upload} className="primary" onClick={() => modal.current?.showModal()}>Import Telemetry</Button>
          </div>
        </div>
        {missing > 0 && <div className="notice" role="status">
          {missing} missing measurements · Gaps are preserved.
        </div>}
        <Overview key={revision + ':' + selected} session={session} page={page.id} thresholds={thresholds} update={setThresholds} />
      </main>
    </div>
    <ImportDialog modal={modal} onImport={accept} sessions={imports} />
  </>
}
