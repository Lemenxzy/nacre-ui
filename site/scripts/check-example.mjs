import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ui = fileURLToPath(new URL('../../', import.meta.url))
const code = readFileSync(process.argv[2], 'utf8')
const app = realpathSync(mkdtempSync(join(tmpdir(), 'nacre-docs-reader-')))
const run = (command, args) => execFileSync(command, args, { cwd: app, stdio: 'inherit' })
try {
  writeFileSync(join(app, 'nsh.json'), JSON.stringify({ name: 'Nacre UI docs reader', id: 'dev.nacre.docsreader', version: '0.1.0', theme: 'theme.json' }))
  writeFileSync(join(app, 'tsconfig.json'), JSON.stringify({ extends: './.nsh/tsconfig.json' }))
  writeFileSync(join(app, 'App.tsx'), code + "\nimport { mount } from 'nsh'\nmount(SelectUsage)\n")
  run('nsh', ['add', '--path', relative(app, ui)])
  run(process.execPath, [join(ui, 'theme/theme-import.ts'), '--app', '.'])
  run('nsh', ['check'])
  run('nsh', ['build'])
} finally { rmSync(app, { recursive: true, force: true }) }
