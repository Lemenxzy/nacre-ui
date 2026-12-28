import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'command-palette',
  title: '命令面板 CommandPalette',
  summary: '⌘K 打开的模态搜索框 + 分组命令列表：按标签与关键词过滤、行尾显示快捷键、没有命中时说一句话；配一个长得像搜索框的入口按钮 CommandTrigger。命令从哪来、执行什么留在应用。',
  status: 'experimental',
  components: ['CommandPalette', 'CommandTrigger'],
  usage: { fn: 'CommandPaletteUsage', title: '用法', description: 'CommandTrigger 放在标题栏中间，按下打开，expanded 传面板的 open；CommandPalette 受控（open + onClose），items 给 id、label、group、keywords、shortcut，onSelect 回传选中的那一项（应用可在项上带执行函数）。选完先收起、焦点归位，再回调。' },
  examples: [
    { fn: 'CommandPaletteLong', title: '命令多到要滚动', description: '列表最高 420，超出就在面板里滚。底边停在一行的正中，露出半行字，看得出下面还有；行尾给覆盖式滚动条让出 10，快捷键不被压住。' },
    { fn: 'CommandPaletteQuery', title: '外部搜索与高亮预览', description: '输入 C001 可以按编号找到林嘉怡，高亮后显示预览。shouldFilter={false} 与 cmdk 的手动过滤约定一致：来源决定命中与排序，面板不再过滤。不同于 cmdk 的组合式列表，这里用 NSH 原生键盘导航；renderItem 可换行内容，renderPreview 展示高亮项，预览里的操作可调用 select 选中该项。异步来源用 loading 表示等待，resolveSelection 返回最终项才关闭，返回 null 或等待时换词不会执行旧项。参照：https://github.com/dip/cmdk#parts-and-styling' },
    { fn: 'CommandPaletteLoading', title: '等服务端的结果', description: 'loading 时搜索框末尾转圈，上一次的结果留着。还没有结果时，列表的位置写「加载中…」，不先说「没有匹配的结果」。' },
    { fn: 'CommandTriggerTable', states: true, wide: true, title: '入口的全部状态', description: '打开时底和按下一样深，关掉面板恢复。悬停、按下、焦点：把指针放上去、按住、按 Tab 看。' },
  ],
  keyboard: [
    { keys: '↑ ↓', action: '在命令之间移动当前行，跳过禁用项、到头回绕' },
    { keys: 'Return', action: '执行当前行：先收起，再回调 onSelect' },
    { keys: 'Esc', action: '有搜索词时先清空；搜索词为空时关闭，焦点交给 returnFocus' },
    { keys: 'Tab', action: '只在面板里转（模态）' },
  ],
  a11y: [
    '面板是模态对话框：开着时读屏与 Tab 只在面板里。关闭后焦点交给 returnFocus，一般是打开它的按钮。没写时只有一种接得回来：打开前正在库的输入框里打字，就回到那个输入框；打开前停在按钮上的，下一次 Tab 从窗口开头走起。',
    '列表读作 listbox，当前行随方向键宣读；accessibilityLabel 同时是面板与搜索框的读屏名。',
    'CommandTrigger 是按钮，按下才出现搜索框。读屏名默认是 label；另外写 accessibilityLabel 时要包含看得见的字，例如「全局搜索，打开命令面板」。expanded 报给读屏：展开或收起。',
  ],
  dos: ['命令的快捷键在 items 里写出来（只显示，绑定由应用做）', '给同义词、英文名写 keywords', '入口用 CommandTrigger，快捷键在键帽上', '传 returnFocus，关闭后焦点回到入口'],
  donts: ['在面板里放表单或多步流程（用 Dialog）', '用它从固定选项里选一个表单值（用 Combobox）', '把执行逻辑塞进组件（onSelect 拿回选中的项去执行）'],
  related: ['dialog', 'combobox', 'search-field', 'kbd'],
  en: {
    title: 'CommandPalette',
    summary: 'A modal search field over grouped commands, opened with ⌘K: it filters by label and keywords, shows each command’s shortcut at the end of its row and says so when nothing matches; CommandTrigger is the entry point that looks like a search field. Where the commands come from and what they do stay in the app.',
    examples: {
      CommandPaletteUsage: { title: 'Usage', description: 'Put CommandTrigger in the middle of the title bar; pressing it opens the palette, and its expanded takes the palette’s open. CommandPalette is controlled (open + onClose); items carry an id, label, group, keywords and shortcut, and onSelect gets the chosen item back (the app can carry its run function on it). Choosing closes it and returns focus first, then calls back.' },
      CommandPaletteLong: { title: 'Enough commands to scroll', description: 'The list is at most 420pt tall and scrolls inside the palette. Its bottom edge stops halfway through a row, so half a line shows there is more below; rows leave 10pt at the end for the overlay scrollbar, so the shortcuts stay clear of it.' },
      CommandPaletteQuery: { title: 'External search and highlighted preview', description: 'Type C001 to find Lin Jiayi by ID and preview the highlighted result. As in cmdk, shouldFilter={false} leaves matching and ordering to the source. Instead of cmdk’s composable list, NSH handles keyboard navigation; renderItem customizes rows and renderPreview shows the highlighted item and supplies a select callback for opening it. Use loading while fetching; resolveSelection can return a final item or null to stay open. A query change discards pending selections. Reference: https://github.com/dip/cmdk#parts-and-styling' },
      CommandPaletteLoading: { title: 'Results from a server', description: 'While loading, the search field ends with a spinner and the previous results stay. With no results yet, “Loading…” stands where the list goes, so the palette never claims there are no matches.' },
      CommandTriggerTable: { title: 'All trigger states', description: 'While open, the fill is as deep as when pressed, and it goes back once the palette closes. For hover, press and focus: point at it, hold it, or press Tab.' },
    },
    keyboard: [
      'Move the current row between commands, skipping disabled ones and wrapping at the ends',
      'Run the current row: closes first, then calls onSelect',
      'Clears the query first; with an empty query closes and moves focus to returnFocus',
      'Stays inside the palette (modal)',
    ],
    a11y: [
      'The palette is a modal dialog: while open, screen readers and Tab stay inside it. On close, focus moves to returnFocus, usually the button that opened it. Without it, focus comes back only when people were typing in one of the library’s inputs; if they were on a button, the next Tab starts at the top of the window.',
      'The list reads as a listbox, announcing the current row as the arrow keys move it; accessibilityLabel names both the palette and its search field.',
      'CommandTrigger is a button; the search field appears once it’s pressed. Its screen reader name defaults to label; an accessibilityLabel of your own should contain the visible text, such as “Search, open command palette”. expanded tells screen readers whether it’s open.',
    ],
    dos: ['Write each command’s shortcut in items (shown only; the app binds it)', 'Add synonyms and English names as keywords', 'Use CommandTrigger as the entry point, with the shortcut on its keycap', 'Pass returnFocus so that focus goes back to the entry point on close'],
    donts: ['Put forms or multi-step flows in the palette (use Dialog)', 'Use it to pick a form value from fixed options (use Combobox)', 'Put the command logic in the component (onSelect gets the chosen item to run)'],
  },
}
