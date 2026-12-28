// covers: SelectMenu, ComboboxPopover, Combobox, DropdownMenu, Cascader
// 组件标准 9.13：下拉用鼠标点开时没有当前行。第一下 ↓ 落在第一个能选的，↑ 落在最后一个能选的，跳过禁用的
import { open, test } from 'nsh/test'

for (const [id, name] of [
  ['select', 'SelectMenu'],
  ['combobox', 'ComboboxPopover'],
  ['combobox-search', 'ComboboxPopover 带搜索'],
  ['menu', 'DropdownMenu'],
  ['cascader', 'Cascader'],
] as const) {
  test(`${name}：鼠标点开后，第一下 ↓ 是第一项，↑ 是最后一个能选的`, async () => {
    const app = await open('./fixtures/first-key.tsx', { platform: 'macos', width: 420, height: 460 })
    for (const [key, expected] of [['down', '甲'], ['up', '丙']] as const) {
      await app.press(`id:${id}`)
      await app.waitFor('text:乙')
      await app.wait(150)
      await app.keyboard.press(key)
      await app.keyboard.press('enter')
      await app.waitFor(`text:picked ${expected}`)
      await app.waitFor('text:乙', { state: 'gone' })
    }
  })
}
