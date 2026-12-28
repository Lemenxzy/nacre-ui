// covers: SeparatorDot, SeparatedText
import { expect, open, test } from 'nsh/test'
import { realPlatform, separatedTextContent } from 'nacre-ui/testing'
import { WRAP_WIDTHS } from './fixtures/separator-dot-widths'
import { shotOf } from './shotOf'

const OBJECT = '￼'
const fixture = () => open('./fixtures/separator-dot.tsx', { platform: 'macos', width: 900, height: 900 })

test('空段跳过：不留相邻的两个圆点，段数变了圆点跟着变；0 不算空段', async () => {
  const app = await fixture()
  await app.waitFor('id:skip')
  expect(app.shows(`text:${separatedTextContent(['张三', '2026-12-16 10:23', '已处理'])}`)).toBe(true)
  expect(app.count('id:skip-dot-1')).toBe(1)
  expect(app.count('id:skip-dot-2')).toBe(1)
  expect(app.count('id:skip-dot-3')).toBe(0)
  await app.press('id:drop-first')
  expect(app.shows('text:2026-12-16 10:23')).toBe(true)
  expect(app.count('id:skip-dot-1')).toBe(0)
  expect(app.shows(`text:${separatedTextContent(['共', 0])}`)).toBe(true)
})

test('只换文字：圆点不重建，操作数不随段数增加；段数变了圆点跟着变', async () => {
  const app = await open('./fixtures/ticking-text.tsx', { platform: 'macos', width: 600, height: 400, clock: {} })
  await app.waitFor('id:ticking')
  const opsOf = async (id: string) => {
    const before = app.workCounts().ops
    await app.press(`id:${id}`)
    await app.wait(1000)
    return app.workCounts().ops - before
  }
  // 整行重建时这里是 35 个操作
  const three = await opsOf('tick')
  expect(three).toBeLessThanOrEqual(8)
  expect(app.shows(`text:${separatedTextContent(['待回复 3', '最长等待 1 秒', '香港'], true)}`)).toBe(true)
  await opsOf('overdue')
  expect(app.count('id:ticking-dot-3')).toBe(1)
  expect(await opsOf('tick')).toBe(three)
  expect(app.accessibility('id:ticking')!.name).toBe('待回复 3，最长等待 2 秒，已超时，香港')
  await opsOf('overdue')
  expect(app.count('id:ticking-dot-3')).toBe(0)
  expect(app.shows(`text:${separatedTextContent(['待回复 3', '最长等待 2 秒', '香港'], true)}`)).toBe(true)
})

test('放不下会出省略号的文字（计时、胶囊）每秒换字：不拿新字比旧排版，不为它建一次提示再拆掉', async () => {
  const app = await open('./fixtures/ticking-text.tsx', { platform: 'macos', width: 600, height: 400, clock: {} })
  await app.waitFor('id:ticking-short')
  await app.wait(1000)
  const before = app.workCounts().ops
  await app.press('id:tick-short')
  await app.wait(1000)
  // 两行字各换一次。误判成截断时每行要多建、多拆一个提示，这里是 40 多个操作
  expect(app.workCounts().ops - before).toBeLessThanOrEqual(12)
  expect(app.accessibility('id:ticking-short')!.name).toBe('话后处理，剩余 59 秒')
})

test('读屏：圆点不进读屏树，名字是各段用当前语言的逗号连起来；有元素段时用调用方给的名字', async () => {
  const app = await fixture()
  await app.waitFor('id:skip')
  const skip = app.accessibility('id:skip')!
  expect(skip.name).toBe('张三，2026-12-16 10:23，已处理')
  expect(skip.children).toEqual([])
  expect(app.accessibility('id:size-13')!.name).toBe('Alpha，beta，中文')
  expect(app.accessibility('id:mixed')!.name).toBe('港股，美股')
  expect(app.accessibility('id:inline')?.children ?? []).toEqual([])
  expect(JSON.stringify(app.accessibility())).not.toContain(OBJECT)
})

test('直径跟字号：12 / 13 号字 3pt，16 号 4pt，20 号 5pt；左右各留 4，leading 只留右侧', async () => {
  const app = await fixture()
  await app.waitFor('id:size-12')
  // 高 = 直径 + 底部垫高（把圆心从小写字母中线抬到数字、汉字的中线）
  for (const [id, d, pad] of [['size-12', 3, 2], ['size-13', 3, 2], ['size-16', 4, 3], ['size-20', 5, 3]] as const) {
    const dot = app.layout(`id:${id}-dot-1`)!
    expect(dot.height).toBe(d + pad)
    expect(dot.width).toBe(d + 8)
  }
  expect(app.layout('id:lead-dot-lead')!.width).toBe(3 + 4)
  expect(app.shows(`text:${separatedTextContent(['UID 10086'], true)}`)).toBe(true)
})

test('flex 行里（rowGap）：不论这一行的 gap 是多少，圆点两侧离文字都是 4，竖向位置各行一致', async () => {
  const app = await fixture()
  await app.waitFor('id:row-0-dot')
  for (const gap of ['0', '1', '1.5', '2']) {
    const a = app.layout(`id:row-${gap}-a`)!
    const dot = app.layout(`id:row-${gap}-dot`)!
    const b = app.layout(`id:row-${gap}-b`)!
    expect(dot.x - (a.x + a.width)).toBe(0)
    expect(b.x - (dot.x + dot.width)).toBe(0)
    expect(dot.width).toBe(3 + 8)
    expect(dot.y - app.layout('id:row-0-dot')!.y + app.layout('id:row-0-a')!.y - a.y).toBe(0)
  }
})

test('行内：圆点中心在数字、汉字的中线附近（基线以上、行盒中线以下），不撑高行；真窗口逐像素量过，与数字中线差不超过 0.5', async () => {
  const app = await fixture()
  await app.waitFor('id:size-13')
  // 真窗口量得 0.58–0.62（13 号字 11.6 / 20）；headless 的字形度量是近似值，偏低一些
  const below = (await realPlatform(app)) ? 0.7 : 0.8
  for (const id of ['size-12', 'size-13', 'size-16']) {
    const line = app.layout(`id:${id}`)!
    const dot = app.layout(`id:${id}-dot-1`)!
    const d = dot.width - 8
    const center = dot.y + d / 2 - line.y
    expect(center).toBeGreaterThan(line.height / 2)
    expect(center).toBeLessThan(line.height * below)
  }
  expect(app.layout('id:size-13')!.height).toBe(20)
})

test('truncate：整串单行，从末尾截', async () => {
  const app = await fixture()
  await app.waitFor('id:truncate')
  const box = app.layout('id:truncate')!
  expect(box.height).toBe(20)
  expect(box.width).toBeLessThanOrEqual(150)
  expect(app.layout('id:truncate-dot-1')).not.toBeNull()
})

test('折行：任何宽度下圆点都不落到行首（真窗口；headless 的断行不认 U+2060，只在真窗口量）', async () => {
  const app = await fixture()
  await app.waitFor('id:truncate')
  if (!(await realPlatform(app))) return
  for (const width of WRAP_WIDTHS) {
    const text = app.layout(`id:wrap-${width}`)!
    for (const i of [1, 2, 3]) {
      const dot = app.layout(`id:wrap-${width}-dot-${i}`)
      if (dot) expect(dot.x - text.x).toBeGreaterThan(1)
    }
  }
  await shotOf(app, '.nsh/shots/separator-dot-fixture.png')
})

test('带提示又超宽：不崩，占满这一行剩下的宽度并截断，悬停出提示', async () => {
  const app = await open('./fixtures/separator-dot.tsx', { platform: 'macos', width: 900, height: 1400 })
  await app.waitFor('id:hinted')
  expect(app.layout('id:hinted')!.width).toBe(150)
  expect(app.layout('id:hinted')!.height).toBe(app.layout('id:truncate')!.height)
  await app.hover('id:hinted')
  await app.waitFor('text:全部分组')
})
