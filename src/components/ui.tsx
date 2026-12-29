import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Expand, X } from 'lucide-react'
import { useRef, useState } from 'react'

type WithIcon = { icon: LucideIcon }

export function Button({icon: Icon, children, className = '', ...props}:
  ButtonHTMLAttributes<HTMLButtonElement> & WithIcon) {
  return <button type="button" className={'btn ' + className} {...props}>
    <Icon size={16} aria-hidden />{children}
  </button>
}

export function Status({children, tone = 'neutral'}: {
  children: ReactNode, tone?: 'neutral' | 'warning' | 'error'
}) {
  return <span className={'status ' + tone}><i />{children}</span>
}

export function MetricCard({icon: Icon, label, unit, color, value = '—'}:
  WithIcon & {label: string, unit: string, color: string, value?: string}) {
  return <section className="panel metric">
    <h2><Icon size={17} color={color} aria-hidden />{label}</h2>
    <div>{value} <small>{unit}</small></div>
  </section>
}

export function EmptyState({icon: Icon, title, children}: WithIcon & {
  title: string, children?: ReactNode
}) {
  return <div className="empty">
    <Icon size={29} strokeWidth={1.4} aria-hidden />
    <strong>{title}</strong>
    {children && <p>{children}</p>}
  </div>
}

export function Table({label, columns, rows, empty}: {
  label: string, columns: string[], rows: ReactNode[][], empty: ReactNode
}) {
  return <table aria-label={label}>
    <thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map((row, i) =>
      <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
    ) : <tr><td colSpan={columns.length}>{empty}</td></tr>}</tbody>
  </table>
}

export function ChartPanel({title, children, legend}: {
  title: string, children: ReactNode, legend: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [expanded, setExpanded] = useState(false)
  const body = <>
    <div className="legend">{legend}</div>
    <div className="plot">{children}</div>
    <div className="axis">Timestamp (s)</div>
  </>
  return <section className="panel chart">
    <div className="panel-head"><h2>{title}</h2>
      <Button icon={Expand} aria-label={'Expand ' + title} onClick={() => { setExpanded(true); dialog.current?.showModal() }} />
    </div>
    {body}
    <dialog onClose={() => setExpanded(false)} ref={dialog} aria-label={title}>
      <div className="panel-head"><h2>{title}</h2>
        <Button icon={X} aria-label="Close chart" onClick={() => dialog.current?.close()} />
      </div>
      {expanded && body}
    </dialog>
  </section>
}
