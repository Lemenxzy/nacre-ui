import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chat-reply',
  title: '回复引用',
  summary: 'ChatReplyReference 在气泡中展示已发送回复的原文摘要，也可在输入区显示当前引用。应用通过 onPress 决定查看上下文还是定位原消息，通过 onDismiss 取消待发送的引用。',
  status: 'experimental',
  components: ['ChatReplyReference'],
  usage: { wide: true, layout: 'thread', fn: 'ChatReplyUsage', title: '气泡内的引用', description: '把 ChatReplyReference 传给 ChatBubble 的 quote。引文与回复共用气泡底色，2pt 竖线用 color 标识原作者。省略 color 时由 side 选色。桌面端把作者和摘要排在同一行，作者最宽 160，窄的时候先截断摘要。两者使用次级文字色，正文在下方相隔 8pt。按下引文或用键盘激活可定位并短暂高亮原消息。openHint 说明操作，默认读屏名包含作者、摘要和操作。', touch: '作者和摘要各占一行，引文保留至少 44pt 的点按高度。轻点定位原消息，长按消息可打开操作菜单。' },
  examples: [
    { fn: 'ChatReplyKinds', title: '媒体、文件与已撤回引用', description: '通过 leading 放图片、视频缩略图或类型图标，preview 放文件名或摘要。只读引用省略 onPress。原消息撤回后移除缩略图，用撤回说明替换 preview 并设置 disabled，点不了的原因写在 disabledHint。很长的作者和摘要各自截断，悬停看全文。' },
    { fn: 'ChatReplyComposer', title: '输入区的引用条', description: 'variant="composer" 展示作者和单行摘要。点击摘要会定位并短暂高亮原消息，同时保留引用。只有取消按钮才清除引用。', touch: '手机引用条分行显示作者与摘要，可点区域至少 44pt。点摘要定位原消息，点取消清除引用。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '移到可交互的引用、输入区摘要或取消按钮' },
    { keys: 'Space / Return', action: '查看引用，或执行当前聚焦的取消操作' },
  ],
  a11y: ['有 onPress 的引用才报告为按钮，可用 accessibilityLabel 说明动作。', '输入区摘要默认朗读 prefix 和 author。取消按钮使用 dismissLabel。', '用键盘取消引用以后，焦点交给 returnFocus，一般是输入框，可以接着打字。'],
  dos: ['文本引用提供可读的纯文本摘要', '保留引用直到发送或明确取消', '在原消息不可查看时禁用引用'],
  donts: ['在引用块里嵌套可点控件', '只读内容传空的 onPress'],
  related: ['chat-message', 'composer', 'chat-timeline'],
  en: {
    title: 'Reply references',
    summary: 'ChatReplyReference shows the quoted excerpt inside a sent reply or the active quote above the composer. The app handles viewing context or locating the original through onPress and clears the pending quote through onDismiss.',
    examples: {
      ChatReplyUsage: { title: 'A reference inside a bubble', description: 'Pass ChatReplyReference to the quote slot of ChatBubble. A 2pt line marks the original author. Set color explicitly or let side choose the default. On desktop the author and excerpt share one line, 8pt above the reply. The author is at most 160 wide, and the excerpt truncates first when space is short. On touch devices each has a separate line. Click or use the keyboard to locate the original. The default accessible name includes the author, excerpt and openHint.', touch: 'The reference has a minimum tap height of 44pt. Tap to find the original. Long-press the message for actions.' },
      ChatReplyKinds: { title: 'Media, files and recalled messages', description: 'Use leading for a thumbnail or type icon and preview for the filename or excerpt. Omit onPress for read-only content. When the original is recalled, remove the thumbnail, replace preview with a recall notice and set disabled, with the reason in disabledHint. A long author and excerpt truncate separately and show in full on hover.' },
      ChatReplyComposer: { title: 'The composer reference', description: 'variant="composer" shows the author and a single-line excerpt. Pressing the preview locates and briefly highlights the original while keeping the quote. The dismiss button clears it.', touch: 'On touch devices the author and excerpt have their own lines and the press target is at least 44pt tall. Tap the preview to locate the original, or dismiss to clear the quote.' },
    },
    keyboard: ['Move to an interactive reference, composer preview or dismiss button', 'View the reference or activate the focused dismiss button'],
    a11y: ['A reference with onPress is announced as a button. Supply accessibilityLabel to describe its action.', 'The composer preview defaults to prefix and author for its name. The dismiss button uses dismissLabel.', 'After the quote is cancelled from the keyboard, focus moves to returnFocus, usually the input, so people can keep typing.'],
    dos: ['Use a readable plain-text excerpt for a text quote', 'Keep the pending quote until it is sent or dismissed', 'Disable a reference when the original cannot be viewed'],
    donts: ['Nest interactive controls inside a reference', 'Pass an empty onPress to read-only content'],
  },
}
