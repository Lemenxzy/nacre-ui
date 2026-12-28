import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'inline-action',
  title: '行内动作 InlineAction',
  summary: '行内操作用 InlineAction；指向地址的文字用 InlineLink。两种都没有底，悬停和按下只变字。',
  status: 'experimental',
  components: ['InlineAction', 'InlineLink', 'LinkedText'],
  usage: { fn: 'InlineActionUsage', title: '用法', description: '包任意行内内容，字号和排版由调用处决定，字色用 tone 选。悬停加下划线，按下换一档字色。里面的文字不要再写颜色类，自己写了颜色的字按下时不会跟着变。' },
  examples: [
    { fn: 'InlineLinkUsage', title: '段落里的链接', description: '有链接的段落用 LinkedText，里面写文字和 InlineLink；长链接跟着段落折行，显示的字可以比完整地址短。每个链接停一次 Tab，选中的铺主色底，回车打开。排版参照 Radix Themes Link：https://www.radix-ui.com/themes/docs/components/link' },
    { fn: 'InlineLinkTones', title: '单独成行的链接', description: '默认是品牌链接色；次要资料用 tone="neutral"；主色实底上用 surface="inverse"。单独成行的链接能用 Tab 停到。' },
    { fn: 'InlineActionTones', states: true, title: '三种字色', description: 'neutral 是正文色，quiet 是次要色，brand 是品牌链接色，各摆平常和禁用。悬停、按下和焦点把指针放上去、按住、按 Tab 看。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦入口；段落里的链接一个停一次' },
    { keys: 'Space / Return', action: '触发动作；链接用 Return 打开' },
  ],
  a11y: [
    'InlineAction 默认读里面的字；要补充说明时给 accessibilityLabel，它要包含看得见的字。',
    'InlineLink 报 link 角色，读看得见的字，不读地址。',
    '用键盘按完 InlineAction，它自己变灰时焦点先留着，走开以后才停不回来；它自己收走时给 returnFocus，写焦点交给谁。',
  ],
  dos: ['不悬停也要看得出能点：加下划线、图标，或者用链接色', '不能用时在旁边写原因'],
  donts: ['嵌套可点控件', '给里面的文字写颜色类'],
  en: {
    title: 'InlineAction',
    summary: 'Use InlineAction for commands and InlineLink for destinations. Neither has a fill: hover and press only change the text.',
    examples: {
      InlineActionTones: { title: 'Three tones', description: 'neutral is body text, quiet is secondary text and brand is the link color, each at rest and disabled. For hover, press and focus, point at one, hold it, or press Tab.' },
      InlineActionUsage: { title: 'Usage', description: 'Wrap any inline content. The caller sets the type size and layout, and tone sets the color. Hovering underlines the text and pressing shifts its color. Don’t put a color class on the text inside: text with its own color doesn’t change on press.' },
      InlineLinkUsage: { title: 'Link in a paragraph', description: 'Write a paragraph that has links with LinkedText, mixing text and InlineLink. Long links wrap with the paragraph, and the label may be shorter than the address. Each link is a Tab stop. The chosen one gets the primary fill, and Return opens it. The layout follows Radix Themes Link: https://www.radix-ui.com/themes/docs/components/link' },
      InlineLinkTones: { title: 'Link on its own line', description: 'The default is the brand link color. Use tone="neutral" for secondary details and surface="inverse" on a solid primary surface. A link on its own line is a Tab stop.' },
    },
    keyboard: ['Focus the entry. Each link in a paragraph is its own stop', 'Activate. Return opens a link'],
    a11y: [
      'InlineAction reads the text inside it. Add an accessibilityLabel when it needs more context; it must contain the visible text.',
      'InlineLink has a link role and is named by its visible text, not its address.',
      'If a keyboard press turns an InlineAction off, it keeps focus until you leave it. If the press removes it, name in returnFocus what takes the focus.',
    ],
    dos: ['Make it look pressable without hovering: an underline, an icon or the link color', 'Say why next to it when it can’t be used'],
    donts: ['Nest interactive controls', 'Put a color class on the text inside'],
  },
}
