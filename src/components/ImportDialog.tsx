import { useRef, useState, type RefObject } from 'react'
import { Check, Upload, X } from 'lucide-react'
import { readCsv, template } from '../telemetry/csv'
import { missingCount, type Session } from '../telemetry/model'
import { Button, Table } from './ui'

export function Preview({session}: {session: Session}) {
  const missing = missingCount(session)
  return <div className="preview">
    <strong>{session.id} · {session.samples.length} samples</strong>
    {missing > 0 && <div className="warning">{missing} missing measurements shown as gaps (—).</div>}
    <div className="scroll-table">
      <Table label="First ten samples" columns={['Time (s)', 'V', 'A', '°C', 'Sensor']} empty={null}
        rows={session.samples.slice(0, 10).map(s => [s.timestamp, s.voltage ?? '—',
          s.current ?? '—', s.temperature ?? '—', s.status])} />
    </div>
    First {Math.min(10, session.samples.length)} samples in timestamp order
  </div>
}

export function ImportDialog({modal, onImport, sessions}: {
  modal: RefObject<HTMLDialogElement | null>
  onImport: (session: Session) => void
  sessions: Session[]
}) {
  const input = useRef<HTMLInputElement>(null)
  const request = useRef(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState<Session>()
  function reset() {
    request.current++
    setData(undefined)
    setError('')
    setLoading(false)
  }
  async function load(files: FileList) {
    reset()
    const token = request.current
    setLoading(true)
    try {
      if (files.length !== 1) throw Error('Choose one CSV at a time.')
      const session = await readCsv(files[0]!)
      if (token === request.current) setData(session)
    } catch (e) {
      if (token === request.current) setError(e instanceof Error ? e.message : 'Cannot read this file.')
    } finally {
      if (token === request.current) setLoading(false)
    }
  }
  return <dialog className="importer" ref={modal} aria-label="Import Telemetry" onClose={reset}
    onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void load(e.dataTransfer.files) }}>
    <div className="panel-head"><h2>Import Telemetry</h2>
      <Button icon={X} aria-label="Close" onClick={() => modal.current?.close()} />
    </div>
    <input type="file" hidden ref={input} accept=".csv,text/csv" onChange={e => {
      if (e.target.files?.length) void load(e.target.files)
      e.target.value = ''
    }} />
    <Button icon={Upload} className="drop" onClick={() => input.current?.click()}>Choose CSV or drop it here</Button>
    <div className="instructions">One session · UTF-8 · 5 MiB · 20,000 samples maximum. Files stay in this tab.
      <a download="flightlens-synthetic-example.csv" href={'data:text/csv;charset=utf-8,' + encodeURIComponent(template)}>Download example CSV template</a>
    </div>
    {loading && <p role="status">Reading and validating CSV…</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {data && <>
      <Preview session={data} />
      <Button icon={Check} className="primary" onClick={() => { onImport(data); modal.current?.close() }}>
        {sessions.some(s => s.id === data.id) ? 'Replace session in memory' : 'Load session'}
      </Button>
    </>}
  </dialog>
}
