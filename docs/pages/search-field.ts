import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'search-field',
  title: '搜索框 SearchField',
  summary: '放大镜 + 输入 + 有字时的清除钮。只给 onChange 是即时过滤；给 onCommit 是提交式（回车、清空时提交，走服务端）。需要在几个字段间切换时，参见筛选栏的 KeywordSearch。',
  status: 'stable',
  components: ['SearchField'],
  usage: { fn: 'SearchFieldUsage', title: '用法' },
  examples: [
    { fn: 'SearchFieldCommit', title: '提交式', description: 'onCommit 在回车、点清除、删空时触发，值已去掉首尾空格；适合请求服务端的搜索。', touch: 'onCommit 在键盘上点搜索、点清除、删空时触发，值已去掉首尾空格；适合请求服务端的搜索。' },
    { fn: 'SearchFieldSizes', title: '尺寸', description: 'xs 24 / sm 28（默认）/ md 32 / lg 36，与 TextField 同一套；独立成条（查找栏）用 md。', touch: '手机默认高度为 xs 28 / sm 36 / md 44 / lg 50，圆角和内边距跟随同档输入框。可见高度小于 44 时自动补足点击区。' },
    { fn: 'SearchFieldFilled', title: '无边（栏顶）', description: 'variant="filled" 是无描边的淡灰井，放在会话列表这类侧栏式列表栏的顶部（macOS 信息、邮件的侧栏搜索框）；工具条、表单里仍用默认的 outline。聚焦时两者一样出焦点环。' },
    { fn: 'SearchFieldStates', title: '出错、只读、禁用', description: '放进 Field，标签就是读屏名，error 写怎么改。出错描边变红；只读没有框和清除钮，词还能选中、复制；禁用降到 40%，不进 Tab 顺序，原因写在旁边。' },
    { fn: 'SearchFieldTable', states: true, wide: true, title: '全部状态', description: '两种外观 × 占位、有字、出错、禁用、只读 × 4 档尺寸。焦点点进去看；手机上只有灰底一种。' },
    { fn: 'SearchFieldKeyword', title: '按字段搜索', description: 'KeywordSearch 把几个文本字段合成一个框，左侧切换搜哪个字段；回车、清空时交出整份筛选值。', touch: 'KeywordSearch 把几个文本字段合成一个框，左侧切换搜哪个字段；键盘上点搜索或清空时交出整份筛选值。' },
    { fn: 'SearchFieldArrow', title: '↓ 交给列表', description: 'onArrowDown 在焦点在框里按 ↓ 时调用，用来把焦点交给下面的结果列表；不给时不接管 ↓。' },
  ],
  keyboard: [
    { keys: 'Return', action: '提交（onCommit；给了 onSubmit 时交给它）' },
    { keys: 'Esc', action: '有字时清空，空时失焦' },
    { keys: '↓', action: '给了 onArrowDown 时调用它' },
  ],
  a11y: [
    '读屏名默认是「搜索」，放在 Field 里时读它的标签，placeholder 不算名字；一页有多个搜索框时用 accessibilityLabel 区分。',
    '清除钮的读屏名是「清除」。清除以后焦点回到输入框，可以接着打字。',
  ],
  dos: ['列表顶部的即时过滤', '服务端搜索用回车提交（onCommit）', '占位写搜什么（「搜索会话」）'],
  donts: ['在搜索框里放筛选条件（用筛选芯片）', '每输入一个字就请求服务端'],
  related: ['text-field', 'filter'],
  en: {
    title: 'SearchField',
    summary: 'A magnifier, an input, and a clear button once there’s text. With only onChange it filters instantly; with onCommit it submits (on Return and on clear, for server-side search). For a search across a choice of fields, see KeywordSearch in the FilterBar family.',
    examples: {
      SearchFieldUsage: { title: 'Usage' },
      SearchFieldCommit: { title: 'Submit on commit', description: 'onCommit fires on Return, on pressing clear and on deleting all text, with the value trimmed; suited to searches that hit the server.', touch: 'onCommit fires when you tap the keyboard’s search key, tap clear or delete everything, with surrounding spaces trimmed; suited to server-side search.' },
      SearchFieldSizes: { title: 'Sizes', description: 'xs 24 / sm 28 (default) / md 32 / lg 36, the same scale as TextField; use md when it stands alone as a bar (a find bar).', touch: 'Touch defaults are xs 28 / sm 36 / md 44 / lg 50. The radius and padding match the corresponding text field. The hit area extends to at least 44 pt.' },
      SearchFieldFilled: { title: 'Borderless (column top)', description: 'variant="filled" is a borderless light well for the top of a sidebar-like list column, such as the conversation list (the sidebar search in macOS Messages and Mail); toolbars and forms keep the default outline. Both show the focus ring when focused.' },
      SearchFieldStates: { title: 'Error, read-only and disabled', description: 'Inside a Field the label is the accessible name and error says how to fix it. An error turns the border red. Read-only has no box or clear button, and its text can still be selected and copied. Disabled fades to 40% and leaves the Tab order, with the reason next to it.' },
      SearchFieldTable: { title: 'All states', description: 'Two looks, each as placeholder, filled in, error, disabled and read-only, in 4 sizes. Click in to see focus. On phones there is only the gray fill.' },
      SearchFieldArrow: { title: 'Hand ↓ to a list', description: 'onArrowDown runs when ↓ is pressed in the field, to move focus to the results below; without it, ↓ is left alone.' },
      SearchFieldKeyword: { title: 'Search by field', description: 'KeywordSearch combines several text fields into one box, with a switcher on the left for the field to search; it hands over the full filter values on Return and on clear.', touch: 'KeywordSearch merges several text fields into one box with a field switcher on the left; it hands over the full filter value when you tap the keyboard’s search key or clear it.' },
    },
    keyboard: ['Submit (onCommit; onSubmit takes it when given)', 'Clear when there’s text; blur when empty', 'Calls onArrowDown when given'],
    a11y: [
      'The screen reader name defaults to “Search”, or to the label of the Field around it; the placeholder doesn’t count as a name. When a page has several search fields, tell them apart with accessibilityLabel.',
      'The clear button’s screen reader name is “Clear”. After clearing, focus goes back to the input so people can keep typing.',
    ],
    dos: ['Instant filtering at the top of a list', 'Submit server-side searches on Return (onCommit)', 'Say what is searched in the placeholder (“Search chats”)'],
    donts: ['Put filter conditions in the search field (use filter chips)', 'Hit the server on every keystroke'],
  },
}
