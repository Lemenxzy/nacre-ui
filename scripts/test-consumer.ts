// 从应用目录外安装本地包，覆盖真实使用方的锁文件、类型、打包、主题与运行时。
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawnSync } from 'node:child_process'

const scripts = dirname(fileURLToPath(import.meta.url))
const pkg = resolve(scripts, '..')
const consumer = mkdtempSync(join(realpathSync(tmpdir()), 'nacre-consumer-'))
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const nsh = (...args: string[]) => execFileSync('nsh', args, { cwd: consumer, stdio: 'inherit' })

try {
  cpSync(join(scripts, 'fixtures/consumer'), consumer, { recursive: true })
  renameSync(join(consumer, 'verify.tsx'), join(consumer, 'install.test.tsx'))
  writeFileSync(join(consumer, 'nsh.json'), JSON.stringify({
    name: 'Nacre UI consumer', id: 'dev.nacre.consumer', version: '0.1.0', theme: 'theme.json',
  }, null, 2))
  writeFileSync(join(consumer, 'tsconfig.json'), JSON.stringify({ extends: './.nsh/tsconfig.json' }))
  mkdirSync(join(consumer, '.nsh/shots'), { recursive: true })
  nsh('add', '--path', relative(consumer, pkg))
  const lock = read(join(consumer, 'nsh.lock')).packages[0]
  assert.equal(resolve(consumer, lock.path), pkg)
  assert.deepEqual(lock.exports, read(join(pkg, 'nsh.json')).exports)
  const generate = (check: boolean) => spawnSync(process.execPath, [
    ...process.execArgv, join(pkg, 'theme/theme-import.ts'), '--app', consumer, ...(check ? ['--check'] : []),
  ], { encoding: 'utf8' })
  const generated = generate(false)
  assert.equal(generated.status, 0, generated.stderr)
  assert.equal(generate(true).status, 0)
  const file = join(consumer, 'theme.json')
  const complete = readFileSync(file, 'utf8')
  const broken = JSON.parse(complete)
  delete broken.cssVars.light.primary
  writeFileSync(file, JSON.stringify(broken))
  const drift = generate(true)
  assert.equal(drift.status, 1)
  assert.ok(drift.stderr.includes(file + ' 缺少 cssVars.light.primary'), drift.stderr)
  writeFileSync(file, complete)
  nsh('build')
  nsh('check')
  nsh('test', ...process.argv.slice(2))
} finally {
  rmSync(consumer, { recursive: true, force: true })
}
