// covers: RadioGroup, RadioRow, RadioMark, ThemePicker, LanguagePicker, SwatchPicker
import { expect, open, test } from 'nsh/test'
import olo from 'nacre-ui/theme.json'
import amber from '../../theme/amber.json'
import neutral from '../../theme/neutral.json'
import ocean from '../../theme/ocean.json'
import rose from '../../theme/rose.json'
import whale from '../../theme/whale.json'
import { openPage } from './gallery'

test('RadioRow：点一项选中、同组其他项取消；整行组同样；禁用项不可点', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:example-RadioUsage')
  expect(app.accessibility('label:是')?.checked).toBe('true')
  expect(app.accessibility('label:否')?.checked).toBe('false')
  // 桌面横排项间距 16（圆点到文字 8），两块点击区各向外伸 4；手机拉到 24 的在 touch-alignment 23
  const yes = app.layout('label:是')!
  expect(app.layout('label:否')!.x - (yes.x + yes.width)).toBe(8)
  // 原来只有 16 高，不好点
  expect(yes.height).toBeGreaterThanOrEqual(24)
  await app.press('label:否')
  expect(app.accessibility('label:否')?.checked).toBe('true')
  expect(app.accessibility('label:是')?.checked).toBe('false')
  // 整行那组
  const rows = 'id:example-RadioRows >> '
  await app.waitFor('id:example-RadioRows')
  expect(app.accessibility(`${rows}label:指定坐席`)?.checked).toBe('true')
  await app.press(`${rows}label:自动分配`)
  expect(app.accessibility(`${rows}label:自动分配`)?.checked).toBe('true')
  expect(app.accessibility(`${rows}label:指定坐席`)?.checked).toBe('false')
  expect(app.enabled(`${rows}label:转给主管（无权限）`)).toBe(false)
})

test('RadioGroup：读屏树上是一组单选，带组名', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:example-RadioRows')
  const group = app.accessibility('label:分配方式')
  expect(group?.role).toBe('radiogroup')
  expect(group?.children.filter((c) => c.role === 'radio').length).toBe(3)
})

test('ThemePicker：三张卡是一组单选，点哪张选哪张', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:demo-theme')
  expect(app.accessibility('id:demo-theme')?.role).toBe('radiogroup')
  expect(app.accessibility('id:demo-theme-system')?.checked).toBe('true')
  await app.press('id:demo-theme-dark')
  expect(app.accessibility('id:demo-theme-dark')?.checked).toBe('true')
  expect(app.accessibility('id:demo-theme-system')?.checked).toBe('false')
})

test('LanguagePicker：四张卡是一组单选，点哪张选哪张，方向键切到下一张', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:demo-language')
  expect(app.accessibility('id:demo-language')?.role).toBe('radiogroup')
  expect(app.accessibility('id:demo-language-zh-CN')?.checked).toBe('true')
  expect(app.accessibility('id:demo-language-ja-JP')?.label).toBe('日本語')
  await app.press('id:demo-language-en')
  expect(app.accessibility('id:demo-language-en')?.checked).toBe('true')
  expect(app.accessibility('id:demo-language-zh-CN')?.checked).toBe('false')
  await app.press('id:example-LanguagePickerExample-tab-preview')
  await app.keyboard.press('tab')
  await app.keyboard.press('right')
  await app.waitUntil(() => app.accessibility('id:demo-language-ja-JP')?.checked === 'true')
  expect(app.accessibility('id:demo-language-en')?.checked).toBe('false')
})

test('SwatchPicker：点色点即选中，名字是读屏名', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:demo-swatch')
  expect(app.accessibility('id:demo-swatch-violet')?.checked).toBe('true')
  await app.press('id:demo-swatch-teal')
  expect(app.accessibility('id:demo-swatch-teal')?.checked).toBe('true')
  expect(app.accessibility('id:demo-swatch-teal')?.label).toBe('青')
})

test('RadioRow：停在没选的一行上铺底，禁用的不铺', async () => {
  const app = await open('./fixtures/choice-names.tsx', { platform: 'macos', width: 480, height: 640 })
  await app.waitFor('id:radio-new')
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor ?? null
  for (const id of ['radio-new', 'radio-off']) {
    expect(fill(id)).toBeNull()
    await app.hover(`id:${id}`)
    await app.wait(250)
    expect(fill(id) !== null).toBe(id === 'radio-new')
  }
})

test('RadioRow：onSelect 改叫 onChange，selectedTint 并进 variant；旧写法照样起作用，两个回调都给时只走 onChange', async () => {
  const app = await open('./fixtures/choice-names.tsx', { platform: 'macos', width: 480, height: 640 })
  await app.waitFor('id:radio-old')
  await app.press('id:radio-new')
  await app.waitFor('text:新名 1 次，旧名 0 次')
  await app.press('id:radio-old')
  await app.waitFor('text:新名 1 次，旧名 1 次')
  await app.press('id:radio-both')
  await app.waitFor('text:新名 2 次，旧名 1 次')
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor ?? null
  expect(fill('tint-new')).not.toBeNull()
  expect(fill('tint-old')).toBe(fill('tint-new'))
  expect(fill('tint-default')).toBeNull()
})

test('三种选择卡：禁用时整组点不动', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:example-PickersDisabled')
  const at = 'id:example-PickersDisabled >> '
  for (const name of ['浅色', '繁體中文', '青']) expect(app.enabled(`${at}label:${name}`)).toBe(false)
  await app.press(`${at}label:浅色`).catch(() => {})
  expect(app.accessibility(`${at}label:深色`)?.checked).toBe('true')
})

// 没写译名的卡，名字原来顶在上面，下面空一块
test('LanguagePicker：没有译名的名字上下居中，四张卡一样高', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:demo-language')
  const card = (value: string) => app.layout(`id:demo-language-${value}`)!
  const heights = ['zh-CN', 'zh-HK', 'en', 'ja-JP'].map((value) => card(value).height)
  expect(new Set(heights).size).toBe(1)
  const middle = (text: string) => { const box = app.layout(`id:demo-language >> text:${text}`)!; return box.y + box.height / 2 }
  const block = (middle('English') + middle('英语')) / 2
  expect(Math.abs(middle('简体中文') - block)).toBeLessThanOrEqual(1)
})

// 预览的灰原来写死成基础主题那一套，换皮肤只有按钮的颜色跟着变。NSH 读不到没在显示的那一套，所以浅深各查一遍
test('ThemePicker：换皮肤，预览的浅深两套都换成这套皮肤的颜色', async () => {
  const app = await open('./fixtures/theme-picker-skins.tsx', { platform: 'macos', width: 700, height: 300, colorScheme: 'light', host: {} })
  await app.waitFor('id:theme-dark')
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    for (const [name, skin] of Object.entries({ olo, amber, whale, ocean, rose, neutral })) {
      await app.host.send('skin', name)
      const { light, dark } = skin.cssVars
      await app.waitFor(`text:${name}，浅色 ${light.background} ${light.primary}，深色 ${dark.background} ${dark.primary}`)
    }
  }
})
