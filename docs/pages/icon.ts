import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'icon',
  title: '图标 Icon',
  summary: '线性图标，五档尺寸（12 / 14 / 16 / 18 / 20，默认 16）；颜色传 token 名。可用的名字是 ICONS 的键（IconName）。出错、警告、成功、说明这类状态用 StatusIcon，图标加一句话用 StatusText，不自己挑图标。行首的类型徽记用 IconBadge；图标钮用 IconButton，它要求写名字。',
  status: 'stable',
  components: ['Icon', 'StatusIcon', 'StatusText', 'IconBadge'],
  usage: { fn: 'IconUsage', title: '用法', description: '图标配文字时是装饰，不给 accessibilityLabel，读屏只读文字。' },
  examples: [
    { fn: 'IconBadges', title: '类型徽记', description: '通知、转接和客户资质行分别用 32、24、36pt 徽记。按语气配底色与图标色，小号圆底也可传自定义图标。只有徽记单独传意时才给 label。' },
    { fn: 'IconSizes', title: '尺寸', description: '只用 12 / 14 / 16 / 18 / 20。行内配 small 字用 14，正文配 16。' },
    { fn: 'IconColors', title: '颜色', description: 'color 传 theme.json 的颜色 token 名（SVG 用 tintColor 着色，text-* 类管不到）。' },
    { fn: 'IconStatus', title: '状态图标', description: 'StatusIcon 按 tone 给图形和颜色：警告是三角，出错是圆圈感叹号，成功是圆圈勾，说明是圆圈 i，只看轮廓也分得开。大小跟旁边的字：12 号字配 14，13 号字配 16，16 号标题配 20。旁边的字也染了状态色时给 beside="toned"，图标和字同色。' },
    { fn: 'IconStatusText', title: '图标加一句状态', description: 'StatusText 跟在字段、列表行或消息旁边；放不下时折行，图标留在首行。带底色、带操作的说明用 Alert。操作之后才出现的结果给 announce，读屏会念。' },
    { fn: 'IconCatalog', title: '图标全集', description: 'ICONS 里所有可用的名字，写在图标下面。敏感、受保护的内容用 shield，没有权限或已锁定用 lock；知识库、文档集用 book，单篇文件用 file。', wide: true },
  ],
  a11y: [
    '默认不进读屏树（装饰）；图标单独表达含义时传 accessibilityLabel，它才会被读出。StatusIcon 用 label，旁边有文字就不给。',
    '可点的图标不要用 Icon 自己包按钮，用 IconButton（label 必填，自动作为提示）。',
  ],
  dos: ['尺寸只用 12 / 14 / 16 / 18 / 20', '状态图标用 StatusIcon，只放在要一眼扫到的地方', '颜色写 token 名（muted-foreground、warning…）'],
  donts: ['在对话框标题前、字段报错和加载失败行里放状态图标', '用图标代替文字表达唯一含义', '图标染品牌色当装饰', '用 class 的 text-* 给图标上色（不生效）'],
  related: ['icon-button', 'button'],
  en: {
    title: 'Icon',
    summary: 'Line icons in five sizes (12 / 14 / 16 / 18 / 20, 16 by default); pass a token name for the color. Valid names are the keys of ICONS (IconName). For states such as error, warning, success and info use StatusIcon, or StatusText for an icon with one line of text, rather than picking an icon yourself. Use IconBadge for leading type indicators. For icon buttons use IconButton, which requires a name.',
    examples: {
      IconBadges: { title: 'Type badges', description: 'Use 32pt badges for notifications, 24pt for transfer targets, and 36pt for qualifications. The small round version also accepts a custom icon renderer. Supply a label when the badge conveys meaning on its own.' },
      IconUsage: { title: 'Usage', description: 'An icon next to text is decorative: give it no accessibilityLabel, and screen readers read only the text.' },
      IconSizes: { title: 'Sizes', description: 'Use only 12 / 14 / 16 / 18 / 20. Use 14 inline with small text and 16 with body text.' },
      IconColors: { title: 'Colors', description: 'color takes a color token name from theme.json (SVGs are colored with tintColor, which text-* classes don’t reach).' },
      IconStatus: { title: 'Status icons', description: 'StatusIcon picks the shape and color from tone: a triangle for warning, an exclamation mark in a circle for error, a check in a circle for success and an i in a circle for info, so the outline alone tells them apart. Size it to the text beside it: 14 with 12pt text, 16 with 13pt, 20 with a 16pt title. When that text is tinted too, pass beside="toned" so both share one color.' },
      IconStatusText: { title: 'Icon with one line of status', description: 'StatusText sits next to a field, a row or a message. When it wraps, the icon stays on the first line. For a note with a fill or actions use Alert. For a result that appears after an action, pass announce so screen readers say it.' },
      IconCatalog: { title: 'All icons', description: 'Every name available in ICONS, written under its icon. Use shield for sensitive or protected content and lock for no access or locked items; book for a knowledge base or a set of documents and file for a single file.' },
    },
    a11y: [
      'Not in the accessibility tree by default (decorative); pass accessibilityLabel only when the icon carries meaning on its own, and then it is read. StatusIcon takes label for this; leave it out when text says the same.',
      'Don’t wrap Icon in a button to make it clickable; use IconButton (label required, also used as the tooltip).',
    ],
    dos: ['Use only 12 / 14 / 16 / 18 / 20', 'Use StatusIcon for states, only where the eye has to find them', 'Write colors as token names (muted-foreground, warning…)'],
    donts: ['Put a status icon before a dialog title, in a field error or in a retry row', 'Rely on an icon alone to carry a meaning instead of text', 'Tint icons with the brand color as decoration', 'Color icons with text-* classes (it has no effect)'],
  },
}
