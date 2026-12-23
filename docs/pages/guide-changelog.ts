import type { GuideDoc } from '../types'

/** 更新日志：文档站「开始」分组的一页，MCP 经 get_component('changelog') 与 nacre://changelog 读到；包根目录的 CHANGELOG.md 由 ui-docs 从这里生成 */
export const doc: GuideDoc = {
  kind: 'guide',
  key: 'changelog',
  title: '更新日志',
  summary: '每个版本改了什么，升级时要改哪里。',
  markdown: `版本号写在 \`nsh.json\`，每个版本在仓库里有同名 tag（如 \`v0.3.0\`）。NSH 按版本号缓存模块，升级组件库时以 tag 为准。0.x 期间，stable API 的破坏性变更进入次版本；experimental 与 internal 的导出随时可能变，见导出清单 \`exports.json\`。

## 0.5.8（2026-12-23）

图表换数据时连续变形，另修正几处颜色和截断。代码不用改；用 \`brand-soft\` 画的段和线会比原来浅，有截图比对的要更新。

### 改进

- \`LineChart\`、\`DonutChart\`：换数据时从原来的形状变到新形状，不再整张重画；折线格数变了也接得上，连着换几次不跳。环形图删段、换顺序时始终是完整的一圈。\`ColumnChart\`、\`BarList\` 第一次出现时从 0 长出。
- \`LineChart\`：光标线和圆点随指针滑到下一格，圆点贴着线走，换数据时也不离开线；中间缺数据时断口两端各画一个小点，看得出是缺数据。

### 修复

- 图表：\`brand-soft\` 在画布上画成了实色，和 \`brand\` 分不出来，也和图例的点对不上。改正后，用 \`brand-soft\` 的段和线会比原来浅。
- 图表：网格线在深色下几乎看不见，改用 \`chart-track\`。
- \`LineChart\`：纵轴的「100%」被截成「100…」；换成更短的数据后，光标仍指着已经没有的格。\`ColumnChart\`、\`BarList\` 指着的那一格没了之后，其余的一直淡着。现在折线和柱图改指指针下面的那一格，横条在指针下面没有行了就取消指向。

## 0.5.7（2026-12-23）

只有新增，0.5.6 的代码不用改。

### 新增

- 新增 \`FixedTextField\`（experimental）：一句话里夹一段改不了、删不掉的文字，前后随便写；外框、聚焦、出错和字数同 \`TextField\`，写满一行后换行、框跟着长高。

## 0.5.6（2026-12-23）

只有新增，0.5.5 的代码不用改。

### 新增

- \`QueryTable\` 新增 \`actionsOverflow\`，\`RowActionsCell\` 新增 \`overflow\`，\`splitActions\`、\`actionsWidth\` 新增第三个参数：默认 \`absorb\`，只多出一个操作时仍直接显示；\`strict\` 照样收进「…」，各行直接显示的个数一致。
- \`SectionList\` 的行新增 \`revealActions\`：给 \`always\` 时行尾操作一直显示，内容给它让出宽度；不给仍是悬停或行内有焦点时显现。

## 0.5.5（2026-12-23）

只有修复，0.5.4 的代码不用改。

### 修复

- \`TitleSelect\`：标题字号与行高放在按钮自己的文字上（\`Button\` 新增 \`labelClass\`），panel 档 16 号标题不再被按钮 12 号字的行高夹住、英文的 g、y 下伸部被裁；pane 档的文字也按 13 号的行高 20 排。标题文字的 testID 是 \`\${testID}-label\`。当前值暂时不在 \`options\` 里（选项还在加载）时，按最长选项留的宽度不再丢失，计数不往左挪。

## 0.5.4（2026-12-23）

新增面板组 \`Dock\`、\`DockTabs\`，另按设计复审调整 0.5.0 的三个列表组件：间距、对齐、吸顶投影和搜索命中的对比度。代码不用改；断言了下面几项尺寸或颜色的测试要跟着看一下。

### 升级

- 新增颜色 token \`brand-text-selected\`：用 \`theme-import.ts\` 生成主题的接入方，升级后重跑一次（\`node <组件库>/theme/theme-import.ts --app .\`），否则 \`assertTheme()\` 会报缺这个 token。自己写皮肤的，在浅深两套里各给一个值（选中底上对比度 ≥ 4.5:1）。

### 新增

- 新增 \`Dock\`（experimental）：NSH \`DockArea\` 套上工作台皮肤的面板组，页签栏 48 高、组之间只有 1pt 分隔线，拖页签可拆组、并组、调顺序；配套 \`DockIconTab\`（28 见方图标页签）、\`DockDragPreview\`（拖动预览）、\`DockDropIndicator\`（放置提示），\`onDropTarget\` 报出拖动中的落点。
- 新增 \`DockTabs\`（experimental）：多个可切换组合的页签栏，独立面板是一枚图标页签，组合是连体页签；图标可拖出、可插到别的条目前后，由 \`onDetach\` 报出。\`dockDragValue\` 从拖放值里取出面板 id，给内容区的放置目标用。
- \`Avatar\` 新增 \`ring\` 与 \`ringed\`：可点头像桌面悬停画一圈品牌色环，悬停提示随之外移，和环之间保持普通提示的间距；头像和名字共用悬停态时用 \`ringed\` 由调用方控制。\`textTooltip\` 新增第四个参数 \`gap\`。

### 修复

- \`Pill\`：外层变窄时文字截断，不再从胶囊里溢出。
- \`MediaViewer\`：放大后可以拖动平移，点图片以外的空白处关闭，底色改为半透明。
- \`DropdownMenu\`、右键菜单：带子菜单的项给了 \`disabled\` 时，父行像普通禁用行一样淡出，读屏报 disabled，箭头照样显示。
- \`Highlight\`：选中行里的命中段换 \`brand-text-selected\`（新 token），青、紫、琥珀三套浅色皮肤在选中底上也到 4.5:1；本来是 500 / 600 的文字（\`ListPreview\` 的标题、主题），命中段另加 1pt 点状下划线。
- \`ListPreview\`：单行摘要也至少 20 高；标题与时间之间只隔一次 8，没有时间时不留空。
- \`SectionList\`：预览行带头像（leading）时，头像左缘与组头文字对齐，头像到正文 12。
- \`stuckShadow()\`：去掉叠在投影上的 0.5pt 分界线，改为单层向下的软影（浅色同 Whale 的吸顶投影）。
- \`TitleSelect\`：在栏头里箭头到计数 8，与纯文字标题到计数相同；panel 档按 16 号字给触发器留宽，换成短的数据源时箭头和计数不挪。\`DropdownMenu\` 新增 \`valueFontSize\`。

## 0.5.3（2026-12-23）

只有新增，0.5.2 的代码不用改。

### 新增

- 菜单项新增可选字段 \`testID\`（\`DropdownMenu\` 的 \`MenuEntry\`、\`MenuContent\` 的项，触控菜单同样生效）：写了就用它做这一行的 id，不写仍是 \`\${菜单 testID}-item-\${序号}\`。按权限、状态增减的菜单在每一项上写它，其余项的 id 就不随增减变化。子菜单的行 id 前缀改为父行自己的 id。

## 0.5.2（2026-12-23）

多窗口应用里，确认框、右键菜单和提示显示在触发它的窗口。单窗口应用和手机不用改，行为不变。

### 新增

- \`OverlayScope\`（experimental）：包在每个窗口的根，里面再各放一个 \`ContextMenuHost\` 和 \`ToastHost\`。\`focused\` 报本窗口是否聚焦，主窗口另传 \`main\`。窗口关闭时，没回答的确认 resolve false，没收起的提示移到主窗口。
- \`confirmDialog\`、\`confirmAt\`、\`confirmNear\`、\`openContextMenu\`、\`toast.show\` 新增可选的 \`window\`。不传时用最近聚焦的窗口，右键菜单用指针所在的窗口；传 \`'main'\` 固定在主窗口。
- \`useOverlayWindow()\`、\`activeOverlayWindow()\`（experimental）：在组件体里、在事件处理函数里拿到窗口，等完请求再弹确认时传给 \`window\`，用户中途切了窗口也弹在发起的窗口。

### 修复

- \`Dialog\`：两个窗口各开着一个对话框时，Esc 关的是聚焦窗口里的那个。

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

## 0.5.8 (2026-12-23)

Charts now morph when their data changes, plus colour and clipping fixes. No code change needed; segments and lines drawn with \`brand-soft\` come out lighter, so refresh any screenshot baselines.

### Improvements

- \`LineChart\`, \`DonutChart\`: new data morphs from the current shape instead of redrawing, across a different number of slots too, and several changes in a row do not jump. The donut stays a whole ring while segments are removed or reordered. \`ColumnChart\` and \`BarList\` grow from 0 on first show.
- \`LineChart\`: the cursor and its dots glide to the next slot with the pointer, and the dots stay on the line, also while the data changes; a gap in the data has a small dot at each end, so it reads as missing data.

### Fixed

- Charts: \`brand-soft\` was drawn solid on the canvas, so it looked the same as \`brand\` and did not match its legend dot. Segments and lines in \`brand-soft\` are now lighter than before.
- Charts: grid lines were nearly invisible in dark mode; they now use \`chart-track\`.
- \`LineChart\`: “100%” on the y axis was cut to “100…”; after switching to shorter data the cursor still pointed at a slot that was gone. In \`ColumnChart\` and \`BarList\` the rest stayed dimmed after the pointed item was gone. Line and column charts now point at the slot under the pointer, and a bar list with no row left there clears pointing.

## 0.5.7 (2026-12-23)

Additions only. Code written for 0.5.6 needs no change.

### Added

- New \`FixedTextField\` (experimental): a sentence with a piece of text the user can’t change or delete, free to write on both sides. The frame, focus, error and count match \`TextField\`; longer text wraps and the field grows.

## 0.5.6 (2026-12-23)

Additions only. Code written for 0.5.5 needs no changes.

### Added

- \`QueryTable\` has \`actionsOverflow\`, \`RowActionsCell\` has \`overflow\`, and \`splitActions\` and \`actionsWidth\` take a third argument. The default \`absorb\` still shows a single extra action inline; \`strict\` moves it into More, so every row shows the same number of actions.
- \`SectionList\` rows accept \`revealActions\`. With \`always\` the row actions stay visible and the content makes room for them; by default they still appear on hover or when focus is inside the row.

## 0.5.5 (2026-12-23)

Fixes only; code written for 0.5.4 needs no changes.

### Fixed

- \`TitleSelect\`: the title's size and line height now sit on the button's own label (\`Button\` gains \`labelClass\`), so a 16pt panel title is no longer squeezed into the 12pt label's line height, which clipped descenders such as g and y in English; the pane size also gets its 13pt line height of 20. The title text's testID is \`\${testID}-label\`. While the current value is not yet in \`options\` (still loading), the width reserved for the longest option is kept and the count no longer shifts left.

## 0.5.4 (2026-12-23)

Adds the panel groups \`Dock\` and \`DockTabs\`, and tunes the three list components from 0.5.0 after a design review: spacing, alignment, the stuck-header shadow and the contrast of search matches. No code changes are needed; tests that assert the sizes or colors below may need a look.

### Upgrading

- New color token \`brand-text-selected\`: if you generate your theme with \`theme-import.ts\`, run it again after upgrading (\`node <nacre-ui>/theme/theme-import.ts --app .\`), or \`assertTheme()\` reports the token as missing. If you write your own skin, give it a value in both light and dark (at least 4.5:1 on the selected fill).

### Added

- New \`Dock\` (experimental): NSH \`DockArea\` with the workbench skin, a 48-tall tab bar and only a 1pt line between groups; dragging tabs splits, joins and reorders groups. It comes with \`DockIconTab\` (a 28 square icon tab), \`DockDragPreview\` (the drag preview) and \`DockDropIndicator\` (the drop indicator); \`onDropTarget\` reports where a drag would land.
- New \`DockTabs\` (experimental): a tab bar for switching between panel combinations. A single panel is one icon tab, a combination is a joined tab; icons can be dragged out and inserted beside other entries, reported by \`onDetach\`. \`dockDragValue\` reads the panel id from a drag value, for drop targets in the content area.
- \`Avatar\` gains \`ring\` and \`ringed\`: on desktop hover a pressable avatar draws a brand-colored ring, and its tooltip moves out to keep the usual gap to the ring; when an avatar and a name share one hover state, use \`ringed\` to control it from the caller. \`textTooltip\` gains a fourth parameter \`gap\`.

### Fixed

- \`Pill\`: the text truncates when its container narrows instead of spilling out of the capsule.
- \`MediaViewer\`: drag to pan while zoomed in, press the empty area around the image to close, and the backdrop is now translucent.
- \`DropdownMenu\` and context menus: a row with a submenu and \`disabled\` now fades like other disabled rows and reports disabled to screen readers; its arrow still shows.
- \`Highlight\`: in a selected row a match uses \`brand-text-selected\` (a new token), so the cyan, purple and amber light skins reach 4.5:1 on the selected fill too; in text that is already 500 or 600 (the \`ListPreview\` title and subject) a match also gets a 1pt dotted underline.
- \`ListPreview\`: a one-line excerpt is at least 20 tall too; the title and time are 8 apart only once, and no gap is left when there is no time.
- \`SectionList\`: in preview rows with a leading avatar, the avatar's left edge lines up with the header text and sits 12 from the text.
- \`stuckShadow()\`: the 0.5pt line on top of the shadow is gone; it is one soft downward shadow (in light, Whale's stuck-header shadow).
- \`TitleSelect\`: in a pane header the chevron sits 8 from the count, as a plain title does; the panel size reserves width for 16pt text, so the chevron and count stay put when a shorter data set is chosen. \`DropdownMenu\` gains \`valueFontSize\`.

## 0.5.3 (2026-12-23)

Additions only; code written for 0.5.2 needs no changes.

### Added

- Menu items take an optional \`testID\` (the \`MenuEntry\` of \`DropdownMenu\`, the items of \`MenuContent\`; touch menus too). When set, it is the row's id; otherwise it stays \`\${menu testID}-item-\${index}\`. Set it on every item of a menu whose items come and go with permissions or state, and the other items keep their ids. A submenu's row ids are prefixed with the parent row's own id.

## 0.5.2 (2026-12-23)

In apps with several windows, confirmations, context menus and toasts now show in the window that triggered them. Single-window apps and phones need no change and behave as before.

### Added

- \`OverlayScope\` (experimental): wrap the root of each window in it, with its own \`ContextMenuHost\` and \`ToastHost\` inside. \`focused\` tells whether the window has the keyboard focus; the main window also passes \`main\`. When a window closes, its unanswered confirmations resolve to false and its remaining toasts move to the main window.
- \`confirmDialog\`, \`confirmAt\`, \`confirmNear\`, \`openContextMenu\` and \`toast.show\` take an optional \`window\`. Without it they use the most recently focused window, and context menus use the window under the pointer; \`'main'\` always means the main window.
- \`useOverlayWindow()\` and \`activeOverlayWindow()\` (experimental): get the window in a component body or in an event handler, and pass it as \`window\` when asking after a request, so the question shows where it was started even if the user has switched windows.

### Fixed

- \`Dialog\`: with a dialog open in each of two windows, Escape closes the one in the focused window.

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
