import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'radio',
  title: '单选 Radio',
  summary: '在几个互斥项里选一个，全部选项一眼可见。RadioRow 放在库的 RadioGroup 里；「是 / 否」用 variant="inline" 横排，项需要说明时用整行。',
  status: 'stable',
  components: ['RadioGroup', 'RadioRow', 'RadioMark', 'ThemePicker', 'LanguagePicker', 'SwatchPicker'],
  usage: { fn: 'RadioUsage', title: '用法' },
  examples: [
    { fn: 'RadioRows', title: '整行', description: '默认 variant（default）整行可点、悬停有底，适合竖排的一组设置；禁用项降到 40% 且键盘跳过。', touch: '默认 variant（default）整行可点，适合竖排的一组设置；禁用项降到 40%。' },
    { fn: 'RadioWithDescription', title: '带说明', description: 'children 换掉默认文字，放标题 + 一行说明；label 仍是读屏名。候选列表这类一屏多行时加 selectedTint，选中的整行染选中底。' },
    { fn: 'RadioMarkOnly', title: '只要圆点', description: 'RadioMark 只画圆点，给自绘的选择卡片、表格行里用；交互和读屏由外层负责。' },
    { fn: 'ThemePickerExample', title: '外观预览卡 ThemePicker', description: '浅色 / 深色 / 跟随系统三张并排的卡：上半是缩小的窗口预览（预览要画出没在用的那套，取默认主题两套的原始色值；accent 换成当前皮肤的主色），下面图标 + 名字 + 单选标记。是一组单选，方向键在卡间走。' },
    { fn: 'LanguagePickerExample', title: '语言预览卡 LanguagePicker', description: '界面语言的单选卡，交互同 ThemePicker：上半是缩小的会话窗口，一来一回两条气泡写这门语言的真实句子；下面第一行是语言自己的写法，行尾一个淡色字形，第二行灰字是当前界面语言下的译名（可不给，这一行留空、卡片仍等高）。句子、译名、字形都由调用方传入。宽度放得下就四张横排，放不下排成两列；方向键在卡间走。' },
    { fn: 'SwatchPickerExample', title: '色点单选 SwatchPicker', description: '一排 20 的色点，选中的套一圈同色环、点里一个白勾；名字在悬停提示与读屏名里。给主题色、标签颜色这类「看颜色就能选」的项。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '整组只停一次，落在已选项（没有就第一个可用项）' },
    { keys: '↑ ↓ / ← →', action: '在组内移动并选中，跳过禁用项，首尾循环' },
    { keys: 'Space', action: '选中聚焦项' },
  ],
  a11y: ['RadioGroup 的 accessibilityLabel 是组名（「分配方式」），读屏把组内各项读成一组 radio。', 'RadioRow 的 label 是读屏名，勾选态读作 checked。'],
  dos: ['放在 RadioGroup 里（方向键在组内走）', '「是 / 否」用横排', '默认选中最常用的一项'],
  donts: ['只有一个选项（用勾选）', '直接引 nsh/base 的 RadioGroup', '超过 5 项（用选择框）'],
  related: ['checkbox', 'segmented', 'select'],
  en: {
    title: 'Radio',
    summary: 'Picks one of a few mutually exclusive options, all visible at a glance. RadioRow goes in the library’s RadioGroup; use variant="inline" for “Yes / No”, and full rows when options need a description.',
    examples: {
      RadioUsage: { title: 'Usage' },
      RadioRows: { title: 'Full rows', description: 'With the default variant, the whole row is pressable and gets a fill on hover, which suits a vertical group of settings; disabled options drop to 40% and the keyboard skips them.', touch: 'With the default variant the whole row is tappable, for a vertical group of settings; disabled options drop to 40%.' },
      RadioWithDescription: { title: 'With a description', description: 'children replace the default text with a title plus a one-line description; label is still the screen reader name. For candidate lists with many rows, add selectedTint so the selected row gets the selection fill.' },
      RadioMarkOnly: { title: 'Mark only', description: 'RadioMark draws only the dot, for custom selection cards and table rows; the outer element handles interaction and screen readers.' },
      ThemePickerExample: { title: 'Theme cards (ThemePicker)', description: 'Three cards side by side for light, dark and system: a small window preview on top (it has to show the scheme not in use, so it reads the raw values of both default palettes; accent swaps in the current skin’s primary), with icon, name and radio mark below. It is one radio group, so arrow keys move between cards.' },
      LanguagePickerExample: { title: 'Language cards (LanguagePicker)', description: 'Radio cards for the interface language, behaving like ThemePicker: a small chat window on top with one incoming and one outgoing bubble written in that language, then the language’s own name with a faint glyph at the end of that line, and its name in the current interface language in gray below (optional; when left out the line stays empty and the cards keep the same height). The caller passes the sentences, names and glyphs. Four cards sit in a row when they fit, otherwise two columns; arrow keys move between cards.' },
      SwatchPickerExample: { title: 'Color swatches (SwatchPicker)', description: 'A row of 20-point swatches; the selected one gets a ring in its own color and a white check. Names are in the tooltip and the screen reader name. For choices people pick by color, such as an accent color or a tag color.' },
    },
    keyboard: [
      'Stops once for the whole group, on the selected option (or the first enabled one if none)',
      'Move within the group and select, skipping disabled options and wrapping around',
      'Select the focused option',
    ],
    a11y: ['RadioGroup’s accessibilityLabel is the group name (“Assignment method”); screen readers read its options as one radio group.', 'RadioRow’s label is the screen reader name, and the selected state reads as checked.'],
    dos: ['Put rows in a RadioGroup (arrow keys move within it)', 'Lay out “Yes / No” horizontally', 'Select the most common option by default'],
    donts: ['Offer a single option (use a checkbox)', 'Import RadioGroup from nsh/base directly', 'Use more than 5 options (use a select)'],
  },
}
