import type { GuideDoc } from '../types'

/** 更新日志：文档站「开始」分组的一页，MCP 经 get_component('changelog') 与 nacre://changelog 读到；包根目录的 CHANGELOG.md 由 ui-docs 从这里生成 */
export const doc: GuideDoc = {
  kind: 'guide',
  key: 'changelog',
  title: '更新日志',
  summary: '每个版本改了什么，升级时要改哪里。',
  markdown: `版本号写在 \`nsh.json\`，每个版本在仓库里有同名 tag（如 \`v0.3.0\`）。NSH 按版本号缓存模块，升级组件库时以 tag 为准。0.x 期间，stable API 的破坏性变更进入次版本；experimental 与 internal 的导出随时可能变，见导出清单 \`exports.json\`。

## 0.5.0（2026-12-23）

新增三个列表组件（都是 experimental），另有几处细节调整。0.4.0 的代码不用改；断言了下面几项外观的测试要跟着看一下。

### 新增

- \`SectionList\`：分组长列表（按天、按状态插组头），基于 \`List\` 虚拟滚动。
  - 组头：滚过时吸顶，吸住时才带投影；底色跟随所在的面，放在抽屉、浮层里不会露出窗口底色。
  - 键盘：↑↓ 换打开的那条，回车打开。\`keyScope\` 决定按键在什么范围响应：默认只在列表有焦点时，也可以整页。已打开一条时，右键别的行不移动键盘光标。
  - 加载：\`onLoadMore\` 滚到底追加；\`footer\` 放加载更多、骨架、失败重试；\`onMovePastEnd\` 在 ↓ 走过最后一条时取下一页。
  - 状态：\`hidden\` 在列表收起时从打开的那条起算；\`active\` 是受控光标。
  - 行：由 \`renderRow\` 给出内容、\`testID\`、\`tooltip\` 和读屏名。
- \`ListPreview\`：收件箱式列表行的内容。标题与时间、主题与状态、摘要、信息行从上到下依次减重。放在 \`ListRow\` 或 \`SectionList\` 的行里，字号、颜色、行高由组件定。
- \`TitleSelect\`：标题本身就是切换（「在线留言 ⌄」），切换的是整份数据。\`PaneHeader\` 新增 \`titleSelect\`，给了就代替 \`title\`，读屏标题仍在原处。
- \`stuckShadow()\`：组头、表头吸住时的下投影，浅深两套。

### 调整

- \`Segmented\` 的计数与名称同字号、常规字重：选中时次要色，未选中与名称同色；名称与计数的间距加大一档。
- \`Button\` 的 \`trailingIcon="chevron-down"\` 全库统一为 12。
- \`Highlight\` 的命中段只加重不减重：放在 semibold 标题里时，命中段仍是 semibold。

### 修复

- 开发热重载下，竖排 \`Timeline\` 不再报「not a function」。

## 0.4.0（2026-12-22）

组件库改名 Nacre UI，包名从 \`nacre\` 改为 \`nacre-ui\`，组件和 API 没有变化。公开仓库改为 \`Lemenxzy/nacre-ui\`，旧地址自动跳转。

### 升级

- 先把依赖换到 0.4.0：本地克隆在克隆目录里 \`git fetch --tags && git checkout v0.4.0\`（目录可顺手改名为 \`nacre-ui\`，同时改 \`nsh.json\` 里的 \`path\`）；Git 依赖把 \`tag\` 改为 \`v0.4.0\`、地址改为 \`Lemenxzy/nacre-ui\`。0.3.x 只有 \`nacre\` 入口，不换版本只改名会找不到 \`nacre-ui\`。
- 应用的 \`nsh.json\` 依赖键从 \`"nacre"\` 改为 \`"nacre-ui"\`，再运行 \`nsh build\` 刷新 \`nsh.lock\`。
- 导入路径整体替换：\`'nacre'\` → \`'nacre-ui'\`，\`'nacre/chat'\`、\`'nacre/call'\`、\`'nacre/testing'\`、\`'nacre/theme.json'\`、\`'nacre/tailwind.json'\` 同样把前缀换成 \`nacre-ui/\`。
- 主题校验的报错前缀从 \`Nacre theme\` 改为 \`Nacre UI theme\`，断言了报错原文的测试要跟着改。
- MCP 资源地址仍是 \`nacre://…\`，不用改。

## 0.3.5（2026-12-21）

只有新增，0.3.4 的代码不用改。已在 NSH 正式版 0.10.1 上验证。

### 新增

- \`Cascader\` 新增 \`variant\`：\`ghost\` 只有字和 ⌄，悬停才有底，按内容收缩，用在描述列表里就地改值；默认 \`field\`，行为不变。

## 0.3.4（2026-12-18）

只有新增与修复，0.3.3 的代码不用改。

### 新增

- \`ListRow\` 新增 \`selectOnPress\`：按下就选中的主从列表（左列表右详情）不画按下底，切换时不再闪一下灰。

### 修复

- \`RevealableValue\` 的 \`truncate\` 传 \`false\` 时，脱敏值和明文都可以换行，长邮箱能完整核对；默认仍只截断脱敏值。

## 0.3.3（2026-12-18）

只有新增与改进，0.3.2 的代码不用改。

### 新增

- \`Avatar\` 新增 \`onImageError(src)\`：图片加载失败时回传失败的地址，调用方可以换一张备用图。

### 改进

- 桌面 \`Avatar\` 边长 64 以上时，首字按边长的三分之一放大，和人形一样随尺寸变化，两个宽字母也能完整显示；适合展开查看的大图（可配 \`shape="rounded"\`）。

## 0.3.2（2026-12-18）

只有新增与修复，0.3.1 的代码不用改。

### 新增

- \`Tabs\` 的 \`variant="document"\` 新增 \`onReorder\`：传入后可左右拖动文档页签，相邻页签让位，松手时回传含首页和溢出项的完整顺序；键盘用 Ctrl+Shift+← / → 移动聚焦的页签。首页固定，选中项不变。
- experimental：\`TouchTabBarAction\`，与 \`TouchTabBar\` 同一底线、靠右的单独玻璃圆钮（iOS 26 tab 栏旁的搜索钮）。
- \`TouchSearchField\` 新增 \`surface="glass"\`（玻璃顶栏里的搜索框）、\`size\`（\`sm\` 36 / \`md\` 44，整页搜索用 \`md\`）与 \`autoFocus\`。
- \`ChatBubble\` 新增 \`wrapSurface\`：只包住气泡面，给长按菜单这类以气泡为对象的包装用，iOS 系统菜单浮起时名字和时间不跟着浮起。
- 新图标 \`arrow-right-left\`。

### 修复

- \`QueryTable\` 所在页面隐藏后交出焦点，不再截走其他页面的 ⌘C 复制。

## 0.3.1（2026-12-18）

只有新增与改进，0.3.0 的代码不用改。

### 新增

- \`Tabs\` 新增 \`variant="document"\`：浏览器式文档页签，用于在同一面板并行打开多份记录。首页固定在第一位，其余页签可关闭（\`onClose\` 只报告目标，关闭后选中哪一项由调用方决定），放不下的收进「更多」菜单，可带编号后缀。
- \`FilterBar\` 收起档新增 \`sidebar\`：用于列表侧栏时，字段搜索、筛选和 \`controls\` 排成一行，生效条件在筛选浮层里管理；\`summaryField\` 指定的条件单独生效时，筛选入口直接显示它的短值。
- \`SortMenu\` 新增 \`compact\`：只显示排序图标，悬停提示和读屏读出当前字段。
- \`CommandPalette\` 的 \`renderPreview\` 多一个参数 \`select\`，预览里的按钮可以直接选中当前项。
- \`PaneHeader\` 的 \`close\` 新增 \`shortcut\`，在悬停提示里显示快捷键（按键由所属面板绑定）。
- \`animateLayout\` 新增 \`'resize'\`：分栏变宽或变窄时只移动现有视图，换行的控件不留淡出的副本。

### 改进与修复

- 可点的 \`Avatar\` 在桌面悬停时用 \`label\` 显示提示。
- 「概览」这类页签按内容占宽，与下方内容左对齐。

## 0.3.0（2026-12-17）

已在 NSH 正式版 0.10.0 上验证，也兼容 0.9。

### 升级时要改

- \`DropdownMenu\` 的 \`alignToValue\` 改名为 \`selectLike\`，行为不变，旧名不留别名。
- 删除导出 \`ChatTimeDivider\`（\`nacre/chat\`），改用 \`ChatSystemLine\`：居中的系统行，撤回提示和系统文字消息都用它，可被定位、搜索命中、右键。
- 删除导出 \`TOUCH_CELL\`，改用 \`touchCell()\`，配 \`touchSeparator()\` 使用。
- NSH 0.10 起，没写参数类型的 \`computed((previous) => …)\` 会被推成加载信息而报类型错（NSH #6341 在 0.10.0 之后修复）。组件库内部已按 \`(previous: T | undefined) => …\` 写明；应用里有同样写法的也要这样改。

### 改名，旧名仍可用

显示模式不再用布尔参数。旧参数标为弃用，新旧都给时以新参数为准：

| 组件 | 旧 | 新 |
|---|---|---|
| \`Tabs\`（rail） | \`compact\` | \`size: 'default' \\| 'sm'\` |
| \`ToolbarButton\` | \`compact\` | \`display: 'labeled' \\| 'icon'\` |
| \`Pager\`（\`QueryTable\` 的 \`pager\` 一并透传） | \`compact\` | \`variant: 'default' \\| 'minimal'\` |
| \`PaneHeader\` 返回钮 | \`back.compact\` | \`back.variant: 'labeled' \\| 'icon'\` |
| \`RadioRow\` | \`inline\` | \`variant: 'default' \\| 'inline'\` |
| \`Alert\` | \`inline\` | \`variant: 'default' \\| 'inline'\` |

### 新增

- stable：\`PanelLoading\`，面板统一的加载与空态。
- experimental：\`FormGroup\` / \`FormRow\`（分组设置卡），\`LanguagePicker\`，\`RecordDisclosure\`，\`DisclosureContent\`，\`SeparatedText\` / \`SeparatorDot\`（用圆点分隔的行内文字），\`SwipeRow\`（触控左滑操作），\`ChatSystemLine\`，\`bubbleRadii\`，\`textParts\` / \`joinText\`，\`touchContentInset\` / \`touchPageValue\` / \`touchTextStyle\` / \`TOUCH_PAGE_TOKENS\`。
- \`QueryTable\` 新增 \`headerAccessory\`：叠在表头行右端、不占列宽，适合放列设置钮。
- \`Tabs\` 新增 \`bar="pane"\`：页签栏与栏头同高（48）。
- \`Avatar\` 新增 \`shape\`（\`circle\` / \`rounded\`）与按人取色的 \`colorSeed\` / \`colorIndex\`。

### 改进与修复

- 消息气泡改为两侧同色的干净版，名字和时间移到气泡外，组头对齐收发气泡外沿。
- 统计横条的格子可点、可平分整行；\`StatCard\` 的环比固定在数字下面。
- 图标栏放大一号（格子 36、图标 20），当前页用实心图标；纯图标操作都有悬停提示。
- 筛选菜单与下拉按触发器和选项定宽；命令面板在窄窗口里不再偏左。
- \`QueryTable\` 换完一批后重查不再先看到骨架淡出；换页与筛选后的重建分帧进行。
- 动效散值收进 token；颜色主题与文档站色表同步更新。
- 文档站与画廊重做，手机画廊与 PC 画廊同一套结构。

## 0.2.0（2026-12-09）

尺寸名与语气名按组件标准（\`docs/component-standard.md\`）§1、§2 统一。

### 升级时要改

- \`ListRow\` 的 \`size\`：\`md\` 从 36 改为 32（原来 \`sm\` 的紧凑行），默认档改名 \`lg\`（36）。原来写 \`size="md"\` 的改成 \`size="lg"\`；原来的 \`sm\` 仍可用，等同新的 \`md\`。显式给了 \`height\` 时一律以它为准，不再被 \`size\` 盖掉；紧凑行的水平内边距不随 \`height\` 变，触控端定高不到 44 的可点行由 hitSlop 把点击区补到 44。
- \`QueryTable\` 的 \`density\` 与 \`ColumnSettings\` 的 \`density\` / \`onDensity\`：紧凑档叫 \`compact\`，\`onDensity\` 现在回调 \`'compact'\`（原为 \`'dense'\`），参数类型收窄为新增的 \`TableDensityValue\`（\`'default' | 'compact'\`），只存这两个值的调用方可以直接把 setter 传进去。输入一侧（\`density\`、\`TableDensity\`）仍认 \`'dense'\`、按紧凑画；读回旧版本存下的值时，校验要同时认 \`'compact'\` 和 \`'dense'\`。
- 下面这些导出已删除，没有保留旧名：
  - \`nacre/chat\` 的 \`ChatComposerFrame\` → \`ComposerFrame\`。
  - \`nacre/call\` 的 \`CallStatusCard\` → \`CallPanelHeader\`（通话面板的表头，状态卡的其余部分由应用自己排）。
  - \`TouchTextArea\` → \`TextField\` 加 \`multiline\`（行数用 \`rows\`）。
  - \`RailTabs\` / \`RailTabItem\` → \`Tabs variant="rail"\`。
  - \`POPUP_CARD\`、\`fadeStyle\`、\`SHELL_CARD_CLASS\`：没有替代。内容区不再画浮卡，弹出面用 \`FloatSurface\`。

### 改名，旧名仍可用

已标弃用，两者都给时以新名为准：\`ListActionRow\` \`size="md"\` → \`lg\`，\`IconBadge\` \`size="sm"\` → \`xs\`，\`Button\` \`tone="danger"\` → \`destructive\`，\`Badge\` \`tone="attention"\` → \`destructive\`，\`toast.show\` 的 \`kind\` → \`tone\`（\`error\` → \`destructive\`），\`QueryColumn\` 的 \`tone\` → \`emphasis\`，\`DescriptionList\` \`density="comfortable"\` → \`default\`，\`FloatSurface\` 的 \`bare\` / \`solid\` / \`mark\` → \`variant\`（\`shadow\` / \`solid\` / \`mark\`）。

### 其他

\`TEXT_SIZE\` 升为 stable。
`,
  en: {
    title: 'Changelog',
    summary: 'What changed in each version and what to change when upgrading.',
    markdown: `Each version has a tag of the same name in the repository (for example \`v0.3.0\`); the version is in \`nsh.json\`. NSH caches modules by version, so upgrade by tag. During 0.x, breaking changes to stable APIs go into minor versions; experimental and internal exports may change at any time, see \`exports.json\`.

## 0.5.0 (2026-12-23)

Three new list components (all experimental) and a few detail changes. Code written for 0.4.0 needs no changes; tests that assert the looks below may need a look.

### Added

- \`SectionList\`: a long list in groups (rows under day or status headers), virtualized on \`List\`.
  - Headers: stick to the top once scrolled past and cast a shadow only while stuck. Their background follows the surface they sit on, so inside a drawer or popover they no longer show the window background.
  - Keyboard: ↑↓ move the opened row and Enter opens it. \`keyScope\` sets whether keys answer only while the list has focus (default) or across the page. While a row is open, right-clicking another row leaves the keyboard cursor where it was.
  - Loading: \`onLoadMore\` appends near the end; \`footer\` holds load more, skeletons and retry; \`onMovePastEnd\` fetches the next page when ↓ passes the last row.
  - State: \`hidden\` starts from the opened row while the list is collapsed; \`active\` is a controlled cursor.
  - Rows: \`renderRow\` gives each row its content, \`testID\`, \`tooltip\` and accessible name.
- \`ListPreview\`: the content of an inbox-style row. Title and time, subject and status, excerpt and detail lines step down in weight from top to bottom. It goes inside a \`ListRow\` or \`SectionList\` row; the component sets type size, color and line height.
- \`TitleSelect\`: a title that is itself a switch ("Online messages ⌄") and swaps the whole data set. \`PaneHeader\` gains \`titleSelect\`, which replaces \`title\` when given; the accessible heading stays in place.
- \`stuckShadow()\`: the drop shadow for a stuck header (group or table header), in light and dark.

### Changed

- \`Segmented\` counts use the label's size at regular weight: secondary color when selected, the label's color otherwise. The gap between label and count is one step wider.
- \`Button\` with \`trailingIcon="chevron-down"\` uses a 12 icon across the library.
- \`Highlight\` hits only add weight: inside a semibold title they stay semibold.

### Fixed

- Under development hot reload, a vertical \`Timeline\` no longer throws "not a function".

## 0.4.0 (2026-12-22)

The library is renamed Nacre UI and the package from \`nacre\` to \`nacre-ui\`. Components and APIs are unchanged. The public repository is now \`Lemenxzy/nacre-ui\`; the old address redirects.

### Upgrading

- First move the dependency to 0.4.0. For a local clone, run \`git fetch --tags && git checkout v0.4.0\` in the clone (you may rename the directory to \`nacre-ui\` and update \`path\` in \`nsh.json\`). For a Git dependency, set \`tag\` to \`v0.4.0\` and the address to \`Lemenxzy/nacre-ui\`. 0.3.x only exports \`nacre\`, so renaming without upgrading cannot resolve \`nacre-ui\`.
- In the application's \`nsh.json\`, rename the dependency key \`"nacre"\` to \`"nacre-ui"\`, then run \`nsh build\` to refresh \`nsh.lock\`.
- Replace import paths: \`'nacre'\` → \`'nacre-ui'\`; \`'nacre/chat'\`, \`'nacre/call'\`, \`'nacre/testing'\`, \`'nacre/theme.json'\` and \`'nacre/tailwind.json'\` take the \`nacre-ui/\` prefix.
- Theme validation errors now start with \`Nacre UI theme\` instead of \`Nacre theme\`; update tests that assert the message.
- MCP resource URIs stay \`nacre://…\`.

## 0.3.5 (2026-12-21)

Additions only; code written for 0.3.4 needs no changes. Verified on the official NSH release 0.10.1.

### Added

- \`Cascader\` adds \`variant\`: \`ghost\` shows only the text and ⌄, gets a fill on hover and shrinks to its content, for editing a value in place inside a description list; the default \`field\` is unchanged.

## 0.3.4 (2026-12-18)

Additions and fixes only; code written for 0.3.3 needs no changes.

### Added

- \`ListRow\` adds \`selectOnPress\`: in master-detail lists where pressing a row selects it, no pressed fill is drawn, so switching rows no longer flashes grey.

### Fixes

- \`RevealableValue\` with \`truncate={false}\` lets both the masked value and the revealed value wrap, so a long email can be checked in full; by default only the masked value is truncated.

## 0.3.3 (2026-12-18)

Additions and improvements only; code written for 0.3.2 needs no changes.

### Added

- \`Avatar\` adds \`onImageError(src)\`: called with the failed address when the image fails to load, so the caller can switch to a fallback image.

### Improvements

- On desktop, an \`Avatar\` of 64 or larger scales its initials to a third of its size, like the person glyph, so two wide letters still fit; suited to an expanded large avatar (optionally with \`shape="rounded"\`).

## 0.3.2 (2026-12-18)

Additions and fixes only; code written for 0.3.1 needs no changes.

### Added

- \`Tabs\` with \`variant="document"\` adds \`onReorder\`: documents can be dragged left and right, neighbouring tabs make room, and on release the full order (including the home tab and overflow items) is reported. Ctrl+Shift+← / → moves the focused tab. The home tab stays first and the selection does not change.
- experimental: \`TouchTabBarAction\`, a separate glass round button on the same baseline as \`TouchTabBar\`, placed on the right (the search button beside the iOS 26 tab bar).
- \`TouchSearchField\` adds \`surface="glass"\` (a search field inside a glass top bar), \`size\` (\`sm\` 36 / \`md\` 44; use \`md\` for a full-page search) and \`autoFocus\`.
- \`ChatBubble\` adds \`wrapSurface\`: wraps only the bubble surface, for wrappers whose target is the bubble itself such as long-press menus, so the iOS system menu lifts the bubble without the name and time.
- New icon \`arrow-right-left\`.

### Fixes

- When the page holding a \`QueryTable\` is hidden, the table gives up focus and no longer takes ⌘C away from other pages.

## 0.3.1 (2026-12-18)

Additions and improvements only; code written for 0.3.0 needs no changes.

### Added

- \`Tabs\` adds \`variant="document"\`: browser-style document tabs for opening several records side by side in one pane. The home tab stays first; other tabs can be closed (\`onClose\` only reports the target, and the caller decides which tab to select next). Tabs that do not fit go into a "More" menu, and tabs can carry a short suffix such as a number.
- \`FilterBar\`'s collapsed mode adds \`sidebar\`: in a list sidebar, field search, filters and \`controls\` share one row, and active conditions are managed in the filter popover. When only the condition named by \`summaryField\` is active, the filter button shows its short value.
- \`SortMenu\` adds \`compact\`: only the sort icon is shown; the tooltip and screen readers announce the current field.
- \`CommandPalette\`'s \`renderPreview\` receives a second argument, \`select\`, so a button in the preview can select the current item.
- \`PaneHeader\`'s \`close\` adds \`shortcut\`, shown in the tooltip (the owning pane binds the key).
- \`animateLayout\` adds \`'resize'\`: when a split pane widens or narrows, existing views only move, and wrapped controls leave no fading copy behind.

### Improvements and fixes

- A pressable \`Avatar\` shows its \`label\` as a tooltip on desktop.
- Tabs such as "Overview" size to their content and align with the content below.

## 0.3.0 (2026-12-17)

Verified on NSH 0.10.0; also works on 0.9.

### Changes required when upgrading

- \`DropdownMenu\`'s \`alignToValue\` is renamed \`selectLike\`. Behavior is unchanged and the old name has no alias.
- The \`ChatTimeDivider\` export (\`nacre/chat\`) is removed. Use \`ChatSystemLine\`: a centered system line used for recall notices and system text messages, which can be located, matched by search and right-clicked.
- The \`TOUCH_CELL\` export is removed. Use \`touchCell()\` together with \`touchSeparator()\`.
- From NSH 0.10, \`computed((previous) => …)\` without a parameter type is inferred as load info and fails type checking (NSH #6341 fixes it after 0.10.0). The library now writes \`(previous: T | undefined) => …\`; apps with the same pattern need the same change.

### Renamed, old names still work

Display modes no longer use booleans. The old props are deprecated; when both are given, the new one wins:

| Component | Old | New |
|---|---|---|
| \`Tabs\` (rail) | \`compact\` | \`size: 'default' \\| 'sm'\` |
| \`ToolbarButton\` | \`compact\` | \`display: 'labeled' \\| 'icon'\` |
| \`Pager\` (also through \`QueryTable\`'s \`pager\`) | \`compact\` | \`variant: 'default' \\| 'minimal'\` |
| \`PaneHeader\` back button | \`back.compact\` | \`back.variant: 'labeled' \\| 'icon'\` |
| \`RadioRow\` | \`inline\` | \`variant: 'default' \\| 'inline'\` |
| \`Alert\` | \`inline\` | \`variant: 'default' \\| 'inline'\` |

### Added

- stable: \`PanelLoading\`, the shared loading and empty state for panels.
- experimental: \`FormGroup\` / \`FormRow\` (grouped settings cards), \`LanguagePicker\`, \`RecordDisclosure\`, \`DisclosureContent\`, \`SeparatedText\` / \`SeparatorDot\` (inline text separated by dots), \`SwipeRow\` (swipe actions on touch), \`ChatSystemLine\`, \`bubbleRadii\`, \`textParts\` / \`joinText\`, \`touchContentInset\` / \`touchPageValue\` / \`touchTextStyle\` / \`TOUCH_PAGE_TOKENS\`.
- \`QueryTable\` adds \`headerAccessory\`: placed over the right end of the header row without taking column width, for a column settings button.
- \`Tabs\` adds \`bar="pane"\`: the tab bar matches the pane header height (48).
- \`Avatar\` adds \`shape\` (\`circle\` / \`rounded\`) and per-person colors through \`colorSeed\` / \`colorIndex\`.

### Improvements and fixes

- Chat bubbles are the same color on both sides, with names and times outside the bubble; group headers align with the outer edge of the bubbles.
- Stat strip cells can be pressed and can share the row evenly; \`StatCard\` keeps the change below the number.
- The icon rail is one size larger (36 cells, 20 icons) with filled icons for the current page; icon-only actions all have tooltips.
- Filter menus and dropdowns are sized by the trigger and options; the command palette no longer shifts left in narrow windows.
- \`QueryTable\` no longer flashes the skeleton when querying again after a batch; rebuilding after paging and filtering is spread over frames.
- Loose motion values moved into tokens; color themes and the docs site palette are updated.
- The docs site and galleries are rebuilt, with the same structure for the touch and desktop galleries.

## 0.2.0 (2026-12-09)

Size and tone names follow the component standard (\`docs/component-standard.md\`, §1, §2).

### Changes required when upgrading

- \`ListRow\` \`size\`: \`md\` changes from 36 to 32 (the old compact \`sm\` row) and the default size is renamed \`lg\` (36). Change \`size="md"\` to \`size="lg"\`; the old \`sm\` still works and equals the new \`md\`. An explicit \`height\` always wins over \`size\`; compact rows keep their horizontal padding regardless of \`height\`, and on touch a pressable row shorter than 44 gets hitSlop up to 44.
- \`QueryTable\` \`density\` and \`ColumnSettings\` \`density\` / \`onDensity\`: the compact value is \`compact\`, \`onDensity\` reports \`'compact'\` (was \`'dense'\`), and its parameter type narrows to the new \`TableDensityValue\` (\`'default' | 'compact'\`). Inputs (\`density\`, \`TableDensity\`) still accept \`'dense'\` as compact; when reading values stored by an older version, accept both \`'compact'\` and \`'dense'\`.
- These exports are removed without aliases:
  - \`ChatComposerFrame\` in \`nacre/chat\` → \`ComposerFrame\`.
  - \`CallStatusCard\` in \`nacre/call\` → \`CallPanelHeader\` (the call panel header; the app lays out the rest of the status card).
  - \`TouchTextArea\` → \`TextField\` with \`multiline\` (lines via \`rows\`).
  - \`RailTabs\` / \`RailTabItem\` → \`Tabs variant="rail"\`.
  - \`POPUP_CARD\`, \`fadeStyle\`, \`SHELL_CARD_CLASS\`: no replacement. Content areas no longer draw floating cards; use \`FloatSurface\` for popups.

### Renamed, old names still work

Deprecated; when both are given the new name wins: \`ListActionRow\` \`size="md"\` → \`lg\`, \`IconBadge\` \`size="sm"\` → \`xs\`, \`Button\` \`tone="danger"\` → \`destructive\`, \`Badge\` \`tone="attention"\` → \`destructive\`, \`toast.show\` \`kind\` → \`tone\` (\`error\` → \`destructive\`), \`QueryColumn\` \`tone\` → \`emphasis\`, \`DescriptionList\` \`density="comfortable"\` → \`default\`, \`FloatSurface\` \`bare\` / \`solid\` / \`mark\` → \`variant\` (\`shadow\` / \`solid\` / \`mark\`).

### Other

\`TEXT_SIZE\` becomes stable.
`,
  },
}
