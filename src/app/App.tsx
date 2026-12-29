import { ScanLine, LockKeyhole } from 'lucide-react'
import { EmptyWorkspace } from '../components/EmptyWorkspace'

export function App() {
  return (
    <>
      <header className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-6 py-5">
          <ScanLine aria-hidden className="text-cyan-300" size={30} />
          <span className="text-xl font-semibold tracking-tight">FlightLens</span>
          <span className="ml-auto flex items-center gap-2 text-sm text-slate-300">
            <LockKeyhole aria-hidden size={15} /> Read-only
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-12">
        <p className="font-mono text-xs font-semibold tracking-widest text-teal-700">
          UAV / ELECTRICAL DIAGNOSTICS
        </p>
        <h1 className="mt-2 mb-8 text-3xl font-semibold tracking-tight">Flight test workspace</h1>
        <EmptyWorkspace />
      </main>
    </>
  )
}
