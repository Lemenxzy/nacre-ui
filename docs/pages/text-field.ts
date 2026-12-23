import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'text-field',
  title: '输入框 TextField',
  summary: '单行与多行文本输入。单行可在行尾、多行可在右下角显示字数，counterWarnAt 设置接近上限的提醒。校验错误用红框和错误文案表示。搜索用 SearchField。',
  status: 'stable',
  components: ['TextField', 'TouchComposer'],
  usage: { fn: 'TextFieldUsage', title: '用法' },
  examples: [
    { fn: 'TextFieldTouchNote', device: 'touch', title: '手机多行备注', description: '手机上的多行输入是无边卡片，右下字数随输入更新，maxLength 限制可输入的字符数。', wide: true },
    { fn: 'TextFieldTouchComposer', device: 'touch', title: '手机就地输入卡片', description: 'TouchComposer：列表页顶部的新增入口。收起是一行提示（有草稿时显示草稿首行），点开原地展开成多行输入、附加区（如标签）和底栏（字数、取消、提交），输入框随即聚焦。提交钮在卡片里，键盘弹起也盖不到；独立编辑页把 expanded 固定为 true、传 autoFocus。', wide: true },
    { fn: 'TextFieldDial', title: '拨号输入', description: '使用 NSH 的 phone-pad 键盘提示；dial 外观为 40pt 单行框和大号等宽数字。号码格式、校验和拨号动作由应用决定。', touch: '手机上拨号框 44 高，比普通输入框（36）高一档，数字用 17 的等宽大字。' },
    { fn: 'TextFieldStates', title: '状态', description: '可输入、出错（invalid）、禁用。禁用：40% 不透明、不可编辑、不进 Tab 序列；出错时配 Field 写错误文字。' },
    { fn: 'TextFieldMultiline', title: '多行与计数', description: '计数与原生 maxLength 都按 Unicode 码点（😀 算一字）。counter 配 maxLength 显示「已输入 / 上限」；单行在右侧，多行在右下角。counterWarnAt 是绝对字数，本例到 180/200 换警示色，仍可继续输入。' },
    { fn: 'TextFieldSizes', title: '尺寸', description: 'xs 24 / sm 28（默认）/ md 32 / lg 36；对话框表单用 md，同一行的控件用同一档。', touch: '手机档 xs 28 / sm 36（默认）/ md 44 / lg 50，字 16，点击区上下补到 44，浅灰实底、静止无描边，聚焦换白底与点缀色描边。' },
    { fn: 'TextFieldAffixes', title: '前后附加', description: 'leading / trailing 放图标、单位或小按钮，焦点环包住整个框。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到输入框（禁用的跳过）' },
    { keys: 'Return', action: '单行：提交（onSubmit）；多行：换行' },
  ],
  a11y: [
    '没有可见标签时 accessibilityLabel 必填；放在 Field 里时写成和标签同一句（NSH 没有 label-for）。',
    '出错不只靠红边：配 Field 的 error 给警示图标 + 文字。',
    '禁用：40% 不透明、不可编辑，读屏报 disabled，不进 Tab 序列。',
  ],
  dos: ['列表页顶部的新增入口用 TouchComposer，不在底部放整宽确认钮（键盘会盖住）', '配 Field 给标签与错误文字', '没有可见标签时给 accessibilityLabel', '有长度上限的多行输入开计数'],
  donts: ['占位符代替标签', '只用颜色表示出错', '用它做搜索（用 SearchField）'],
  related: ['field', 'fixed-text-field', 'search-field', 'select'],
  en: {
    title: 'TextField',
    summary: 'Single-line or multiline input. Counts sit at the end of a single-line field or at the bottom right of a multiline field. Set counterWarnAt for a near-limit warning. Validation uses an error border and message. Use SearchField for search.',
    examples: {
      TextFieldTouchNote: { title: 'Multiline touch note', description: 'On touch, a multiline field is a borderless card with a live character count. maxLength limits how many characters can be entered.' },
      TextFieldTouchComposer: { title: 'Inline touch composer', description: 'TouchComposer is the add-new entry at the top of a list page. Collapsed it is one prompt row (showing the first line of a draft when there is one); tapping expands it in place into multiline input, an accessory area such as tags, and a footer with the count, Cancel and Submit, and focuses the input. Submit sits inside the card, so the keyboard never covers it. A standalone edit page pins expanded to true and passes autoFocus.' },
      TextFieldDial: { title: 'Phone input', description: 'Requests NSH’s native phone-pad keyboard. The dial variant uses a 40pt field and large tabular digits. Formatting, validation and dialing remain with the caller.', touch: 'On phones the dial field is 44 tall, a step above ordinary inputs (36), with 17 pt tabular digits.' },
      TextFieldUsage: { title: 'Usage' },
      TextFieldStates: { title: 'States', description: 'Editable, error (invalid) and disabled. Disabled: 40% opacity, not editable, and not in the Tab order; pair an error with a Field that shows the error text.' },
      TextFieldMultiline: { title: 'Multiline and count', description: 'The counter and native maxLength both count Unicode code points, so 😀 counts as one. counter with maxLength shows the count at the end of a single line or below multiline input. counterWarnAt is an absolute count: this field changes color at 180/200 without rejecting input.' },
      TextFieldSizes: { title: 'Sizes', description: 'xs 24 / sm 28 (default) / md 32 / lg 36; dialog forms use md, and controls in one row share one size.', touch: 'On phones: xs 28 / sm 36 (default) / md 44 / lg 50 with 16 pt text and the tap area padded to 44, a light gray fill with no idle border, switching to a white fill and accent outline on focus.' },
      TextFieldAffixes: { title: 'Leading and trailing', description: 'leading / trailing hold an icon, a unit or a small button; the focus ring wraps the whole field.' },
    },
    keyboard: ['Focus the field (disabled fields are skipped)', 'Single-line: submit (onSubmit); multiline: new line'],
    a11y: [
      'accessibilityLabel is required when there is no visible label; inside a Field, make it match the label (NSH has no label-for).',
      'Don’t rely on a red border alone for errors: use Field’s error for a warning icon plus text.',
      'Disabled: 40% opacity and not editable; announced as disabled and not in the Tab order.',
    ],
    dos: ['Use TouchComposer for the add-new entry at the top of a list page instead of a full-width confirm button at the bottom, which the keyboard covers', 'Pair it with Field for a label and error text', 'Give accessibilityLabel when there is no visible label', 'Turn on the count for multiline input with a length limit'],
    donts: ['Use a placeholder instead of a label', 'Show errors with color alone', 'Use it for search (use SearchField)'],
  },
}
