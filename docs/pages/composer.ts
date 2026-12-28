import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'composer',
  title: '消息输入区',
  summary: 'ComposerFrame 是会话输入区的外框。自带编辑器时把编辑器放在 children，引用和附件放在 header，工具栏与发送放在 footer（orientation="vertical" 上下排）；不传 children 时用内置的受控多行输入、引用标签、发送和停止按钮。',
  status: 'experimental',
  components: ['ComposerFrame'],
  usage: { fn: 'ComposerEditorUsage', title: '自带编辑器', description: '示例把编辑器焦点传给 focused，在工具栏上提供引用、发送两个操作。点引用条的关闭按钮取消引用，按 Return 或点发送提交。', touch: '这里演示如何把编辑器和发送按钮放进外框。点关闭按钮取消引用，点发送提交。' },
  examples: [
    { fn: 'ComposerUsage', title: '内置输入与引用标签', description: '传 value 和 onChange 控制输入，chips 和 onRemoveChip 控制引用。多行输入最高默认 108pt，超过后可以滚动。键盘提交走 onSubmit，发送按钮走 onSend，示例共用一个发送函数。', touch: '点引用标签的关闭按钮移除引用，点发送提交。canSend 控制发送按钮。' },
    { fn: 'ComposerStreaming', title: '停止生成', description: 'streaming 为 true 且提供 onStop 时，行尾显示停止按钮。点停止后恢复发送按钮。' },
    { fn: 'ComposerDisabled', title: '会话结束后重新发起', description: 'disabled 禁用内置输入、引用删除与发送。应用放在 footer 里的「发起会话」仍可点，操作后恢复输入，焦点直接进输入框，外框的高不变。' },
    { fn: 'ComposerInvalid', title: '出错', description: '超出字数、发送失败时传 invalid，描边换红色；放进 Field，用它的 error 写一句怎么改，标签也就是读屏名。' },
    { fn: 'ComposerTable', states: true, wide: true, title: '全部状态', description: '横排、竖排 × 占位、有字、多行、生成中、出错、只读、禁用。只读能选能复制，没有描边；焦点点进去看。' },
  ],
  keyboard: [
    { keys: 'Return', action: '在内置输入中触发 onSubmit。自带的编辑器负责处理自己的提交键。' },
    { keys: 'Shift+Return', action: '在内置多行输入中换行。' },
    { keys: 'Tab', action: '依次访问可用的引用操作、编辑器和按钮。' },
  ],
  a11y: ['内置输入的读屏名用 accessibilityLabel 给，放在 Field 里时读它的标签；占位字不算名字，两样都没有时开发环境会在控制台提醒。内置发送、停止和引用删除按钮各有可本地化的名称。', '自带编辑器时，给编辑器和工具栏按钮提供名称，按会话状态控制它们是否可用。', '用键盘发送、停止、删掉最后一枚引用以后，焦点回到输入框；还有别的引用时，落到顶上来的那枚。自带编辑器时由页面接：header 里的引用条传 returnFocus。', '「停止」不认双击的第二下：双击「发送」只发送，不会马上停掉。'],
  dos: ['将草稿、发送条件和提交逻辑放在调用方。', '在 header 中使用 ChatReplyReference 显示引用。', '需要为窄窗口腾出空间时，用 onFooterWidth 决定是否显示发送提示。'],
  donts: ['仅凭 disabled 的外观阻止自带编辑器或按钮发送。'],
  related: ['chat-message', 'chat-reply', 'text-field'],
  en: {
    title: 'Message composer',
    summary: 'ComposerFrame is the frame of a conversation composer. With your own editor, pass it as children, quotes and attachments in header, and tools and Send in footer (orientation="vertical"). Without children it provides a controlled multiline input with reference chips, Send and Stop.',
    examples: {
      ComposerEditorUsage: { title: 'Custom editor', description: 'The example passes the editor’s focus state to focused and puts Quote and Send in the footer. Dismiss the reference to cancel the quote. Press Return or Send to submit.', touch: 'This example places an editor and a Send button inside the frame. Dismiss the reference to cancel the quote, or tap Send to submit.' },
      ComposerUsage: { title: 'Built-in input and reference chips', description: 'Pass value and onChange to control the input, and chips and onRemoveChip to manage references. The input grows to 108 pt by default, then scrolls. Keyboard submission calls onSubmit and the Send button calls onSend. The example uses the same handler for both.', touch: 'Tap a chip’s remove button to dismiss the reference. Tap Send to submit. canSend controls the Send button.' },
      ComposerStreaming: { title: 'Stop generation', description: 'With streaming set to true and onStop supplied, a Stop button appears at the end of the row. Stopping restores Send.' },
      ComposerDisabled: { title: 'Restart an ended conversation', description: 'The disabled state disables the built-in input, chip removal and Send. The Start conversation button supplied in footer stays available and restores editing; focus moves straight into the input and the frame keeps its height.' },
      ComposerInvalid: { title: 'Error', description: 'Pass invalid when the text is too long or sending failed: the border turns red. Inside a Field, its error says how to fix it and its label is the accessible name.' },
      ComposerTable: { title: 'All states', description: 'Horizontal and vertical, each as placeholder, filled, several lines, streaming, error, read-only and disabled. Read-only text can be selected and copied and has no border; click in to see focus.' },
    },
    keyboard: ['Call onSubmit in the built-in editor. Custom editors handle their own submit key.', 'Insert a line break in the built-in multiline input.', 'Move between available reference actions, the editor and its buttons.'],
    a11y: ['Name the built-in input with accessibilityLabel, or let it read the label of the Field around it; the placeholder doesn’t count as a name, and development builds warn in the console when both are missing. Send, Stop and chip removal each have a localized accessible name.', 'With your own editor, provide names for the editor and toolbar controls, and set their availability according to conversation state.', 'After Send, Stop or removing the last reference from the keyboard, focus goes back to the input; while other references remain, it moves to the one that takes the place. With your own editor the page does this: pass returnFocus to the reply bar in header.', 'Stop ignores the second click of a double-click, so double-clicking Send sends without stopping right away.'],
    dos: ['Keep drafts, submission rules and sending in the caller.', 'Use ChatReplyReference in the header to display a quoted message.', 'Use onFooterWidth to decide when to hide a keyboard hint in a narrow window.'],
    donts: ['Rely on the disabled appearance to block a custom editor or button from sending.'],
  },
}
