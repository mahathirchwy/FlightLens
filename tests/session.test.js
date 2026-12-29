import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../src/app/App'
import { Overview } from '../src/app/Overview'
import { Preview } from '../src/components/ImportDialog'
import { parseCsv, template } from '../src/telemetry/csv'

afterEach(() => vi.unstubAllGlobals())

test('first visit starts with labelled synthetic data', () => {
  vi.stubGlobal('window', { location: { hash: '' } })
  vi.stubGlobal('localStorage', { getItem: () => null })
  const html = renderToStaticMarkup(React.createElement(App))
  expect(html).toContain('Clear Demo')
  expect(html).toContain('Independent of Colony')
  expect(html).toContain('Latest sample')
})

test('returning visitors can start without a demo', () => {
  vi.stubGlobal('window', { location: { hash: '#overview' } })
  vi.stubGlobal('localStorage', { getItem: () => '1' })
  const html = renderToStaticMarkup(React.createElement(App))
  expect(html).toContain('Try Demo')
  expect(html).toContain('No telemetry loaded')
})

test('preview preserves gaps and safely displays text from the CSV', () => {
  const session = parseCsv(template.replace('24.61', '').replace('ok', '<b>partial</b>'))
  const html = renderToStaticMarkup(React.createElement(Preview, {session}))
  expect(html).toContain('1 missing')
  expect(html).toContain('&lt;b&gt;partial&lt;/b&gt;')
  expect(html).toContain('—')
})

test('cards show the latest sample without filling in missing values', () => {
  const session = parseCsv(template.replace('24.59', ''))
  const html = renderToStaticMarkup(React.createElement(Overview, {session}))
  expect(html).toContain('12.1')
  expect(html).toContain('25.2')
  expect(html).not.toContain('24.61')
  expect(html).toContain('Missing voltage')
})

test.each([
  ['#overview', 'Test session summary'],
  ['#telemetry', 'First ten samples'],
  ['#electrical', 'Average power'],
  ['#diagnostics', 'Illustrative thresholds'],
])('navigation renders the active recording on %s', (hash, content) => {
  vi.stubGlobal('window', { location: { hash } })
  vi.stubGlobal('localStorage', { getItem: () => null })
  const html = renderToStaticMarkup(React.createElement(App))
  expect(html).toContain(content)
  expect(html).toContain('Inspect recorded timestamp')
  expect(html).toContain('240 s')
  expect(html).not.toContain('Test Comparison')
  expect(html).not.toContain('Reports')
})
