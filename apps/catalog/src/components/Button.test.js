import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import { createRawSnippet } from 'svelte'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import Button from '@khaos-machine/khaotik-ui/components/svelte/Button.svelte'
import { fixtures } from '../fixtures.js'

// #237 — the kit's Button, as specified in khaos-app's review-surface design
// (`docs/design/review-surface-217.md`, §8). Its first caller is the review
// surface's verdict row, where Bind stays disabled until an answer is chosen and
// a keyboard user must still be able to reach it and hear the hint saying why.

const label = (text) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }))

const SOURCE = readFileSync(join(process.cwd(), '../../components/svelte/Button.svelte'), 'utf8')

/** The declarations of the first rule whose selector contains `selector`. */
function ruleBody(selector) {
  const at = SOURCE.indexOf(selector)
  expect(at, `no rule for ${selector}`).toBeGreaterThan(-1)
  return SOURCE.slice(SOURCE.indexOf('{', at) + 1, SOURCE.indexOf('}', at))
}

describe('a disabled Button stays reachable and does nothing (§8, K1)', () => {
  it('is focusable — aria-disabled, never the native disabled attribute', () => {
    // A natively disabled button leaves the Tab order, so the hint explaining why
    // Bind is unavailable would never be heard (§7, "Disabled verdict").
    render(Button, { props: { disabled: true, children: label('Bind') } })
    const button = screen.getByRole('button', { name: 'Bind' })

    expect(button).not.toHaveAttribute('disabled')
    button.focus()
    expect(button).toHaveFocus()
  })

  it('reports aria-disabled="true"', () => {
    render(Button, { props: { disabled: true, children: label('Bind') } })
    expect(screen.getByRole('button', { name: 'Bind' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('does not call onclick on click', async () => {
    const onclick = vi.fn()
    render(Button, { props: { disabled: true, onclick, children: label('Bind') } })

    await fireEvent.click(screen.getByRole('button', { name: 'Bind' }))
    expect(onclick).not.toHaveBeenCalled()
  })

  it('does not call onclick on Enter or Space', async () => {
    // jsdom does not perform a button's keyboard activation, so this replays what
    // a browser does: Enter activates on keydown, Space on keyup, and both
    // activations arrive as a click. The guard under test is the one every
    // activation routes through — remove it and this goes red with the click test.
    const onclick = vi.fn()
    render(Button, { props: { disabled: true, onclick, children: label('Bind') } })
    const button = screen.getByRole('button', { name: 'Bind' })
    button.focus()

    await fireEvent.keyDown(button, { key: 'Enter' })
    await fireEvent.click(button, { detail: 0 })
    await fireEvent.keyDown(button, { key: ' ' })
    await fireEvent.keyUp(button, { key: ' ' })
    await fireEvent.click(button, { detail: 0 })

    expect(onclick).not.toHaveBeenCalled()
  })

  it('does not submit a form when type="submit"', async () => {
    // A guard that skipped onclick but let the click through would still post the
    // form a submit button sits in.
    const onsubmit = vi.fn((e) => e.preventDefault())
    const form = document.createElement('form')
    form.addEventListener('submit', onsubmit)
    document.body.append(form)
    render(Button, { target: form, props: { type: 'submit', disabled: true, children: label('Save') } })

    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onsubmit).not.toHaveBeenCalled()
    form.remove()
  })
})

describe('an enabled Button', () => {
  it('calls onclick with the event', async () => {
    const onclick = vi.fn()
    render(Button, { props: { onclick, children: label('Check again') } })

    await fireEvent.click(screen.getByRole('button', { name: 'Check again' }))
    expect(onclick).toHaveBeenCalledOnce()
    expect(onclick.mock.calls[0][0]).toBeInstanceOf(MouseEvent)
  })

  it('does not report aria-disabled', () => {
    render(Button, { props: { children: label('Check again') } })
    expect(screen.getByRole('button', { name: 'Check again' })).not.toHaveAttribute('aria-disabled')
  })

  it('is type="button" unless told otherwise, so it never submits by accident', () => {
    render(Button, { props: { children: label('Bind') } })
    expect(screen.getByRole('button', { name: 'Bind' })).toHaveAttribute('type', 'button')
  })

  it('takes type="submit"', () => {
    render(Button, { props: { type: 'submit', children: label('Save') } })
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'submit')
  })

  it('passes describedby through as aria-describedby', () => {
    render(Button, { props: { describedby: 'review-hint', children: label('Bind') } })
    expect(screen.getByRole('button', { name: 'Bind' })).toHaveAttribute('aria-describedby', 'review-hint')
  })

  it('draws a leading icon that is not part of its name', () => {
    render(Button, { props: { icon: 'arrow-clockwise', children: label('Check again') } })
    const button = screen.getByRole('button', { name: 'Check again' })
    const glyph = button.querySelector('.ph-arrow-clockwise')

    expect(glyph).not.toBeNull()
    expect(glyph).toHaveAttribute('aria-hidden', 'true')
    expect(button.firstElementChild).toBe(glyph)
  })

  it('draws no icon when given none', () => {
    render(Button, { props: { children: label('Bind') } })
    expect(screen.getByRole('button', { name: 'Bind' }).querySelector('.ph')).toBeNull()
  })
})

describe('Button variants', () => {
  it('is secondary unless told otherwise', () => {
    render(Button, { props: { children: label('Refuse') } })
    expect(screen.getByRole('button', { name: 'Refuse' }).dataset.variant).toBe('secondary')
  })

  it.each(['primary', 'secondary', 'text'])('carries variant="%s" as data', (variant) => {
    render(Button, { props: { variant, children: label('Go') } })
    expect(screen.getByRole('button', { name: 'Go' }).dataset.variant).toBe(variant)
  })

  // jsdom resolves no stylesheets, so whether primary is drawn in the primary
  // action tokens is a fact only the source can answer (RULES.md, "Testing and
  // delivery", class 1).
  it('renders variant="primary" in the primary action tokens', () => {
    const body = ruleBody("[data-variant='primary']")
    expect(body).toMatch(/background:\s*var\(--action-primary\)/)
    expect(body).toMatch(/color:\s*var\(--action-on-primary\)/)
    expect(body).toMatch(/border-color:\s*var\(--action-primary-border\)/)
  })

  it('draws a disabled primary in the disabled action tokens, not the amber', () => {
    const body = ruleBody("[data-variant='primary'][aria-disabled='true']")
    expect(body).toMatch(/background:\s*var\(--action-disabled\)/)
    expect(body).toMatch(/color:\s*var\(--action-on-disabled\)/)
  })

  it('uses tokens only — no literal colour anywhere in its styles', () => {
    const style = SOURCE.slice(SOURCE.indexOf('<style>'))
    expect(style).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})


it('provides a named compact tool with a tooltip and the same disabled guard',async()=>{
 const onclick=vi.fn()
 render(Button,{props:{variant:'tool',icon:'scissors',title:'Split shot at playhead',children:label('Split'),disabled:true,onclick}})
 const button=screen.getByRole('button',{name:'Split'})
 expect(button).toHaveAttribute('data-variant','tool')
 expect(button).toHaveAttribute('title','Split shot at playhead')
 expect(button.querySelector('.ph-scissors')).not.toBeNull()
 await fireEvent.click(button)
 expect(onclick).not.toHaveBeenCalled()
})

describe('Button with href', () => {
  it('is a link that keeps its href, target and rel, and calls onclick before it leaves', async () => {
    const onclick = vi.fn((e) => e.preventDefault())
    render(Button, { props: { href: 'https://github.com/settings/installations', target: '_blank', rel: 'noopener', onclick, children: label('Manage on GitHub') } })
    const link = screen.getByRole('link', { name: 'Manage on GitHub' })
    expect(link).toHaveAttribute('href', 'https://github.com/settings/installations')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener')
    expect(link).not.toHaveAttribute('type')
    expect(link).toHaveClass('ui-button')
    expect(screen.queryByRole('button')).toBeNull()
    await fireEvent.click(link)
    expect(onclick).toHaveBeenCalledOnce()
  })

  it('disabled, it stays a focusable link and the click goes nowhere', async () => {
    const onclick = vi.fn()
    render(Button, { props: { href: '#fix', disabled: true, onclick, children: label('Fix it') } })
    const link = screen.getByRole('link', { name: 'Fix it' })
    expect(link).toHaveAttribute('aria-disabled', 'true')
    expect(await fireEvent.click(link)).toBe(false)
    expect(onclick).not.toHaveBeenCalled()
  })
})

// Captured at 2067092: the original 2474 style bytes and complete serialized DOM.
const BASE_STYLE_HASH178 = '5badd23fb1d52bf3f21b170d5b1897bf783c68c9d6430b1125900872c72ef5ce'
function baselineMarkup178(variant, href, icon) {
  const tag = href ? 'a' : 'button'
  return `<${tag} role="${href ? 'link' : 'button'}" ${href ? 'href="#local"' : 'type="button"'} title="Control" class="ui-button svelte-HASH" data-variant="${variant}" aria-describedby="hint178"><!---->${icon ? '<i aria-hidden="true" class="ph ph-check"></i>' : ''}<!----> <span>Go</span><!----></${tag}>`
}
const normalizedScope178 = (html) => html.replace(/svelte-[a-z0-9]+/g, 'svelte-HASH')
const variants178 = /** @type {const} */ (['primary', 'secondary', 'text', 'tool'])
const labels178 = ['Same as '.repeat(25).slice(0, 199) + 'Z', 'W'.repeat(200)]

describe('#178 default compatibility', () => {
  it('C178-default preserves every existing CSS rule body byte for byte', () => {
    const original = SOURCE.slice(SOURCE.indexOf('<style>') + 7).slice(0, 2474)
    expect(createHash('sha256').update(original).digest('hex')).toBe(BASE_STYLE_HASH178)
  })

  it('C178-default preserves serialized DOM, including comments, on every excluded path', () => {
    for (const variant of variants178) for (const href of [undefined, '#local']) for (const icon of ['', 'check']) {
      const key = `${variant}-${!!href}-${!!icon}`
      for (const wrap of [undefined, false, ...(variant === 'tool' || variant === 'text' ? [true] : [])]) {
        const { container, unmount } = render(Button, { props: { variant, href, icon, wrap, title: 'Control', describedby: 'hint178', children: label('Go') } })
        const html = normalizedScope178(container.firstElementChild.outerHTML)
        expect(html, `${key}, wrap=${wrap}`).toBe(baselineMarkup178(variant, href, icon))
        unmount()
      }
    }
  })
})

describe('#178 opt-in primary/secondary wrapping', () => {
  it.each(variants178)('U178-marker gates %s and follows prop changes without stale wrappers', async (variant) => {
    const { container, rerender } = render(Button, { props: { variant, children: label('Go') } })
    const button = () => container.firstElementChild
    const original = normalizedScope178(button().outerHTML)
    expect(button()).not.toHaveAttribute('data-wrap')
    await rerender({ wrap: true })
    const effective = variant === 'primary' || variant === 'secondary'
    expect(button().hasAttribute('data-wrap')).toBe(effective)
    expect(button().querySelectorAll('.ui-button__label')).toHaveLength(effective ? 1 : 0)
    if (!effective) expect(normalizedScope178(button().outerHTML)).toBe(original)
    await rerender({ wrap: false })
    expect(normalizedScope178(button().outerHTML)).toBe(original)
    await rerender({ wrap: true, variant: 'tool' })
    expect(button()).not.toHaveAttribute('data-wrap')
    expect(button().querySelector('.ui-button__label')).toBeNull()
    await rerender({ variant: 'text' })
    expect(button()).not.toHaveAttribute('data-wrap')
    await rerender({ variant: 'secondary' })
    expect(button()).toHaveAttribute('data-wrap')
  })

  it('S178-wrap-rules owns the cap, breaking and first-line shrink protections', () => {
    const outer = ruleBody('.ui-button[data-wrap] {')
    for (const declaration of [/white-space:\s*normal;/, /overflow-wrap:\s*anywhere;/, /text-align:\s*start;/, /max-width:\s*100%;/, /min-width:\s*0;/, /box-sizing:\s*border-box;/, /align-items:\s*baseline;/]) expect(outer).toMatch(declaration)
    expect(ruleBody('.ui-button__label {')).toMatch(/min-width:\s*0;/)
    expect(ruleBody('.ui-button[data-wrap] :global(.ph) {')).toMatch(/flex-shrink:\s*0;/)
    expect(SOURCE).not.toMatch(/(?:line-clamp|text-overflow:\s*ellipsis)/)
  })

  for (const variant of /** @type {const} */ (['primary', 'secondary'])) for (const text of labels178) for (const href of [undefined, '#local']) {
    it(`A178-name preserves the complete ${variant} ${href ? 'link' : 'button'} ${text.includes(' ') ? 'spaced' : 'unbroken'} label and hint`, () => {
      expect(text).toHaveLength(200)
      render(Button, { props: { variant, wrap: true, icon: 'check', href, describedby: 'hint178', children: label(text) } })
      const control = screen.getByRole(href ? 'link' : 'button', { name: text })
      expect(control).toHaveAttribute('aria-describedby', 'hint178')
      expect(control.querySelector('.ph')).toHaveAttribute('aria-hidden', 'true')
      expect(control).toHaveAttribute('data-wrap')
    })
  }

  it.each([undefined, '#local'])('B178-activation preserves wrapped disabled click/key replay/submit and href (%s)', async (href) => {
    const onclick = vi.fn(), onsubmit = vi.fn((e) => e.preventDefault())
    const form = document.createElement('form')
    form.addEventListener('submit', onsubmit)
    document.body.append(form)
    const { unmount } = render(Button, { target: form, props: { wrap: true, disabled: true, href, type: 'submit', onclick, describedby: 'hint178', children: label('Save') } })
    const control = screen.getByRole(href ? 'link' : 'button', { name: 'Save' })
    control.focus()
    expect(control).toHaveFocus()
    expect(control).not.toHaveAttribute('disabled')
    expect(control).toHaveAttribute('aria-disabled', 'true')
    for (const key of ['Enter', ' ']) { await fireEvent.keyDown(control, { key }); await fireEvent.keyUp(control, { key }); expect(await fireEvent.click(control)).toBe(false) }
    expect(onclick).not.toHaveBeenCalled()
    expect(onsubmit).not.toHaveBeenCalled()
    if (href) expect(control).toHaveAttribute('href', href)
    unmount(); form.remove()
  })

  it('B178-activation reports a wrapped enabled activation once', async () => {
    const onclick = vi.fn()
    render(Button, { props: { wrap: true, onclick, children: label('Go') } })
    await fireEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(onclick).toHaveBeenCalledOnce()
  })

  it('T178-api-fixture documents the only new optional prop and both generated declaration shapes', () => {
    expect(SOURCE).toMatch(/@property \{boolean\} \[wrap\]/)
    expect(SOURCE).toMatch(/wrap = false/)
    const declaration = readFileSync(join(process.cwd(), '../../components/svelte/Button.svelte.d.ts'), 'utf8')
    expect(declaration.match(/wrap\??: boolean/g)).toHaveLength(2)
    const samples = fixtures.find((f) => f.id === 'button').examples.filter((e) => e.props.wrap)
    expect(samples.length).toBeGreaterThanOrEqual(2)
    for (const sample of samples) {
      expect(sample.label).toContain('illustrative layout stress; not a captured name/action')
      const { container, unmount } = render(Button, { props: sample.props })
      expect(container.querySelector('.ui-button__label').textContent).toHaveLength(200)
      unmount()
    }
  })
})

describe('Button states its role for every element it renders', () => {
  // `<svelte:element>` hides the tag from the compiler, so it cannot infer the
  // implicit role and warns that a click handler needs one. The warning was the
  // symptom; the explicit role per element is the fix this pins.
  it('compiles without an accessibility warning', async () => {
    const { compile } = await import('svelte/compiler')
    const { warnings } = compile(SOURCE, { filename: 'Button.svelte' })
    expect(warnings.filter((w) => w.code.startsWith('a11y')).map((w) => w.message)).toEqual([])
  })

  it.each([
    ['a <button>', {}, 'BUTTON', 'button'],
    ['an <a> with href', { href: '/elsewhere' }, 'A', 'link'],
  ])('renders %s with the matching role', (_, props, tag, role) => {
    render(Button, { props: { ...props, children: label('Go') } })
    const el = screen.getByRole(role, { name: 'Go' })
    expect(el.tagName).toBe(tag)
    expect(el).toHaveAttribute('role', role)
  })
})
