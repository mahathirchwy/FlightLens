import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { App } from '../src/app/App'

test('the workspace starts read-only with no telemetry', () => {
  const html = renderToStaticMarkup(React.createElement(App))
  expect(html).toContain('Read-only')
  expect(html).toContain('No telemetry loaded')
})
