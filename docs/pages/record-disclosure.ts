import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'record-disclosure',
  title: '记录条 RecordDisclosure',
  summary: '记录列表里可展开的一条（通话、留言、会话、工单）：不套卡，条与条之间一条发丝线；头部是主行 + 行尾状态 + 箭头，可选元信息行与摘要行，内容第一次展开才挂载。',
  status: 'experimental',
  components: ['RecordDisclosure', 'joinRecordParts'],
  usage: { fn: 'RecordDisclosureUsage', title: '用法', description: '主行 title 和元信息 meta 都传片段数组，组件在中间画分隔圆点；joinRecordParts 只用来拼 accessibilityLabel（读屏念不出圆点，用当前语言的逗号隔开）。状态放 status（Tag dot），一次只展开一条。' },
  examples: [
    { fn: 'RecordDisclosurePending', title: '等数据再展开', description: 'loading：展开后详情还没到时保持收起，箭头换成加载图标，到了再一次展开到位，不先撑骨架再跳。' },
  ],
  keyboard: [{ keys: 'Space / Return', action: '切换展开收起' }],
  a11y: ['头部 role 是 button，展开态读作 expanded / collapsed。', '行内内容多时给 accessibilityLabel 一个简短的读屏名（时间、类型、状态）。'],
  dos: ['同一列表里的记录都用它，一次只展开一条', '主行写时间、类型、渠道，元信息写时长、客服', '展开内容要取数时传 loading'],
  donts: ['再套一层卡片', '主行里放彩色标签（用状态 lane 放一个 dot）', '展开内容不限高地放长列表（用 ScrollArea 限高）'],
  related: ['disclosure', 'divider'],
  en: {
    title: 'RecordDisclosure',
    summary: 'One expandable item in a record list (calls, voicemails, chats, tickets): no card, a hairline between items; the head is a main line + a trailing status + a chevron, with an optional meta line and summary line, and the content mounts on first expand.',
    examples: {
      RecordDisclosureUsage: { title: 'Usage', description: 'Pass title and meta as arrays of parts; the component draws separator dots between them. joinRecordParts is only for building accessibilityLabel, joined with the locale’s comma since dots can’t be read out. Put the status in status (Tag dot) and expand one item at a time.' },
      RecordDisclosurePending: { title: 'Wait for data', description: 'loading: while the details are on their way the item stays closed and the chevron turns into a loader, then it opens at full height in one go instead of growing a skeleton first.' },
    },
    keyboard: ['Toggle expanded and collapsed'],
    a11y: ['The head’s role is button, and the state reads as expanded / collapsed.', 'When the row holds a lot, give accessibilityLabel a short name (time, type, status).'],
    dos: ['Use it for every record in one list, expanding one at a time', 'Write time, type and channel on the main line and duration and agent on the meta line', 'Pass loading when the content has to load'],
    donts: ['Wrap it in another card', 'Put colored tags on the main line (use one dot in the status lane)', 'Put long lists in the content without a max height (use ScrollArea)'],
  },
}
