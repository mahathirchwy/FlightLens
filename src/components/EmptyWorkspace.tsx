import { ChartNoAxesCombined } from 'lucide-react'

export function EmptyWorkspace() {
  return (
    <section className="plot grid min-h-80 place-items-center rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <div>
        <ChartNoAxesCombined aria-hidden size={48} className="mx-auto mb-5 text-teal-700" />
        <h2 className="text-xl font-semibold">No telemetry loaded</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
          Support for imported flight logs and synthetic telemetry is planned for a future release.
        </p>
      </div>
    </section>
  )
}
