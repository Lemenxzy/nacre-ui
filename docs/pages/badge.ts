import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'badge',
  title: '徽标 Badge',
  summary: '未读与待处理的计数：0 不显示，超过 99 显示 99+；也能换成一个圆点，只说有没有，不说几件。只要格式化后的文字（窗口标题、Dock 角标）用 formatBadge(count)。',
  status: 'stable',
  components: ['Badge'],
  usage: { fn: 'BadgeUsage', title: '用法' },
  examples: [
    { fn: 'BadgeCounts', title: '计数', description: '18 高的淡底胶囊；0 整个不渲染，超过 99 显示 99+。挂载时已有数不播入场，之后从 0 变成有数才淡入，归零时缩小淡出。' },
    { fn: 'BadgeTones', title: '外观与色调', description: '从左到右是 soft（默认）、solid、plain。brand 给未读，neutral 给不催人的条数，destructive 只给出错和失败。plain 只有灰色数字。' },
    { fn: 'BadgeRing', title: '叠在图标角上', description: 'variant="overlay" 在图标右上角显示 8pt 圆点，外面隔一圈和图标所在的面同色的底。桌面收起的侧栏里，导航项和通知铃铛自动用 6pt 圆点，避开图标轮廓。读屏优先读 accessibilityLabel，没给就读条数。' },
    { fn: 'BadgeLabel', title: '读屏说法', description: 'accessibilityLabel 给读屏念完整的一句（「3 条待处理留言」）；不给就只念数字。' },
    { fn: 'BadgeDot', title: '圆点', description: 'variant="dot" 是 8pt 实心点，只说「这里有事」不说几件；size="xs" 是 6pt，放在录音、通话这类状态文字旁边。brand（默认）是有新内容没看，destructive 是有问题要处理，success 是正在进行。色弱的人分不出颜色，两种点会同时出现时，旁边要写字。显隐由调用方控制。坐席在线与小休用 PresenceDot。' },
  ],
  a11y: [
    '默认读数字；在侧栏、标签页里用 accessibilityLabel 写成完整说法（「12 条未读消息」）。',
    '计数为 0 时不在读屏树里。',
    '圆点单独出现时给 accessibilityLabel（「未读」）；旁边已经写着同样的字就不给，读屏只读一次。',
  ],
  dos: ['0 不显示，超过 99 显示 99+', '未读与待处理用同一种徽标', '读屏名写全', '行里只需要「有没有」时用 variant="dot"', '两种颜色的点同屏出现时，旁边写字'],
  donts: ['放非数字内容（用 Tag）', '只想提示「有新结果」时放数字（用 IconButton 的 dot）', '用圆点表示坐席在线、忙碌（用 PresenceDot）', '自己写 w-2 h-2 rounded-full 的圆点'],
  related: ['icon-button', 'tag', 'sidebar', 'presence'],
  en: {
    title: 'Badge',
    summary: 'A count of unread and pending items: 0 shows nothing, and anything over 99 shows 99+. It can also be a single dot that says whether there is something, not how many. When you only need the formatted text (window title, Dock badge), use formatBadge(count).',
    examples: {
      BadgeUsage: { title: 'Usage' },
      BadgeCounts: { title: 'Counts', description: 'A soft-filled capsule 18 high; 0 renders nothing at all, and over 99 shows 99+. A count present at mount plays no entrance; after that it fades in when going from 0 to a count, and shrinks and fades out when it returns to zero.' },
      BadgeTones: { title: 'Looks and tones', description: 'From left to right: soft (the default), solid and plain. brand is for unread items, neutral for counts that aren’t urgent, and destructive only for errors and failures. plain is just a gray number.' },
      BadgeRing: { title: 'On an icon corner', description: 'variant="overlay" shows an 8pt dot at the icon’s top right with a gap around it in the color of the surface under the icon. In the collapsed desktop sidebar, items and the notification bell switch to a 6pt dot clear of the icon. Screen readers read accessibilityLabel or, if it’s missing, the count.' },
      BadgeLabel: { title: 'Screen reader wording', description: 'accessibilityLabel gives screen readers a full phrase (“3 pending messages”); without it, only the number is read.' },
      BadgeDot: { title: 'Dot', description: 'variant="dot" is an 8pt solid dot that says “something is here” without saying how many; size="xs" is 6pt, for a dot next to status text such as recording or an active call. brand (the default) means new content not yet seen, destructive a problem to handle, and success something in progress. Color alone isn’t enough: when two kinds of dot can appear together, write the meaning next to them. The caller decides when to show the dot. Use PresenceDot for agent availability.' },
    },
    a11y: [
      'Reads the number by default; in the sidebar and tabs, use accessibilityLabel for the full phrase (“12 unread messages”).',
      'A count of 0 is not in the screen reader tree.',
      'Give a standalone dot an accessibilityLabel (“Unread”). Leave it unnamed next to the same text, so it is read once.',
    ],
    dos: ['Show nothing for 0, and 99+ above 99', 'Use the same badge for unread and pending', 'Spell it out for screen readers', 'Use variant="dot" when a row only needs “there is something”', 'Write the meaning next to dots of different colors'],
    donts: ['Put non-numeric content in it (use Tag)', 'Show a number when you only mean “there’s something new” (use IconButton’s dot)', 'Use a dot for agent availability (use PresenceDot)', 'Hand-write a w-2 h-2 rounded-full dot'],
  },
}
