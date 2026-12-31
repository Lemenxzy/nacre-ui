// covers: SeparatorDot, SeparatedText
import { expect, open, test } from './app'
import { separatedTextContent } from 'nacre-ui/testing'
import { FIT_ELEMENT, FIT_ROWS, FIT_WIDTHS, HUG_WIDTHS, TIGHT_WIDTHS, WRAP_WIDTHS } from './fixtures/separator-dot-widths'
import { readPng } from './png'
import { shotOf } from './shotOf'
import { realWindow, windowTest } from './window'

type App = Awaited<ReturnType<typeof open>>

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

// 取首尾有墨的像素行之间的中点。像素占 [y, y+1)，换算回布局点后才与 0.5pt 比较。
function inkCenter(image: ReturnType<typeof readPng>, scale: number, line: Node['frame'], left: number, right: number) {
  const background = image.at(2 * scale, line.y * scale)[0]!
  let top = Infinity, bottom = -Infinity
  for (let y = Math.round(line.y * scale); y < Math.round((line.y + line.height) * scale); y++) {
    for (let x = Math.round(left * scale); x < Math.round(right * scale); x++) {
      if (Math.abs(image.at(x, y)[0]! - background) <= 9) continue
      top = Math.min(top, y)
      bottom = y + 1
      break
    }
  }
  if (!Number.isFinite(top)) throw new Error(`在 ${left} 到 ${right} 之间没找到字迹`)
  return (top + bottom) / (2 * scale) - line.y
}

test('行内：圆点中心与数字、汉字的实际字迹中线相差不超过 0.5pt，不撑高行', async () => {
  const app = await open('./fixtures/separator-dot-inline.tsx', { platform: 'macos', width: 480, height: 240, colorScheme: 'light' })
  await app.waitFor('id:size-16-dot-2')
  const image = realWindow ? readPng(await app.window('main').screenshot()) : undefined
  for (const [id, height] of [['size-12', 16], ['size-13', 20], ['size-16', 24]] as const) {
    const line = app.layout(`id:${id}`)!
    expect(line.height).toBe(height)
    const dot = app.layout(`id:${id}-dot-1`)!
    if (!image) {
      // 模拟排版没有字迹，保留原来的行盒范围检查。
      const center = dot.y + (dot.width - 8) / 2 - line.y
      expect(center).toBeGreaterThan(line.height / 2)
      expect(center).toBeLessThan(line.height * 0.8)
      continue
    }
    const scale = image.width / app.layout('id:page')!.width
    const next = app.layout(`id:${id}-dot-2`)!
    const digits = inkCenter(image, scale, line, line.x, dot.x)
    const han = inkCenter(image, scale, line, dot.x + dot.width, next.x)
    for (const mark of [dot, next]) {
      const center = (sample: ReturnType<typeof readPng>) => inkCenter(sample, scale, line, mark.x + 1, mark.x + mark.width - 1)
      const gap = (at: number) => Math.max(Math.abs(digits - at), Math.abs(han - at))
      const actual = center(image)
      console.log(id, { scale, digits, han, actual })
      expect(gap(actual)).toBeLessThanOrEqual(0.5)
      // 只把取到的圆点像素上移、下移各 2pt，沿用同一字迹和量法，两种错位都必须能检出。
      for (const shift of [-2, 2]) {
        const moved = center({ width: image.width, at: (x, y) => image.at(x, y - Math.round(shift * scale)) })
        expect(gap(moved)).toBeGreaterThan(0.5)
      }
    }
  }
})

test('truncate：整串单行，从末尾截', async () => {
  const app = await fixture()
  await app.waitFor('id:truncate')
  const box = app.layout('id:truncate')!
  expect(box.height).toBe(20)
  expect(box.width).toBeLessThanOrEqual(150)
  expect(app.layout('id:truncate-dot-1')).not.toBeNull()
})

windowTest('折行：任何宽度下圆点都不落到行首（真窗口；headless 的断行不认 U+2060，只在真窗口量）', async () => {
  const app = await fixture()
  await app.waitFor('id:truncate')
  for (const width of WRAP_WIDTHS) {
    const text = app.layout(`id:wrap-${width}`)!
    for (const i of [1, 2, 3]) {
      const dot = app.layout(`id:wrap-${width}-dot-${i}`)
      if (dot) expect(dot.x - text.x).toBeGreaterThan(1)
    }
  }
  await shotOf(app, '.nsh/shots/separator-dot-fixture.png')
})

/**
 * 该怎么排：放得下就跟在这一行后面，放不下整段换行；圆点画在前面那段后面，画出来会超出这行字的框就不画。返回每个圆点的位置（不画的是 null）和一共几行。
 * `hug` 是按内容宽排的，框就是最长的一行；`slack` 是框算宽一点、窄一点。有一段比框还宽的不算
 */
function expected(parts: number[], dot: number, given: number, hug: boolean, slack = 0): { dots: ([number, number] | null)[]; rows: number } | null {
  const box = given + slack
  if (parts.some((width) => width > box)) return null
  const ends: [number, number][] = []
  for (const width of parts) {
    const [x, row] = ends.at(-1) ?? [-dot, 0]
    ends.push(x + dot + width > box ? [width, row + 1] : [x + dot + width, row])
  }
  const own = hug ? Math.max(...ends.map(([x]) => x)) + slack : box
  return { dots: ends.slice(0, -1).map(([x, row]) => (x + dot > own ? null : [x, row])), rows: ends.at(-1)![1] + 1 }
}

/** 哪个圆点画、在第几行，和一共几行 */
const shape = (plan: ReturnType<typeof expected>) => JSON.stringify(plan && [plan.rows, plan.dots.map((at) => at?.[1])])

type Node = ReturnType<App['layoutTree']>[number]
function frames(app: App): Map<string, Node['frame']> {
  const all = (nodes: Node[]): Node[] => nodes.flatMap((node) => [node, ...all(node.children)])
  return new Map(all(app.layoutTree()).flatMap(({ testID, frame }) => (testID ? [[testID, frame] as const] : [])))
}

/** 每一行现在排成什么样：圆点离左边多远、在第几行（不画的是 null），一共几行 */
type Laid = { dots: ([number, number] | null)[]; rows: number }
function laidOut(app: App, id: string, widths: readonly number[], count: number): Laid[] {
  // 一次读回整个画面：真窗口里一处一处查，每次要等一帧
  const at = frames(app)
  const height = at.get(`${id}-part-0`)!.height
  return widths.map((width) => {
    const text = at.get(`${id}-${width}`)!
    return {
      dots: Array.from({ length: count }, (_, i) => {
        const dot = at.get(`${id}-${width}-dot-${i + 1}`)
        return dot?.width ? [Math.round(dot.x - text.x), Math.floor((dot.y - text.y) / height)] : null
      }),
      rows: Math.round(text.height / height),
    }
  })
}

windowTest('按内容宽排的长段不能撑破框，圆点也不能单独掉到下一行（FINDINGS 496）', async () => {
  const app = await open('./fixtures/separator-dot-fit.tsx', { platform: 'macos', width: 1300, height: 700 })
  await app.host.send('show', { id: 'account', hug: true })
  await app.waitFor(`id:account-${HUG_WIDTHS.at(-1)}`)
  for (const by of [0, 300, 0]) {
    await app.host.send('add', { by })
    await app.wait(300)
    const at = frames(app)
    for (const width of HUG_WIDTHS) {
      const id = `account-${width}`
      const text = at.get(id)!
      expect(text.width).toBeLessThanOrEqual(width + by)
      for (const i of [1, 2]) {
        const dot = at.get(`${id}-dot-${i}`)
        if (by) expect(!!dot?.width).toBe(true)
        if (!dot?.width) continue
        expect(dot.x - text.x).toBeGreaterThan(1)
        expect(dot.x + dot.width).toBeLessThanOrEqual(text.x + text.width + 0.5)
      }
    }
  }
})

// 查每一行右边 8pt 的实际字迹。Web 上框宽报 70，末字的像素仍可能一直画到 78。
function inkBeyond(image: ReturnType<typeof readPng>, scale: number, box: Node['frame'], width: number): number {
  const background = image.at(4, 4)[0]!
  const edge = (box.x + width) * scale
  let right = edge
  for (let y = Math.ceil(box.y * scale); y < (box.y + box.height) * scale; y++) {
    for (let x = Math.ceil(edge); x < edge + 8 * scale; x++) {
      if (Math.abs(image.at(x, y)[0]! - background) > 48) right = Math.max(right, x + 1)
    }
  }
  return (right - edge) / scale
}

for (const id of ['account', 'punctuation', 'kana', 'mixed'] as const) {
  const title = id === 'account'
    ? '长中文折行时，框外留白没有字迹，能排下的中文仍然整段放在一行（FINDINGS 496）'
    : `混排折行时，框外无字迹，放宽后整段和圆点恢复（${FIT_ROWS[id][0]}，FINDINGS 496）`
  windowTest(title, async () => {
    const width = 1300
    const app = await open('./fixtures/separator-dot-fit.tsx', { platform: 'macos', width, height: 420, colorScheme: 'light' })
    await app.host.send('show', { id, hug: true })
    await app.waitFor(`id:${id}-${HUG_WIDTHS.at(-1)}`)
    const overflow: string[] = []
    for (const by of [0, 300, 0]) {
      await app.host.send('add', { by })
      await app.wait(300)
      const at = frames(app)
      const word = at.get(`${id}-part-0`)!
      const image = readPng(await app.screenshot())
      for (const w of HUG_WIDTHS) {
        const name = `${id}-${w}`
        const box = at.get(name)!
        const over = inkBeyond(image, image.width / width, box, w + by)
        if (over) overflow.push(`${w + by} 宽超出 ${over}`)
        if (by) expect(box.height).toBeCloseTo(word.height, 0)
        for (const i of [1, 2]) {
          const dot = at.get(`${name}-dot-${i}`)
          if (by) expect(!!dot?.width).toBe(true)
          if (!dot?.width) continue
          expect(dot.x - box.x).toBeGreaterThan(1)
          expect(dot.x + dot.width).toBeLessThanOrEqual(box.x + w + by + 0.5)
        }
        // 首段末尾的圆点在第二行，前面有字。防止用裁字掩盖越界。
        const last = at.get(`${name}-dot-1`)
        if (w + by < word.width) {
          expect(!!last?.width).toBe(true)
          if (id === 'account') expect(last!.x - box.x).toBeCloseTo(word.width / 6, 0)
        }
        if (last?.width) expect(Math.floor((last.y - box.y) / word.height)).toBe(w + by < word.width ? 1 : 0)
      }
    }
    expect(overflow).toEqual([])
  })
}

const FIT_CASES: [id: string, name: string, hug?: boolean][] = [
  ['han', '汉字'], ['short', '第一段很短'], ['money', '金额'], ['phone', '号码'], ['time', '时间'], ['words', '英文'], ['mark', '右括号'], ['element', '有一段是元素'],
  ['money', '按内容宽排，金额', true], ['time', '按内容宽排，时间', true],
]
for (const [id, name, hug = false] of FIT_CASES) {
  windowTest(`折行（${name}）：一段都不从中间断开，行末放不下的圆点不画；框变宽、变窄以后，和一开始就这么宽排得一样`, async () => {
    const app = await open('./fixtures/separator-dot-fit.tsx', { platform: 'macos', width: 1300, height: 700 })
    const words = { ...FIT_ROWS, element: FIT_ELEMENT }[id]!
    const wrong: string[] = []
    let hidden = 0
    // 每一步都照「该怎么排」核，不和上一步比：从窄变宽、从宽变窄都落在同一个样子上
    await app.host.send('show', { id, hug })
    await app.waitFor(`id:${id}-${FIT_WIDTHS.at(-1)}`)
    for (const by of [0, 8, 0, -8, 4, 40, 0]) {
      await app.host.send('add', { by })
      await app.wait(300)
      const widths = words.map((_, i) => app.layout(`id:${id}-part-${i}`)!.width)
      const all = laidOut(app, id, FIT_WIDTHS, words.length - 1)
      for (const [i, width] of FIT_WIDTHS.entries()) {
        const box = width + by, got = all[i]
        const want = expected(widths, 11, box, hug)
        // 放不放得下只差一点点的不核：连着排出来的比各段单独量再相加宽，macOS 真窗口里到第二个圆点宽出 1
        if (!want || [2, -2].some((off) => shape(expected(widths, 11, box, hug, off)) !== shape(want))) continue
        hidden += want.dots.filter((at) => !at).length
        const same = got.dots.every((at, i) => (at && want.dots[i] ? Math.abs(at[0] - want.dots[i][0]) <= 2 && at[1] === want.dots[i][1] : !at && !want.dots[i]))
        if (!same || got.rows !== want.rows) wrong.push(`${by} ${id} ${box}：${JSON.stringify(got.dots)} ${got.rows} 行，该是 ${JSON.stringify(want.dots.map((at) => at && [Math.round(at[0]), at[1]]))} ${want.rows} 行`)
      }
    }
    expect(wrong).toEqual([])
    expect(hidden).toBeGreaterThan(0)
    await shotOf(app, `.nsh/shots/separator-dot-fit-${id}${hug ? '-hug' : ''}.png`)
  })
}

// 段是元素的，里面的字从哪断由调用方那个 Text 定，这里只核停得下来、变过来的和新建的一样
for (const [id, name] of [['digits', '文字'], ['elements', '几段都是元素']] as const) for (const hug of [false, true]) {
  windowTest(`有一段比框宽一点（${name}${hug ? '，按内容宽排' : ''}）：放着不动就不再变，框变宽、变窄以后和当场新建的一样`, async () => {
    const app = await open('./fixtures/separator-dot-fit.tsx', { platform: 'macos', width: 1300, height: 700 })
    const widths = TIGHT_WIDTHS[id]
    const now = () => laidOut(app, id, widths, 2)
    const show = async (by: number) => {
      await app.host.send('show', { id: '' })
      await app.host.send('show', { id, hug, tight: true, add: by })
      await app.waitFor(`id:${id}-${widths.at(-1)}`)
      await app.wait(300)
    }
    const wrong: string[] = []
    /** 隔不成倍数的时间看几次，来回画的总有一次对不上 */
    const still = async (when: string) => {
      const first = now()
      for (let i = 0; i < 6; i++) {
        await app.wait(23)
        now().forEach((one, at) => { if (JSON.stringify(one) !== JSON.stringify(first[at])) wrong.push(`${when} ${widths[at]} 还在变：${JSON.stringify(first[at])} → ${JSON.stringify(one)}`) })
      }
      return first
    }
    for (const by of [0, 24]) {
      await show(by)
      const fresh = await still(`新建 ${by}`)
      // 从窄变过来、从宽变过来
      for (const from of [-8, 60]) {
        await show(from)
        await app.host.send('add', { by })
        await app.wait(300)
        const moved = await still(`${from} 变 ${by}`)
        moved.forEach((one, at) => { if (JSON.stringify(one) !== JSON.stringify(fresh[at])) wrong.push(`${from} 变 ${by} ${widths[at] + by}：${JSON.stringify(one)}，新建的是 ${JSON.stringify(fresh[at])}`) })
      }
    }
    expect(wrong).toEqual([])
  })
}

test('带提示又超宽：不崩，占满这一行剩下的宽度并截断，悬停出提示', async () => {
  const app = await open('./fixtures/separator-dot.tsx', { platform: 'macos', width: 900, height: 900 })
  await app.waitFor('id:hinted')
  expect(app.layout('id:hinted')!.width).toBe(150)
  expect(app.layout('id:hinted')!.height).toBe(app.layout('id:truncate')!.height)
  await app.hover('id:hinted')
  await app.waitFor('text:全部分组')
})
