import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import DataTable from '@khaos-machine/khaotik-ui/components/svelte/DataTable.svelte'

const source = (name) => readFileSync(join(import.meta.dirname, '../../../../components/svelte', name), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const rows = Array.from({ length: 1000 }, (_, i) => ({ id: String(i), name: `Line ${i}` }))
const columns = [{ key: 'name', label: 'Name', width: '1fr', value: (row) => row.name }]

function pointer(coarse) {
  const media = Object.assign(new EventTarget(), { matches: coarse, media: '(pointer: coarse)' })
  vi.stubGlobal('matchMedia', () => media)
  return (matches) => {
    media.matches = matches
    media.dispatchEvent(new Event('change'))
  }
}
afterEach(() => vi.unstubAllGlobals())

describe('C1 effective geometry (#174)', () => {
  it.each([false, true])('uses the same fine/coarse row height for CSS, window, offsets, total and PageDown (%s)', async (coarse) => {
    pointer(coarse)
    const h = coarse ? 32 : 24
    const onselect = vi.fn()
    const { container } = render(DataTable, { props: { rows, columns, selected: '0', onselect, viewportHeight: 320, overscan: 0, pinned: [{ id: 'narrator', name: 'Narrator' }] } })
    expect(screen.getByRole('grid').style.getPropertyValue('--table-row')).toBe(`${h}px`)
    expect(container.querySelector('.table__spacer')).toHaveStyle({ height: `${1000 * h}px` })
    expect(container.querySelectorAll('[data-item]')).toHaveLength(Math.ceil(320 / h))
    const body = container.querySelector('[data-body]')
    body.scrollTop = 100 * h
    await fireEvent.scroll(body)
    expect(container.querySelector('[data-item]')).toHaveAttribute('data-item', '100')
    expect(container.querySelector('[data-item="100"]')).toHaveStyle({ top: `${100 * h}px` })
    await fireEvent.keyDown(screen.getByRole('grid'), { key: 'PageDown' })
    expect(onselect).toHaveBeenLastCalledWith(String(Math.floor(320 / h) - 1))
    expect(container.querySelector('[data-pinned]')).toHaveAttribute('aria-rowindex', '1')
  })

  it('updates geometry when the pointer changes, retaining an explicitly taller image row', async () => {
    const change = pointer(false)
    const { container, rerender } = render(DataTable, { props: { rows, columns, viewportHeight: 320, overscan: 0 } })
    const body = container.querySelector('[data-body]')
    change(true)
    await fireEvent.scroll(body)
    expect(screen.getByRole('grid').style.getPropertyValue('--table-row')).toBe('32px')
    expect(container.querySelector('.table__spacer')).toHaveStyle({ height: '32000px' })
    expect(container.querySelectorAll('[data-item]')).toHaveLength(10)
    change(false)
    await fireEvent.scroll(body)
    expect(screen.getByRole('grid').style.getPropertyValue('--table-row')).toBe('24px')
    expect(container.querySelector('.table__spacer')).toHaveStyle({ height: '24000px' })
    expect(container.querySelectorAll('[data-item]')).toHaveLength(14)
    await rerender({ rowHeight: 48 })
    expect(screen.getByRole('grid').style.getPropertyValue('--table-row')).toBe('48px')
    change(false)
    await fireEvent.scroll(screen.getByRole('grid').querySelector('[data-body]'))
    expect(screen.getByRole('grid').style.getPropertyValue('--table-row')).toBe('48px')
  })

  it('estimates wrapped offscreen rows with coarse geometry, not 24px', () => {
    pointer(true)
    const { container } = render(DataTable, { props: { rows, columns, viewportHeight: 320, wrap: true, overscan: 0 } })
    expect(container.querySelector('.table__spacer')).toHaveStyle({ height: '32000px' })
    expect(container.querySelectorAll('[data-item]')).toHaveLength(10)
  })

  it.each([
    { coarse: false, rowHeight: 24, h: 24, wrap: false, subtitle: false },
    { coarse: true, rowHeight: 24, h: 32, wrap: false, subtitle: false },
    { coarse: true, rowHeight: 48, h: 48, wrap: false, subtitle: false },
    { coarse: true, rowHeight: 24, h: 32, wrap: true, subtitle: false },
    { coarse: false, rowHeight: 24, h: 24, wrap: false, subtitle: true },
  ])('current uses effective fixed/estimated geometry without focusing: %j (#186)', async ({ coarse, rowHeight, h, wrap, subtitle }) => {
    pointer(coarse)
    const onselect = vi.fn()
    const { container, rerender } = render(DataTable, { props: {
      rows, columns: subtitle ? [{ ...columns[0], subtitle: (row) => row.name }] : columns,
      rowHeight, wrap, selected: '0', onselect, viewportHeight: 320, overscan: 0,
    } })
    const focused = document.activeElement
    const body = container.querySelector('[data-body]')
    await rerender({ current: '800' })
    const current = container.querySelector('[data-ui-id="table.row.800"]')
    expect(current).toHaveAttribute('aria-current', 'true')
    expect(current).toHaveAttribute('aria-rowindex', '802')
    expect(body.scrollTop).toBe(801 * h - 320)
    expect(document.activeElement).toBe(focused)
    expect(container.querySelectorAll('[data-item]').length).toBeLessThanOrEqual(Math.ceil(320 / h) + 1)
    expect(container.querySelector('.table__spacer')).toHaveStyle({ height: `${1000 * h}px` })
    await rerender({ current: '100' })
    expect(body.scrollTop).toBe(100 * h)
    expect(container.querySelector('[data-ui-id="table.row.100"]')).toHaveAttribute('aria-current', 'true')
    expect(document.activeElement).toBe(focused)
    expect(onselect).not.toHaveBeenCalled()
  })

  it.each(['wrap', 'subtitle'])('keeps current in the window after initial %s measurements settle (#186)', async (mode) => {
    pointer(false)
    const observers = new Map()
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback) { this.callback = callback }
      observe(node) { observers.set(node, this.callback) }
      unobserve(node) { observers.delete(node) }
      disconnect() {}
    })
    const size = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(48)
    try {
      const { container, rerender } = render(DataTable, { props: {
        rows, columns: mode === 'subtitle' ? [{ ...columns[0], subtitle: row => row.name }] : columns,
        wrap: mode === 'wrap', selected: '0', viewportHeight: 96, overscan: 0,
      } })
      await rerender({ current: '800' })
      const body = container.querySelector('[data-body]')
      const initial = body.scrollTop
      for (const [node, notify] of observers) if (node.isConnected && node.hasAttribute('data-item')) notify([])
      await waitFor(() => expect(body.scrollTop).toBeGreaterThan(initial))
      expect(container.querySelector('[data-ui-id="table.row.800"]')).toHaveAttribute('aria-current', 'true')
      await new Promise(resolve => setTimeout(resolve, 100))
      body.scrollTop = 0
      await fireEvent.scroll(body)
      await rerender({ label: 'Unchanged current' })
      await new Promise(resolve => setTimeout(resolve, 100))
      expect(body.scrollTop).toBe(0)
    } finally {
      size.mockRestore()
    }
  })

  it('PropertyRow keeps fine minimum24 and has a coarse minimum32 rule', () => {
    const css = source('PropertyRow.svelte').split('<style>')[1]
    expect(css).toMatch(/\.prop\s*\{[^}]*min-height:\s*24px/)
    expect(css).toMatch(/@media\s*\(pointer:\s*coarse\)\s*\{\s*\.prop\s*\{[^}]*min-height:\s*32px/)
  })

  it.each(['BarChart.svelte', 'MeasureTable.svelte', 'TimeChart.svelte', 'ModelsPane.svelte', 'PictureTimingReview.svelte'])('%s has a coarse table-row minimum without shrinking taller content', (name) => {
    expect(source(name).split('<style>')[1]).toMatch(/@media\s*\(pointer:\s*coarse\)\s*\{[^}]*\btr\s*\{[^}]*height:\s*32px/)
  })

  it('the decorative busy glyph cannot push a full-cell button below its clipped cell', () => {
    const css = source('DataTable.svelte').split('<style>')[1]
    expect(css).toMatch(/\.table__busy\s*\{[^}]*position:\s*absolute/)
    expect(css).toMatch(/\.table__busy\s*\{[^}]*pointer-events:\s*none/)
  })

  it('cell glyph controls fill the cell rather than inheriting standalone 28px controls', () => {
    const css = source('DataTable.svelte').split('<style>')[1]
    expect(css).toMatch(/\.table__cell[^{}]*:has\([^}]*button[^}]*\)\s*\{[^}]*padding:\s*0/)
    expect(css).toMatch(/\.table__cell\s*:global\(button\)\s*\{[^}]*width:\s*100%[^}]*height:\s*100%/)
    // The table ancestor must beat Button's scoped class + data-variant rule, not just a native button.
    expect(css).toMatch(/\.table\s+\.table__cell\s*:global\(button\)\s*\{[^}]*height:\s*100%/)
    // Rounded standalone corners leave part of the rectangular cell without a hit target.
    expect(css).toMatch(/\.table\s+\.table__cell\s*:global\(button\)\s*\{[^}]*border-radius:\s*0/)
  })
})
