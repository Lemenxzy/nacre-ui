// 造一个最小 nshm，验证核心的间接依赖和清单的入口归属都受检查。
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const pkg = mkdtempSync(join(tmpdir(), 'nacre-exports-'))
const script = join(pkg, 'scripts/ui-exports.ts')
const write = (file: string, src: string) => writeFileSync(join(pkg, file), src)
const check = (ok: boolean, message = '') => {
  const result = spawnSync(process.execPath, [script, '--check'], { encoding: 'utf8' })
  assert.equal(result.status, ok ? 0 : 1, result.stderr)
  assert.ok(result.stderr.includes(message), result.stderr)
}
try {
  mkdirSync(dirname(script))
  mkdirSync(join(pkg, 'src/chat'), { recursive: true })
  cpSync(fileURLToPath(new URL('./ui-exports.ts', import.meta.url)), script)
  write('nsh.json', JSON.stringify({ exports: { 'nacre-ui': 'index.ts', 'nacre-ui/chat': 'chat.ts', 'nacre-ui/call': 'call.ts' } }))
  write('index.ts', "export * from './src/core'\n")
  write('src/core.ts', "import './helper'\nexport const core = 1\n")
  write('src/helper.ts', "// import './chat/message'\nexport const help = 1\n")
  write('chat.ts', "export * from './src/chat/message'\n")
  write('src/chat/message.ts', 'export const message = 1\n')
  write('call.ts', 'export const call = 1\n')
  assert.equal(spawnSync(process.execPath, [script]).status, 0)
  check(true)
  for (const code of ["import './chat/message'", "export * from '../chat'", "const load = () => import('nacre-ui/call')"]) {
    write('src/helper.ts', code)
    check(false, '核心引用扩展')
  }
  write('src/helper.ts', 'export const help = 1\n')
  const manifest = JSON.parse(readFileSync(join(pkg, 'exports.json'), 'utf8'))
  manifest.exports.message.entry = 'nacre-ui'
  write('exports.json', JSON.stringify(manifest))
  check(false, '符号来源已变')
  console.log('✓ 核心依赖边界和符号入口检查通过')
} finally {
  rmSync(pkg, { recursive: true, force: true })
}
