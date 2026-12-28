import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'description-list',
  title: '描述列表 DescriptionList',
  summary: '只读的 label / value 行：右栏客户资料、工单详情、通话信息、合并预览。标签列定宽灰字，值 12pt 可折行，可带复制钮；空值显示占位。不是表单字段，可编辑的用 Field。',
  status: 'experimental',
  components: ['DescriptionList', 'DescriptionItem', 'CopyButton', 'RevealableValue', 'CopyText'],
  usage: {
    fn: 'DescriptionListUsage',
    title: '用法',
    description: '纯文字的值给 value（空串显示 emptyText，默认 `EMPTY_VALUE`，即淡色的「--」）；给 copyValue 后点整段值就复制：复制图标一直在，悬停铺淡底、图标加深，复制后换成对勾 1.5 秒。标签宽与行距在 DescriptionList 上定一次。',
  },
  examples: [
    { fn: 'RevealableContact', title: '查看、收起与复制脱敏字段', description: '传入当前可显示的 value 和 masked，按眼睛时 onChange 收到想要的新状态。请求中给 loading，查看按钮转圈、再按不重复请求；收起时复制入口随明文撤下。切换放在行菜单里时用 variant="indicator"，眼睛只表示状态。权限、请求与客户切换由应用管理。' },
    { fn: 'RevealableStates', states: true, wide: true, title: '脱敏字段的全部状态', description: '眼睛能点、点值就复制、只表示状态三种，各有脱敏、明文、正在取明文、没有值。脱敏时没有复制入口。' },
    {
      fn: 'DescriptionListRich',
      title: '自定义值、长文与脱敏',
      description: '标签、链接这类值放 children，横排可折行；长文直接折行，标签停在首行。masked 的值不出复制钮（复制脱敏值没意义），读屏名补「已脱敏」；查看明文、拨号这类动作由应用放在 children 里。',
    },
    {
      fn: 'DescriptionListDensity',
      title: '紧凑与单行截断',
      description: 'density="compact" 行高 18、行间 2（默认 default 行高 20、行间 6，文字行与带标签的行一样高），放进预览块、卡片里的几行纯文字；有 Tag 的行用默认，有能点着复制的行时行间也是 6，上下两行的点击区才不叠；英文长标签要么放宽 labelWidth，要么 truncateLabel（单行截断、悬停看全文）。编号、号码这类不该折行的值用 truncate。',
    },
    {
      fn: 'DescriptionListTiles',
      title: '关键事实小块 layout="tiles"',
      description: '右栏头部这类「几个要扫一眼的事实」：两列浅灰小块，标签在上（12 淡灰）、值在下（13 中等字重），同一行的块等高；长值用 span={2} 占满一行。空值照样占一块，显示 emptyText。值单行截断、悬停看全文，复制与 children 同普通行。项多于六个、或要逐行对照时仍用默认的行。',
    },
    {
      fn: 'DescriptionListSpread',
      title: '属性行 layout="spread"',
      description: '分区里的元信息（会话来源、时间、终端）：图标 + 淡灰标签靠左，值（12 中等字重）靠右端，值长时在右侧折行；标签不用定宽。icon 只在这个布局里画，每行一个，帮着扫读。',
    },
    {
      fn: 'CopyTextUsage',
      title: '点文字复制 CopyText',
      description: '编号、ID、单元格里的值：整段是按钮，点文字或复制图标都能复制。图标一直在，悬停淡底、按下深一档，复制后换成对勾 1.5 秒，没复制成会提示。accessibilityLabel 写这个值是什么（「客户 ID」）。内容里还有别的按钮（显示明文的眼睛）时放在 CopyText 外面。',
    },
    { fn: 'CopyButtonUsage', title: '单独的复制钮 CopyButton', description: '编号、表格单元格旁的复制：默认常显，和旁边的按钮用同一档 size；reveal 在桌面悬停或聚焦时显示，手机保持可见。没复制成组件自己会提示，要换一句话时传 onError。', touch: '编号、单元格旁的复制钮在手机上常显，点按复制并提示。' },
    { fn: 'CopyStates', states: true, wide: true, title: '复制的全部状态', description: 'CopyButton 两档和 CopyText，各有平常、没有值、悬停才出现；手机没有悬停，都常显。复制后的对勾按一下看。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到复制钮（reveal 的钮聚焦时显示）' },
    { keys: 'Space / Return', action: '复制，读屏名换成「已复制」' },
  ],
  a11y: [
    '标签与值都是文字，读屏按顺序读；值为空时读 emptyText，没给就读「暂无数据」，不读横线。',
    '能点着复制的行，读屏名默认是「标签 值，复制」（「会话编号 C202611050001，复制」），不用另写。CopyText 单独用时给 accessibilityLabel；一屏有几个 CopyButton 时给 label 写清复制什么（「复制会话编号」）。',
    '复制成功后桌面播报「已复制」，手机弹提示；没复制成两端都弹「复制失败，请再试一次」。',
    'masked 的值读屏名后补「已脱敏」，不靠星号让人猜。',
  ],
  dos: ['右栏、详情、预览里的只读字段用它排', '同一组行用一个 DescriptionList 定标签宽', '英文长标签放宽 labelWidth 或 truncateLabel，并在英文 / 日文下看一眼'],
  donts: ['当表单用（可编辑的用 Field）', '自己写剪贴板与对勾（用 copyValue 或 CopyButton）', '给脱敏值放复制钮'],
  related: ['field', 'timeline', 'tag', 'icon-button'],
  en: {
    title: 'DescriptionList',
    summary: 'Read-only label / value rows: customer profile in the right panel, ticket details, call info, merge previews. Labels sit in a fixed-width gray column, values are 12pt and wrap, and can carry a copy button; empty values show a placeholder. Not a form field: use Field for editable values.',
    examples: {
      RevealableContact: { title: 'Reveal, hide and copy a masked field', description: 'Pass the permitted display value and masked state; onChange receives the state the user wants. While loading the eye spins and ignores further presses, and masking removes the copy action. When the switch lives in a row menu use variant="indicator", which only shows the state. The application owns permissions, requests and customer changes.' },
      RevealableStates: { title: 'All states of a masked field', description: 'An eye button, a value that copies when pressed, and an indicator, each masked, revealed, loading and empty. A masked value has no copy action.' },
      DescriptionListUsage: {
        title: 'Usage',
        description: 'Give plain-text values as value (an empty string shows emptyText, `EMPTY_VALUE` (a faint “--”) by default); copyValue makes the whole value pressable: the copy icon is always there, hovering tints the value and darkens the icon, and a check shows for 1.5 seconds after copying. Set the label width and spacing once on DescriptionList.',
      },
      DescriptionListRich: {
        title: 'Custom values, long text and masking',
        description: 'Put tags, links and the like in children, laid out in a wrapping row; long text wraps and the label stays on the first line. A masked value gets no copy button (copying a masked value is pointless), and its accessible name adds “masked”; actions such as reveal or dial go in children.',
      },
      DescriptionListDensity: {
        title: 'Compact and single-line',
        description: 'density="compact" uses 18pt rows 2pt apart (the default uses 20pt rows 6pt apart, so text rows match rows with tags), for a few plain-text rows in a preview box or card; keep the default for rows with Tags. Rows that copy on press are also 6pt apart here so their press areas don’t overlap. For long English labels widen labelWidth or use truncateLabel (single line, full text on hover). Use truncate for IDs and numbers that shouldn’t wrap.',
      },
      DescriptionListTiles: {
        title: 'Key facts as tiles: layout="tiles"',
        description: 'For a few facts people scan, such as the top of a side panel: two columns of light gray tiles, the label (12pt, muted) above the value (13pt, medium), tiles in a row matching heights; span={2} gives a long value the full row. An empty value keeps its tile and shows emptyText. Values stay on one line with the full text on hover; copying and children work as in rows. With more than six items, or when values are compared row by row, keep the default rows.',
      },
      DescriptionListSpread: {
        title: 'Property rows: layout="spread"',
        description: 'Metadata inside a section (source, times, device): an icon and a muted label on the left, the value (12pt, medium) at the right edge, wrapping on the right when long; labels need no fixed width. icon is drawn only in this layout, one per row, to help scanning.',
      },
      CopyTextUsage: {
        title: 'Click-to-copy text: CopyText',
        description: 'IDs and values in fields or cells: the whole text is a button, so clicking the text or the icon copies. The icon is always there; hover tints the text, pressing tints it deeper, a check shows for 1.5 seconds after copying, and a failed copy says so. Say what the value is with accessibilityLabel (“Customer ID”). Keep other buttons (a reveal eye) outside CopyText.',
      },
      CopyButtonUsage: {
        title: 'Standalone CopyButton',
        description: 'Copy next to an ID or in a table cell. Always visible by default, in the same size as the buttons beside it; reveal shows it on hover or focus on desktop and keeps it visible on phones. A failed copy says so by itself; pass onError to word it differently.',
        touch: 'On phones the copy button beside IDs and cells is always visible; tap to copy with a confirmation.'
      },
      CopyStates: { title: 'All copy states', description: 'CopyButton in both sizes and CopyText, each at rest, without a value and shown on hover; phones have no hover, so all of them stay visible. Press one to see the check.' },
    },
    keyboard: ['Focus the copy button (a reveal button shows while focused)', 'Copy; the accessible name changes to “Copied”'],
    a11y: [
      'Labels and values are text and are read in order; an empty value reads emptyText, or “No data” when none is given, never the dash.',
      'A row that copies on press is named after its label and value by default (“Chat ID C202611050001, Copy”), so there is nothing to add. Give a CopyText used by itself an accessibilityLabel, and with several CopyButtons on one screen say what each copies in label (“Copy chat ID”).',
      'After copying, desktop announces “Copied” and phones show a message; a failed copy shows “Couldn’t copy. Try again.” on both.',
      'A masked value adds “masked” to its accessible name instead of leaving people to guess from asterisks.',
    ],
    dos: ['Lay out read-only fields in the right panel, details and previews with it', 'Use one DescriptionList per group of rows to fix the label width', 'Widen labelWidth or use truncateLabel for long English labels, and check English and Japanese'],
    donts: ['Use it as a form (use Field for editable values)', 'Write your own clipboard call and check (use copyValue or CopyButton)', 'Put a copy button on a masked value'],
  },
}
