// @vitest-environment happy-dom
// Shared Stats bars and legends.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BarRow, ChartLegend } from './StatBars.jsx'

let host, root
beforeEach(() => { globalThis.IS_REACT_ACT_ENVIRONMENT = true; host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host) })
afterEach(() => { act(() => root.unmount()); host.remove() })
const render = el => act(() => root.render(el))

describe('BarRow', () => {
  it('places the fill, the band and the tick on the row scale, from the inline start', () => {
    render(<BarRow label="Chest" value="8 / 10–20" fill={0.4} band={[0.5, 1]} tick={0.6} tone="below" ariaLabel="Chest: 8 sets" />)
    const row = host.querySelector('.sbar-row')
    expect(row.className).toBe('sbar-row below')
    expect(row.getAttribute('role')).toBe('group')
    expect(row.getAttribute('aria-label')).toBe('Chest: 8 sets')
    expect(row.querySelector('.sbar-f').style.width).toBe('40%')
    expect(row.querySelector('.sbar-band').style.insetInlineStart).toBe('50%')
    expect(row.querySelector('.sbar-band').style.width).toBe('50%')
    expect(row.querySelector('.sbar-tick').style.insetInlineStart).toBe('calc(60% - 1px)')
    expect(row.querySelector('.sbar-t').getAttribute('aria-hidden')).toBe('true')
    expect(row.querySelector('.sbar-v').textContent).toBe('8 / 10–20')
  })
  it('clamps the fill, draws no band or tick unless asked', () => {
    render(<BarRow label="Forearms" value="2" fill={1.7} />)
    expect(host.querySelector('.sbar-f').style.width).toBe('100%')
    expect(host.querySelector('.sbar-band')).toBeNull()
    expect(host.querySelector('.sbar-tick')).toBeNull()
  })
  it('is a button, by keyboard too, when it opens something', () => {
    const open = vi.fn()
    render(<BarRow label="Bench" value="8 min" fill={1} onClick={open} />)
    const row = host.querySelector('.sbar-row')
    expect(row.getAttribute('role')).toBe('button')
    expect(row.tabIndex).toBe(0)
    expect(row.classList.contains('tap')).toBe(true)
    act(() => row.click())
    act(() => row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })))
    expect(open).toHaveBeenCalledTimes(2)
  })
})

describe('ChartLegend', () => {
  it('draws each swatch as its mark', () => {
    render(<ChartLegend items={[{ key: 'r', mark: 'band', label: 'Target range' }, { key: 'p', mark: 'tick', label: 'Planned' }, { key: 1, mark: 'dot', color: 'var(--blue)', label: 'Set 1' }]} />)
    const marks = [...host.querySelectorAll('.slegend-m')]
    expect(marks.map(m => m.className)).toEqual(['slegend-m band', 'slegend-m tick', 'slegend-m dot'])
    expect(marks.every(m => m.getAttribute('aria-hidden') === 'true')).toBe(true)
    expect(marks[2].style.getPropertyValue('--m')).toBe('var(--blue)')
  })
})
