// 侧栏底部的键盘提示跟随画廊语言：进正文后的两句（组件页、文档页）在英文、日文、繁体下都有译文，不退回简体
import { expect, open, test } from 'nsh/test'

const cases = [
  { lang: 'en', browse: '↑↓ Browse　→ Read', component: '← / Esc Sidebar　→ Example', guide: '← / Esc Sidebar　Tab Controls' },
  { lang: 'ja-JP', browse: '↑↓ 選択　→ 本文へ', component: '← / Esc サイドバー　→ 使用例', guide: '← / Esc サイドバー　Tab 操作へ' },
  { lang: 'zh-HK', browse: '↑↓ 選元件　→ 看正文', component: '← / Esc 回側欄　→ 進範例', guide: '← / Esc 回側欄　Tab 選控件' },
] as const

for (const c of cases) {
  test(`侧栏键盘提示（${c.lang}）：选页、进组件正文、进文档正文三句都是当前语言`, async () => {
    const app = await open('../App.tsx', { host: { params: { lang: c.lang } }, colorScheme: 'light', platform: 'macos', width: 1280, height: 900 })
    await app.waitFor('id:gallery-topbar')
    await app.press('id:gallery-go-button')
    await app.waitFor(`text:${c.browse}`)
    await app.keyboard.press('right') // 组件页正文入口
    await app.waitFor(`text:${c.component}`)
    await app.keyboard.press('left')
    await app.press('id:gallery-go-quick-start')
    await app.keyboard.press('right') // 文档页正文入口
    await app.waitFor(`text:${c.guide}`)
    expect(app.texts().some((t) => t.includes('回侧栏'))).toBe(false)
  })
}
