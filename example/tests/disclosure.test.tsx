// covers: Disclosure, DisclosureRow
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { CONTROL_SIZES, structureTokens } from 'nacre-ui'
import { realPlatform, separatedTextContent, shot } from 'nacre-ui/testing'

test('Disclosure：点标题切换展开态与内容；禁用不可点', async () => {
  const app = await openPage('disclosure')
  await app.waitFor('id:example-DisclosureUsage')
  expect(app.accessibility('label:质检结果')?.expanded).toBe(true)
  expect(app.texts()).toContain(separatedTextContent(['服务态度 5 分', '问题已解决', '无违规用语']))
  await app.press('label:质检结果')
  expect(app.accessibility('label:质检结果')?.expanded).toBe(false)
  expect(app.texts()).not.toContain(separatedTextContent(['服务态度 5 分', '问题已解决', '无违规用语']))
  expect(app.enabled('label:禁用的分组')).toBe(false)
})

test('DisclosureRow：整行可点，展开态读作 expanded', async () => {
  const app = await openPage('disclosure')
  await app.waitFor('id:example-DisclosureRows')
  expect(app.accessibility('id:call-row-c1')?.expanded).toBe(false)
  await app.press('id:call-row-c1')
  expect(app.accessibility('id:call-row-c1')?.expanded).toBe(true)
  expect(app.texts()).toContain('小记：客户已补交地址证明，待审核后回电。')
})

test('Disclosure 插槽：前置图标、行尾附加、条数都在展开按钮里，点标题切换', async () => {
  const app = await openPage('disclosure')
  await app.waitFor('id:example-DisclosureSubtle')
  expect(app.texts()).toContain('query_account_status')
  expect(app.accessibility('id:subtle-reasoning')?.expanded).toBe(false)
  await app.press('id:subtle-reasoning')
  expect(app.accessibility('id:subtle-reasoning')?.expanded).toBe(true)
  expect(app.texts()).toContain('先查客户的开户进度，再看资料是否齐全。')
  await app.waitFor('id:example-DisclosureSection')
  expect(app.accessibility('id:section-remark')?.expanded).toBe(true)
  expect(app.accessibility('id:section-remark')?.name).toBe('服务小记 3')
  expect(app.accessibility('id:section-remark-count')?.name).toBe('3')
  expect(app.texts()).toContain(separatedTextContent(['林嘉怡', '11-24 14:05']))
  await app.press('id:section-remark')
  expect(app.accessibility('id:section-remark')?.expanded).toBe(false)
  expect(app.texts()).not.toContain('客户已补交地址证明，待审核后回电。')
})

test('Disclosure actions：在展开按钮之外，点它不切换展开', async () => {
  const app = await openPage('disclosure')
  await app.waitFor('id:example-DisclosureActions')
  expect(app.accessibility('id:group-ended')?.expanded).toBe(true)
  expect(app.texts()).toContain(separatedTextContent(['12'], true))
  expect(app.accessibility('id:group-ended')?.name).toBe('已结束 12')
  await app.press('id:group-ended-clear')
  expect(app.texts()).not.toContain(separatedTextContent(['12'], true))
  expect(app.texts()).toContain(separatedTextContent(['0'], true))
  expect(app.accessibility('id:group-ended')?.expanded).toBe(true)
  expect(app.shows('id:group-ended-clear')).toBe(false)
  await app.press('id:group-ended')
  expect(app.accessibility('id:group-ended')?.expanded).toBe(false)
})

test('Disclosure size：桌面标题行等于同档控件高度 token', async () => {
  const app = await openPage('disclosure')
  await app.waitFor('id:example-DisclosureSizes')
  const tokens = structureTokens()
  for (const size of CONTROL_SIZES) {
    expect(app.layout(`id:size-${size}`)!.height).toBe(parseFloat(tokens[`control-h-${size}`]))
  }
  await app.press('id:size-sm')
  expect(app.accessibility('id:size-sm')?.expanded).toBe(true)
  expect(app.accessibility('id:size-md')?.expanded).toBe(false)
})

test('Disclosure 截图：次要说明行、面板分区头、分组头与操作（浅色 / 深色）', async () => {
  for (const scheme of ['light', 'dark'] as const) {
    const app = await openPage('disclosure', { colorScheme: scheme })
    await app.waitFor('id:example-DisclosureSubtle')
    await app.press('id:subtle-reasoning')
    await app.scroll('id:example-DisclosureSubtle', 420)
    await app.hover('id:group-ended')
    await app.wait(400)
    await shot(app, `/tmp/loc-sync/dslots/disclosure-${scheme}.png`)
  }
})

test('Disclosure 标题截断了才悬停出全文，没截断的不弹和标题一样的提示', async () => {
  const app = await openPage('disclosure')
  // headless 不排版文字、拿不到 onTextLayout，只在真窗口（--target macos）判截断
  if (!(await realPlatform(app))) return
  await app.waitFor('id:example-DisclosureLongTitle')
  const count = (text: string) => app.texts().filter((t) => t === text).length
  await app.hover('id:subtle-reasoning')
  await app.wait(800)
  expect(count('思考 4 秒')).toBe(1)
  const long = '港股开户，未解决，近 30 天，二线支持'
  await app.hover(`label:${long}`)
  await app.waitUntil(() => count(long) === 2)
})
