// covers: Cascader
// 级联选择只用键盘（UI 评分 B10）：↓↑ 移动高亮、→ 下钻、← 返回上一层、叶子上 ⏎ 选中并收起、焦点回触发器。无头与 --target macos 都跑。
// 读屏树（无头）不报 Command 的高亮行，所以按结果断言：↓ 之后 → / ⏎ 进的是哪一层、选中的是哪一项
import { test } from 'nsh/test'
import { openPage } from './gallery'
import type { GalleryApp } from './gallery'

const list = (text: string) => `id:demo-cascader-list >> text:${text}`
/** 触发器的读屏名是「分类：路径」；页面上「状态」示例另有一个禁用的「资金 / 入金」，所以按触发器取 */
const chosen = (app: GalleryApp, label: string) => (app.accessibility('id:demo-cascader')?.label ?? '').endsWith(label)

/** 打开后的整套键盘路径：选中「资金 / 出金」并收起 */
const walk = async (app: GalleryApp, pointer = false) => {
  await app.waitFor(list('账户'))
  // 指针点开时没有当前行：第一下 ↓ 只亮出第 1 项
  if (pointer) await app.keyboard.press('down')
  // ↓ 到第 2 项「资金」，→ 下钻（第 1 项「账户」下面是开户 / 销户）
  await app.keyboard.press('down')
  await app.keyboard.press('right')
  await app.waitFor('id:demo-cascader-crumbs')
  await app.waitFor(list('入金'))
  // ← 返回上一层，高亮回到刚才下钻的「资金」：⏎ 再进同一层
  await app.keyboard.press('left')
  await app.waitFor(list('账户'))
  await app.waitFor('id:demo-cascader-crumbs', { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor(list('出金'))
  // ↓↑↓：回绕不越界，落在第 2 项「出金」，⏎ 选中叶子并收起
  await app.keyboard.press('down')
  await app.keyboard.press('up')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('id:demo-cascader-popup', { state: 'gone' })
  await app.waitUntil(() => chosen(app, '资金 / 出金'))
}

test('Cascader 键盘：鼠标打开后 ↓ → ← ⏎ 走到叶子选中并收起；焦点回触发器（⏎ 再打开）', async () => {
  const app = await openPage('cascader')
  await app.waitFor('id:demo-cascader')
  await app.press('id:demo-cascader')
  await walk(app, true)
  // 焦点回到触发器：⏎ 直接重新打开，停在已选叶子那一层；高亮在「出金」上，↑ 到「入金」⏎ 改选
  await app.keyboard.press('enter')
  await app.waitFor(list('出金'))
  await app.keyboard.press('up')
  await app.keyboard.press('enter')
  await app.waitFor('id:demo-cascader-popup', { state: 'gone' })
  await app.waitUntil(() => chosen(app, '资金 / 入金') && !chosen(app, '资金 / 出金'))
})

test('Cascader 键盘：键盘打开（触发器上 ⏎）后同样可走', async () => {
  const app = await openPage('cascader')
  await app.waitFor('id:demo-cascader')
  // 先点开再 Esc：焦点留在触发器上，之后全程只用键盘
  await app.press('id:demo-cascader')
  await app.waitFor('id:demo-cascader-popup')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-cascader-popup', { state: 'gone' })
  await app.keyboard.press('enter')
  await walk(app)
})

test('Cascader 键盘：搜索时 ↓ 在结果间移动，⏎ 选高亮的那条', async () => {
  const app = await openPage('cascader')
  await app.waitFor('id:demo-cascader')
  await app.press('id:demo-cascader')
  await app.type('id:demo-cascader-search', '金')
  await app.waitFor(list('资金 / 出金'))
  // 结果是「资金 / 入金」「资金 / 出金」：↓ 到第 2 条再 ⏎
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('id:demo-cascader-popup', { state: 'gone' })
  await app.waitUntil(() => chosen(app, '资金 / 出金'))
})
