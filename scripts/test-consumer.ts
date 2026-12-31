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
  writeFileSync(join(consumer, 'tsconfig.json'), JSON.stringify({
    extends: './.nsh/tsconfig.json', include: ['**/*.ts', '**/*.tsx'], exclude: ['.nsh/**'],
  }))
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
  // 只继承 .nsh 的 files 时，应用代码可能一行也没查。故意给数字赋字符串，确认会报到这个文件。
  const probe = join(consumer, 'TypeProbe.tsx')
  writeFileSync(probe, "const n: number = 'x'\n")
  const check = spawnSync('nsh', ['check'], { cwd: consumer, encoding: 'utf8' })
  const output = check.stdout + check.stderr
  assert.equal(check.status, 1, output)
  assert.match(output, /TypeProbe\.tsx.*TS2322/, output)
  rmSync(probe)
  nsh('test', ...process.argv.slice(2))
} finally {
  rmSync(consumer, { recursive: true, force: true })
}
