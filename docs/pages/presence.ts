import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'presence',
  title: '在线状态',
  summary: '坐席的在线 / 小休 / 离线：PresenceDot 是 8pt 圆点（可叠在头像上），Pill 是圆点 + 文字的胶囊；不带状态的 Pill 是纯文字的分组、技能标签。',
  status: 'stable',
  components: ['PresenceDot', 'Pill'],
  usage: { fn: 'PresenceUsage', title: '用法' },
  examples: [
    { fn: 'PresenceDots', title: '圆点', description: 'online / break / offline / neutral / error 五种；离线是空心圈，不只靠颜色区分；error 是在线但接不到分配（未接后的暂停派单），红实点，不要拿离线的空心圈代替。旁边已经写着同样的字，圆点就不给读屏名。' },
    { fn: 'PresencePills', title: '胶囊', description: 'Pill 有 kind 时是状态圆点 + 文字；不给 kind 是纯文字胶囊，放坐席的分组与技能。文字超过 160 截断，悬停看全文。' },
    { fn: 'PresenceInverse', title: '反色表面', description: 'Pill 放在主色实底上时用 surface="inverse"，只描 1pt 边、不铺底，字用该表面的前景色。' },
    { fn: 'PresenceOnAvatar', title: '叠在头像上', description: 'variant="overlay" 让圆点放大到 12，外面隔一圈和它所在的面同色的底，作为 Avatar 的 badge 叠在右下角；24 及以下的头像加 size="sm"，点是 8。Card、对话框、菜单、图标栏这些面自己报颜色，放在 ListRow 里时行悬停、选中也跟着变；应用自己画的底用 SurfaceToneContext 报；图标栏自己的底色会变时，用 ChromeFillContext 给那一圈的样式。' },
  ],
  a11y: [
    'PresenceDot 单独出现、叠在头像上时给 accessibilityLabel（「在线」）；旁边已经写着同样的字就不给，圆点不进读屏树，免得念两遍。',
    'Pill 读它的文字，状态圆点不单独念。',
  ],
  dos: ['颜色之外圆点形状也区分（离线是空心）', '叠在头像上时用 variant="overlay"', '人、技能、分组用 Pill'],
  donts: ['用来表示业务状态（用 Tag）', '没有文字、也不给读屏名的孤立圆点'],
  related: ['avatar', 'tag'],
  en: {
    title: 'Presence',
    summary: 'An agent’s Online / Break / Offline status: PresenceDot is an 8pt dot (it can sit on an avatar), and Pill is a capsule with a dot and text; a Pill without a status is a plain-text group or skill tag.',
    examples: {
      PresenceUsage: { title: 'Usage' },
      PresenceDots: { title: 'Dots', description: 'Five kinds: online / break / offline / neutral / error; offline is a hollow ring, so color isn’t the only cue; error means signed in but not receiving routed work (dispatch paused after a missed call), a solid red dot, not the hollow offline ring. When the same text is already next to it, leave the dot unnamed.' },
      PresencePills: { title: 'Pills', description: 'With kind, a Pill is a status dot plus text; without kind, it’s a plain-text capsule for an agent’s groups and skills. Text longer than 160 truncates; hover to read all of it.' },
      PresenceInverse: { title: 'Inverse surface', description: 'On a solid primary surface, use surface="inverse": a 1pt edge with no fill, and text in that surface’s foreground color.' },
      PresenceOnAvatar: { title: 'On an avatar', description: 'variant="overlay" enlarges the dot to 12 (8 with size="sm", for avatars of 24 or less) and puts a gap around it in the color of the surface it sits on, so it reads as the Avatar’s badge at the bottom right. Card, dialogs, menus and the icon rail report their own color, and inside a ListRow the gap follows the row when it is hovered or selected; report a surface you draw yourself with SurfaceToneContext, and give the gap its own style with ChromeFillContext when the rail’s color changes.' },
    },
    a11y: [
      'Give a PresenceDot an accessibilityLabel (“Online”) when it stands alone or sits on an avatar. When the same text is next to it, leave it unnamed: it stays out of the screen reader tree and nothing is read twice.',
      'A Pill reads its text; the status dot isn’t read separately.',
    ],
    dos: ['Distinguish dots by shape as well as color (offline is hollow)', 'Use variant="overlay" when it sits on an avatar', 'Use Pill for people, skills and groups'],
    donts: ['Use it for business status (use Tag)', 'Leave a standalone dot with neither text nor a name'],
  },
}
