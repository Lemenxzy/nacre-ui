// covers: FixedTextField
import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'
import { sequences, show, text } from './fixtures/fixedTextKeys'
import type { Key } from './fixtures/fixedTextKeys'

/** 先按 `first` 摆好光标，`keys` 攒齐了再一次交给组件，都做完后再按 `then` */
const cases: { name: string; first?: string[]; keys: string[]; then?: string[]; expected: string }[] = [
  { name: '句末连着退格', keys: ['backspace', 'backspace', 'backspace'], expected: 'ab|' },
  { name: '挪过光标后连着向后删', first: ['left', 'left'], keys: ['delete', 'delete'], expected: 'ab|c' },
  { name: '收过选区后连着向后删', first: ['left', 'shift+left', 'left'], keys: ['delete', 'delete'], expected: 'ab|c' },
  { name: '选中一个字后连着打字', first: ['shift+left'], keys: ['x', 'y'], expected: 'ab|cdxy' },
  { name: '打字、左移、退格、再打字', keys: ['x', 'left', 'backspace', 'y'], expected: 'ab|cdyx' },
  { name: '选中一个字，再打字', keys: ['shift+left', 'x'], expected: 'ab|cdx' },
  { name: '全选，再打字', keys: ['cmd+a', 'x'], expected: 'x|' },
  { name: '退格越过固定文字，再打字', first: ['left', 'left', 'left'], keys: ['backspace', 'x'], expected: 'abx|cde' },
  { name: '左移，再退格', keys: ['left', 'backspace'], expected: 'ab|ce' },
  { name: '已经全选，再打两个字', first: ['cmd+a'], keys: ['x', 'y'], expected: 'xy|' },
  { name: '已经全选，左移再打字', first: ['cmd+a'], keys: ['left', 'x'], expected: 'xab|cde' },
  { name: '已经全选，右移再打字', first: ['cmd+a'], keys: ['right', 'x'], expected: 'ab|cdex' },
  { name: '已经全选，退格再打字', first: ['cmd+a'], keys: ['backspace', 'x'], expected: 'x|' },
  { name: '已经全选，两次 Shift + 左键，再打字', first: ['cmd+a'], keys: ['shift+left', 'shift+left', 'x'], expected: 'x|e' },
  { name: '已经全选，两次 Shift + 左键，做完后再打字', first: ['cmd+a'], keys: ['shift+left', 'shift+left'], then: ['x'], expected: 'x|e' },
  { name: '已在行首，打字、再按 ⌘←、再打字', first: ['cmd+left'], keys: ['x', 'cmd+left', 'y'], expected: 'yxab|cde' },
  { name: '已在行首，打字、再按 Home、再打字', first: ['cmd+left'], keys: ['x', 'home', 'y'], expected: 'yxab|cde' },
  { name: '已在行尾，左移、再按 ⌘→、再打字', keys: ['left', 'cmd+right', 'y'], expected: 'ab|cdey' },
  { name: '回到行首，再删到行尾', first: ['left', 'left', 'left', 'left', 'left'], keys: ['cmd+left', 'cmd+delete', 'z'], expected: 'z|' },
  { name: '左移，再删到行尾', first: ['left'], keys: ['left', 'cmd+delete', 'z'], expected: 'ab|cz' },
  { name: '左移越过固定文字，再删到行尾', first: ['left', 'left', 'left'], keys: ['left', 'cmd+delete', 'z'], expected: 'ab|z' },
  { name: '选中一个字，再按 ⌘Delete 只删选中的', first: ['left'], keys: ['shift+left', 'cmd+delete', 'z'], expected: 'ab|cze' },
  { name: '过时的撤销丢掉，不改错字', keys: ['x', 'cmd+z', 'y'], expected: 'ab|cdexy' },
]

for (const { name, first = [], keys, then = [], expected } of cases) {
  test(`脚本忙时攒下的键：${name}`, async () => {
    const app = await open('./fixtures/fixed-text-queue.tsx', {
      platform: 'macos', width: 420, height: 160, colorScheme: 'light', clipboard: '', host: { params: { pass: String(first.length), hold: String(keys.length) } },
    })
    await app.type('id:field', 'e')
    for (const key of [...first, ...keys]) await app.keyboard.press(key)
    await app.waitFor('text:都到了')
    for (const key of then) await app.keyboard.press(key)
    expect(app.accessibility('id:value')?.name).toBe(expected)
  })
}

test('⌘Delete：一行时删到句末，能单独撤销；折成几行时只删光标所在那一行', async () => {
  const params = { before: '甲', after: '一二三四五六七八九十'.repeat(7), pass: '99', hold: '99' }
  const openWide = (width: number) => open('./fixtures/fixed-text-queue.tsx', { platform: 'macos', width, height: 260, colorScheme: 'light', clipboard: '', host: { params } })
  const app = await openWide(1200)
  const read = () => app.accessibility('id:value')?.name ?? ''
  await app.type('id:field', 'e')
  // 隔得近的打字和删除并成一步撤销
  await app.wait(700)
  for (const key of ['left', 'left', 'cmd+delete']) await app.keyboard.press(key)
  expect(read()).toBe(`甲|${params.after.slice(0, -1)}`)
  await app.keyboard.press('cmd+z')
  expect(read()).toBe(`甲|${params.after}e`)

  const wrapped = await openWide(420)
  if (!(await realPlatform(wrapped))) return
  await wrapped.type('id:field', 'e')
  for (const key of ['up', 'home', 'cmd+delete']) await wrapped.keyboard.press(key)
  const left = wrapped.accessibility('id:value')?.name ?? ''
  expect(left.startsWith('甲|一二三') && left.endsWith('八九十e') && left.length < params.after.length).toBe(true)
})

test('⌘Delete：句子里有表情，也一直删到句末', async () => {
  // 前段、后段、从行首右移几次、剩下什么；后段末尾还有打进去取得焦点的 e
  for (const [before, after, right, expected] of [
    ['您好😊', '联系客服', 0, '|'],
    ['😊😊😊', '联系', 4, '😊😊😊|'],
    ['点击', '找我😊', 5, '点击|找我'],
    ['点击👨‍👩‍👧', '找👍🏽我', 4, '点击👨‍👩‍👧|'],
  ] as const) {
    const app = await open('./fixtures/fixed-text-queue.tsx', {
      platform: 'macos', width: 420, height: 160, colorScheme: 'light', clipboard: '', host: { params: { before, after, pass: '99', hold: '99' } },
    })
    await app.type('id:field', 'e')
    await app.keyboard.press('cmd+left')
    for (let i = 0; i < right; i++) await app.keyboard.press('right')
    await app.keyboard.press('cmd+delete')
    expect(app.accessibility('id:value')?.name).toBe(expected)
  }
})

test('脚本忙时攒下的 ⌥Delete 跨过固定文字：不会把后面的表情切成半个', async () => {
  const app = await open('./fixtures/fixed-text-queue.tsx', {
    platform: 'macos', width: 420, height: 160, colorScheme: 'light', clipboard: '', host: { params: { before: 'a', after: '😀bcx d', pass: '6', hold: '4' } },
  })
  await app.type('id:field', 'e')
  // 光标先停在 b 前面，再攒三次左移（到行首）和一次向后删词
  for (let i = 0; i < 9; i++) await app.keyboard.press('left')
  await app.keyboard.press('alt+delete')
  await app.waitFor('text:都到了')
  expect(app.accessibility('id:value')?.name).toBe('|😀bcx de')
})

const PRESS: Partial<Record<Key, string>> = { back: 'backspace', del: 'delete', all: 'cmd+a' }

/** 随机按键按到真的输入框里：前面几笔攒着没提交，结果也和一个一个按的一样 */
async function replayOnField(seed: number, count: number) {
  for (const { start, keys, lag, expected } of sequences(seed, count, 6)) {
    // 光标从句末摆过去；第一个字「e」是打进去的，用来取得焦点
    const { before, after } = text(start)
    const lefts = Array.from(start.line.slice(start.head - 1)).length
    const app = await open('./fixtures/fixed-text-queue.tsx', {
      platform: 'macos', width: 420, height: 160, colorScheme: 'light', clipboard: '', host: { params: { before, after, pass: String(lefts + 1), lag: JSON.stringify(lag) } },
    })
    if (await realPlatform(app)) return
    await app.type('id:field', 'e')
    await app.keyboard.press('backspace')
    for (let k = 0; k < lefts; k++) await app.keyboard.press('left')
    for (const key of keys) await app.keyboard.press(PRESS[key] ?? key)
    await app.waitFor('text:都到了')
    const about = [show(start), start.head, keys.join(' '), lag.join('')].join('  ')
    expect([about, app.accessibility('id:value')?.name]).toEqual([about, show(expected)])
  }
}

for (const seed of [11, 77, 991]) test(`随机按键、随机积压，按到真的输入框里（无头；第 ${seed} 组）`, () => replayOnField(seed, 25))
