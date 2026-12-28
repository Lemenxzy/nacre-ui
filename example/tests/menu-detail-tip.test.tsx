// covers: DropdownMenu
import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const TEXT = {
  英文: 'Waiting for your confirmation before it is sent out to the customer by email',
  中文: '在浏览器里打开之前需要先登录公司的账号再查看里面的内容如果没有账号请先找管理员开通以后再来',
}
/** 带「1」的日期和带「」：的中文：真窗口里和别的字不一样宽，按估的宽判断会错 */
const PUNCTUATED = {
  日期: 'Closed 2026-11-11 11:11 by step 1 of 11, reopened 2026-12-11 11:17 and closed again 2026-12-21 11:21',
  中文标点: '由「李雷」停用：原因是「重复」；备注：「请先联系管理员」，「账号」：「已合并」；「权限」：「只读」',
  繁中标点: '由「李雷」停用：原因是「重複」；備註：「請先聯絡管理員」，「帳號」：「已合併」；「權限」：「唯讀」',
}
const EXTRAS = { 只有说明: {}, 外链: { external: true }, 快捷键带符号: { shortcut: '⌘⇧K' }, 三样都有: { external: true, shortcut: '⇧⌘⌫', checked: true }, 有子菜单: { submenu: [{ label: '甲', onSelect: () => {} }] } }

// 说明逐字加长，只看临界的两行：最后一行放得下的、第一行放不下的
const CASES = [
  ...Object.entries(TEXT).flatMap((text) => Object.entries(EXTRAS).map((extra) => [...text, ...extra] as const)),
  ...Object.entries(PUNCTUATED).flatMap((text) => (['只有说明', '有子菜单'] as const).map((name) => [...text, name, EXTRAS[name]] as const)),
]
for (const [language, text, name, extra] of CASES) {
  test(`${language}长说明，${name}：截掉一点就有提示，刚好放得下就没有`, async () => {
    // 末尾是空格的跳过：画出来的宽不含它
    const details = Array.from(text, (_, i) => text.slice(0, i + 1)).filter((detail) => !detail.endsWith(' '))
    const app = await open('./fixtures/menu-detail-tip.tsx', { platform: 'macos', colorScheme: 'light', width: 700, height: 1000, host: { params: { label: '导出', details, extra } } })
    await app.press('id:open')
    await app.wait(300)
    const row = (i: number) => `id:row-${i} >> text:${details[i]}`
    // 等各行都量出来再找临界
    const cutAt = () => details.findIndex((_, i) => app.shows(`id:row-${i}`) && app.shows(row(i)) && app.layout(row(i))!.width - 16 < app.layout(`id:whole-${i}`)!.width)
    await app.waitUntil(() => cutAt() > 0 && app.shows(`id:row-${cutAt() - 1}`))
    const cut = cutAt()
    // 截没截断看排出来的字，无头排版不截断（FINDINGS 153），悬停的全文在真窗口里验
    if (!(await realPlatform(app))) return
    // 提示里长的一段会折行，比的时候不看空白
    const plain = (text: string) => text.replace(/\s/g, '')
    const copies = (i: number) => app.texts().filter((shown) => plain(shown) === plain(details[i]!)).length
    const before = copies(cut)
    await app.hover(row(cut))
    await app.waitUntil(() => copies(cut) === before + 1)
    // 提示开着时移到别的行，有提示的话马上就出
    await app.hover(row(cut - 1))
    await app.waitUntil(() => copies(cut) === before)
    await app.wait(700)
    expect(copies(cut - 1)).toBe(before)
  })
}
