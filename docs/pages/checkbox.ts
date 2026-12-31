import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'checkbox',
  title: '勾选 Checkbox',
  summary: '多选与开关式确认，支持半选。框用 CheckBox，带说明文字、整行可点的用 CheckRow；回调统一 onChange(checked)。',
  status: 'stable',
  components: ['CheckBox', 'CheckRow', 'CheckMark'],
  usage: { fn: 'CheckboxUsage', title: '用法' },
  examples: [
    { fn: 'CheckboxStates', states: true, wide: true, title: '全部状态', description: 'CheckBox 和 CheckRow × 没勾、勾上、半选，各有平常和禁用。悬停、按下框的边深两档，整行再铺一层浅底；焦点按 Tab 看。' },
    { fn: 'CheckboxIndeterminate', title: '全选与半选', description: '父项按子项算：全选、全不选、部分选（mixed）；点父项全选或全清。勾从左往右画出来，取消时淡出。半选时横杠从中间伸开。' },
    { fn: 'CheckboxRows', title: '整行', description: 'CheckRow 整行可点，文字就是读屏名；适合设置项与筛选列表。悬停的浅底左右各伸出 6，框仍和上面的标签左对齐。' },
    { fn: 'CheckMarkUsage', title: '只画框', description: '整行由自己排、整行可点时，用 CheckMark 画框，和 CheckBox 一个样。它不能单独点，也没有读屏名：点击、角色和名字由外面那一行给，外层挂 group，框会跟着整行的悬停、按下变深。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦' },
    { keys: 'Space', action: '切换勾选' },
  ],
  a11y: ['role 是 checkbox，勾选态读作 checked / unchecked / mixed。', 'CheckBox 旁边没有看得见的字，accessibilityLabel 必填；CheckRow 的 label 看得见，也是读屏名。', '禁用项不进 Tab 序列。'],
  dos: ['多选、或「确认后才生效」的设置用勾选', '一组相关项给全选父项（半选）'],
  donts: ['立即生效的开关用勾选（用 Switch）', '互斥选项用勾选（用 Radio）'],
  related: ['switch', 'radio'],
  en: {
    title: 'Checkbox',
    summary: 'Multiple selection and confirm-style toggles, with a mixed state. Use CheckBox for the box alone, and CheckRow for a fully clickable row with text; both call back with onChange(checked).',
    examples: {
      CheckMarkUsage: { title: 'The mark alone', description: 'When you lay out the whole clickable row yourself, draw the box with CheckMark; it looks the same as CheckBox. It can’t be pressed on its own and has no screen reader name: the row around it handles presses and provides the role and name. Put group on that row and the box darkens as the row is hovered or pressed.' },
      CheckboxUsage: { title: 'Usage' },
      CheckboxStates: { title: 'All states', description: 'CheckBox and CheckRow, each unchecked, checked and mixed, enabled and disabled. Hovering and pressing darken the box’s edge in two steps, and a full row also gets a light fill; press Tab to see focus.' },
      CheckboxIndeterminate: { title: 'Select all and mixed', description: 'The parent follows its children: all checked, none checked, or some checked (mixed); clicking the parent checks or clears them all. The check draws from left to right and fades out when cleared. The mixed bar grows from the center.' },
      CheckboxRows: { title: 'Full rows', description: 'The whole CheckRow is clickable, and its text is the screen reader name; good for settings and filter lists. The hover fill reaches 6 past each side while the box stays aligned with the label above.' },
    },
    keyboard: ['Focus', 'Toggle the check'],
    a11y: ['The role is checkbox, and the state reads as checked / unchecked / mixed.', 'CheckBox has no visible text beside it, so accessibilityLabel is required; CheckRow’s label is visible and is also its screen reader name.', 'Disabled items are not in the Tab order.'],
    dos: ['Use checkboxes for multiple selection, or settings that take effect only after confirming', 'Give a group of related items a select-all parent (mixed)'],
    donts: ['Use a checkbox for a toggle that takes effect immediately (use Switch)', 'Use checkboxes for mutually exclusive options (use Radio)'],
  },
}
