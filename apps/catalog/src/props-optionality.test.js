import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { propEntries } from './editor/props-schema.js'
import { join } from 'node:path'
import ts from 'typescript'

// SOURCE-READ, over the library rather than the catalog.
//
// svelte2tsx marks a `$props()` member REQUIRED when it has no default value.
// Svelte does not agree: an absent prop is simply `undefined`, and every
// callback and snippet in this kit is invoked as `onSelect?.()` or guarded with
// `{#if trailing}`. So a prop with no default produced a declaration that lied,
// and the lie only surfaced downstream — #31 reported 21 errors across 4 files
// in khaos-app, all of the shape "Property 'children' is missing ... but
// required", for components that work perfectly well without them.
//
// Nothing in this repo could see it. The components behave identically either
// way, so no rendered test changes; `check-types` compares the declarations to
// the components and both agreed on the wrong answer; and the catalog is
// JavaScript, so it never type-checks its own usage. The defect existed only in
// the artifact consumers read.
//
// The rule this pins: every prop carries an explicit default, `= undefined`
// where there is nothing better to say. That is a no-op at runtime — the
// destructuring result is identical — and it is the whole fix.

const LIB = join(import.meta.dirname, '../../../components/svelte')

// A prop that genuinely cannot work when absent belongs here, with the reason.
// Empty on purpose: every prop in the kit today is optional in fact, and a
// component that truly requires one should say so by throwing, not by a type
// its own runtime does not enforce.
const REQUIRED_BY_DESIGN = {}

const components = readdirSync(LIB)
  .filter((f) => f.endsWith('.svelte'))
  .map((f) => ({ name: f, source: readFileSync(join(LIB, f), 'utf8') }))

// `propEntries` used to live here. It now lives in the editor's props-schema
// module, which needs the same parse to build the inspector's controls, and is
// imported back so the two cannot drift — the scar this repo carries is a parser
// that existed twice (`tokens/parse.js`) and shipped a crash when the copies
// disagreed. The import direction is deliberate: the parser belongs where it is
// used at runtime, and a test is not a home for shared code.

const declarations = readdirSync(LIB).filter((f) => f.endsWith('.svelte.d.ts'))

function requiredProps(inputs) {
  const options = {
    strict: true, noEmit: true, skipLibCheck: true,
    target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
  }
  const host = ts.createCompilerHost(options)
  const getSourceFile = host.getSourceFile.bind(host)
  const sources = new Map(inputs.map(({ name, source }) => [join(LIB, name), source]))
  host.getSourceFile = (path, languageVersion, onError, shouldCreateNewSourceFile) =>
    sources.has(path)
      ? ts.createSourceFile(path, sources.get(path), languageVersion, true)
      : getSourceFile(path, languageVersion, onError, shouldCreateNewSourceFile)
  const program = ts.createProgram([...sources.keys()], options, host)
  const checker = program.getTypeChecker()

  return inputs.flatMap(({ name }) => {
    const fail = () => { throw new Error(`${name}: cannot resolve supported component props`) }
    const source = program.getSourceFile(join(LIB, name))
    const module = source && checker.getSymbolAtLocation(source)
    let exported = module && checker.getExportsOfModule(module).find((symbol) => symbol.name === 'default')
    if (!exported) return fail()
    if (exported.flags & ts.SymbolFlags.Alias) exported = checker.getAliasedSymbol(exported)
    const component = checker.getTypeOfSymbolAtLocation(exported, exported.valueDeclaration ?? source)
    const calls = component.getCallSignatures()
    const constructors = component.getConstructSignatures()
    if (!calls.length && !constructors.length) return fail()
    const propsTypes = [
      ...calls.map((signature) => {
        const props = signature.getParameters()[1]
        if (!props) return fail()
        return checker.getTypeOfSymbolAtLocation(props, props.valueDeclaration ?? source)
      }),
      ...constructors.map((signature) => {
        const props = signature.getReturnType().getProperty('$$prop_def')
        if (!props) return fail()
        return checker.getTypeOfSymbolAtLocation(props, props.valueDeclaration ?? source)
      }),
    ]
    return [...new Set(propsTypes.flatMap((props) => {
      if (props.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.Never)) return fail()
      if (!(props.flags & ts.TypeFlags.Object)) return fail()
      return checker.getPropertiesOfType(props)
        .filter((prop) => !(prop.flags & ts.SymbolFlags.Optional))
        .map((prop) => `${name}: ${prop.name}:`)
    }))]
  })
}

// Structural generated-form controls; current declarations all use Component.
const shapes = [
  (props) => `declare const View: import('svelte').Component<${props}, { focus: () => void }>; export default View;`,
  (props) => `type Props = ${props}; declare const View: import('svelte').Component<Props, { focus: () => void }>; export default View;`,
  (props) => `declare const View: { <T>(anchor: Element, props: ${props}): { focus: () => void } }; export default View;`,
  (props) => `declare class View { $$prop_def: ${props}; focus(): void; } export default View;`,
]

const optionalProps = '{ focus?: () => void; onselect?: () => void; nested?: { required: string } }'

describe('the library declares every prop optional, because every prop is', () => {
  it('has components and declarations to check', () => {
    // Guards the guard: a wrong LIB path would make everything below vacuous.
    expect(components.length).toBeGreaterThan(30)
    expect(declarations.length).toBeGreaterThan(30)
    expect(declarations.slice().sort()).toEqual(components.map(({ name }) => `${name}.d.ts`).sort())
  })

  it.each(shapes.map((shape, index) => [index, shape]))('checks only props for generated shape %i, never instance exports', (_index, shape) => {
    expect(requiredProps([{ name: 'control.d.ts', source: shape(optionalProps) }])).toEqual([])
    for (const prop of ['focus', 'onselect']) {
      expect(requiredProps([{ name: 'control.d.ts', source: shape(optionalProps.replace(`${prop}?`, prop)) }])).toEqual([`control.d.ts: ${prop}:`])
    }
  })

  it('rejects real required input and callback props in private declaration copies', () => {
    const source = readFileSync(join(LIB, 'DataTable.svelte.d.ts'), 'utf8')
    for (const prop of ['rows', 'onselect']) {
      const mutated = source.replace(`${prop}?:`, `${prop}:`)
      expect(mutated).not.toBe(source)
      expect(mutated.match(/^\s{4}\w+:/gm)).toContain(`    ${prop}:`)
      expect(requiredProps([{ name: 'DataTable.svelte.d.ts', source: mutated }])).toEqual([`DataTable.svelte.d.ts: ${prop}:`])
    }
    expect(requiredProps([{ name: 'DataTable.svelte.d.ts', source }])).toEqual([])
  })

  it.each([
    'export default 1;',
    'declare const View: (anchor: Element, props: any) => void; export default View;',
    'declare const View: (anchor: Element, props: unknown) => void; export default View;',
    'declare const View: (anchor: Element, props: never) => void; export default View;',
    'declare const View: (anchor: Element, props: MissingProps) => void; export default View;',
    'export const View: {};',
  ])('fails closed on an unresolved or unsupported declaration: %s', (source) => {
    expect(() => requiredProps([{ name: 'unsupported.d.ts', source }])).toThrow(/unsupported.d.ts/)
  })

  it('checks every callable overload and accepts a verified empty props object', () => {
    const source = 'declare function View(anchor: Element, props: {}): {}; declare function View(anchor: Element, props: { onselect: () => void }): {}; export default View;'
    expect(requiredProps([{ name: 'overload.d.ts', source }])).toEqual(['overload.d.ts: onselect:'])
    expect(requiredProps([{ name: 'empty.d.ts', source: shapes[0]('{}') }])).toEqual([])
  })

  it('gives every prop an explicit default', () => {
    const bare = components.flatMap(({ name, source }) =>
      propEntries(source)
        .filter((e) => !e.includes('=') && !e.startsWith('...'))
        .filter((e) => REQUIRED_BY_DESIGN[name]?.includes(e) !== true)
        .map((e) => `${name}: ${e}`),
    )

    // Named rather than counted, so the failure says which prop to fix.
    expect(bare).toEqual([])
  })

  it('emits no required prop into any declaration', () => {
    // The symptom, checked separately from the cause: if the generator changes
    // how it reads defaults, the source rule above could hold while the
    // artifact consumers read still says required.
    const required = requiredProps(declarations.map((name) => ({
      name, source: readFileSync(join(LIB, name), 'utf8'),
    })))

    expect(required).toEqual([])
  })
})
