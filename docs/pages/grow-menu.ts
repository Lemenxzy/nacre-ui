import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'grow-menu',
  title: '账号菜单 GrowMenu',
  summary: '侧栏底部的账号或状态菜单。GrowMenu 放置菜单项与子菜单，GrowMenuFooter 是收起行。带状态、计时的入口用 GrowMenuTrigger，并与底行共用内容。',
  status: 'experimental',
  components: ['GrowMenu', 'GrowMenuFooter', 'GrowMenuTrigger', 'MenuMark'],
  usage: { fn: 'GrowMenuUsage', title: '用法', description: 'left / bottom / width 定面板在窗口里的位置与宽，底边对齐触发行；footer 与触发行同一个内容。' },
  examples: [
    { fn: 'GrowMenuTriggerUsage', title: '带在线状态或计时的触发行', description: 'GrowMenuTrigger 在入口和收起行显示同一份内容。label 提供按钮的读屏名；Tab 聚焦，空格或回车打开菜单。收起行保留 28pt 点击高度，焦点从左右内缩 6pt、上下内缩 4pt。' },
    { fn: 'GrowMenuCollapsed', title: '侧栏收起时', description: '侧栏只剩图标时面板仍用菜单的宽（不跟着触发钮变窄）；MenuMark 负责行首的图标、状态点、色块或文字，示例里用 mark 显示语言，footer 的副行用 subtitleTone="warning" 提示连接中断。' },
  ],
  keyboard: [
    { keys: '↑ ↓', action: '依次经过可操作项和底部收起行，到头回绕，跳过禁用项；子菜单开着时在子菜单里走' },
    { keys: 'Home / End', action: '到首个可操作项 / 底部收起行' },
    { keys: 'Space / Return', action: '选中当前行；带子菜单的行在桌面上打开右侧子菜单并进第一项，手机上原地展开' },
    { keys: '→ / ←', action: '→ 打开右侧子菜单并进第一项；← 收起子菜单、焦点回父行（桌面）' },
    { keys: 'Esc', action: '子菜单开着时只收子菜单、焦点回父行；否则收起整个菜单，焦点回到入口（returnFocus）' },
  ],
  a11y: [
    'MenuMark 绘制行首标记，菜单项提供读屏名称。',
    '面板的 role 是 menu；勾选项读作 checked，带子菜单的行读作 expanded / collapsed；右侧子菜单也是 menu，读屏名是父行文字。',
    'GrowMenuFooter 是按钮，读屏名默认是 title，可用 accessibilityLabel 换掉。',
    '一定要给 returnFocus：收起后键盘焦点回到入口（WCAG 2.4.3）。',
  ],
  dos: ['关闭后焦点回到入口（returnFocus）', '组标题显式写 heading；长说明（出错原因）也写成 heading，放不下会折行', '同一时间只展开一个子菜单（组件已保证）', '连着勾几项的开关项写 keepOpen，选了不收', '暂时不能选的项写 disabledReason，原因在项名下面、放不下折行；打开应用外页面的项给 external'],
  donts: ['用于普通下拉（用 DropdownMenu）', '在入口上方空间不足时使用（面板向上展开）'],
  related: ['dropdown-menu', 'sidebar', 'avatar'],
  en: {
    title: 'GrowMenu',
    summary: 'An account or status menu at the foot of a sidebar. GrowMenu holds actions and submenus, and GrowMenuFooter closes the panel. Use GrowMenuTrigger to show a status or timer in both the entry and the footer.',
    examples: {
      GrowMenuUsage: { title: 'Usage', description: 'left / bottom / width place and size the panel in the window, with its bottom edge aligned to the trigger row; footer shows the same content as the trigger row.' },
      GrowMenuTriggerUsage: { title: 'Status or timer trigger', description: 'Give the trigger and footer the same content. The localized label names the button. Tab focuses it, and Space or Return opens the menu. The footer keeps a 28pt hit area with the focus indicator inset 6pt horizontally and 4pt vertically.' },
      GrowMenuCollapsed: { title: 'With the sidebar collapsed', description: 'When the sidebar shows icons only, the panel keeps the menu width (it does not shrink to the trigger button); MenuMark renders the leading icon, presence dot, swatch or text mark. The submenu items use a text mark for each language, and the footer’s second line uses subtitleTone="warning" to flag a lost connection.' },
    },
    keyboard: [
      'Move through available menu items and the footer, wrapping at the ends and skipping disabled items; while a submenu is open, move through the submenu',
      'Go to the first available item or the footer',
      'Choose the current row; on the desktops a row with a submenu opens it at its right and moves into its first item, on phones it expands in place',
      'Right opens the submenu at the row and moves into its first item; Left closes it and returns focus to its row (desktops)',
      'With a submenu open, close only the submenu and return focus to its row; otherwise close the menu and return focus to the entry point (returnFocus)',
    ],
    a11y: [
      'MenuMark draws the leading presence dot, icon, color swatch or language mark. The menu item supplies its accessible name.',
      'The panel’s role is menu; checked items read as checked, rows with a submenu read as expanded / collapsed, and the submenu beside it is a menu named after its row.',
      'GrowMenuFooter is a button whose screen reader name defaults to title; override it with accessibilityLabel.',
      'Always pass returnFocus: after closing, keyboard focus returns to the entry point (WCAG 2.4.3).',
    ],
    dos: ['Return focus to the entry point on close (returnFocus)', 'Set heading explicitly for group titles; longer notes (error reasons) are headings too and wrap', 'Expand only one submenu at a time (the component enforces this)', 'Set keepOpen on toggles people tick several of in a row', 'Say why an item is disabled in disabledReason: it goes under the name and wraps. Set external on items that open a page outside the app'],
    donts: ['Use it as a regular dropdown (use DropdownMenu)', 'Use it when there is no room above the entry point (the panel only grows upward)'],
  },
}
