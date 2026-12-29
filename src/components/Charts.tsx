import { lazy, Suspense } from 'react'
import type { Analysis } from '../telemetry/analysis'

const LoadedTraces = lazy(() => import('./Traces'))

export type TraceProps = {rows: Analysis['rows'], timestamp: number, mode: string}

export function Traces(props: TraceProps) {
  return <Suspense fallback={<div role="status">Loading charts…</div>}>
    <LoadedTraces {...props} />
  </Suspense>
}
