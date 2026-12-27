import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'icon-button',
  title: '图标钮 IconButton',
  summary: '工具栏、行内与输入区里的纯图标按钮。label 提供读屏名称和桌面悬停提示。有文字的操作用 Button。',
  status: 'stable',
  components: ['IconButton'],
  usage: { fn: 'IconButtonUsage', title: '用法' },
  examples: [
    { fn: 'IconButtonVariants', title: '外观', description: 'ghost 无底（默认），用在工具栏与行内；primary 主色实底只给发送这类主动作；secondary 浅灰实底；round 改成圆形（输入区的 +、发送）。浮在图片上的切换钮用 float。' },
    { fn: 'IconButtonStates', title: '状态', description: '切换类用 pressed 表示开着，控制面板开合的同时传 expanded；disabled 与 loading 都不可点，loading 把图标换成转圈（loadingIcon 可换成自己的图标）；dot 是右上角的提示点（有新结果待看），不带数字。' },
    { fn: 'IconButtonSizes', title: '尺寸', description: 'xs 24 / sm 28（默认）/ md 32 / lg 36，宽 = 高，跟结构 token control-h-* 走；嵌在一行小字里的清除、复制用 2xs 16（命中区补到 24）。' },
    { fn: 'IconButtonSurfaces', title: '表面', description: 'surface 说明它放在哪一层（只对 ghost 生效）：inverse 放在主色实底上（提醒气泡），图标与焦点环取 primary-foreground；media 叠在任意图片上（缩略图的移除钮），圆形半透明深底压住各种图，2xs 时图标 10。标题栏上用 chrome。' },
    { fn: 'IconButtonCustomIcon', title: '自带图标', description: 'icon 也可以是渲染函数：按钮把该用的 size 与 color（跟尺寸档、表面与按下态）交给它，放应用自己的图标集（拨号盘、退格）。' },
    { fn: 'IconButtonShortcut', title: '带快捷键的提示', description: 'shortcut 排在悬停提示的文案右侧、淡一档；不要把快捷键拼进 label。它打开的菜单开着时传 tooltip={null} 收起提示。', touch: '手机上不显示快捷键；label 是读屏名。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦，显示焦点环（focusable={false} 时不进 Tab 序列）' },
    { keys: 'Space / Return', action: '按下' },
  ],
  a11y: [
    '读屏使用 label。桌面悬停显示操作名称和快捷键。tooltip 可以提供禁用原因等补充说明，传 null 可关闭提示。',
    'pressed 写进读屏的按下态；传了 expanded 时同时报「已展开 / 已收起」。',
    'disabled 与 loading 时不可点。',
  ],
  dos: ['label 写动作（「收起右侧面板」「复制」）', '切换类用 pressed 表示开着', '同一条工具栏用同一档尺寸', '在主色底、图片上换 surface，不在 class 里改颜色'],
  donts: ['用图标钮做主要操作（用 Button）', '把快捷键写进 label', '用 dot 表示数量（用 Badge）'],
  related: ['button', 'toolbar-button', 'icon', 'tooltip', 'badge'],
  en: {
    title: 'IconButton',
    summary: 'An icon-only button for toolbars, rows and the composer. The required label provides the accessible name and the desktop tooltip. Use Button for actions with visible text.',
    examples: {
      IconButtonUsage: { title: 'Usage' },
      IconButtonVariants: { title: 'Variants', description: 'ghost has no fill (the default), for toolbars and rows; primary is a solid brand fill, only for primary actions like Send; secondary is a light gray fill; round makes it circular (the composer’s + and Send). Use float for toggles over images.' },
      IconButtonStates: { title: 'States', description: 'Toggles use pressed to show they’re on, and also pass expanded when they open or close a panel; disabled and loading both block presses, and loading swaps the icon for a spinner (loadingIcon swaps in your own icon instead); dot is an indicator in the top-right corner (new results to see), with no number.' },
      IconButtonSizes: { title: 'Sizes', description: 'xs 24 / sm 28 (default) / md 32 / lg 36, width equal to height, following the control-h-* structure tokens; clear and copy buttons inside a line of small text use 2xs 16 (with the hit area padded to 24).' },
      IconButtonSurfaces: { title: 'Surfaces', description: 'surface says which layer it sits on (ghost only): inverse goes on a solid primary fill (a reminder bubble), with the icon and focus ring in primary-foreground; media sits over any image (a thumbnail’s remove button), a round translucent dark fill that holds up on any picture, with a 10pt icon at 2xs. Use chrome on the title bar.' },
      IconButtonCustomIcon: { title: 'Custom icon', description: 'icon can also be a render function: the button hands it the size and color to use (following the size, surface and pressed state), for the app’s own icon set (keypad, backspace).' },
      IconButtonShortcut: { title: 'Tooltip with a shortcut', description: 'shortcut sits to the right of the tooltip text, one step lighter; don’t put the shortcut in label. While the menu it opens is showing, pass tooltip={null} to hide the tooltip.', touch: 'Phones show no shortcut; label is the screen reader name.' },
    },
    keyboard: ['Focus and show the focus ring (not in the Tab order with focusable={false})', 'Press'],
    a11y: [
      'Screen readers use label. On desktop, hovering shows the action name and its shortcut. Set tooltip to explain a disabled action or pass null to hide the hint.',
      'pressed is exposed as the pressed state; when expanded is passed, it also reads expanded / collapsed.',
      'Disabled and loading buttons can’t be pressed.',
    ],
    dos: ['Name the action in label (“Hide right panel”, “Copy”)', 'Use pressed for toggles to show they’re on', 'Use one size for every button in a toolbar', 'On a primary fill or over an image, change surface instead of colors in class'],
    donts: ['Use an icon button for primary actions (use Button)', 'Put the shortcut in label', 'Use dot to show a count (use Badge)'],
  },
}
