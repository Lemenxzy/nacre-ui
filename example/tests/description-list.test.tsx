// covers: DescriptionList, DescriptionItem, CopyButton, RevealableValue, CopyText
import { expect, open, test } from 'nsh/test'
import type { App, OpenOptions } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('DescriptionList：value 渲染、空值占位；标签列定宽 72、值首行与标签对齐', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:example-DescriptionListUsage')
  expect(app.texts()).toContain('C202611050001')
  expect(app.texts()).toContain('接入渠道')
  expect(app.shows('id:desc-usage >> text:排队 45 秒')).toBe(true)
  // 空值显示占位
  expect(app.shows('text:--')).toBe(true)
  expect(app.accessibility('id:desc-usage-empty')?.name).toBe('暂无数据')
  const value = app.layout('id:desc-usage-id')!
  const row = app.layout('id:desc-usage')!
  // 标签 72 + 间距 10
  expect(value.x - row.x).toBe(82)
})

test('DescriptionItem：copyValue 的复制钮写剪贴板并换成「已复制」；masked 不出复制钮、读屏补「已脱敏」', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:example-DescriptionListUsage')
  expect(app.accessibility('id:desc-usage-copy')?.label).toBe('会话编号 C202611050001，复制')
  await app.press('id:desc-usage-copy')
  await app.waitUntil(() => app.accessibility('id:desc-usage-copy')?.label === '已复制')
  expect(app.clipboard()).toBe('C202611050001')
  expect(app.count('id:desc-rich-masked-copy')).toBe(0)
  expect(app.accessibility('id:desc-rich-masked')?.label).toBe('138****5678 已脱敏')
})

test('DescriptionItem：长值不挤窄标签列；truncate 的值单行；浅深截图（折行看截图）', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:example-DescriptionListRich')
  const long = app.layout('id:desc-rich-long')!
  const rich = app.layout('id:desc-rich')!
  expect(long.x - rich.x).toBe(82)
  // 截断的值单行
  // default 的文字值上下各补 1，行高 20（与 md Tag 同高）
  expect(app.layout('id:desc-truncate-value')!.height).toBe(20)
  await app.scroll('id:example-DescriptionListRich', app.layout('id:example-DescriptionListRich')!.y - 200)
  await app.hover('id:desc-truncate-value')
  await shotOf(app, '/tmp/loc-sync/desc/description-list-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/desc/description-list-dark.png')
})

test('CopyButton：各复制各的，复制后读屏名换成「已复制」，值换了马上换回来；藏着的钮一样能按', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:example-CopyButtonUsage')
  await app.press('id:copy-button-reveal')
  expect(app.clipboard()).toBe('H10000001')
  expect(app.accessibility('id:copy-button-reveal')?.label).toBe('已复制')
  expect(app.accessibility('id:copy-button-usage')?.label).toBe('复制会话编号')
  await app.press('id:copy-button-usage')
  expect(app.clipboard()).toBe('C202611050001')
  expect(app.accessibility('id:copy-button-usage')?.label).toBe('已复制')
  await app.press('id:copy-next-chat')
  expect(app.accessibility('id:copy-button-usage')?.label).toBe('复制会话编号')
  await app.press('id:copy-button-usage')
  expect(app.clipboard()).toBe('C202611050002')
})

test('允许换行的长邮箱脱敏时也能读到域名，只有查看后可复制', async () => {
  const app = await open('./fixtures/revealable-wrap.tsx', { platform: 'macos', width: 320, height: 240 })
  await app.waitFor('id:wrap-reveal')
  expect(app.layout('id:wrap')!.height).toBeGreaterThan(app.layout('id:single')!.height)
  expect(app.shows('id:copy')).toBe(false)
  await app.press('id:wrap-reveal')
  await app.press('id:copy')
  expect(app.clipboard()).toBe('chris@customer-relations.example.com')
})

test('脱敏时隐藏复制入口，查看后可复制，收起后撤下明文', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:demo-secret-reveal')
  expect(app.shows('id:demo-secret-copy')).toBe(false)
  await app.press('id:demo-secret-reveal')
  await app.press('id:demo-secret-copy')
  expect(app.clipboard()).toBe('+852 61234567')
  await app.press('id:demo-secret-reveal')
  await app.waitFor('id:demo-secret-copy', { state: 'gone' })
  expect(app.shows('text:+852 61234567')).toBe(false)
})

test('CopyText：点文字就复制，复制后读屏名换成「已复制」', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:copy-text-usage')
  expect(app.accessibility('id:copy-text-usage')?.role).toBe('button')
  // 一行里两个能复制的分得开，看得见的编号也念到（组件标准 8.1、8.6）
  expect(app.accessibility('id:copy-text-usage')?.label).toBe('客户 ID 1000000001，复制')
  expect(app.accessibility('id:copy-text-account')?.label).toBe('证券账号 H10000001，复制')
  await app.press('id:copy-text-usage')
  await app.waitFor('label:已复制')
  expect(app.accessibility('id:copy-text-usage')?.label).toBe('已复制')
})

test('DescriptionList layout="tiles"：两列等宽小块、同一行等高、块间 8；span={2} 占满一行；标签在值上方', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:desc-tiles')
  const list = app.layout('id:desc-tiles')!
  const account = app.layout('id:desc-tile-account')!
  const name = app.layout('id:desc-tile-name')!
  const email = app.layout('id:desc-tile-email')!
  // 第二块在右半：左缘相差半个列表宽
  expect(Math.abs(name.x - account.x - list.width / 2)).toBeLessThan(1)
  expect(name.y).toBe(account.y)
  // 通栏块在下一行，左缘对齐第一块
  expect(email.x).toBe(account.x)
  expect(email.y).toBeGreaterThan(account.y + account.height)
  expect(app.shows('id:desc-tiles >> text:证券账号')).toBe(true)
  // 空值也占一块
  expect(app.texts('id:desc-tile-empty')).toEqual(['--'])
  await shotOf(app, '.nsh/description-tiles-light.png')
})

test('DescriptionList layout="spread"：值靠右端对齐、标签靠左；空值仍显示占位', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:desc-spread')
  const list = app.layout('id:desc-spread')!
  const entry = app.layout('id:desc-spread-entry')!
  const end = app.layout('id:desc-spread-end')!
  // 值的右缘贴着列表右缘（可复制的值也一样：复制图标在值前面）
  const ip = app.layout('id:desc-spread >> text:203.0.113.24')!
  expect(Math.abs(ip.x + ip.width - (list.x + list.width))).toBeLessThan(2)
  expect(Math.abs(entry.x + entry.width - (list.x + list.width))).toBeLessThan(1)
  expect(Math.abs(end.x + end.width - (list.x + list.width))).toBeLessThan(1)
  expect(app.shows('id:desc-spread >> text:咨询入口')).toBe(true)
  expect(app.accessibility('id:desc-spread-end')?.name).toBe('暂无数据')
})

const openCopy = (options: OpenOptions = {}) => open('./fixtures/description-copy.tsx', { platform: 'macos', width: 700, height: 1500, ...options })
const nameOf = (app: App, id: string) => app.accessibility(`id:${id}`)?.label
const textOf = (app: App, id: string) => app.texts(`id:${id}`).join('')
const fontOf = (app: App, id: string) => app.spanStyle(`id:${id} >> text:${textOf(app, id)}`)
/** 剪贴板不收：系统拒绝时给回 `failed`，不会抛错 */
const refusing = { modules: { nsh: { 'Clipboard.writeText': () => 'failed' } } }

test('点着复制的值：读屏名念得到看得见的那串字和它是什么，已经写了值的不念两遍', async () => {
  const app = await openCopy()
  await app.waitFor('id:named')
  expect(nameOf(app, 'named')).toBe('客户 ID 1000000001，复制')
  expect(nameOf(app, 'bare')).toBe('H10000001，复制')
  expect(nameOf(app, 'whole')).toBe('会话 #101，复制')
  expect(nameOf(app, 'tight-2')).toBe('客户编号 M002，复制')
  // 自定义内容看不到里面的字，念要复制的值
  expect(nameOf(app, 'roomy-3')).toBe('工单 T103，复制')
  // 脱敏的不能点
  expect(app.shows('id:tight-masked')).toBe(false)
})

test('点着复制的值：命中区至少 24 高，上下两行挨着也各按各的', async () => {
  const app = await openCopy()
  await app.waitFor('id:roomy-3')
  const copied = async (id: string, y: number) => {
    await app.press(`id:${id}`, { position: { x: 12, y } })
    return app.clipboard()
  }
  // 单独一段：框外够得着的地方也算
  for (const [id, value] of [['named', '1000000001'], ['bare', 'H10000001']] as const) {
    const height = app.layout(`id:${id}`)!.height
    const reach = (24 - height) / 2
    expect(reach).toBeGreaterThan(0)
    expect(await copied('caller', 4)).toBe('T20261101002')
    expect(await copied(id, 0.5 - reach)).toBe(value)
    expect(await copied('caller', 4)).toBe('T20261101002')
    expect(await copied(id, height + reach - 0.5)).toBe(value)
  }
  // 一列里：每一行从头到尾、连同补出去的那截都是自己的
  for (const [ids, values] of [[['tight-1', 'tight-2'], ['C001', 'M002']], [['roomy-1', 'roomy-2', 'roomy-3'], ['C101', 'M102', 'T103']]] as const) {
    for (const [i, id] of ids.entries()) {
      const height = app.layout(`id:${id}`)!.height
      const reach = (24 - height) / 2
      for (const y of [0.5 - reach, 0.5, height - 0.5, height + reach - 0.5]) expect(await copied(id, y)).toBe(values[i])
    }
  }
})

test('紧凑档有能点着复制的行时行间放宽到 6', async () => {
  const app = await openCopy()
  await app.waitFor('id:tight-2')
  expect(app.layout('id:tight-2')!.y - app.layout('id:tight-1')!.y).toBe(24)
})

test('没复制成要说一声：没给 onError 的由组件提示，给了的交给调用方，都不打勾', async () => {
  const app = await openCopy(refusing)
  await app.waitFor('id:caller')
  await app.press('id:caller')
  await app.waitFor('text:没成 1 次')
  expect(app.shows('text:复制失败，请再试一次')).toBe(false)
  for (const id of ['named', 'button']) {
    const name = nameOf(app, id)
    await app.press(`id:${id}`)
    await app.waitFor('text:复制失败，请再试一次')
    expect(nameOf(app, id)).toBe(name)
  }
  // 连着失败只留一条提示
  expect(app.count('text:复制失败，请再试一次')).toBe(1)
})

test('手机上点着复制也弹成功提示，和复制钮一样', async () => {
  const app = await openCopy({ platform: 'ios', width: 390, height: 1800 })
  for (const id of ['named', 'button']) {
    await app.press(`id:${id}`)
    await app.waitFor('text:已复制')
    await app.waitFor('text:已复制', { state: 'gone' })
  }
})

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform}：眼睛和复制各按各的，按在眼睛的右边不会变成复制`, async () => {
    const app = await openCopy({ platform, width: 390, height: 1800 })
    await app.press('id:phone-reveal')
    await app.waitFor('id:phone-copy')
    expect(textOf(app, 'asked')).toBe('要明文')
    const eye = app.layout('id:phone-reveal')!
    const copy = app.layout('id:phone-copy')!
    // 两颗往外各补 (24 或 44 − 边长) / 2，隔开的正好够两份
    expect(copy.x - eye.x - eye.width).toBe((platform === 'ios' ? 44 : 24) - eye.width)
    await app.press('id:phone-reveal', { position: { x: eye.width - 1, y: eye.height / 2 } })
    await app.waitUntil(() => textOf(app, 'asked') === '要脱敏')
    expect(app.clipboard()).toBeNull()
    // 值本身能点着复制时，眼睛也不盖住它
    await app.press('id:line-reveal')
    await app.waitFor('id:line-copy')
    const line = app.layout('id:line-copy')!
    await app.press('id:line-copy', { position: { x: line.width - 1, y: line.height / 2 } })
    await app.waitUntil(() => app.clipboard() === '+852 61234567')
  })
}

test('RevealableValue：只表示状态的眼睛不能点；取明文时再按不重复请求；没有眼睛时复制钮贴着值', async () => {
  const app = await openCopy()
  await app.waitFor('id:state')
  expect(app.shows('id:state-reveal')).toBe(false)
  // 没有值就谈不上明文还是脱敏，不画眼睛：这一格只剩「--」
  expect(app.layout('id:state-empty')!.width).toBeLessThan(20)
  expect(fontOf(app, 'state').fontSize).toBe(13)
  expect(app.accessibility('id:busy-reveal')?.busy).toBe(true)
  await app.press('id:busy-reveal')
  expect(textOf(app, 'asked')).toBe('')
  const value = app.layout('id:plain')!
  expect(app.layout('id:plain-copy')!.x - value.x - value.width).toBe(4)
})

test('RevealableValue 放在表格单元格里：眼睛和复制钮都按得动，不会变成点开这一行', async () => {
  const app = await open('./fixtures/revealable-in-table.tsx', { platform: 'macos', width: 640, height: 360 })
  await app.waitFor('id:button-T1-reveal')
  for (const mode of ['button', 'text']) {
    await app.press(`id:${mode}-T1-reveal`)
    await app.waitUntil(() => textOf(app, `${mode}-T1`) === '13800000001')
    await app.press(`id:copy-${mode}-T1`)
    await app.waitUntil(() => app.clipboard() === '13800000001')
    expect(textOf(app, 'opened')).toBe('没点开')
  }
  // 别的地方照旧点开这一行
  await app.press('id:button-T2')
  await app.waitUntil(() => textOf(app, 'opened') === '点开 T2')
})

test('空值的字色跟着底走：灰底上用说明色，白底上用三级灰', async () => {
  const app = await openCopy()
  await app.waitFor('id:tile-empty')
  const muted = fontOf(app, 'muted-sample').color
  expect(fontOf(app, 'tile-empty').color).toBe(muted)
  expect(fontOf(app, 'grey-empty').color).toBe(muted)
  expect(fontOf(app, 'white-empty').color).not.toBe(muted)
})

test('改名：CopyText 的 label、RevealableValue 的 onToggle、indicator、hoverCopy、textClass 仍可用，同给时以新名为准', async () => {
  const app = await openCopy()
  await app.waitFor('id:old')
  // 旧写法自己带着「复制」，不再补一个
  expect(nameOf(app, 'old-label')).toBe('复制客户 ID 1000000001')
  expect(nameOf(app, 'old-whole')).toBe('复制，1000000001')
  expect(nameOf(app, 'both-label')).toBe('会员号 1000000001，复制')
  expect(nameOf(app, 'roomy-old')).toBe('复制号码 +852 9123 4567')
  expect(nameOf(app, 'roomy-whole')).toBe('复制 lin@example.com')
  expect(app.shows('id:old-state-reveal')).toBe(false)
  expect(app.shows('id:both-reveal')).toBe(false)
  expect(fontOf(app, 'both').fontSize).toBe(12)
  // 旧的 textClass 没写颜色也不会变成黑字；写了的照它的
  expect(fontOf(app, 'old').fontSize).toBe(13)
  expect(fontOf(app, 'old').color).toBe(fontOf(app, 'state').color)
  expect(fontOf(app, 'old-state').color).toBe(fontOf(app, 'muted-sample').color)
  await app.press('id:old-reveal')
  await app.waitUntil(() => textOf(app, 'asked') === '旧写法')
  await app.waitFor('id:old-copy')
  expect(app.viewStyle('id:old-copy')?.opacity).toBe(0)
})
