import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chat-timeline',
  title: '消息时间线',
  summary: '在消息之间插入日期、未读分界和系统记录，加载历史时保留阅读位置，并提供回到最新消息的入口。应用负责排序、分页、未读快照和滚动。',
  status: 'experimental',
  components: ['ChatDatePill', 'ChatSystemPill', 'ChatUnreadDivider', 'ChatJumpToLatestButton', 'ChatTimelineSkeleton'],
  usage: { wide: true, layout: 'thread', fn: 'ChatTimelineUsage', title: '日期与未读分界', description: '桌面换天时插入 ChatDatePill，两侧细线夹日期。ChatUnreadDivider 在打开会话时的首条未读客户消息前写一行主题色的字，两边各一段 2pt 短线，扫一眼能和日期分开。分隔后的消息传 first 和 afterSeparator，在组首气泡外写组头并沿用分隔后的间距。', touch: '手机与桌面同样只按日期插 ChatDatePill，时刻写在每组的组头里；未读分界仍保留。' },
  examples: [
    { fn: 'ChatTimelineLoading', title: '首屏与历史分页', description: '空列表等待首次加载时显示 ChatTimelineSkeleton 的三条交错气泡，头像、组头、气泡的位置和真实消息一样，数据到了不跳。已有消息时，向上加载让 variant="earlier" 只在列表顶部占一行。首次加载结束且列表仍空时，应用显示空状态。' },
    { fn: 'ChatTimelineNotice', title: '系统记录', description: 'ChatSystemPill 随文字换行，适合通话转写中的工单记录。需要折叠、显示时刻或打开工单的会话事件由应用另行渲染。' },
    { fn: 'ChatTimelineJump', title: '回到最新', description: '在历史位置收到对方消息时，ChatJumpToLatestButton 累加计数。字写在 label，按钮做什么写在 accessibilityLabel。回到底部会清零，再次离开时只有箭头，是一颗 32 的圆钮。如果当前仅加载了某条消息附近的记录，应用先重新加载最新一页再滚到底部。' },
  ],
  keyboard: [{ keys: 'Space / Return', action: '激活已聚焦的回到最新按钮' }],
  a11y: ['日期、未读分界和系统记录均保留可读取的文字。', '有计数时按钮读「3 条新消息，回到底部」，没有计数时读「回到底部」。', '用键盘按了「回到底部」，按钮淡出，焦点交给 returnFocus：最后一条消息，或者输入框。', '加载占位只报一次「加载中…」，灰条不进读屏。'],
  dos: ['按会话所在时区和语言格式化日期', '打开会话时记录未读分界，读完后保留位置', '读者停在历史记录时，通过计数提示对方的新消息'],
  donts: ['为每条消息重复日期', '把先前记录的加载占位盖在已显示的消息上', '把查看历史的读者强制拉回最新的对方消息'],
  related: ['chat-message', 'chat-reply', 'skeleton', 'empty-state'],
  en: {
    title: 'Message timeline',
    summary: 'Separate days, unread messages and system notices, keep history readable during pagination, and let the reader jump to the latest message. The app owns ordering, paging, unread boundaries and scrolling.',
    examples: {
      ChatTimelineUsage: { title: 'Dates and unread boundaries', description: 'On desktop, ChatDatePill places the date between two rules when the day changes. ChatUnreadDivider writes a label in the brand color between two short 2pt lines above the first customer message that was unread when the conversation opened, so it stands apart from a date. Pass first and afterSeparator on the following message to show the group header above the first bubble with separator spacing.', touch: 'Touch devices also separate days with ChatDatePill only and show the time in each group’s header. The unread boundary stays in the thread.' },
      ChatTimelineLoading: { title: 'Initial and earlier pages', description: 'Show the three alternating placeholders from ChatTimelineSkeleton while the empty conversation first loads. Avatars, headers and bubbles sit where the real ones will, so nothing jumps when messages arrive. Use variant="earlier" for a single row above the loaded messages when paging back. If the initial load finishes with no messages, show an empty state.' },
      ChatTimelineNotice: { title: 'System notices', description: 'ChatSystemPill wraps text such as a ticket notice in a call transcript. The workbench renders conversation events separately when they need timestamps, expansion or links to tickets.' },
      ChatTimelineJump: { title: 'Jump to latest', description: 'ChatJumpToLatestButton counts incoming messages while the reader is in history. Write the count in label and what the button does in accessibilityLabel. Returning to the bottom clears the count. Scrolling up again shows just the arrow, a 32pt round button. If only the messages around an anchor are loaded, the workbench reloads the latest page before scrolling.' },
    },
    keyboard: ['Activate the focused jump-to-latest button'],
    a11y: ['Dates, unread boundaries and system notices have readable text.', 'With a count the button reads “3 new messages, Back to latest”. Without one it reads “Back to latest”.', 'After a keyboard press the button fades out and focus moves to returnFocus: the last message, or the input.', 'The placeholder announces “Loading…” once. Its gray bars stay out of the accessibility tree.'],
    dos: ['Format dates for the conversation’s locale and time zone', 'Snapshot unread messages when opening the conversation and keep the boundary after reading', 'Count incoming messages while the reader is in history'],
    donts: ['Repeat the date on every message', 'Cover existing messages with the earlier-page placeholder', 'Pull a reader out of history when another person sends a message'],
  },
}
