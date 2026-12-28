import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'tooltip',
  title: '提示 Tooltip',
  summary: '悬停时的一句说明；键盘走到时，macOS 上不出（和系统自己的提示一样），Windows、Linux 和网页上也出。Button / IconButton 直接给 tooltip（与 shortcut）；其他元素用 textTooltip(文字, 位置, 快捷键) 包成提示气泡挂到 tooltip 上；字段口径用 HelpTip ⓘ。长文字自己折行，快捷键排在右侧。',
  status: 'stable',
  components: ['HelpTip', 'TooltipLabel'],
  usage: { fn: 'TooltipUsage', title: '用法', description: 'IconButton 不给 tooltip 时用 label 当提示；Button 的 tooltip 与 shortcut 分开写，快捷键排在文案右侧、淡一档。' },
  examples: [
    { fn: 'TooltipShortcuts', title: '一个按钮的多个快捷键', description: 'tooltip 可接收标签和快捷键的数组，每个动作独占一行；按钮本身的读屏名保留。' },
    { fn: 'TooltipTruncated', title: '截断的用户数据', description: '客户名、公司名这类会截断的用户数据，给全文提示。' },
    { fn: 'TooltipHelpTip', title: '字段说明 HelpTip', description: '指标、字段的口径：ⓘ 悬停 500ms、键盘聚焦或按下都弹出，同一时刻只开一个。' },
    { fn: 'TooltipPlacement', title: '位置与快捷键', description: '独立文字用 TooltipLabel，键盘焦点与提示落在带内边距的外框。普通档左右 8pt、上下 4pt；20 高的紧凑行（时间）用 size="sm"，左右 6pt、上下 2pt。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '走到 HelpTip 时弹出说明；别的控件的提示，macOS 上不跟着键盘出，Windows、Linux 和网页上也出' },
    { keys: '← →', action: '在「位置与快捷键」示例中，按 Tab 的顺序前后查看四个文字提示' },
    { keys: 'Esc', action: '收起 HelpTip 的提示' },
  ],
  a11y: [
    'TooltipLabel 读出可见文字，随后读出额外说明和快捷键。',
    'HelpTip 的读屏名就是提示文字，role 是 button。',
    'IconButton 的读屏名是 label，提示默认也用它；只靠提示说明含义的元素必须另给 accessibilityLabel。',
  ],
  dos: ['截断的用户数据给全文提示', '快捷键用 shortcut 参数，不拼进文案', '提示只写一句说明'],
  donts: ['放操作或链接（提示里点不到；放进页面或 Dialog）', '重复按钮上已经写着的文字', '给 tooltip 直接传字符串'],
  related: ['button', 'icon-button', 'kbd'],
  en: {
    title: 'Tooltip',
    summary: 'A one-sentence explanation on hover. Keyboard focus shows it too on Windows, Linux and the web, but not on macOS, whose own tooltips follow only the pointer. Button / IconButton take tooltip (and shortcut) directly; other elements wrap text with textTooltip(text, placement, shortcut) into a tooltip bubble set on tooltip; field definitions use HelpTip ⓘ. Long text wraps on its own, and the shortcut sits on the right.',
    examples: {
      TooltipShortcuts: { title: 'Multiple actions on one button', description: 'Pass label and shortcut pairs to tooltip. Each action gets a row and the button keeps its accessible name.' },
      TooltipUsage: { title: 'Usage', description: 'Without tooltip, an IconButton uses its label as the tooltip; a Button’s tooltip and shortcut are written separately, with the shortcut to the right of the text, one step lighter.' },
      TooltipTruncated: { title: 'Truncated user data', description: 'Give truncatable user data, like customer and company names, a full-text tooltip.' },
      TooltipHelpTip: { title: 'Field help HelpTip', description: 'Definitions of metrics and fields: ⓘ opens on a 500ms hover, keyboard focus or press, and only one is open at a time.' },
      TooltipPlacement: { title: 'Placement and shortcut', description: 'TooltipLabel anchors the hint and keyboard focus ring to a padded frame. Standard labels use 8pt horizontal and 4pt vertical padding. Compact 20pt rows such as a time use size="sm", with 6pt and 2pt.' },
    },
    keyboard: ['HelpTip opens when it gets the focus. Other tooltips follow only the pointer on macOS; on Windows, Linux and the web they also show on focus.', 'In the placement example, visit the four labels in the same order as Tab.', 'Dismiss the HelpTip tooltip'],
    a11y: [
      'TooltipLabel uses the visible text as its name and adds the extra detail and shortcut in its accessible description.',
      'HelpTip’s accessible name is the tooltip text, and its role is button.',
      'IconButton’s accessible name is label, which the tooltip also uses by default; an element whose meaning comes only from its tooltip needs its own accessibilityLabel.',
    ],
    dos: ['Give truncated user data a full-text tooltip', 'Use the shortcut argument for shortcuts instead of putting them in the text', 'Keep tooltips to one sentence'],
    donts: ['Put actions or links in it (they can’t be clicked in a tooltip; put them in the page or a Dialog)', 'Repeat text already on the button', 'Pass a string straight to tooltip'],
  },
}
