// covers: SkinPicker
import { expect, test } from './app'
import { openPage } from './gallery'

const NAMES = ['whale', 'ocean', 'olo', 'amber', 'rose', 'neutral']
const card = (name: string) => `id:demo-skin-${name}`

async function openPicker(colorScheme: 'light' | 'dark' = 'light') {
  const app = await openPage('radio', { colorScheme })
  await app.waitFor('id:demo-skin')
  return app
}

test('SkinPicker：六张卡三列两行，同宽，行距列距都是 12', async () => {
  const app = await openPicker()
  const box = NAMES.map((name) => app.layout(card(name))!)
  for (const i of [0, 1, 2]) {
    expect(box[i + 3]!.x).toBe(box[i]!.x)
    expect(box[i]!.y).toBe(box[0]!.y)
    expect(box[i + 3]!.y).toBe(box[3]!.y)
  }
  // 三等分除不尽时按像素取整，差 1 以内
  const widths = box.map((one) => one.width)
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1)
  expect(box[1]!.x - box[0]!.x - box[0]!.width).toBe(12)
  expect(box[3]!.y - box[0]!.y - box[0]!.height).toBe(12)
})

test('SkinPicker：是一组单选，点哪张选哪张，读屏名是皮肤名', async () => {
  const app = await openPicker()
  expect(app.accessibility('id:demo-skin')?.role).toBe('radiogroup')
  expect(app.accessibility(card('whale'))?.checked).toBe('true')
  expect(app.accessibility(card('amber'))?.label).toBe('琥珀')
  await app.press(card('amber'))
  expect(app.accessibility(card('amber'))?.checked).toBe('true')
  expect(app.accessibility(card('whale'))?.checked).toBe('false')
})

test('SkinPicker：方向键按顺序走，跨行也接着走，Tab 只停一次', async () => {
  const app = await openPicker()
  await app.press(card('olo'))
  await app.press('id:example-SkinPickerExample-tab-preview')
  await app.keyboard.press('tab')
  await app.keyboard.press('right')
  await app.waitUntil(() => app.accessibility(card('amber'))?.checked === 'true')
  await app.keyboard.press('left')
  await app.waitUntil(() => app.accessibility(card('olo'))?.checked === 'true')
  await app.keyboard.press('tab')
  await app.keyboard.press('right')
  expect(app.accessibility(card('olo'))?.checked).toBe('true')
})

test('SkinPicker：禁用时整组点不动', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:example-PickersDisabled')
  const at = 'id:example-PickersDisabled >> '
  expect(app.enabled(`${at}label:玫瑰`)).toBe(false)
  await app.press(`${at}label:玫瑰`).catch(() => {})
  expect(app.accessibility(`${at}label:琥珀`)?.checked).toBe('true')
})
