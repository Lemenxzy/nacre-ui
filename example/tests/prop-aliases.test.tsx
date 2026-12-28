// covers: ListRow, ListActionRow, IconBadge, Button, Badge, ToastHost, QueryTable, DescriptionList, Kbd, PresenceDot, InlineAction, InlineLink, Avatar, MediaButton, RecordDisclosure, FormActions
// 尺寸与语气参数按组件标准改名（component-standard §1、§2）：新名生效，弃用旧名仍兼容且效果相同
import { expect, open, test } from 'nsh/test'
import { touchSlopForHeight } from 'nacre-ui'

const openFixture = () => open('./fixtures/prop-aliases.tsx', { platform: 'macos', width: 1100, height: 900 })

test('ListRow：size 按控件档位，lg（默认）36、md 32；旧名 sm 等同 md', async () => {
  const app = await openFixture()
  await app.waitFor('id:row-sm')
  expect(app.layout('id:row-lg')!.height).toBe(36)
  expect(app.layout('id:row-default')!.height).toBe(36)
  expect(app.layout('id:row-md')!.height).toBe(32)
  expect(app.layout('id:row-sm')!.height).toBe(app.layout('id:row-md')!.height)
})

test('ListActionRow：sm（默认）28、lg 36、字号随档；旧名 md 等同 lg', async () => {
  const app = await openFixture()
  await app.waitFor('id:action-md')
  expect(app.layout('id:action-default')!.height).toBe(28)
  expect(app.layout('id:action-lg')!.height).toBe(36)
  expect(app.layout('id:action-md')!.height).toBe(36)
  expect(app.spanStyle('text:lg 行').fontSize).toBe(13)
  expect(app.spanStyle('text:md（旧名）').fontSize).toBe(13)
  expect(app.spanStyle('text:默认行').fontSize).toBe(12)
})

test('ListRow：显式 height 优先于 size，任何档都按给的高（虚拟列表按它留位）', async () => {
  const app = await openFixture()
  await app.waitFor('id:row-fixed-lg')
  for (const id of ['row-fixed-md', 'row-fixed-sm', 'row-fixed-lg']) expect(app.layout(`id:${id}`)!.height).toBe(80)
})

test('ListRow：紧凑行给不给 height，水平内边距都一样，同一列表里标题左缘对齐', async () => {
  const app = await openFixture()
  await app.waitFor('id:row-md-fixed')
  expect(app.layout('id:row-md-fixed')!.height).toBe(32)
  expect(app.layout('text:md 定高')!.x).toBe(app.layout('text:md')!.x)
})

test('ListRow 触控端：定高 32 的可点行布局照给的高、可按；点击区补足算法 32 → 上下各 6、44 不补', async () => {
  const app = await open('./fixtures/list-row-touch.tsx', { platform: 'ios', width: 390, height: 600 })
  await app.waitFor('id:touch-fixed')
  expect(app.layout('id:touch-fixed')!.height).toBe(32)
  await app.press('id:touch-fixed')
  await app.waitFor('text:按到 1 次')
  // nsh/test 读不到 hitSlop（test.d.ts 没有对应字段，按压按选择器投递、布局也不含它，同 touch-control-sizes），
  // 所以 ListRow 把 touchSlopForHeight 接到行上这一步测不到；这里只钉补足算法：不到 44 上下各补一半，够 44 不补
  expect(touchSlopForHeight(32)).toEqual({ top: 6, bottom: 6 })
  expect(touchSlopForHeight(33)).toEqual({ top: 6, bottom: 6 })
  expect(touchSlopForHeight(44)).toBeUndefined()
})

test('IconBadge：xs 是 24 底座；旧名 sm 等同 xs；默认 md 32', async () => {
  const app = await openFixture()
  await app.waitFor('id:badge-sm')
  const xs = app.layout('id:badge-xs')!
  expect([xs.width, xs.height]).toEqual([24, 24])
  const sm = app.layout('id:badge-sm')!
  expect([sm.width, sm.height]).toEqual([24, 24])
  expect(app.layout('id:badge-md')!.width).toBe(32)
})

test('Button tone：destructive 配 primary 是危险实底；旧名 danger 同色', async () => {
  const app = await openFixture()
  await app.waitFor('id:btn-danger')
  const destructive = app.viewStyle('id:btn-destructive')?.backgroundColor
  expect(destructive).toBeDefined()
  expect(app.viewStyle('id:btn-danger')?.backgroundColor).toBe(destructive)
  expect(app.viewStyle('id:btn-plain')?.backgroundColor).not.toBe(destructive)
})

test('Badge tone：destructive 是警示色，计数与圆点都是；旧名 attention 同色', async () => {
  const app = await openFixture()
  await app.waitFor('id:count-attention')
  const count = app.viewStyle('id:count-destructive')?.backgroundColor
  expect(count).toBeDefined()
  expect(app.viewStyle('id:count-attention')?.backgroundColor).toBe(count)
  expect(app.viewStyle('id:count-brand')?.backgroundColor).not.toBe(count)
  const dot = app.viewStyle('id:dot-destructive-fill')?.backgroundColor
  expect(dot).toBeDefined()
  expect(app.viewStyle('id:dot-attention-fill')?.backgroundColor).toBe(dot)
})

// 收起的图标栏里，只作参考的计数（tone neutral）退成圆点时曾经画成红点，看着像出了错
test('Badge：neutral 的圆点不是警示色', async () => {
  const app = await openFixture()
  await app.waitFor('id:dot-neutral')
  const color = (id: string) => app.viewStyle(`id:${id}-fill`)?.backgroundColor
  expect(color('dot-neutral')).toBeDefined()
  expect(color('dot-neutral')).not.toBe(color('dot-destructive'))
})

const openNames = () => open('./fixtures/prop-aliases-names.tsx', { platform: 'macos', colorScheme: 'light', width: 480, height: 420 })

test('读屏名改叫 accessibilityLabel：旧名 label 仍读得到', async () => {
  const app = await openNames()
  await app.waitFor('id:media-old')
  const name = (id: string) => app.accessibility(`id:${id}`)?.label
  for (const [now, old] of [['presence-new', 'presence-old'], ['badge-new', 'badge-old'], ['action-new', 'action-old'], ['avatar-new', 'avatar-old'], ['media-new', 'media-old']]) {
    expect(name(now!)).toBe('新旧同名')
    expect(name(old!)).toBe('新旧同名')
  }
})

test('SeparatorDot：字号改叫 textSize，旧名 size 画出来一样大', async () => {
  const app = await openNames()
  await app.waitFor('id:dot-old')
  const width = (id: string) => app.layout(`id:${id}`)!.width
  expect(width('dot-new')).toBeGreaterThan(width('dot-default'))
  expect(width('dot-old')).toBe(width('dot-new'))
})

test('旧的 busy、destructive、pending、onToggle 和新名一样起作用', async () => {
  const app = await openNames()
  await app.waitFor('id:form-old')
  for (const id of ['form-new', 'form-old']) {
    expect(app.accessibility(`id:${id}`)?.busy).toBe(true)
    await app.press(`id:${id}`)
  }
  expect(app.viewStyle('id:form-old')?.backgroundColor).toBe(app.viewStyle('id:form-new')?.backgroundColor)
  // 忙着时按下不提交
  expect(app.shows('text:提交 0 次')).toBe(true)
  for (const id of ['record-new', 'record-old']) {
    expect(app.accessibility(`id:${id}`)?.busy).toBe(true)
    await app.press(`id:${id}`)
  }
  expect(app.shows('text:展开 2 次')).toBe(true)
})

test('Toast：tone destructive 是立即宣读、可手动关闭的失败提示；旧参数 kind error 一样', async () => {
  const app = await openFixture()
  await app.press('id:toast-tone')
  await app.waitFor('text:新名失败')
  expect(app.accessibility('id:toast')?.role).toBe('alert')
  expect(app.shows('id:toast-close')).toBe(true)
  await app.press('id:toast-close')
  await app.waitFor('id:toast', { state: 'gone' })
  await app.press('id:toast-kind')
  await app.waitFor('text:旧名失败')
  expect(app.accessibility('id:toast')?.role).toBe('alert')
  expect(app.shows('id:toast-close')).toBe(true)
})

test('QueryTable：density compact 表头与行都 32；旧名 dense 同高；列 emphasis 与旧名 tone 同色', async () => {
  const app = await openFixture()
  await app.waitFor('text:备注乙')
  const compact = app.layout('id:table-compact')!.height
  expect(app.layout('id:table-dense')!.height).toBe(compact)
  expect(app.layout('id:table-default')!.height).toBeGreaterThan(compact)
  const muted = app.spanStyle('text:备注甲').color
  expect(app.spanStyle('text:备注乙').color).toBe(muted)
  expect(app.spanStyle('text:备注丙').color).not.toBe(muted)
})

test('DescriptionList：density default 行间 6、compact 行间 2；旧名 comfortable 等同 default', async () => {
  const app = await openFixture()
  await app.waitFor('id:desc-comfortable-2')
  const offset = (id: string) => app.layout(`id:${id}-2`)!.y - app.layout(`id:${id}`)!.y
  expect(offset('desc-comfortable')).toBe(offset('desc-default'))
  expect(offset('desc-compact')).toBeLessThan(offset('desc-default'))
  expect(app.layout('id:desc-comfortable')!.height).toBe(app.layout('id:desc-default')!.height)
})

test('FloatSurface variant：shadow 只给投影不铺面；旧布尔 bare 效果相同，与 variant 同给时以 variant 为准', async () => {
  const app = await openFixture()
  await app.waitFor('id:float-mark-legacy')
  const bg = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor ?? null
  expect(bg('float-default')).not.toBeNull()
  expect(bg('float-shadow')).toBeNull()
  expect(bg('float-bare')).toBeNull()
  expect(bg('float-both')).toBe(bg('float-default'))
})

test('FloatSurface variant（触控端）：solid 不透明、mark 是浮标底，都和默认的玻璃面不同；旧布尔 solid / mark 与之同色', async () => {
  // 桌面的默认面本来就是实底、和 mark 同为 popover，分不出来；触控端默认是玻璃，三者各不相同
  const app = await open('./fixtures/prop-aliases.tsx', { platform: 'ios', width: 1100, height: 900 })
  await app.waitFor('id:float-mark-legacy')
  const bg = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor ?? null
  expect(bg('float-solid')).not.toBe(bg('float-default'))
  expect(bg('float-solid-legacy')).toBe(bg('float-solid'))
  expect(bg('float-mark')).not.toBe(bg('float-default'))
  expect(bg('float-mark-legacy')).toBe(bg('float-mark'))
})

test('新名和旧名一起给、说的相反时听新名的：FormActions、TouchComposer', async () => {
  const app = await open('./fixtures/prop-aliases-both.tsx', { platform: 'ios', colorScheme: 'light', width: 480, height: 700 })
  await app.waitFor('id:note-submit')
  expect(app.accessibility('id:form')?.busy).toBe(false)
  expect(app.accessibility('id:note-submit')?.busy).toBe(false)
  // plain 不在输入区上方另写一行名字
  expect(app.texts('id:note-box')).not.toContain('小记')
})
