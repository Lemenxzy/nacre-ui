// node --test packages/ui/site/tests/table-resize.web.mjs
// NSH 0.11 的 Web 驱动 app.drag 在表头只有按下和松开。用站点的 Chromium 逐步移动鼠标，
// 与原生共用受控表格。需要本地 nsh 和 Web 运行时，独立于只访问预构建站点的用例。
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve, sep } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { chromium, expect } from '@playwright/test'

const ui = fileURLToPath(new URL('../../', import.meta.url))
const example = (name) => readFileSync(join(ui, 'example', name), 'utf8')

test('受控列宽每移动一步就回写，松开不重复，再拖时日期仍按内容定宽', async (t) => {
  const stage = realpathSync(mkdtempSync(join(tmpdir(), 'nacre-resize-')))
  t.after(() => rmSync(stage, { recursive: true, force: true }))
  const manifest = JSON.parse(example('nsh.json'))
  const lock = JSON.parse(example('nsh.lock'))
  delete manifest.web
  manifest.name = 'Resize'
  manifest.theme = relative(stage, join(ui, 'theme.json'))
  manifest.dependencies['nacre-ui'].path = relative(stage, ui)
  lock.packages.find((item) => item.name === 'nacre-ui').path = relative(stage, ui)
  writeFileSync(join(stage, 'nsh.json'), JSON.stringify(manifest))
  writeFileSync(join(stage, 'nsh.lock'), JSON.stringify(lock))
  // 小应用只打包表格入口，避免把画廊的富文本扩展一同带入。
  const table = relative(stage, join(ui, 'src/table/QueryTable'))
  writeFileSync(join(stage, 'App.tsx'), example('tests/fixtures/table-resize.tsx').replace("from 'nacre-ui'", "from '" + table + "'"))
  execFileSync('nsh', ['package', stage, '--offline', '--target', 'web', '-o', stage])
  const root = join(stage, manifest.name)
  const browser = await chromium.launch({ headless: true })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 500, height: 178 }, serviceWorkers: 'block' })
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    const path = resolve(root, decodeURIComponent(url.pathname.slice(1)) || 'index.html')
    if (url.hostname !== 'localhost' || !path.startsWith(root + sep) || !existsSync(path)) return route.abort()
    return route.fulfill({ path })
  })
  await page.goto('http://localhost/')
  const width = async (name) => (await page.getByRole('columnheader', { name }).boundingBox()).width
  const date = page.getByTestId('orders-data-table').getByText('2026/12/29 09:00', { exact: true })
  await date.waitFor()
  const natural = await width('日期')
  const reported = []
  for (const [start, end, step] of [[100, 200, 10], [200, 140, -10]]) {
    const handle = await page.getByTestId('resize:amount').boundingBox()
    const x = handle.x
    const y = handle.y + handle.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    for (let value = start + step; value !== end + step; value += step) {
      await page.mouse.move(x + value - start, y)
      reported.push(value)
      await expect(page.getByTestId('reported')).toHaveText('已收到 ' + reported.join('、'))
      expect(await width('金额')).toBe(value)
    }
    await page.mouse.up()
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
    expect(await page.getByTestId('reported').textContent()).toBe('已收到 ' + reported.join('、'))
    expect(await width('金额')).toBe(end)
    expect(await width('日期')).toBe(natural)
    expect((await date.boundingBox()).width + 24).toBeLessThanOrEqual(natural + 1)
    t.diagnostic('按住至松开 ' + reported.join('、'))
  }
})
