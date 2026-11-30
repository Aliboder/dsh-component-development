import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../scripts/check-ui.mjs', import.meta.url))
const repoRoot = fileURLToPath(new URL('..', import.meta.url))
const dir = mkdtempSync(join(tmpdir(), 'dsh-ui-check-'))

function run(args) {
  const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' })
  assert.equal(result.status === 0 || result.status === 1, true, result.stderr)
  return JSON.parse(result.stdout)
}

try {
  writeFileSync(join(dir, 'bad.css'), [
    '.btn {',
    '  color: #ffffff;',
    '  border: 1px solid var(--dsw-alias-border-l3);',
    '  border-radius: 10px;',
    '  font-weight: 700;',
    '}',
    'body[data-ds-dark-theme] .btn { color: white; }',
    '::-webkit-scrollbar { width: 8px; }',
  ].join('\n'))

  writeFileSync(join(dir, 'fixed.css'), [
    '/* dsh-ui file-role: content-fixed — test */',
    '.surface {',
    '  --dsw-alias-label-primary: var(--dsw-static-neutral-bluish-50);',
    '  --dsw-alias-border-l3: rgba(255, 255, 255, 0.16);',
    '}',
    '.ok { color: var(--dsw-alias-label-primary); border-radius: var(--dsw-radius-md); }',
  ].join('\n'))

  writeFileSync(join(dir, 'bad2.css'), [
    '.card {',
    '  box-shadow: var(--dsw-elevation-panel);',
    '  border: 0.5px solid var(--dsw-alias-border-l3);',
    '}',
    '.pill { border-radius: 999px; }',
    '.link:hover { color: var(--dsw-alias-link); }',
    '.alert { color: var(--dsw-alias-state-error-primary) !important; }',
  ].join('\n'))

  writeFileSync(join(dir, 'good.css'), [
    '@media (hover: hover) {',
    '  .link:hover { color: var(--dsw-alias-link); }',
    '}',
    '.card { border: 0; box-shadow: var(--dsw-elevation-panel); }',
    '.pill { border-radius: 999px; corner-shape: round; }',
    '.alert { color: var(--dsw-alias-state-error-primary); }',
  ].join('\n'))

  writeFileSync(join(dir, 'bad4.css'), [
    '.menu { --dsw-menu-surface-fill: var(--dsw-alias-bg-layer-2); }',
    '.scroller { scrollbar-width: thin; }',
    '.title { font-size: 18px; }',
    '.panel:has(.active) { color: var(--dsw-alias-label-primary); }',
  ].join('\n'))

  writeFileSync(join(dir, 'good2.css'), [
    '.menu { color: var(--dsw-alias-label-primary); }',
    '.title { font-size: 18px; line-height: 26px; }',
    '.panel .active { color: var(--dsw-alias-label-primary); }',
    '@media (pointer: coarse) { .touch { font-size: 16px; } }',
  ].join('\n'))

  writeFileSync(join(dir, 'bad.js'), [
    "const a = React.createElement('button', { onClick: go })",
    "const b = React.createElement('div', { onClick: go })",
    "const c = React.createElement('input', { type: 'file' })",
    "const d = 'color: white; border: 1px solid var(--dsw-alias-border-l3)'",
    "const textColor = 'oklch(62% 0.18 250)'",
    "const e = 'prefers-color-scheme: dark'",
  ].join('\n'))

  mkdirSync(join(dir, 'sub'))
  writeFileSync(join(dir, 'sub', 'deep.css'), '.deep { color: #abc; }\n')

  const result = run(['--root', dir, '--json'])
  const issues = [...result.errors, ...result.warnings]
  const rules = new Set(issues.map(issue => issue.rule))

  for (const expected of [
    'color/literal',
    'geometry/hairline',
    'geometry/radius-literal',
    'theme/selector',
    'scrollbar/custom',
    'control/raw',
    'control/clickable-div',
    'geometry/elevation-border',
    'geometry/hover-media',
    'geometry/corner-shape',
    'style/important',
    'menu/material-override',
    'scrollbar/custom',
    'type/line-height',
    'selector/has',
  ]) assert.equal(rules.has(expected), true, 'missing rule: ' + expected)

  const fixedIssues = issues.filter(issue => issue.file.endsWith('fixed.css'))
  assert.deepEqual(fixedIssues, [], 'content-fixed file must be exempt: ' + JSON.stringify(fixedIssues))

  const goodIssues = issues.filter(issue => issue.file.endsWith('good.css'))
  assert.deepEqual(goodIssues, [], 'compliant CSS must stay clean: ' + JSON.stringify(goodIssues))

  const good2Issues = issues.filter(issue => issue.file.endsWith('good2.css'))
  assert.deepEqual(good2Issues, [], 'compliant CSS must stay clean: ' + JSON.stringify(good2Issues))

  const ignored = run(['--root', dir, '--json', '--ignore', 'bad.js'])
  assert.equal(ignored.errors.some(issue => issue.file.endsWith('bad.js')), false, '--ignore must skip the file')

  const scoped = run(['--root', dir, '--json', '--ignore', 'sub/deep.css'])
  const scopedIssues = [...scoped.errors, ...scoped.warnings]
  assert.equal(scopedIssues.some(issue => issue.file.endsWith('deep.css')), false, '--ignore must resolve against --root')

  const self = spawnSync(process.execPath, [script], { cwd: repoRoot, encoding: 'utf8' })
  assert.equal(self.status, 0, 'repository self-check must stay clean:\n' + self.stdout + self.stderr)

  console.log('check-ui: all assertions passed')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
