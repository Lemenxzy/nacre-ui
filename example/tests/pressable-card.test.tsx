// covers: Card, StatCard, Popover
// 整张可按的卡片：主按压区和角上的操作分开；双击、右键、键盘、选中、气泡触发、虚线新建卡；不给新参数时还是原来的静态容器
import { expect, open, test } from 'nsh/test'
import { shot } from 'nacre-ui/testing'

const cards = (options: { platform?: 'macos' | 'ios' | 'windows'; disabled?: boolean } = {}) =>
  open('./fixtures/pressable-card.tsx', { platform: options.platform ?? 'macos', colorScheme: 'light', width: 760, height: 560, host: { params: { disabled: options.disabled === true } } })
const stats = () => open('./fixtures/pressable-card.tsx', { platform: 'macos', colorScheme: 'light', width: 760, height: 520, host: { params: { stats: true } } })
type App = Awaited<ReturnType<typeof cards>>
/** 焦点进出（in / out）另有一条用例，这里不看 */
const log = (app: App) => app.texts('id:log')[0]!.split(' ').filter((word) => word !== 'in' && word !== 'out').join(' ') || '-'
const middle = (app: App, id: string) => { const box = app.layout(id)!; return box.y + box.height / 2 }

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform}：按卡片执行一次；按角上的按钮只执行按钮；读屏里是并排的两项`, async () => {
    const app = await cards({ platform })
    await app.press('id:space')
    expect(log(app)).toBe('open')
    await app.press('id:space-more')
    expect(log(app)).toBe('open more')
    const card = app.accessibility('id:space')!
    expect(card.role).toBe('button')
    expect(card.label).toBe('售后知识库，12 篇文章')
    expect(JSON.stringify(card)).not.toContain('更多')
    expect(app.accessibility('id:space-more')?.role).toBe('button')
  })
}

test('键盘：Tab 先到卡片再到角上的按钮，回车各执行各的', async () => {
  const app = await cards()
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(log(app)).toBe('open')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(log(app)).toBe('open more')
})

test('右键：落在内容上、落在角上的按钮上都弹同一个菜单，不触发按下', async () => {
  const app = await cards()
  await app.rightClick('id:space')
  await app.rightClick('id:space-more')
  expect(log(app)).toBe('menu menu')
})

test('Windows：焦点在卡片时按 Shift+F10 弹菜单（Linux、Android、网页一样，macOS 没有这个键）', async () => {
  const app = await cards({ platform: 'windows' })
  await app.keyboard.press('tab')
  await app.keyboard.press('shift+f10')
  expect(log(app)).toBe('menu')
})

test('角上的操作和第一行同一条中线；第一行给它让位，不钻到底下；固定高时最后一行贴底', async () => {
  const app = await cards()
  for (const [card, control] of [['space', 'space-more'], ['ability', 'ability-on']] as const) {
    const title = app.layout(`id:${card} >> role:text >> nth=0`) ?? app.layout(`id:${card} >> text:${card === 'ability' ? '自动小结' : '售后知识库，名称特别特别长的时候在更多前面截断'}`)!
    const button = app.layout(`id:${control}`)!
    expect(Math.abs(title.y + title.height / 2 - middle(app, `id:${control}`))).toBeLessThanOrEqual(1)
    expect(title.x + title.width).toBeLessThanOrEqual(button.x)
  }
  // 图标钮的图标、开关都贴着内容的右缘：图标 16 居中在 28 的按钮里，按钮挂出去 6
  const inset = (card: string, right: number) => { const box = app.layout(`id:${card}-frame`)!; return box.x + box.width - right }
  const more = app.layout('id:space-more')!
  const toggle = app.layout('id:ability-on')!
  expect(Math.abs(inset('space', more.x + more.width - 6) - inset('ability', toggle.x + toggle.width))).toBeLessThanOrEqual(1)
  const frame = app.layout('id:space-frame')!
  const last = app.layout('text:12 篇文章')!
  expect(frame.height).toBe(104)
  expect(Math.abs(frame.y + frame.height - (last.y + last.height) - (last.x - frame.x))).toBeLessThanOrEqual(1)
})

test('悬停：整张铺一层淡底，描边不变，和能点的指标卡一样；不能按的卡片不变', async () => {
  const app = await cards()
  const edge = (id: string) => String(app.viewStyle(id)?.borderColors)
  const fill = () => app.viewStyle('id:space-fill')?.backgroundColor ?? null
  const [card, plain, face] = [edge('id:space-frame'), edge('id:plain'), app.viewStyle('id:plain')?.backgroundColor]
  expect(fill()).toBe(null)
  await app.hover('id:space')
  await app.waitUntil(() => fill() !== null)
  expect(edge('id:space-frame')).toBe(card)
  await app.hover('id:plain')
  await app.waitUntil(() => fill() === null)
  expect(edge('id:plain')).toBe(plain)
  expect(app.viewStyle('id:plain')?.backgroundColor).toBe(face)
})

test('双击才打开的卡片：单击只拿焦点，双击、回车执行；手机点一下就执行', async () => {
  const app = await cards()
  await app.press('id:time')
  expect(log(app)).toBe('focus')
  await app.press('id:time')
  expect(log(app)).toBe('focus edit')
  await app.keyboard.press('enter')
  expect(log(app)).toBe('focus edit edit')
  const phone = await cards({ platform: 'ios' })
  await phone.press('id:time')
  expect(log(phone)).toContain('edit')
})

test('选中：底色加深，读屏念已选中；再按一次取消', async () => {
  const app = await cards()
  const fill = () => app.viewStyle('id:metric-fill')?.backgroundColor ?? null
  await app.press('id:metric')
  expect(app.accessibility('id:metric')?.selected).toBe(true)
  await app.hover('id:log')
  await app.waitUntil(() => fill() !== null)
  await app.press('id:metric')
  expect(app.accessibility('id:metric')?.selected).toBe(false)
  await app.hover('id:log')
  await app.waitUntil(() => fill() === null)
})

test('当气泡的触发器：按卡片打开，读屏念已展开；Esc 关掉后焦点回到卡片', async () => {
  const app = await cards()
  expect(app.accessibility('id:agent')?.expanded).toBe(false)
  await app.press('id:agent')
  await app.waitFor('id:agent-more')
  expect(app.accessibility('id:agent')?.expanded).toBe(true)
  await app.keyboard.press('escape')
  await app.waitFor('id:agent-more', { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor('id:agent-more')
  // 开着时再点卡片是收起，不会收了又开；角上的按钮不碰气泡
  await app.press('id:agent')
  await app.waitFor('id:agent-more', { state: 'gone' })
  await app.wait(300)
  expect(app.shows('id:agent-more')).toBe(false)
  await app.press('id:agent-actions')
  expect(log(app)).toBe('agent-more')
  expect(app.shows('id:agent-more')).toBe(false)
})

test('不能按的卡片：按下不执行，Tab 直接到角上的操作，操作照常、不跟着变淡；右键在卡面上和角上一样能用', async () => {
  const app = await cards({ disabled: true })
  expect(app.enabled('id:space')).toBe(false)
  // 置灰的 press 不让按，移动 1 的拖动等于真按一下
  await app.drag('id:space', { x: 1, y: 0 })
  expect(log(app)).toBe('-')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(log(app)).toBe('more')
  await app.press('id:space-more')
  expect(log(app)).toBe('more more')
  await app.rightClick('id:space')
  await app.rightClick('id:space-more')
  expect(log(app)).toBe('more more menu menu')
  expect(app.viewStyle('id:space')?.opacity).toBeLessThan(1)
  expect(app.viewStyle('id:space-frame')?.opacity ?? 1).toBe(1)
})

test('焦点进出：Tab 到卡片算进来，移到角上的操作不重复算，走到下一张才算离开', async () => {
  const app = await cards()
  const moves = () => app.texts('id:log')[0]
  await app.keyboard.press('tab')
  expect(moves()).toBe('in')
  await app.keyboard.press('tab')
  expect(moves()).toBe('in')
  await app.keyboard.press('tab')
  expect(moves()).toBe('in out')
})

test('浅底卡片换成提醒描边：描边出来，内容不挪位置', async () => {
  const app = await cards()
  const place = () => JSON.stringify([app.layout('id:soft-text'), app.layout('id:soft-frame')])
  const before = place()
  await app.press('id:soft')
  await app.waitFor('id:soft-edge')
  expect(place()).toBe(before)
})

test('通栏卡片：actionsInset 和内容自己的内边距相同时，操作和第一行同一条中线，右边距等于内容左边距', async () => {
  const app = await cards()
  const [frame, title, toggle] = ['flush-frame', 'flush-title', 'flush-on'].map((id) => app.layout(`id:${id}`)!)
  expect(Math.abs(title!.y + title!.height / 2 - (toggle!.y + toggle!.height / 2))).toBeLessThanOrEqual(1)
  expect(Math.abs(frame!.x + frame!.width - (toggle!.x + toggle!.width) - (title!.x - frame!.x))).toBeLessThanOrEqual(1)
})

test('不给新参数：没有角色、不能停 Tab，也没有多包一层', async () => {
  const app = await cards()
  expect(app.shows('id:plain-frame')).toBe(false)
  expect(app.accessibility('id:plain')?.role ?? null).toBe(null)
  // 只换描边颜色不改变大小，也不会变成可按的
  expect(app.layout('id:alert')!.height).toBe(app.layout('id:plain')!.height)
  expect(app.shows('id:alert-frame')).toBe(false)
  expect(app.viewStyle('id:alert')?.borderColors).not.toEqual(app.viewStyle('id:plain')?.borderColors)
})

test('指标卡需要注意：标题前有图标，悬停图标看原因；原因在读屏里只念一遍；三种卡都有，没给的不变', async () => {
  const app = await stats()
  for (const id of ['waiting', 'tray', 'joined']) {
    expect(app.shows(`id:${id}-attention`)).toBe(true)
    const card = app.accessibility(`id:${id}`)!
    expect([card, ...card.children].filter((node) => node.label?.includes('超过上限 10 个')).length).toBe(1)
  }
  // 可点的卡是一个按钮，原因跟在标题后面；不可点的卡，原因由图标自己念
  expect(app.accessibility('id:waiting')?.label).toBe('排队人数，超过上限 10 个，12')
  expect(app.accessibility('id:tray')?.label).toBe('排队人数 12')
  expect(app.accessibility('id:tray-attention')?.label).toBe('超过上限 10 个')
  expect(app.shows('id:calm-attention')).toBe(false)
  expect(app.accessibility('id:calm')?.label).toBe('满意度 96.2%')
  await app.hover('id:waiting-attention')
  await app.waitFor('text:超过上限 10 个')
  // 选中是整张铺底加一个勾，不动描边：两种状态都在时，提醒的描边和图标还在，也看得出选中
  const edge = (id: string) => String(app.viewStyle(`id:${id}`)?.borderColors)
  expect(edge('picked')).toBe(edge('waiting'))
  expect(edge('calm')).not.toBe(edge('waiting'))
  expect(app.shows('id:picked-attention')).toBe(true)
  const tint = (id: string) => app.viewStyle(`id:${id}-tint`)?.backgroundColor ?? null
  await app.hover('id:tray')
  await app.waitUntil(() => tint('waiting') === null)
  expect(tint('picked')).not.toBe(null)
  expect(app.shows('id:picked-check')).toBe(true)
})

test('指标卡需要注意，用键盘：走到可点的卡上，或走到不可点的卡的图标上，原因自己弹出，走开就收', async () => {
  const app = await stats()
  const tip = (id: string) => app.shows(`id:${id}-attention-text`)
  await app.keyboard.press('tab')
  await app.waitUntil(() => tip('waiting'))
  // 说明弹在图标上方，不盖住要看的那个数
  const note = app.layout('id:waiting-attention-text')!
  expect(note.y + note.height).toBeLessThanOrEqual(app.layout('id:waiting-attention')!.y)
  await app.keyboard.press('tab')
  await app.waitUntil(() => tip('picked') && !tip('waiting'))
  await app.keyboard.press('tab')
  await app.waitUntil(() => !tip('picked'))
  await app.keyboard.press('tab')
  await app.waitUntil(() => tip('tray'))
  await app.keyboard.press('tab')
  await app.waitUntil(() => tip('joined') && !tip('tray'))
  // 用鼠标点卡片也会拿到焦点，那一次不弹；之后再用键盘走回来照样弹
  await app.press('id:waiting')
  await app.wait(100)
  expect(tip('waiting')).toBe(false)
})

test('手机：点提醒图标弹系统提示框看原因', async () => {
  const app = await open('./fixtures/pressable-card.tsx', { platform: 'ios', colorScheme: 'light', width: 390, height: 900, host: { params: { stats: true } } })
  await app.press('id:waiting-attention')
  await app.waitUntil(() => app.dialogs().length === 1)
  expect(app.dialogs()[0]!.message).toBe('超过上限 10 个')
})

test('截图：可按的卡片、需要注意的指标卡（浅 / 深）', async () => {
  const app = await cards()
  const numbers = await stats()
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await app.hover('id:session')
    await shot(app, `.nsh/shots/pressable-card-${scheme}.png`)
    await numbers.setColorScheme(scheme)
    await shot(numbers, `.nsh/shots/stat-attention-${scheme}.png`)
  }
})
