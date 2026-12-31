import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { copyPublicDocs } from './public-docs.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url))
const skill = 'skills/csp-ui/SKILL.md'
const read = (base, file) => readFileSync(join(base, file), 'utf8')

test('站点技能的三处链接各自指向对应文档，重复生成不改变内容', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'site-docs-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const ui = join(dir, 'ui')
  const dist = join(dir, 'dist')
  for (const path of ['docs', 'skills']) cpSync(join(root, path), join(ui, path), { recursive: true })
  const source = read(ui, skill)
  copyPublicDocs(ui, dist)
  const published = read(dist, skill)
  assert.match(published, /先读 `docs\/component-standard\.md` 第 18 节。/)
  assert.equal(read(ui, skill), source)
  for (const [label, link, heading] of [
    ['移动端设计规范', 'md/mobile.md', '# 移动端设计规范'],
    ['手机数据页', 'tokens.md#手机数据页', '### 手机数据页'],
    ['手机验收', 'mobile.md', '# 手机画廊与验收'],
  ]) {
    assert(published.includes(`[${label}](../../${link})`))
    assert(read(dist, link.split('#')[0]).split(/\r?\n/).includes(heading))
  }
  const mobile = read(dist, 'mobile.md')
  assert.match(mobile, /## 行为验收/)
  assert.match(mobile, /## 本地网页预览/)
  assert.match(mobile, /包内 `example\/tests\/touch\.test\.tsx`/)
  writeFileSync(join(ui, skill), published)
  writeFileSync(join(ui, 'docs/mobile.md'), mobile)
  copyPublicDocs(ui, dist)
  assert.equal(read(dist, skill), published)
  assert.equal(read(dist, 'mobile.md'), mobile)
  for (const [bad, why] of [
    ['[错误链接](../../missing.md)', /没有随站点打包/],
    ['[错误锚点](../../tokens.md#没有这一节)', /找不到标题/],
    ['见第 20 节', /未公开/],
  ]) {
    writeFileSync(join(ui, skill), published + '\n' + bad)
    assert.throws(() => copyPublicDocs(ui, dist), why)
  }
})
