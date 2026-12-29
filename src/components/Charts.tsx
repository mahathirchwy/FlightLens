import { lazy, Suspense } from 'react'
import { Activity } from 'lucide-react'
import type { Session } from '../telemetry/model'
import { EmptyState } from './ui'

const LoadedTraces = lazy(() => import('./Traces'))

export function Traces({session}: {session?: Session}) {
  if (!session) return <section className="panel">
    <EmptyState icon={Activity} title="No telemetry loaded">Try Demo or import a CSV to begin.</EmptyState>
  </section>
  return <Suspense fallback={<div role="status">Loading charts…</div>}>
    <LoadedTraces session={session} />
  </Suspense>
}
