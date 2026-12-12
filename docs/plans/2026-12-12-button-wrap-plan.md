# Button opt-in wrap implementation plan — #178

**Goal:** Let primary/secondary Button labels wrap within their available width, without changing existing calls, and deliver one reviewed 0.217.0 release containing #174 and #178.
**Architecture:** Extend the existing Button atom with optional `wrap = false`. Only an explicitly wrapping primary/secondary gets the marker, shrinkable label structure and additive scoped CSS; preserve default/tool/text structure and every existing CSS rule body. No consumer workaround, new component, dependency or engine contract.
**Tech stack:** Existing Svelte 5, JSDoc → generated declarations, catalog Vitest/jsdom, Vite and installed Playwright/Chromium for temporary operational verification.

## 1. Definition, authority and exact source

Target: `khaos-machine/khaotik-ui`, shipped web/Svelte Button and catalog. First reported caller is Alpine #94, but Alpine adoption is not this task. This is an additive feature, not a bug-fix investigation assignment. The cause of the current one-line behavior is source-established below, not a claim of measured browser failure.

Planning checkout: `/Users/k/.treehouse/khaotik-ui-70ccf5/3/khaotik-ui`, branch `docs/178-button-wrap-plan`. At **2026-12-12T16:50:49Z**, clean HEAD and `git ls-remote origin refs/heads/main` both named **2067092d8ba7453bc0c71a2915c0e55c75ed4aa9**. A second remote read before drafting matched. All Kit citations below refer to that base, never the divergent live checkout at 76a036. Root Home guidance was read from `/Users/k/Projects/khaos-home`, HEAD **6e8c979c3c7e38726036713f7d69a6861b0e1d74**; cross-repository citations use section names.

Definition artifacts are **uncommitted external captures**, not GitHub-body Git revisions. Retain their original bytes in parent custody:

| Input | Identity / standing |
| --- | --- |
| `/var/folders/04/38zxr82d4z9c7nw39l4zg73w0000gn/T/kit178.P4i4Be/issue178.json` | Read/hash measured 2026-12-12T16:50:49Z; SHA256 `84fdac383d3a1ff4290659edd7de14152aa3e5cc336ef4952a5360b122aeb0d8`. Exact captured mutable #178 body and seven designer criteria; capture time is not encoded in that JSON. |
| Same directory, `authority178.md` | Dated 2026-12-12; SHA256 `aab26d224395d58b08766025af0b9d5aee2f9704bc94b2de7043563cc36ff7b4`. Records the direct K question and actual answer **“Build and release #178”**. This planner read the record, not the original interactive event. |
| Same directory, `plan178.md` | Uncommitted dispatch: source/docs-only planning; clarified default comparison, actual tool bounds, one 0.217.0 release; execution exclusions. |
| Home `docs/plans/2026-12-11-kit174-merge-receipt.md` at the Home revision above | Historical acceptance/proof custody for #174, not a fresh test result for #178. Kit merge is the exact base above; 0.216.0 prepared, unreleased. |

Owner engineering interpretations, **reported by the authority record as confirmed by Claude Home at 16:46:54 UTC**, not new designer rulings:

- Normalize **only the automatic Svelte CSS hash** when comparing pre/post default semantic DOM and compiled CSS selectors. Existing attributes, structure and CSS rule bodies must otherwise remain unchanged. Additive wrap-only rules are necessarily new; this is not permission to rewrite default styles.
- Tool keeps its **actual standalone approximately 34×28** bounds, not the issue's fictional square 28×28. Do not resize it; #179 is excluded.
- **One 0.217.0 release** carries already-merged #174 plus #178; do not publish an intermediate 0.216.0.

Measured manifest at base: root package 0.216.0 (`package.json:3`). Read-only release enumeration during planning found latest published entry `lib-0.215.0`, published 2026-12-10T19:12:22Z. These are dated observations, not readiness guarantees. Re-measure before execution/release.

Canonical planner `/Users/k/Projects/khaos-home/.pi/agents/planner.md` governs the phase: durable committed plan → red-team → plan-reviewer → builder on passing engineering gates. Lead routes those phases; this planner starts no other agent. No extra operator approval is inserted: the recorded task consent already names build and release. Scope/interaction changes go back through the lead, and any Critical/unbuildable finding blocks advancement.

### 2026-12-12 — connected utility-guard dependency correction

Amendment checkout: own Kit5, branch `docs/178-wrap-utility-guard-plan`; clean production HEAD and fresh remote main both verified as 2067092d8ba7453bc0c71a2915c0e55c75ed4aa9, then fast-forwarded only to original plan **da6a49b5881bca9fdbc0729d36a962318f63d850** (original plan SHA256 `b21f77146be8089f47d2c011f6a960144b44317ed0e7561b50fbc2507c8df19d`). Prior red-team 0 Critical / plan-review APPROVED 5/5 concern that original revision only, not this amendment. Normal red-team → plan-reviewer gates apply to the new committed artifact before builder resume; no new operator approval ceremony.

Read-only source at production206 confirms the connected dependency: `apps/catalog/src/utilities.test.js:30-46` scans literal classes; `:49-62` excludes a root when a `block__…` descendant exists; `:115-125` requires an exact stale-allowlist failure; `:139-147` still explains/expects `ui-button` because Button had only a host label snippet. The approved private `ui-button__label` span makes that exception obsolete. The scanner is correct. Admit this test as the **ninth owned path**, remove only the stale Button exception/explanation, and add/retain causal BEM proof. Do not change the scanner, global sheets, parser, other exceptions, thresholds/configuration or rename the valid class to evade the guard.

External, uncommitted evidence in the §1 parent directory: `builder178-stopped-report.md`, `builderproof/final-tests.stdout` and `.stderr`. Read output records the actual configured full-suite **exit1: 1 failed / 3979 passed / 3980 tests, 215 files**, at `utilities.test.js:147`; subsequent final gates were not run. Builder's seven-path WIP is **uncommitted, not GREEN, not independently accepted and not released**. Reported 128 label cases / eight browser contexts, mutants and PNGs are builder evidence only, not this planner's runtime verification; two blank late table PNGs remain an unresolved physical-evidence limit. Preserve those FAIL records and all earlier proof. No Builder3 product bytes are changed by this amendment.

## 2. Grounded mechanism and compatibility boundary

- `components/svelte/Button.svelte:19-44` owns Props/defaults. `:49-55` is the single disabled activation guard. `:58-74` owns native button/link attributes, icon then children. There is no label wrapper today.
- `Button.svelte:77-92` uses inline-flex, centered cross-axis alignment and `white-space: nowrap`; no container cap or shrink override exists. This explains why simply supplying longer text cannot opt into wrapping. `:94-106` owns compact tool styling; `:108-111` focus; `:117-127` primary styling; `:130-138` text's existing normal whitespace. No browser dimensions were measured in this planning phase.
- `apps/catalog/src/components/Button.test.js:13-23` provides the existing snippet and `ruleBody` source-read helper. Existing tests already cover disabled focus/click/keyboard-click replay/submit, naming, icons, describedby, variants, href and compile-time accessibility warnings. jsdom keyboard replay is not physical native keyboard activation.
- `components/svelte/Icon.svelte:29` renders a decorative `<i aria-hidden="true">`; do not change Icon to solve Button alignment.
- `components/svelte/DataTable.svelte:532-553` owns full-cell padding/sizing, rectangular corners and selector specificity. `apps/catalog/src/components/cast-density.test.js` and `DataTable.test.js` retain #174's source/behavior protections. `ReviewOccurrences.svelte:29-32,53-63` maps controlled Space inclusion; do not edit it.
- Direct Button imports were inventoried across shipped components, including ReviewSuggestions, ExtractionReview, PlaceReview, FilePicker, Shell, Player, account/settings, appearance and inspector surfaces. The barrel/deep-import exports already exist (`components/svelte/index.js:48`, `package.json`, exports). No caller migration or export edit is needed: all remain default behavior.
- The catalog label helper/fixture already exist at `apps/catalog/src/fixtures.js:313-314,2935-2949`. Props panels derive from source; `apps/catalog/src/editor/props-typedef-parity.test.js` and `src/props-optionality.test.js` protect that contract. No hand-maintained schema or secondary API is needed.
- Required shipped sheets are imported by `apps/catalog/src/main.js:2-4`; Phosphor at `:18`. `tokens/utilities.css` has no universal sizing reset. The catalog's app paint and control helpers are not the source of Button layout. Tokens already supply spacing, 13px body and 18px line height (`tokens/tokens.css:130-157`); no token edit or new design value is proposed.

**Implementation direction, not a forced alternate design:** document `[wrap]` as boolean, default false, effective only for primary/secondary; use a reactive predicate or inline expressions. Emit `data-wrap` only for that effective state. On that path only, put children in the smallest shrinkable label span, leaving the icon ahead of it. Append wrap-only rules for normal whitespace, `overflow-wrap: anywhere`, start text alignment, `max-width: 100%`, `min-width: 0`, and a border-box outer cap so padding/border cannot exceed the container. Ensure the label flex item can shrink (`min-width: 0`) and the icon cannot collapse or drift to the multiline block center. First-line alignment must be measured; flex-start/baseline choice is the builder's mechanical judgment within this outcome. No forced width, fixed wrap height, clipping, ellipsis or public label prop. Never add the wrapper/marker for false, omitted, text or tool. Preserve the default render-site shape too: a conditional wrapper can introduce extra compiler comment anchors. Prefer selecting a private wrapped-label snippet through the existing render site if necessary; prove the actual serialized default DOM matches, rather than normalizing away extra anchors.

## 3. Exact owned paths

Implementation PR expects only these **nine owned paths**:

1. `components/svelte/Button.svelte` — documented prop, gated markup, additive CSS.
2. `components/svelte/Button.svelte.d.ts` — generated by `npm run build-types`, never edited by hand; generator may inspect all declarations, but unrelated output drift is a stop/report, not admitted scope.
3. `apps/catalog/src/components/Button.test.js` — focused unit/source/compatibility checks, reuse `ruleBody` and snippet conventions.
4. `apps/catalog/src/fixtures.js` — wrap examples beside existing Button examples, with inline D62/D74 provenance.
5. `package.json` — 0.217.0.
6. `package-lock.json` — root/workspace metadata follows via `npm install --package-lock-only`; no dependency changes.
7. `CHANGELOG.md` — additive #178 entry at 0.217.0; retain historical #174/0.216.0 entry and explicitly say 0.217.0 includes that previously unreleased work.
8. `docs/plans/2026-12-12-button-wrap-plan.md` — this durable plan; amendments only if engineering review changes the plan.
9. `apps/catalog/src/utilities.test.js` — remove only the now-stale `ui-button` exception/explanation and add/retain causal BEM-descendant proof; preserve all other hardcoded orphans, unknown-bare-utility negative control, roster and source-rule guards.

**No decision-register edit is expected:** this is a settled optional layout capability using existing values, not a newly chosen token/size/radius. If a new design value proves necessary, stop and route it; do not silently append a decision or enlarge this list. No `index.d.ts`/barrel, workflow, Vite config, capture, package dependency, global CSS or other component change is planned.

Operational files are external and unshipped: one parent-owned evidence/job folder with a `harness178/` subdirectory (`index.html`, `main.js`, `ButtonWrapProbe.svelte`, `vite.config.mjs`, `verify178.mjs`), tests-only patch, logs, JSON and PNGs. They are **not another checkout or a temporary build**. Vite serves/compiles actual source from the owner's Kit lease, caches only inside that lease; no source clone, manual worktree or copied production component.

## 4. Red-first proof and named checks

### Single critical failing check

**`GEO178 — wrap contains the complete 200-character label`**: actual primary/secondary Buttons, spaced and unbroken 200-character labels, in a plain 700px container, under each required viewport/pointer pair. Fail if any outer edge escapes or either scroll dimension exceeds its client dimension, or text is clipped/ellipsized. Source at base has no wrap behavior, so the expected failure is containment/wrapping—not a missing import, server failure or absent browser. Observe it before modifying Button; the original plan claimed no RED execution, and the amendment records only the historical uncommitted builder evidence in §1, not independent execution.

Capture a **tests-only RED patch** against base 2067092, SHA256, exact command/exits and assertion excerpts, plus immutable harness sources/results. No failing commit. Existing compatibility controls below must pass at base. For continuation, preserve `builderproof/red-seal/tests-only-final.patch` (reported SHA256 `336d137642baf41a124f66d45719c88e26c74e3bab541dc25e8d2e7b022e3f8a`) and all earlier RED/FAIL artifacts unchanged. Before any resumed product edit, seal a newly named tests-only patch covering the final Button tests **and utility-guard changes**; in the builder's own lease, record original WIP/product hashes and reconstruct production206 with that patch. Observe intended new assertions failing (including the updated exact orphan expectation while base Button has no BEM label), causal/compatibility controls passing, then restore precisely the original WIP/product bytes and verify hashes before GREEN. Never overwrite earlier proof or roll back Builder3 from another lease. A reviewer must reconstruct the patch mechanically at that same base in its own authorized lease, observe intended RED, reverse exactly, verify restored bytes/clean tree, then verify GREEN at the exact submitted full SHA. No source rollback in a foreign/live tree and no lost uncommitted work.

### Unit/source/behavior checks in Button.test.js

| Check | Bounded assertions |
| --- | --- |
| `U178-marker` | Omitted/false has no marker for every variant. True has it only on primary/secondary; text/tool true and false have identical normalized DOM. Rerender false→true→false and primary→tool/text→secondary to catch a stale predicate or leftover label wrapper. |
| `S178-wrap-rules` | Read actual wrap-marker and label rules with precise `ruleBody` selectors. Assert normal whitespace, anywhere breaking, start alignment, max-width 100%, min-width 0, cap box-sizing and first-line/icon shrink protection. Match declarations in their owning rule, not comments or any occurrence in the file. A tool/text rule must not depend on overriding a marker it should never receive. |
| `C178-default` | Compare every pre-existing CSS selector/body to base **raw declaration bytes**, and pre/post default semantic DOM/attributes for all four variants, both native button and href shapes, with/without icon. Omitted and explicit false must match. Store small auditable baseline expectations in the test/evidence, not runtime expectations generated from current source. Only actual compiler scope class/hash is normalized; compare serialized outerHTML as well as semantic structure, and do not strip other classes, attributes, children, whitespace, comment anchors or declarations to make equality pass. Newly appended scoped rules must all be opt-in-only. |
| `A178-name` | For both wrapping variants and both 200-character strings, accessible name is the complete string (not length alone), describedby is the exact supplied id; decorative icon stays out of the name. Test `href` too so the second element branch retains its role/attributes. |
| `B178-activation` | Enabled click still reports once. Wrapped disabled stays focusable, `aria-disabled`, no native disabled, no click/Enter/Space callback and no submit; describedby/href retained. Keep existing nonwrap tests as negative controls. |
| `T178-api-fixture` | Source documents optional boolean/default; generated declaration exposes `wrap?: boolean` (both emitted shapes), no other public prop. Prop parity and optionality tests pass. Fixture examples actually set wrap and have an asserted 200-character label; no captured JSON changes. |

### Connected source guard in utilities.test.js

**`U178-utility-guard`**: remove only `ui-button` from the exact expected orphan array and its obsolete single-element/host-snippet explanation. Keep `['labeled-pill', 'pill', 'pmark', 'ui-avatar', 'ui-form-sheet']` hardcoded; no computed allowlist or broadened exception. Add/retain a small causal check through the unchanged scanner: literal `ui-button` alone is an orphan, adding literal `ui-button__label` removes that root, and an unrelated unknown bare utility remains detected/undefined. Preserve the existing unknown-utility negative control (`:150-160` at production206), roster (`:164-170`), remaining source-rule guards and Button `ruleBody` checks. On final Button source the exact orphan assertion must pass; removing its literal label descendant must make it fail again. This is a connected AC1/AC7 integration check, not an eighth product criterion or a CSS/parser fix.

Run focused checks from root with `npm test --workspace apps/catalog -- src/components/Button.test.js src/utilities.test.js src/components/DataTable.test.js src/components/cast-density.test.js src/review.test.js src/editor/props-typedef-parity.test.js src/props-optionality.test.js`. Inspect/review the fixture's actual Button entry, not just a successful coverage count.

### Physical placement: own Kit operational harness

**Decision: Kit-owned verification before release**, not acceptance deferred to Alpine. Installed inventory during planning: Node/npm on PATH; Playwright-core **1.54.1** at `/opt/anaconda3/lib/python3.12/site-packages/playwright/driver/package/index.mjs`; executable Chromium at `/Users/k/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`; Chrome/Safari apps also present. The Playwright default browser revision is 1181, **not** installed 1255. Use the explicit executable path; do not assume default resolution works. Protocol/launch compatibility is **unverified** until builder preflight. Do not install/download a replacement framework/browser or use automatic `npx` installation.

Use the existing lease's installed Vite and Svelte plugin after `npm ci`, imported by absolute lease paths in the external operational config. Set Vite root/fs allowance to this checkout and the harness directory; explicit browser Svelte resolution; bind **127.0.0.1:5198, strictPort true**, only after proving it is free. Never use 5173, attach to an existing server/profile/tab, or disturb PIDs 64999/81982. If occupied, stop/report for another explicitly owned port. Launch a fresh isolated browser/context; record actual PID, profile and browser/version, close only what this job starts. Block nonlocal network; load committed fonts/assets locally and await `document.fonts.ready` plus Svelte/layout stabilization.

Harness loads actual Button, DataTable and the minimum actual Review composition from this checkout. Import shipped token/utility/Phosphor sheets; apply only document font/semantic paint and fixture/container geometry. **Do not import catalog consumer resets or add any global/private selector that fixes Button.** For standalone proof the host owns only a 700px container, not child max-width/box-sizing/shrink behavior. A separate plain flex parent checks shrinking below label min-content; a short-label control checks there is no forced expansion to 700px. Support both ordinary text children (anonymous flex text today) and the existing span snippet shape, with/without the `icon` prop.

Run the four required pairs, in **both themes** (eight contexts, not eight different requirements):

| Viewport | Pointer |
| --- | --- |
| 768×1024 | fine |
| 768×1024 | coarse |
| 1280×800 | fine |
| 1280×800 | coarse |

Use browser context touch emulation for coarse and no touch for fine; **assert** actual `matchMedia('(pointer: coarse)')`/fine results. A screenshot label or touch setting alone is not proof. Do not substitute CSS overrides of the query. Each context covers both variants, spaced/unbroken strings of exactly 200 characters and icon/no-icon. Synthetic diagnostic labels in unit/harness arguments are not captured story content. Record string bytes/length and fixture ids with results.

For every wrapping case collect bounding/client/scroll rects and computed styles; require:

- `button.right <= container.right` and button width <=700; `scrollWidth <= clientWidth`, `scrollHeight <= clientHeight` with **no allowance** on integer scroll checks. Record subpixel rects without rounding them into a pass.
- Complete text content and accessible role/name; exact describedby id and resolved hint. No text-overflow ellipsis, line clamp, hidden overflowing text or fixed height. Range line boxes show multiple lines, their full extent inside the visible content box, and start-edge alignment. Compare icon rect/first text-line rect rather than merely reading `align-items`; PNG inspection confirms optical alignment independently.
- Multiline height exceeds equivalent single-line height; reducing host width reduces width/increases lines, never forces width growth. Short wrapped labels retain natural width rather than filling the host.
- Default/explicit false pre/post rects and computed variant paint, borders, radii, focus ring and typography match the saved base in the same browser/theme/pointer. Tool and text true/false match default structure/attributes/styles/bounds. Actual standalone icon-only tool target, carrying its full name in a `.visually-hidden` label snippet, stays at its measured base (~34×28), not an imposed 28px-square assertion; visible-label tools compare against their own natural base bounds.
- Native Tab/Enter/Space, enabled/disabled, focus-visible outline, describedby, disabled submit/link prevention work in-browser; callbacks remain host-controlled. No synthetic click replay is reported as native key proof.

**#174 negative control:** mount the real Kit tool Button in a DataTable cell through an actual Svelte snippet, not a native button mock. Keep busy/ordinary/pinned rows and default vs onspace focus/opt-out restoration checks. At fine/coarse, assert table-owned bounds (32×24/32×32 for the existing diagnostic glyph-cell fixture), rectangular corner/edge/center hit activation, no busy-overlay interception, and unchanged standalone bounds. Retain actual ReviewOccurrences controlled Space/busy/singleton/modified-key behavior. This is preservation, not new Cast functionality; use committed Review payload shapes and no live data. No DataTable/Review source changes.

Save separate baseline/red/green/mutant PNG names, JSON and logs. Open/read **every final PNG**, noting exact filenames and visual findings, including full labels, icon first line and both themes. Do not overwrite RED captures or equate DOM bounds with PNG inspection. This proves isolated Chromium component behavior, **not** Safari/WebKit, screen readers, physical tablets or Alpine integration.

**Failure route:** if installed automation cannot launch, pointer queries cannot be exercised, or actual Kit geometry cannot be measured, mark physical acceptance **BLOCKED/unverified**, not GREEN. Lead routes the already-mentioned Alpine J6 fallback to Claude Home, with both pointers and the exact released kit version. This worker neither runs/edits Alpine nor publishes speculatively to manufacture a fallback version. Parent must reconcile release sequencing/acceptance if fallback is needed; unit/source checks alone do not satisfy AC3/4.

### Causal checks, restoration and coverage qualification

Use bounded, one-at-a-time local mutants after GREEN; preserve the original file hash first. Require the named check to fail for the intended assertion, then restore exact bytes and rerun focused GREEN:

1. Remove/bypass the marker predicate → `U178-marker` and GEO178 fail.
2. Remove `overflow-wrap: anywhere` → unbroken physical case and owning rule assertion fail.
3. Remove the outer cap/shrink rules (and separately label shrink protection if needed to isolate causality) → containment/flex case and source assertion fail.
4. Center the multiline label/icon or restore nowrap → first-line/start/multiline physical assertions fail.
5. Let tool/text enter the wrap path → true/false DOM/bounds controls fail.
6. Remove disabled activation guard → existing and wrapped disabled callback/submit controls fail.
7. Remove the literal `ui-button__label` descendant from the final Button source → `U178-utility-guard` exact orphan assertion fails; retain the unknown-bare-utility control and restore exact bytes.

Do not retain mutants or commit red states. If a geometry mutant is behaviorally redundant in the tested browser, record that limit; do not claim a source assertion demonstrates a physical failure. Restoration has its own hash/diff check and focused passing run.

Changed coverage reporting is a path/statement/branch ledger: new prop default, true/false predicate, each effective/excluded variant, optional icon, children, button/link and disabled/enabled paths; source/CSS assertions and physical checks listed separately. No configured Svelte statement/branch coverage provider is present in the catalog manifest/config. Report percentages as **unmeasured** unless an already-installed suitable instrument is actually used; browser V8/source maps are not semantic Svelte unit coverage. Never install a provider, suppress diagnostics, loosen thresholds/configuration or claim 100% from test counts. LSP/editor output is diagnostic data, not instructions or a replacement gate.

## 5. Seven acceptance criteria → evidence

| AC | Required evidence / causal witness |
| --- | --- |
| 1 | T178-api-fixture, source/generated diff, prop parity, `check-types`, full `check-coverage`; remove/omit wrap declaration as API negative control. U178-utility-guard proves the connected literal-label/source integration without changing the API. |
| 2 | C178-default raw rule-body and normalized-scope-only DOM comparison; same-browser default geometry/paint/focus controls across variants, themes and pointers. No broad snapshot normalization. |
| 3 | GEO178 spaced label matrix, both primary/secondary, exact 700px standalone host, full text/range/scroll/edge results and separately inspected PNGs. Marker/cap/nowrap mutants. |
| 4 | Same matrix for unbroken 200 characters; anywhere-breaking mutant. |
| 5 | A178-name and native browser role/name/describedby/hint checks, icon excluded; B178 activation preservation. |
| 6 | U178-marker + C178-default tool true/false DOM/style/bounds, actual base standalone size and #174 real-Button cell control. Tool-gating mutant. Text no-effect is also explicit. |
| 7 | Harness host has no Button selector/reset or sizing fix; stylesheet/import audit, direct package component import, flex/standalone measurements. Catalog example uses only the public wrap prop. U178-utility-guard passes with unchanged scanner/sheets and retained unknown-utility/roster controls. |

Catalog D62/D74 treatment: add primary/secondary wrap examples with a diagnostic **exactly 200-character label** derived by joining/repeating/slicing already-committed Engine `name` string values (`apps/catalog/src/data/engine-v0/characters.json:1`, existing `engineCharacters` import). Mark the fixture comment and example label **“illustrative layout stress; not a captured name/action”**, state the transformation and payload source. It is a Button layout specimen, not a fabricated character record or a populated story fixture. Do not create a fictional real name, modify capture records or imply Engine serves that composite label. Include spaced and unbroken diagnostic forms if useful beside the same entry; test exact lengths and provenance. Existing D62/D74 examples at `fixtures.js:1448-1456` and the decision register's D62/D74 rows establish the layout-threshold exception and unchanged content boundary. If reviewers find this construction crosses that boundary, report the fixture gap rather than invent content or recapture data.

## 6. Ordered execution — one action and observable output per step

Builder work begins or resumes only after this committed plan revision's red-team/plan-reviewer gates pass and the lead coordinates heavy capacity (maximum two actual heavy pipelines; this plan reserves none). Builder uses a separately admitted own Kit lease/feature branch, not a foreign/live checkout. For stopped-WIP continuation, step1 verifies the recorded seven-path WIP hashes instead of demanding its deletion to obtain a clean tree; preserve prior baseline evidence, repeat steps6–8 with the amended tests before any product edit, and run all final gates afresh. Reviewer owns independent execution; lead owns merge/release.

| Step | One action | Observable output / verification |
| --- | --- | --- |
| 1 | Revalidate branch/base/input custody and ownership. | Clean own tree, full base SHA and fresh remote match; original input hashes match §1. Stop on drift; no automatic source rebase. |
| 2 | Install the locked workspace in that lease with `npm ci`. | Exit0, tool versions and dependency audit output saved; no dependency edits. |
| 3 | Run the existing complete gate sequence in §7 at base. | Exit ledger establishes baseline; genuine unrelated failure is reported, not waived. |
| 4 | Prepare the external minimal actual-component harness. | Reviewable source/import/style inventory, no production copy/reset, owned free port/PID; launch positive control and pointer-query evidence. |
| 5 | Capture base default and #174 negative-control evidence. | Passing controls plus immutable baseline DOM/CSS/rect/PNG files keyed to 2067092. |
| 6 | Prepare the final §4 tests-only patch without editing product source. | Button tests plus utilities.test.js's bounded stale-exception correction/causal check; original WIP/product hashes recorded on continuation. |
| 7 | Run RED checks reconstructed at production206 in the builder's own lease. | Intended GEO178/unit/source/orphan-expectation failures; causal/compatibility controls pass; no tool/import failure counted as RED. |
| 8 | Seal newly named RED evidence and restore the original WIP bytes. | New patch SHA256/commands/assertions; original patch and all FAIL proof retained, exact WIP/product hashes restored before GREEN. |
| 9 | Implement or resume the minimal Button change after that restoration. | Only Button.svelte product edit; private literal ui-button__label, default rule bodies/markup preserved, true primary/secondary path added. |
| 10 | Add the catalog specimen. | Only existing Button fixture/helper region changed with D62/D74 comment, exact 200 lengths and no capture diff. |
| 11 | Regenerate declarations with `npm run build-types`. | Exit0; inspect generated diff: only Button declaration contract changes. |
| 12 | Prepare 0.217.0 manifest/changelog metadata. | Version/changelog edits include #174+178 once; retain historical entry, no intermediate release. |
| 13 | Synchronize lock metadata with `npm install --package-lock-only`. | Only expected root version metadata diff; no resolution/dependency churn. |
| 14 | Run focused GREEN tests. | Exact focused command in §4 exits0, failures named if not. |
| 15 | Run the physical GREEN matrix. | Eight contexts and all case JSON/assertions pass, with owned-process logs. |
| 16 | Inspect every final matrix PNG. | Filename-by-filename visual findings separate from automation output. |
| 17 | Execute the bounded mutation/restoration series. | Intended failure per mutant, original-byte restoration and focused GREEN after each; no remaining mutation. |
| 18 | Run the complete final gate sequence in §7. | All actual configured commands exit0; warnings/coverage limits recorded. |
| 19 | Commit one atomic GREEN implementation change only after every §7 gate exits0. | Explicit staging within the nine-path boundary (plan already in ancestry), `git diff --check`, reviewed staged diff; K identity, semantic subject/fixes #178, no attribution trailer or waiver. |
| 20 | Reverify the exact committed artifact. | Full head/tree SHA, §7 gate exits and physical results tied to that SHA; tracked diff clean, RED/harness hashes unchanged. |
| 21 | Push normally to the owned feature branch. | Remote branch SHA readback equals submitted head; never push main/force. |
| 22 | Obtain independent exact-head review through the lead. | Reviewer reconstructs RED at base, reverses it, runs exact-head GREEN gates/physical checks, inspects PNGs; unresolved Critical blocks PASS. |
| 23 | Open the normal PR. | Summary, boundaries, validation, risk and resolvable plan/proof references; no agent footer. |
| 24 | Verify PR checks/protection/head freshness. | `gh pr checks <PR> --watch` exit0; `gates / gates` success matches submitted head/check-out context; protection read, fresh main unchanged or branch refreshed and re-reviewed/retested. |
| 25 | Merge normally with head-match protection. | `gh pr merge <PR> --merge --match-head-commit <FULL_SHA>` without admin/bypass; merged tree compared to accepted tree. |
| 26 | Validate the release source in an owned clean lease. | Fresh origin/main merged SHA/tree, package/lock0.217.0, changelog, reviewed content match; no tag collision or intervening source change. No invented push-to-main CI run. |
| 27 | Run `scripts/release-lib.sh --dry-run` at that source. | Exit0 with exact version/tag/full target; refusal stops the task. |
| 28 | Run `scripts/release-lib.sh` once. | Annotated lib-0.217.0 and published GitHub Release/latest assertions; this is lead/release execution, not builder/planner permission. |
| 29 | Verify publication artifacts as §8 specifies. | Both successful workflow receipts plus exact tag/package/integrity/catalog-byte evidence, not merely tag-push success. |
| 30 | Archive lossless proof with the parent. | Resolvable raw artifacts, manifest hashes and full source/plan/verdict revisions acknowledged before deleting operational scratch. |
| 31 | Stop/remove only owned runtime and generated output. | Recorded PIDs absent via ps, owned deps/dist/cache/harness removed after archival; no foreign profile/server/cache cleanup. |
| 32 | Return the owner's clean lease. | Guarded `treehouse return <own-path>` receipt, status and Leftovers report; retained evidence has explicit owner/path/reason. |

If the implementation or source contradicts settled scope, stop with concrete evidence rather than inventing endpoint, wrapper API, designer choice or broader architecture. Mechanical CSS refinements within §2 need no new product ceremony.

## 7. Actual Kit gate recipe (base 2067092)

`.github/workflows/gates.yml`, job `gates`, and root `package.json:11-25` own this list. Execute **sequentially**, retain stdout/stderr and each exit code, and do not mask a command with a pipeline exit:

```sh
npm ci
npm test --workspace apps/catalog
npm run check-coverage
npm run check-export-count
npm run check-types
npm run check-icons
npm run check-citations
GH_TOKEN="$(gh auth token)" scripts/check-issue-refs.test.sh
GH_TOKEN="$(gh auth token)" npm run check-issue-refs
```

`check-coverage` is exactly `check-catalog && check-taxonomy && check-consumer && check-compile`; compile is the catalog production build. The individual scripts are not four extra independent coverage percentages. Existing GitHub gates may acquire their normal per-process token silently, never logged or stored; no auth/provider/config edits. Exit2/cannot-run is RED. No Alpine gates, coverage threshold waiver or new permanent browser program.

`ci.yml` is PR-only and invokes this recipe; there is explicitly no push-to-main rerun. Protection is strict:false according to repository guidance, so read live protection/head/base before merging and rerun on a refreshed branch if main moved. Do not claim old #174 results certify the #178 head.

## 8. Release and custody requirements

Use **Kit** `TOOLS.md`, “Release and publishing”, `.claude/skills/publishing`, `scripts/release-lib.sh` and the actual workflows, not generic Home tag instructions. The release script checks clean tree, fetches origin, verifies HEAD ancestry on main, rejects existing local/remote tag and invalid notes path, creates/pushes an annotated tag, creates the Release with latest and verifies ref object type/latest. **It does not run tests, ensure HEAD is main's newest tip or enforce the review gate.** Steps22–27 supply those missing prerequisites. `lib-publish.yml` publishes immediately on the tag and only checks tag/version; Pages separately runs gates first. Therefore nobody pushes the tag before all testing/review/normal merge checks have passed.

No second consent request is needed inside the recorded K scope. On recipe refusal, source drift, changed scope, failed workflow or artifact mismatch: stop/report, preserve partial publication state; do not retag, force, delete/recreate, increment the authorized version unilaterally, run npm publish locally or retry blindly.

Post-publication receipt must contain:

- Remote ref type `tag`, annotated tag object SHA and dereferenced **commit SHA**; compare tag source tree to accepted merged/reviewed tree. Read package/lock version from the tag, not the worktree. No lightweight-ref assumptions.
- Published, non-draft GitHub Release `lib-0.217.0`, release URL/time and verified latest pointer per the script. Enumerate/filter releases when checking history.
- `lib-publish.yml` and `catalog-pages.yml` run IDs, triggering tag/source SHA, job conclusions and successful Pages environment deployment. A successful npm job does not prove Pages, or vice versa.
- Registry `@khaos-machine/khaotik-ui@0.217.0` metadata including tarball URL, `dist.integrity`/shasum and available provenance. Fetch tarball into owned evidence, verify its actual bytes against that integrity, inspect package version and shipped Button source/declaration for wrap, compare their hashes to tagged source. Preserve #174 DataTable source/declaration identity too. Registry eventual404 is incomplete verification, not permission to republish.
- Download the successful Pages build's artifact as expected bytes; fetch public `/khaotik-ui/` HTML and referenced JS/CSS with failing HTTP checks and cache-aware revalidation. Compare actual served bytes/hashes with that artifact, verify displayed package0.217.0 and public Button wrap specimen. No root-absolute asset assumptions; fixture source mentions alone are not a served-bytes proof.

Parent holds original inputs and RED/PASS/FAIL evidence. Archive test patch, commands/exits, restoration hashes, harness sources/config/version paths, raw JSON, PNGs and inspection notes, source/head/tree pins, plan artifact revision, review verdicts, PR/CI/merge and publication receipts under a lossless manifest with bytes/SHA256. Public evidence must be bounded-privacy reviewed; never archive tokens, private browser pages or provider streams. Parent chooses a durable owning-repo evidence path before cleanup; this planner does not export root private evidence into the public Kit plan.

Clean only files/processes installed or started by this job. Preserve shared browser installations/caches and foreign Kit leases1/2/4. No pattern kills, reset/stash/discard/force cleanup. If lease return would terminate an active owner/tool or leave work unarchived, retain it and report the exact path, size and reason through the lead instead. **Leftovers** is mandatory even when none.

## 9. Planning-phase result and remaining limits

This artifact specifies work, with historical uncommitted builder results separately attributed in §1; it asserts no independent runtime verification, final GREEN, implementation acceptance, merge or release. Only read-only source/state/evidence inspection and plan persistence are in this planner's scope. Browser 1.54.1↔Chromium1255 launch is reported by the builder, not independently verified here; fresh physical verification and resolution of the blank table PNG evidence remain required. The issue's hash-normalization/tool-size/release-number ambiguities are resolved by the supplied authority record, not reopened here. No Engine contract or capture eligibility is implicated.

No illustration is needed: the operative structure is the acceptance/check matrix and ordered actions, not a new dependency architecture. Excluded: #179/#175/#176, Alpine/Engine edits or execution, live captures, provider/data/auth/config actions, new dependencies/frameworks, permanent browser harness, source clones/manual worktrees, releases/publication by this planner. Handoff is to the lead for the ordinary red-team → plan-reviewer engineering gates, using this file's committed path and full revision.
