import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'separator-dot',
  title: '分隔圆点 SeparatedText',
  summary:
    '把几段文字（人、时间、状态）连成一行，段与段之间画一个实心小圆点。圆点是组件库绘制的矢量图形，不用中点字符：字符的高低、粗细、两侧留白随字体和语言变，圆点在每种语言里都一样。',
  status: 'experimental',
  components: ['SeparatedText', 'SeparatorDot'],
  usage: {
    fn: 'SeparatedTextUsage',
    title: '用法',
    description:
      'parts 传各段，空串、null、undefined、false 自动跳过。class 照抄原来那个 Text 的类（字号、颜色、截断），整段仍是一个 Text：放在原来的位置，基线、截断都不变。圆点用装饰色 text-tertiary，直径按字号推出（12–14 号字 3pt，16 号 4pt，20 号 5pt），两侧各留 4。',
  },
  examples: [
    { fn: 'SeparatedTextSizes', title: '跟随字号', description: '圆点放在 Text 里是行内元素，中心落在数字、汉字的中线；直径从 class 里的字阶类推出，也可以用 textSize 指定。' },
    {
      fn: 'SeparatedTextTruncate',
      title: '截断与折行',
      description:
        'truncate 时整串从末尾截断，和原来一个 Text 一样；截断的是用户数据时用 tooltip 给全文（纯文字处用 joinText 连）。会折行时圆点留在上一行末尾，不落到下一行行首。',
    },
    { fn: 'SeparatedTextLeading', title: '接在元素后面', description: 'leading 在第一段前也画一个圆点，用于这行字接在徽记、可点的号码后面；圆点左侧不留白，由所在行的 gap 给（gap-1 时两侧都是 4）。' },
    {
      fn: 'SeparatedTextParts',
      title: '段里放元素',
      description: '段可以是嵌套的 Text 片段（换颜色）或行内元素，这时读屏名由调用方给。直接在自己的 Text 里放 SeparatorDot 也行，color="inherit" 让圆点跟随文字颜色。',
    },
    {
      fn: 'SeparatedTextProps',
      title: '组件属性收分段',
      description:
        'PaneHeader、DrawerHeader 的 title / detail，PageIntro 的 detail，MediaViewer 的 subtitle，SidebarAccount 的 status，GrowMenuFooter 的 subtitle，RecordDisclosure 的 meta，TouchGroup 的 title 收字符串或分段数组（PartedText），数组按分隔圆点画。',
    },
  ],
  a11y: [
    '圆点是装饰，不进读屏树。',
    '各段都是文字时，读屏名是各段用当前语言的逗号类标点连起来（中文「，」、英文「, 」、日文「、」）；段里有元素时传 accessibilityLabel。',
    '画不了圆点的地方（系统通知、原生菜单、窗口标题、悬停提示、读屏名、复制与导出的文字）用 joinText 连，不写中点字符。',
  ],
  dos: [
    '元信息行、标题后的补充信息用 SeparatedText',
    '组件属性收 PartedText 时直接传数组',
    '纯文字场景用 joinText',
    '测试里按文字断言用 nacre-ui/testing 的 separatedTextContent 拼整串',
  ],
  donts: [
    '用中点字符（U+00B7）或其他点状字符拼分隔',
    '在 flex 行里把 SeparatorDot 直接当子项摆、自己包 Text 或写负边距；放进 Text 里，确实要横排时给 rowGap',
    '为了分隔把一句话拆成多个并排的 Text（截断与基线会各管各的）',
  ],
  related: ['divider', 'pane-header', 'record-disclosure'],
  en: {
    title: 'Separator dot SeparatedText',
    summary:
      'Joins a few pieces of text (person, time, status) into one line with a small filled dot between them. The dot is a vector shape drawn by the library rather than a middle-dot character, whose height, weight and spacing change with the font and the language.',
    examples: {
      SeparatedTextUsage: {
        title: 'Usage',
        description:
          'Pass the pieces as parts; empty strings, null, undefined and false are skipped. Copy the class of the Text it replaces (size, color, truncation): it is still one Text, so its baseline and truncation stay the same. The dot uses the decorative text-tertiary color, its diameter follows the font size (3pt for 12–14, 4pt for 16, 5pt for 20), with 4 on each side.',
      },
      SeparatedTextSizes: { title: 'Follows the font size', description: 'Inside a Text the dot is inline and centered on the midline of digits and CJK characters; its diameter comes from the type-scale class in class, or from textSize.' },
      SeparatedTextTruncate: {
        title: 'Truncation and wrapping',
        description:
          'With truncate the whole line is cut at the end, as a single Text would be; when user data is cut, give the full text as a tooltip (joined with joinText). When it wraps, a dot stays at the end of the line and never starts the next one.',
      },
      SeparatedTextLeading: { title: 'After another element', description: 'leading draws a dot before the first piece too, for text that follows a badge or a pressable number; the space left of it comes from the row’s gap (both sides are 4 with gap-1).' },
      SeparatedTextParts: {
        title: 'Elements as pieces',
        description: 'A piece can be a nested Text span (another color) or an inline element; pass accessibilityLabel then. You can also put a SeparatorDot in your own Text; color="inherit" gives it the text color.',
      },
      SeparatedTextProps: {
        title: 'Props that take pieces',
        description:
          'PaneHeader and DrawerHeader title / detail, PageIntro detail, MediaViewer subtitle, SidebarAccount status, GrowMenuFooter subtitle, RecordDisclosure meta and TouchGroup title take a string or an array of pieces (PartedText), drawn with separator dots.',
      },
    },
    a11y: [
      'The dot is decorative and not in the screen reader tree.',
      'When every piece is text, the accessible name joins them with the locale’s list punctuation (Chinese “，”, English “, ”, Japanese “、”); pass accessibilityLabel when a piece is an element.',
      'Where a dot can’t be drawn (system notifications, native menus, window titles, tooltips, accessible names, copied or exported text), join with joinText instead of a middle-dot character.',
    ],
    dos: ['Use SeparatedText for metadata lines and the details after a title', 'Pass an array to props that take PartedText', 'Use joinText for plain text', 'In tests, build the expected text with separatedTextContent from nacre-ui/testing'],
    donts: [
      'Join pieces with a middle-dot character (U+00B7) or another dot-like character',
      'Put a SeparatorDot straight into a flex row, wrap it in your own Text or offset it with negative margins; put it inside a Text, or pass rowGap when it has to sit in a row',
      'Split one line into side-by-side Texts just to separate it (truncation and baselines would each go their own way)',
    ],
  },
}
