import type { GuideDoc } from '../types'
import type * as Style from '../../src/style'

// 文档生成器和原生画廊使用同一份默认主题。只读纯数据，不加载 NSH 运行时。
export function doc(style: Pick<typeof Style, 'CONTROL_SIZES' | 'touchStructureTokens' | 'TOUCH_PAGE_TOKENS'>): GuideDoc {
  const controls = style.touchStructureTokens()
  const page = style.TOUCH_PAGE_TOKENS
  const sizes = style.CONTROL_SIZES.join(' / ')
  const heights = style.CONTROL_SIZES.map(size => parseInt(controls['control-h-' + size]!)).join(' / ')
  const spacing = [
    ['m-page-inset', '页面左右边距', 'Page inset'],
    ['m-card-inset', '卡片内边距', 'Card inset'],
    ['m-section-gap', '分组之间', 'Section gap'],
    ['m-row-inset-y', '行内上下各留', 'Row padding per side'],
    ['m-content-gap', '相关内容之间', 'Content gap'],
    ['m-label-gap', '标题与说明之间', 'Label gap'],
  ] as const
  const list = (column: 1 | 2) => spacing.map(row => '- ' + row[column] + (column === 1 ? '：`' : ': `') + row[0] + '`' + (column === 1 ? '，' : ', ') + page[row[0]]).join('\n')
  const presets = '`touchStructureTokens(seed)`'
  const rules = '`get_rules`'
  const tokens = '`get_tokens`'
  const device = '`{"device":"touch"}`'

  return {
    kind: 'guide',
    key: 'mobile',
    title: '移动端设计规范',
    summary: '用 Nacre UI 组件搭建手机界面，统一触控尺寸、排版、间距、投影和交互。适用于 iOS、Android 和触控预览。',
    markdown: [
      '## 先选组件',
      '手机界面用 `nacre-ui` 的公开组件和语义颜色。跨端页面共享数据与操作，布局按设备安排。按钮、输入框、选项和弹层的状态反馈交给组件处理。',
      '- 顶栏用 `TouchNavigationBar`，标题居中。一级目的地用 `TouchTabBar`，选中值和页内容共用状态。滚动内容底部用 `touchTabBarInset()` 留出安全区和浮栏空间。详情页保留返回入口。\n- 列表用 `TouchGroup` 包一组 `TouchRow`。说明放 `description`，行尾开关放 `trailing`，成对的标签和值用 `TouchValueRow`。进入下一级或选择时整行可点。\n- 选择用 `SelectMenu`、`ComboboxPopover`、`Cascader`。手机上用底部面板。单选点行提交，多选确认后提交，取消或下滑关闭时丢弃草稿。级联逐级返回。\n- 自定义面板用 `TouchSheet`。取消和返回共用标题栏起始侧，固定的确认操作留在底部。工具图标用 `TouchAction`，提供可读名称和展开状态。\n- 列表行的尾部动作（标记、删除、更多）用 `SwipeRow` 左滑露出，同一动作在详情或长按菜单里也要能到；滚动时调 `closeSwipeRows()`。',
      '## 尺寸与形状',
      '将 ' + presets + ' 合入主题的 `cssVars.theme`。标准预设下，`' + sizes + '` 按钮、单行输入框与选择框的可见高度依次为 ' + heights + ' pt。常规操作用 `sm`，主要操作用 `md`。分段、搜索和芯片有自己的可见高度。',
      '普通触控目标至少 44 pt，较小的控件由组件补足命中区。`TouchAction` 默认 48 × 48 pt。按压反馈只覆盖可见区域。行尾操作常显，清除按钮可独立点按。',
      '按钮、图标按钮、搜索框、分段轨道和滑块使用 `r-pill`。分段选项保留内圆角。单行输入框和选择框使用 `r-control-*` 和实色底。圆角、内边距和密度随主题变化。',
      '## 字阶与间距',
      '通用文本用 `TEXT_SIZE`，多行说明用 `smallLoose`，聊天正文用 `body`，让字号和行高一起变化。数据页可以在触控尺寸之后合入 `TOUCH_PAGE_TOKENS`，保留原有浅深色表。未启用时保持原主题。',
      '在 `TEXT_SIZE` 上叠加 `touchTextStyle(role)`。以 `m-text-size` 的 ' + page['m-text-size'] + ' 为基准。页面、区块和导航标题用 `page`、`section`、`navigation`，组名用 `group`，行标题和正文用 `row`、`body`，说明和注释用 `supporting`、`caption`，指标用 `metric` 搭配等宽数字。聊天正文、固定高度控件和图表轴沿用各自字阶。',
      '布局用 `touchPageValue(key)` 取值。组名用 `touchContentInset()` 与卡内首行文字对齐。标准数据页采用以下间距。',
      list(1),
      '## 表面与投影',
      '页面用 `plane`，分组用 `card`。已有分组的内容直接放到页面上。独立卡片用 `Card` 的 `tile` 变体。`m-tile-shadow` 控制卡片外影模糊半径，默认 ' + page['m-tile-shadow'] + '。`m-float-shadow` 控制浮层外影，默认 ' + page['m-float-shadow'] + '。设为 0 关闭对应外影，光照预设保留内高光。`m-press-overlay` 为 1 时行和工具按钮使用 `touch-press` 蒙层。',
      '表单和选择面板使用实底，底部导航和轻量操作由组件选择系统玻璃或回退材质。分组列表靠留白和从文字起始处对齐的分隔线区分行。',
      '## 在手机上检查',
      '在窄屏、浅色和深色下检查长译文、较大字号、按压和禁用状态。检查最后一行能滚到浮栏上方、键盘弹出后仍可操作、切换时草稿不丢失、返回后列表位置正确。检查读屏名称、选中状态和系统减少动态效果设置。',
      '用 csp-ui MCP 查移动端规则和主题参数时，给 ' + rules + ' 和 ' + tokens + ' 传 ' + device + '。用 `get_component` 按组件名查示例和 API。',
    ].join('\n\n'),
    en: {
      title: 'Mobile design guidelines',
      summary: 'Build phone layouts with Nacre UI components. Use the same touch sizes, typography, spacing, shadows and interactions on iOS, Android and in touch previews.',
      markdown: [
        '## Choose components',
        'Use the public `nacre-ui` components and semantic colors. Share data and actions across platforms. Let each device determine layout and let components handle state feedback.',
        '- Use `TouchNavigationBar` for a centered title and `TouchTabBar` for root destinations. Keep selection and page content in sync. Reserve `touchTabBarInset()` at the bottom of scroll content. Keep Back available on detail pages.\n- Group `TouchRow` items in `TouchGroup`. Use `description` for supporting text, `trailing` for a switch and `TouchValueRow` for a label and value. Make the full row actionable for navigation and selection.\n- Use `SelectMenu`, `ComboboxPopover` or `Cascader`. On phones these open a bottom sheet. Single selection commits on tap. Multiple selection commits on confirmation. Cancel or swipe down to discard drafts. Go back one level at a time in a cascade.\n- Use `TouchSheet` for custom panels. Cancel and Back share the leading slot. Keep confirmation at the bottom. Give each `TouchAction` an accessible label and expose its expanded state when applicable.\n- Reveal a row’s trailing actions (flag, delete, more) with `SwipeRow`; the same actions must also be reachable from the detail or a long press menu. Call `closeSwipeRows()` when the list scrolls.',
        '## Sizes and shapes',
        'Merge ' + presets + ' into `cssVars.theme`. For the standard preset, `' + sizes + '` buttons, single-line fields and select triggers are ' + heights + ' pt tall. Use `sm` for regular actions and `md` for primary actions. Segments, search fields and chips have their own visible heights.',
        'Aim for a touch target of at least 44 pt. Small controls extend their hit area. `TouchAction` defaults to 48 × 48 pt. Keep pressed feedback inside the visible surface. Keep trailing actions visible and clear buttons independently tappable.',
        'Buttons, icon buttons, search fields, segment tracks and thumbs use `r-pill`. Segment options retain their inner corners. Single-line inputs and select triggers use `r-control-*` and a solid fill. Radius, padding and density follow the theme.',
        '## Type and spacing',
        'Use `TEXT_SIZE` with `smallLoose` for multi-line hints and `body` for chat text. Keep size and line height together. Data pages can layer `TOUCH_PAGE_TOKENS` over the touch structure while preserving the light and dark palettes. Existing themes retain their defaults.',
        'Apply `touchTextStyle(role)` over `TEXT_SIZE`. The `m-text-size` reference is ' + page['m-text-size'] + '. Use `page`, `section` and `navigation` for headings, `group` for group labels, `row` and `body` for rows, `supporting` and `caption` for secondary text, and `metric` with tabular figures for metrics. Chat, fixed-height controls and chart axes keep their type scales.',
        'Read spacing with `touchPageValue(key)`. Align group labels with the first row using `touchContentInset()`. The data page defaults are listed below.',
        list(2),
        '## Surfaces and shadows',
        'Use `plane` behind `card` groups. Place existing groups directly on the page. Use the `tile` variant of `Card` for standalone cards. `m-tile-shadow` sets the card blur to ' + page['m-tile-shadow'] + ' and `m-float-shadow` sets the floating surface blur to ' + page['m-float-shadow'] + '. Zero removes the respective outer shadow. The lit preset keeps its inner highlight. Set `m-press-overlay` to 1 for a `touch-press` overlay on rows and toolbar actions.',
        'Forms and pickers have solid surfaces. Floating navigation and lightweight actions use system glass or its fallback where appropriate. Use whitespace and dividers aligned with the text to separate rows.',
        '## Verify on a phone',
        'Check narrow screens, long translations, large type, pressed and disabled states in light and dark mode. Verify that the last row scrolls above the tab bar, actions remain reachable with the keyboard open, switching preserves drafts and Back restores scroll position. Review accessible names, selection and reduced motion.',
        'Pass ' + device + ' to ' + rules + ' and ' + tokens + ' in the csp-ui MCP server for phone rules and tokens. Use `get_component` for examples and API details.',
      ].join('\n\n'),
    },
  }
}
