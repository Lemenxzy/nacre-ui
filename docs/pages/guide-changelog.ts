import type { GuideDoc } from '../types'

/** 更新日志：文档站「开始」分组的一页，MCP 经 get_component('changelog') 与 nacre://changelog 读到；包根目录的 CHANGELOG.md 由 ui-docs 从这里生成 */
export const doc: GuideDoc = {
  kind: 'guide',
  key: 'changelog',
  title: '更新日志',
  summary: '每个版本改了什么，升级时要改哪里。',
  markdown: `版本号写在 \`nsh.json\`，每个版本在仓库里有同名 tag（如 \`v0.3.0\`）。NSH 按版本号缓存模块，升级组件库时以 tag 为准。0.x 期间，stable API 的破坏性变更进入次版本；experimental 与 internal 的导出随时可能变，见导出清单 \`exports.json\`。

## 0.5.19（2026-12-28）

「和 AI 对话」有了自己的图标，和「智能回答」这类入口放在一起时分得开。代码不用改。

### 新增

- 图标 \`ai-chat\` 和 \`ai-chat-filled\`：气泡里装着七个点，表示打开以后是和 AI 一来一回的对话，选中时用实心版。点一下就生成的入口、说明内容来自 AI 的标记，仍用 \`ai\`。

## 0.5.18（2026-12-28）

页签能标出「这一页有事」：点或数字跟着页签走，收进「更多」也看得到、读得到。代码不用改。

### 新增

- \`Tabs\` 的每一项新增 \`badge\`（下划线、胶囊、图标三种都有，手机上也有），写 \`{ label, count }\`。\`label\` 是提示的内容，比如「等你确认」，读屏跟在页签名后面念。文字页签不给 \`count\` 是一个点，给了是数字，0 和负数当没有提示。图标页签总是在图标右上角亮一个点，悬停提示里写着 \`label\`。类型 \`TabBadge\` 一并导出。
- 有提示的页签收进「更多」时，点亮在「更多」上，读屏念得出是哪几项，菜单里那一行的行尾写着 \`label\`。
- \`DockTabs\` 的面板和 \`DockIconTab\` 也有同样的 \`badge\`，面板拖到别处时点跟着走。以前自己在图标页签上叠一个定位的点，改成给 \`badge\`。

### 改进

- 菜单项的 \`detail\` 写得长、一行放不下时，先截断 \`detail\`，项名留住；桌面上悬停看全文。以前是项名被挤掉。放得下的和短的 \`detail\` 没有变化。

## 0.5.17（2026-12-28）

整张可按的卡片不用再自己包一层 \`View\`，指标卡能标出要注意的数。代码不用改。

### 新增

- \`Card\` 新增 \`onPress\`：整张卡是一个按钮，悬停和按下有底色，有焦点环，回车和空格执行。内容里的按钮、开关置灰或加载中时，按它们不会打开卡片。\`onDoublePress\` 是双击才打开，键盘照样用回车，手机点一下就打开。配套的有 \`role\`、\`selected\`、\`expanded\`、\`disabled\`、\`onContextMenu\`、\`tooltip\`、\`onFocus\`、\`onBlur\`，以及焦点进出整张卡的 \`onFocusIn\`、\`onFocusOut\`。
- \`Card\` 新增 \`actions\` 和 \`header\`：右上角的「更多」或开关，和内容第一行对齐；按它不会触发卡片，读屏里是单独一项。第一行写进 \`header\`，右边自动让出位置。\`flush\` 的卡片用 \`actionsInset\` 给出操作离边多远。
- \`Card\` 新增 \`height\`、\`contentClass\`（内容怎么排）、\`borderTone\`（只换描边的颜色，标出要处理的那张），\`variant\` 新增 \`dashed\`（「新建」那张）。
- \`Popover\` 函数式触发器多给一个 \`press\`：触发器是可按的 \`Card\` 时，交给它的 \`onPress\`。\`Button\`、\`IconButton\` 照旧不用管。
- \`StatCard\` 新增 \`attention\`：写一句原因，标题前出警示图标，描边换成提醒色。指针停在图标上、键盘走到卡片上都能看到原因，手机点图标看。

### 修复

- \`ListRow\`、\`TouchRow\` 和 \`QueryTable\` 的行：里面的按钮、开关、勾选框置灰或加载中时，按它们不再执行整行。以前 macOS、网页和手机都会，例如连点两下「启用」，第二下就打开了这一行。表格里按在置灰的控件上，只选中这一行，不打开。

## 0.5.16（2026-12-28）

菜单和行操作能写清楚「为什么不能点」，菜单项能标出外链。代码不用改。

### 新增

- \`RowAction\` 新增 \`disabledReason\`：置灰的原因。直接显示的按钮和批量栏按钮悬停看到，收进「更多」的和 \`actionMenu\` 的右键菜单写在名称下面，读屏都读得到。能点的时候、正在执行的时候不显示。
- \`MenuEntry\`（\`DropdownMenu\`、\`openContextMenu\`、\`LongPressMenu\`、\`GrowMenu\`）新增 \`disabledReason\`：写在项名下面，长了折行，不跟着项名变淡。没写原因的禁用项和以前一样。\`GrowMenu\` 的子菜单里有原因时最宽 320。\`MenuContent\` 的项没有这个字段和下面的 \`external\`。
- \`MenuEntry\` 新增 \`external\`：行尾画外链图标，在快捷键右边，和别的行的勾同一右缘；这一项自己有勾或子菜单箭头时，排在它们左边。读屏名末尾加「打开外部页面」。行首图标照常用。

### 修复

- \`GrowMenu\`：置灰的父行悬停时不再展开子菜单。以前停一会儿仍会弹出子菜单，里面的项还能执行。

### 修正说明

- 「禁用的按钮不响应悬停，提示出不来」写错了：禁用的 \`Button\`、\`IconButton\` 悬停仍会出 \`tooltip\`，只是 Tab 停不上去，键盘和手机看不到。\`Dialog\` 的 \`footerHint\` 照旧用。

## 0.5.15（2026-12-27）

报表用的图表补齐：双轴、参考线、图上数值、可指向的环形图。0.5.14 的代码大多不用改；环形图的默认颜色变了，旁边另放图例的要看一眼「改进」。

### 新增

- 新增 \`ComboChart\`（experimental）：柱、折线、面积、堆叠和柱线双轴。有负数时往 0 以下画，堆叠的正负分开叠，双轴的 0 对齐。能画参考线并标出没达标的数据，图上可以直接写数值，点图例显示或隐藏系列。指针、方向键和读屏都能逐格读全部系列的值、单位、同期对比和离目标差多少。
- 新增 \`ChartFrame\`（experimental）：包在任何一种图外面，加载、没数据、出错、未就绪占同一块地方，出错可以重试。
- \`DonutChart\` 新增 \`onActiveChange\`、\`onOpen\`、\`active\`：各段可以指向、点击、用方向键移动，也能由外面指定哪一段亮着。新增 \`labels\`：名称和占比写在环外，段数多或地方小时改成清单，段数不限。另有 \`unit\`、\`formatValue\`、\`class\`，每段可给任意 \`color\`。
- \`ChartLegend\` 新增 \`active\`、\`onActiveChange\`、\`onOpen\`，和环形图双向联动；新增 \`class\`，给了高度就能滚动；每行可给任意 \`color\`。
- \`BarList\` 新增 \`target\`：一条贯穿全部行的目标线，没达标的行换警示色并加 ▼ 或 ▲，换了名次整行滑到新位置。新增 \`onOpen\`，每行可给任意 \`color\`。
- \`Sparkline\` 新增 \`labels\`、\`formatValue\`、\`readout\`：指向或用方向键逐点读时间和数值，读数浮在线的旁边，不占布局。手机上由读屏读出每一点。
- 新增 \`createSeriesColors\`、\`chartPalette\`（experimental）：默认系列色 24 个，浅深两套；没指定颜色的系列依次取色，并避开已经指定的颜色。几张图要用同一套颜色时用它。

### 改进

- \`DonutChart\`：几段都没给 \`tone\` 时，每段取不同的默认色；以前全是品牌色，分不出来。只有一段时仍是品牌色。旁边另放了 \`ChartLegend\` 又都没给颜色的要改：图例没给颜色时仍全是品牌色，和图对不上。用 \`createSeriesColors\` 建一份，图和图例都传它给的 \`color\`，或者两边都写明颜色。
- \`RetryRow\`：\`onRetry\` 可以不给，这时不显示「重试」，\`actions\` 照样能用。
- \`EscapeClose\`（internal）：取到的是一个函数，调用它才得到此刻的关闭函数，没有提供关闭处理时是 \`undefined\`。直接用过它的，把 \`const close = EscapeClose()\` 之后的 \`close?.()\` 改成 \`close()?.()\`；只用对话框、抽屉、气泡和输入框的不用改。

### 修复

- \`DonutChart\`：数据全部变成 0 或清空后，环上会留下一整圈最后那段的颜色，看着像 100%；现在只剩底轨。
- \`FilterBar\` 收起档在没有可选字段时（字段都进了关键词框）不再放「筛选」按钮，以前点开是一个「暂无选项」的空面板。
- \`SeparatedText\`：给了 \`tooltip\`、各段又多到放不下时，整个应用会崩溃（引擎 \`invalid key\`）。提示改挂在外层的 \`View\` 上，占位用的类（\`flex-1\`、\`shrink\`、\`min-w-0\` 等）跟着给外层，用法不变。
- \`CommandPalette\`：底栏的结果数只数能选的行，「没有找到客户」这类禁用的提示行不再算进去。

## 0.5.14（2026-12-26）

新增两套皮肤和几处小接口，另有几处性能改进。代码不用改。

### 新增

- \`RetryRow\` 新增 \`actions\`：放在「重试」左边的次要操作，比如复制错误信息的图标按钮。
- \`toast.dismiss\` 除了 id 也能传 \`key\`：收起用这个 \`key\` 弹出的提示，已经不在时什么也不做。手机上的失败提示不会自己消失，问题解决后可以用它收起。
- 新增皮肤 \`ocean\`（海蓝）和 \`rose\`（玫瑰）：只换品牌层，明度关系和现有皮肤一致，\`theme-import.ts\` 和 csp-ui MCP 的 \`get_tokens\` 都认这两个名字。

### 调整

- 桌面和 web 的 \`toast\` 带动作按钮时，在 1440 及以上宽的窗口里按内容加宽，最小 356、最大 480；按钮文字较长（英文、日文）时，标题不再被挤成两行。不带动作的，以及更窄的窗口里，仍是 356；手机不变。

### 性能

- \`Icon\` 的 \`loader\` 转圈和 \`Skeleton\`、\`SkeletonRows\`、\`PanelLoading\`、\`QueryTable\` 的骨架脉动限 30 帧，以前按屏幕刷新率一直出帧。
- \`SeparatedText\`：只有文字变化时（比如每秒走一次的时长）不再把整行连圆点重建，只换那段字。
- \`Tag\`：文字被截断时，换文字不再重建悬停提示，开着的提示也不会因此关掉。
- 日历（日期、日期范围选择）：打开那一帧新建的视图少了近一半，焦点环等键盘焦点进了日历再建；两个月并排时日期晚一帧画出，静止画面不变，公开属性也不变。

## 0.5.13（2026-12-25）

只有修复，0.5.12 的代码不用改。

### 修复

- \`DockTabs\`：面板拖到两个页签之间的 4 点间隙里松手，不再掉回原处，会插到插入线所在的位置。页签栏窄、拖动时跟着自动滚动的时候最容易碰到。
- \`DockTabs\`：把连体条目里的第一枚拖到它左边的插入线上松手，\`onDetach\` 的 \`before\` 不再是被拖的面板自己，改报同组剩下的第一枚；以前按它找位置会插错地方。独立页签放到前一枚的右半边等于没挪，不再报 \`onDetach\`。

## 0.5.12（2026-12-25）

修正 \`FixedTextField\` 三处问题，代码不用改。

### 修复

- 正在编辑时被禁用，或者随对话框、抽屉一起关掉，现在会触发 \`onBlur\`，和 \`TextField\` 一致；以前不触发，命令面板关闭后还可能把焦点还给已经不能编辑的框。
- 界面忙时连着按键，其中的 ⌘Delete 有时少删。框里只有一行时改正；折成几行时仍可能少删，可以撤销。
- 界面忙时连着按键，其中的 ⌥Delete 跨过固定文字、正好删到一个表情中间时会抛异常。现在删到这个表情前面为止。

## 0.5.11（2026-12-25）

表格底栏改成一行注脚，另有几处新增。代码不用改；断言底栏文案、高度或有截图比对的要更新。

### 新增

- 新增 \`AiMark\`：七个点组成的图标，专门表示 AI，有静止、思考、查资料、输出、完成、失败六种状态。图标新增 \`ai\`。
- 新增语义色 \`ai\` 和 \`ai-dot\`，只给 AI 图标和等 AI 填写的字段用。
- \`Button\`、\`IconButton\` 新增 \`loadingIcon\`：加载时用它替换转圈。
- \`Shimmer\` 新增 \`placement\`：\`edge\` 只在底边扫一道细光，给等 AI 填写的字段用；默认 \`fill\`，和原来一样。
- 新增 \`ShimmerText\`：「正在思考」这类文字，进行中时一道亮光从左到右扫过。
- \`QueryTable\` 的 \`loadMore\`、\`pager\` 和 \`LoadMoreBar\`、\`Pager\` 新增 \`updateFailed\`：重查失败、表里还是旧数据时，底栏写「更新失败」。
- \`RowActionsCell\` 新增 \`onFocusIn\`：焦点落到里面的按钮上时调。\`QueryTable\` 据此知道焦点在行里的控件上。

### 改进

- 表格底栏从 48 高改为 28 高，里面的按钮用 \`xs\` 档。手机不变。
- 计数没加载完写「200 / 450」，加载完写「共 450 条」，不知道总数写「200+」。\`Pager\` 写「1–20 / 120」，只有一页时写「共 N 条」。
- 「更新于」平时不显示，在计数的悬停提示里；正在更新、更新失败或数据超过 5 分钟没更新时才出现在底栏左侧。
- \`SelectionBar\` 的按钮改为无底色，与底栏同高；计数写「已选 N 项」。

### 修复

- \`QueryTable\`：表格还没有当前行时，第一行的「更多」，和画在自定义格子里的菜单、对话框，第一次点会一闪就关，要点第二次。点别的行的，或在格子里打开气泡、按 Esc 收起下拉，第一行会被误标成当前行。NSH 0.11.0 上，「更多」第一次点已经不会关，剩下的是按 Esc 收起后误标第一行；更早的 NSH 两处都有。
- \`QueryTable\`：Tab 落在第一行的行尾操作按钮上时，按钮会丢掉焦点，按回车没反应。现在焦点留在按钮上，回车执行这个操作，这时不把第一行设成当前行。

## 0.5.10（2026-12-25）

0.5.9 的代码不用改。对话框里的菜单和气泡、\`confirmNear\`、\`ConfirmPopover\`、表格行操作的表现有五处调整。

### 新增

- \`confirmDialog\`、\`confirmAt\`、\`confirmNear\` 新增 \`onConfirm\`、\`errorText\`：确认后等接口，等待时转圈、防重复点，取消、Esc、点外面都不关；成功才关，失败留在原处写明原因，可以重试或取消。请求没结束前再问同一个操作，不弹确认，按取消返回，中间换成过别的确认也一样，手机同样。等待期间用户去了别处（输入框、按钮、表格、后开的对话框或菜单），接口返回时不抢焦点，按回车也不会重试；从保活的页面（\`Activity\`）里弹的 \`confirmAt\`、\`confirmNear\`，切走页面也算，页面放在对话框里也一样。\`confirmDialog\` 盖着整个窗口，切走页面不算，新页面里的输入框拿走键盘才算。手机走系统确认框，没有转圈，失败后再弹一次。
- 这三个函数新增 \`key\`，说明问的是哪个操作，如 \`rule:12:delete\`；相同就是同一个，不管在哪个窗口、怎么问。不给时，同一个窗口里标题、说明和弹出的位置（按钮或坐标）都相同才算。几条记录用同一句话问时要给，否则一条没结束，另一条点了没反应。
- 上面三个新增 \`alternative\`（第三个按钮，如「不保存」）和 \`checkbox\`（勾选项）：给了任意一个就返回 \`{ action, checked }\`，取消是 \`null\`；都不给仍返回布尔值。手机的系统确认框放不下勾选项，\`checked\` 一律是 \`false\`。
- \`ConfirmPopover\` 新增 \`errorText\`、\`alternative\`、\`checkbox\`、\`anchor\`，\`onConfirm\` 带上勾选结果；不给 \`errorText\` 时失败照样收起。
- \`confirmDialog\`、\`confirmAt\`、\`confirmNear\` 新增 \`returnFocus\`：传一个函数，返回收起后焦点还给谁。
- \`confirmNear\` 的按钮也可以传函数，返回此刻的那一个：表格会重建格子，气泡换到新按钮上。
- \`RowAction\` 新增 \`confirm\`：执行前先确认。\`weight\` 默认 \`popover\`，气泡贴着按钮或「更多」；给 \`dialog\` 用居中对话框。确认后等 \`run\` 返回，失败留在原处。\`QueryTable\`、\`RowActionsCell\`、\`SelectionBar\` 都支持；\`run\` 多一个可选参数，是勾选项的状态。
- \`actionMenu\` 新增第三个参数 \`at\`（右键的位置），确认气泡弹在那里；状态从 internal 升为 experimental。第二个参数 \`row\` 要给，不给分不出是哪条记录：一条没执行完，在同一处对另一条做同一个操作会没反应。
- \`RowActionsCell\` 新增 \`paused\`：返回 \`true\` 时点了不执行、也不弹确认；新增 \`onAsk\`：要弹确认时先调。\`QueryTable\` 用它把那一行设成当前行。新增 \`owner\`：同一张表的格子传同一个对象，格子重建后开着的确认接到新按钮上。
- \`QueryTable\` 新增 \`rowKey\`：一条记录的标识，默认用行的 \`id\`。后台刷新换了新的行对象时，凭它认出还是同一条。
- \`SelectionBar\` 新增 \`rows\`：勾选的是哪几条，其中有一条正在执行同一个操作时按钮不可点。\`QueryTable\` 里的批量栏已经带上。
- 新增 \`FormPane\`（experimental）：抽屉表单和整页表单共用的版面，正文滚动、操作行固定在底部，下面还有内容时操作行上缘出分隔线；\`busy\` 为真时所在的抽屉关不掉。
- \`FormActions\` 新增 \`hint\`：按钮左边的一句提示，如「有未保存的修改」。
- 新增 \`useDrawerLock\`（experimental）：保存中让 \`Drawer\` 不报 \`onDismiss\`，并禁用 \`DrawerHeader\` 的返回、上一条、下一条和关闭；放在 \`Dialog\` 里时，对话框的 Esc 和点遮罩也不生效。\`PaneHeader\` 的 \`back\`、\`close\` 新增 \`disabled\`。
- \`Popover\` 新增 \`dismissible\`：给 \`false\` 时 Esc、点外面、再点触发器都不关。
- \`SidebarItem\` 的 \`icon\` 改为可选：不给就是纯文字行，文字与组标题左缘对齐；侧栏收成一列图标时显示名字的第一个字，可用 \`shortLabel\` 指定。
- \`Sidebar\` 新增 \`collapsedAs\`：给 \`hidden\` 时整栏收到 0 宽，Tab 和读屏都进不去；默认 \`icons\`，和原来一样。

### 调整

- \`Dialog\` 里弹的右键菜单和 \`confirmAt\`、\`confirmNear\` 气泡画在对话框上面，不再被遮罩压住。它们开着时按 Esc 只收它们；原来会连对话框一起关。
- \`confirmNear\` 的气泡跟着按钮滚动，收起后焦点回到按钮，再点一次按钮是收起，等接口时不收；原来气泡停在原处，焦点不还，再点会重新弹出。
- \`ConfirmPopover\` 等 \`onConfirm\` 返回时，用户已经去了别处（进了输入框或表格、按 Tab 走开、开了对话框或菜单、切了页面），收起后焦点留在那边；原来总会把焦点拉回按钮。窗口的根没有 \`OverlayScope\` 时，点空白处也算去了别处；单窗口应用包一层 \`<OverlayScope main>\` 就能分清。
- \`QueryTable\` 的行操作执行中遇到后台刷新，按钮仍然禁用，直到这次操作有结果；原来刷新后就能再点，同一条记录会提交两次。行既没有 \`id\`、也没给 \`rowKey\` 时认不出，和原来一样。
- \`QueryTable\` 的行操作和批量操作共用一份执行中的记录：同一条记录上 \`key\` 相同的操作没结束前，行尾、右键菜单、批量操作和画着这条记录的别的表格都不能再执行它。原来批量操作只看批量栏自己，取消勾选再选同样的行就能再执行一次；现在只看记录和操作，不看问话：上一个确认还在等接口时，别的记录、别的操作照常能问，在同一处、问同一句话也行，改选别的记录不用等上一批结束。

### 修复

- macOS 真窗口里，\`ConfirmPopover\`、\`confirmAt\`、\`confirmNear\` 打开后焦点没有落到取消钮上，回车没有反应。
- \`ConfirmPopover\` 的 \`skip\`：没回来之前再点，会重复执行一次。

## 0.5.9（2026-12-24）

列表的分隔线按统一规则显隐，另有几处新增。代码不用改；有截图比对的列表要更新。

### 新增

- \`SectionList\` 新增 \`dividers\`：等高行也能画行间分隔线，预览行默认就有。
- \`LoadMoreBar\` 新增 \`compact\`：给单列列表用的底栏，28 高，只写「8/12」，更新时间在悬停提示里。
- 图标新增 \`inbox\`、\`inbox-filled\`。

### 改进

- \`SectionList\`：组头与首行之间也画分隔线；上下任一行悬停、选中或是键盘当前行时，那条线淡出；组头吸顶时首行那条淡出。
- 下拉（\`DropdownMenu\`、\`SelectMenu\`、\`Combobox\`、\`Cascader\`、\`MenuContent\`、右键菜单）用指针点开时不再高亮第一行，按了键才有当前行。
- \`SidebarGroup\` 传 \`slide={false}\` 时，选中底直接换到新项，不再淡入淡出。

### 修复

- \`SectionList\`：滚回最顶上后，组头的吸顶投影有时还留着。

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

## 0.5.19 (2026-12-28)

Chatting with AI has its own icon, so it reads apart from entries such as AI answers. No code changes are needed.

### Added

- Icons \`ai-chat\` and \`ai-chat-filled\`: a bubble holding the seven dots, for an entry that opens a back-and-forth conversation with AI. Use the filled one when selected. One-press generation and marks that say content came from AI keep using \`ai\`.

## 0.5.18 (2026-12-28)

A tab can say it needs attention: a dot or a number travels with the tab and stays visible and readable when the tab moves into More. No code changes are needed.

### Added

- Items of \`Tabs\` gain \`badge\` (underline, pill and rail, and on phones), written as \`{ label, count }\`. \`label\` says what it is about, such as “Waiting for you”, and screen readers say it after the tab name. Text tabs show a dot without \`count\` and a number with it; 0 and negative numbers count as no badge. Rail tabs always show a dot at the icon’s top right, with \`label\` in the tooltip. The type \`TabBadge\` is exported too.
- When a tab with a badge moves into More, the dot moves to More, screen readers say which tabs it stands for, and the menu row ends with \`label\`.
- The panels of \`DockTabs\` and \`DockIconTab\` gain the same \`badge\`; the dot follows a panel wherever it is dragged. If you positioned your own dot over an icon tab, pass \`badge\` instead.

### Improved

- When a menu item’s \`detail\` is long and the row runs out of room, \`detail\` is cut first and the item’s name stays; on desktop, hover to read it in full. Before, the name was squeezed out. A \`detail\` that fits, or a short one, looks the same.

## 0.5.17 (2026-12-28)

A card you can press no longer needs a hand-written \`View\` around it, and a stat card can flag a number that needs attention. No code changes are needed.

### Added

- \`Card\` gains \`onPress\`: the whole card is one button with hover and press fills, a focus ring, and Return and Space. Pressing a disabled or loading button or switch in the content does not open the card. \`onDoublePress\` opens on a double click; the keyboard still uses Return and phones open it on one tap. Along with it come \`role\`, \`selected\`, \`expanded\`, \`disabled\`, \`onContextMenu\`, \`tooltip\`, \`onFocus\` and \`onBlur\`, plus \`onFocusIn\` and \`onFocusOut\` for focus entering and leaving the whole card.
- \`Card\` gains \`actions\` and \`header\`: a More button or a switch in the top-right corner, lined up with the first line. Pressing it does not press the card, and screen readers list it on its own. Put the first line in \`header\` and it leaves room for them. On a \`flush\` card, \`actionsInset\` sets how far they sit from the edges.
- \`Card\` gains \`height\`, \`contentClass\` (how the content is laid out) and \`borderTone\` (recolors only the border, to mark a card that needs work), and \`variant\` gains \`dashed\` for the “New” card.
- The function trigger of \`Popover\` also receives \`press\`: pass it to \`onPress\` when the trigger is a pressable \`Card\`. \`Button\` and \`IconButton\` need nothing.
- \`StatCard\` gains \`attention\`: a short reason. A warning icon appears before the title, and the border turns to the warning color. Rest the pointer on the icon, reach the card with the keyboard, or tap the icon on a phone to see the reason.

### Fixed

- \`ListRow\`, \`TouchRow\` and the rows of \`QueryTable\`: pressing a disabled or loading button, switch or checkbox inside a row no longer runs the row. It used to on macOS, the web and phones: a double click on “Enable” opened the row with its second click. In a table, pressing a disabled control selects the row without opening it.

## 0.5.16 (2026-12-28)

Menus and row actions can say why something is disabled, and menu items can be marked as external links. No code changes are needed.

### Added

- \`RowAction\` gains \`disabledReason\`: why the action is disabled. Inline buttons and selection bar buttons show it on hover; actions under More, and context menus built with \`actionMenu\`, show it under the name. Screen readers hear it everywhere. It is hidden while the action is available or already running.
- \`MenuEntry\` (\`DropdownMenu\`, \`openContextMenu\`, \`LongPressMenu\`, \`GrowMenu\`) gains \`disabledReason\`: a line under the item name that wraps and does not fade with the name. Disabled items without a reason look as before. A \`GrowMenu\` submenu that shows a reason is at most 320 wide. \`MenuContent\` items have neither this field nor \`external\`.
- \`MenuEntry\` gains \`external\`: an external-link icon at the end of the row, to the right of the shortcut and on the same right edge as the checks of other rows. When the item itself has a check or a submenu arrow, the icon sits to the left of it. Screen readers add “opens an external page”. The leading icon stays free for the item.

### Fixed

- \`GrowMenu\`: hovering a disabled parent row no longer opens its submenu. It used to open after a moment although the row was disabled, and the items inside still ran.

### Documentation corrected

- The docs said a disabled button shows no tooltip. It does: \`tooltip\` on a disabled \`Button\` or \`IconButton\` still shows on hover. Tab skips the button, so the keyboard and phones never see it. Keep using \`footerHint\` in \`Dialog\`.

## 0.5.15 (2026-12-27)

Charts for reports: two axes, reference lines, values on the chart, and a donut you can point at. Most code written for 0.5.14 needs no change; the default donut colors changed, so check “Improved” if you put a legend beside one.

### Added

- Added \`ComboChart\` (experimental): bars, lines, areas, stacks, and bars with a line on a second axis. Negative values go below 0, stacks pile the two signs apart, and the zeros of two axes line up. It draws reference lines and marks the data that misses them, can write values on the chart, and shows or hides a series from the legend. Pointer, arrow keys and screen readers all step through every series with its value, unit, comparison and distance to the target.
- Added \`ChartFrame\` (experimental): wraps any chart so that loading, empty, failed and not ready take the same space; a failure can be retried.
- \`DonutChart\` gains \`onActiveChange\`, \`onOpen\` and \`active\`: segments can be pointed at, pressed and reached with the arrow keys, and the lit one can be set from outside. New \`labels\` writes names and shares outside the ring and switches to a list when there are many segments or little space, with no limit on segments. Also \`unit\`, \`formatValue\`, \`class\`, and any \`color\` per segment.
- \`ChartLegend\` gains \`active\`, \`onActiveChange\` and \`onOpen\` to link both ways with a donut, \`class\` (it scrolls when given a height), and any \`color\` per row.
- \`BarList\` gains \`target\`: one target line through all the rows; rows that miss it turn to the alert color with ▼ or ▲, and rows slide when the order changes. Also \`onOpen\`, and any \`color\` per row.
- \`Sparkline\` gains \`labels\`, \`formatValue\` and \`readout\`: point at it or use the arrow keys to read the time and value of each point; the readout floats beside the line and takes no space. On touch, screen readers read every point.
- Added \`createSeriesColors\` and \`chartPalette\` (experimental): 24 default series colors for light and dark. Series without a color take them in order and avoid the ones already chosen. Use it to share one set of colors across charts.

### Improved

- \`DonutChart\`: when several segments have no \`tone\`, each takes a different default color; they used to be all brand and looked the same. A single segment is still brand. If a \`ChartLegend\` sits beside it and neither is given colors, change the code: a legend without colors is still all brand and no longer matches the ring. Create one \`createSeriesColors\` and pass its \`color\` to both, or set the colors on both sides.
- \`RetryRow\`: \`onRetry\` can be left out; the row then hides Retry, and \`actions\` still work.
- \`EscapeClose\` (internal): it now gives a function that returns the current close function, or \`undefined\` when no close handler was given. If you read it directly, change \`close?.()\` after \`const close = EscapeClose()\` to \`close()?.()\`. Nothing to change if you only use dialogs, drawers, popovers and fields.

### Fixed

- \`DonutChart\`: when all the data went to 0 or was cleared, a full circle in the last segment’s color stayed on the ring and read as 100%; now only the track is left.
- Collapsed \`FilterBar\` no longer shows the Filter button when there is no field to pick (all fields live in the keyword box). It used to open an empty "No options" panel.
- \`SeparatedText\`: with a \`tooltip\` and more parts than fit, the whole app crashed (engine \`invalid key\`). The tooltip now sits on an outer \`View\`, and the classes that size the line in its parent (\`flex-1\`, \`shrink\`, \`min-w-0\` and the like) move to that view. Usage is unchanged.
- \`CommandPalette\`: the result count in the footer only counts rows you can pick; disabled notice rows such as “No customers found” are no longer counted.

## 0.5.14 (2026-12-26)

Two new skins and a few small APIs, plus some performance work. No code changes needed.

### Added

- \`RetryRow\` takes \`actions\`: secondary actions to the left of Retry, such as an icon button that copies the error details.
- \`toast.dismiss\` accepts a \`key\` as well as an id. It closes the toast shown with that \`key\`, or does nothing if it’s already gone. Failure toasts on phones never close by themselves, so use this once the problem is resolved.
- New skins \`ocean\` and \`rose\`: they change only the brand layer and keep the lightness relationships of the existing skins. \`theme-import.ts\` and \`get_tokens\` in the csp-ui MCP accept both names.

### Changed

- On desktop and web, a \`toast\` with an action grows with its content, from 356 up to 480 wide, in windows at least 1440 wide, so a longer button label (English, Japanese) no longer squeezes the title onto two lines. Toasts without an action, and all toasts in narrower windows, stay 356; phones are unchanged.

### Performance

- The \`loader\` spinner of \`Icon\` and the pulse of \`Skeleton\`, \`SkeletonRows\`, \`PanelLoading\` and the \`QueryTable\` skeleton are capped at 30 fps; they used to draw at the screen's refresh rate all the time.
- \`SeparatedText\`: when only the text changes (a duration that ticks every second, say), the whole line and its dots are no longer rebuilt; only that piece of text is replaced.
- \`Tag\`: when the text is truncated, changing it no longer rebuilds the hover tooltip, and an open tooltip is no longer closed by it.
- Calendar (date and date range pickers): the frame that opens it creates almost half as many views, and the focus ring is built only once keyboard focus reaches the calendar. With two months side by side the days draw one frame later; the settled picture and the public props are unchanged.

## 0.5.13 (2026-12-25)

Fixes only; code written for 0.5.12 needs no change.

### Fixed

- \`DockTabs\`: a panel dropped in the 4-point gap between two tabs no longer falls back to where it was; it goes in where the insertion line is. It was easiest to hit in a narrow bar that scrolls during the drag.
- \`DockTabs\`: when the first panel of a joined tab is dropped on the insertion line to its left, \`before\` in \`onDetach\` is no longer the dragged panel itself but the first panel left in that tab; looking the dragged panel up used to put it in the wrong place. Dropping a single tab on the right half of the one before it changes nothing, so \`onDetach\` is no longer called.

## 0.5.12 (2026-12-25)

Fixes three problems in \`FixedTextField\`. No code change needed.

### Fixed

- Disabling the field while it is being edited, or closing the dialog or drawer it is in, now calls \`onBlur\`, as \`TextField\` does. Before, it did not, and closing the command palette could hand the focus back to a field that could no longer be edited.
- When keys were pressed faster than the interface could keep up, ⌘Delete among them sometimes deleted too little. Fixed while the text fits on one line; on wrapped text it can still happen, and can be undone.
- When keys were pressed faster than the interface could keep up, ⌥Delete among them threw an error if it reached past the fixed text into the middle of an emoji. It now stops before that emoji.

## 0.5.11 (2026-12-25)

The table footer is now a single quiet line, and there are a few additions. No code changes needed; update assertions on its text or height, and screenshots if you compare them.

### Added

- \`AiMark\`: a mark made of seven dots, used only for AI, with rest, think, search, write, done and fail states. New icon \`ai\`.
- New semantic colors \`ai\` and \`ai-dot\`, only for the AI mark and fields waiting for AI.
- \`Button\` and \`IconButton\` gain \`loadingIcon\`, shown in place of the spinner while loading.
- \`Shimmer\` gains \`placement\`: \`edge\` sweeps a thin light along the bottom edge, for fields waiting for AI. The default, \`fill\`, is unchanged.
- New \`ShimmerText\`: text such as “Thinking” with a band of light sweeping across it while work is under way.
- \`QueryTable\`'s \`loadMore\` and \`pager\`, \`LoadMoreBar\` and \`Pager\` gain \`updateFailed\`: the footer says “Update failed” when a refresh fails and the table still shows the old data.
- \`RowActionsCell\` takes \`onFocusIn\`, called when focus lands on one of its buttons. \`QueryTable\` uses it to know that a control inside a row has the focus.

### Improved

- The table footer is 28 high instead of 48, with \`xs\` controls. Touch is unchanged.
- The count reads “200 / 450” while rows remain, “450 total” once loaded and “200+” when the total is unknown. \`Pager\` reads “1–20 / 120”, or “N total” for a single page.
- The update time is in the tooltip of the count. It appears on the left only while updating, after a failed update or when the data is more than 5 minutes old.
- \`SelectionBar\` buttons have no fill and match the footer height; the count reads “N selected”.

### Fixed

- \`QueryTable\`: with no current row yet, More in the first row, and menus and dialogs in its custom cells, closed as soon as they opened and needed a second press. Opening one in another row, opening a popover in a cell, or closing a select in a cell with Escape marked the first row as the current one. On NSH 0.11.0, More already stays open on the first press; what remains there is the first row being marked after Escape closes the menu. Earlier versions of NSH have both.
- \`QueryTable\`: tabbing to a row action in the first row lost the focus, and Enter did nothing. The focus now stays on the button, Enter runs the action, and the first row isn’t made the current one.

## 0.5.10 (2026-12-25)

Code written for 0.5.9 needs no change. Menus and confirmations inside a dialog and \`confirmNear\` behave differently, and so do row and batch actions in a table. \`ConfirmPopover\` also handles focus differently after a wait. The five changes are listed under Changed.

### Added

- \`confirmDialog\`, \`confirmAt\` and \`confirmNear\` take \`onConfirm\` and \`errorText\` to wait for a request. While it is pending the confirm button spins, repeat presses are ignored, and Cancel, Escape and outside presses do nothing. Success closes the confirmation; a failure keeps it open with the reason, to retry or cancel. Until the request settles, asking for the same operation again shows nothing and resolves as cancelled, even if another confirmation has replaced the first one, and on phones too. If the user has moved on by then (to a text field, a button, a table, or a dialog or menu opened later), the result doesn’t take the focus and Return doesn’t retry. For a \`confirmAt\` or \`confirmNear\` opened from a kept-alive page (\`Activity\`), switching to another page counts too, also when the page is inside a dialog. \`confirmDialog\` covers the whole window, so switching the page beneath it doesn’t count unless a field on the new page takes the keyboard. Phones use the system alert, which has no spinner and is shown again after a failure.
- The same three take \`key\`, which names the operation, such as \`rule:12:delete\`. The same key is the same operation, whichever window asks and however it is worded. Without a key, two requests are the same only in the same window with the same title, description and anchor (button or point). Pass one when several records share the same wording; otherwise the second record does nothing until the first settles.
- The same three take \`alternative\` (a third button, such as Don’t save) and \`checkbox\`. With either one they resolve to \`{ action, checked }\`, or \`null\` when cancelled; without them they still resolve to a boolean. The system alert on phones has no room for a checkbox, so \`checked\` is always \`false\` there.
- \`ConfirmPopover\` takes \`errorText\`, \`alternative\`, \`checkbox\` and \`anchor\`, and passes the checkbox state to \`onConfirm\`. Without \`errorText\` it still closes on failure.
- \`confirmDialog\`, \`confirmAt\` and \`confirmNear\` take \`returnFocus\`, a function returning the view that gets the focus back when they close.
- The button given to \`confirmNear\` can also be a function returning the current one. Tables rebuild their cells, and the popover moves to the new button.
- \`RowAction\` takes \`confirm\` to ask before running. \`weight\` defaults to \`popover\`, under the button or More; \`dialog\` uses a centered dialog. It waits for \`run\` and stays open on failure. \`QueryTable\`, \`RowActionsCell\` and \`SelectionBar\` all support it, and \`run\` receives the checkbox state as an optional argument.
- \`actionMenu\` takes a third argument \`at\`, the position of the right-click, where the confirmation opens. It moves from internal to experimental. Pass \`row\` as the second argument. Without it the menu can’t tell records apart, and until the action finishes on one record, choosing it for another at the same spot does nothing.
- \`RowActionsCell\` takes \`paused\`. While it returns \`true\`, presses neither run an action nor ask. It also takes \`onAsk\`, called just before a confirmation opens. \`QueryTable\` uses it to make that row the current one. Give every cell of a table the same object as \`owner\`, and an open confirmation moves to the new button when its cell is rebuilt.
- \`QueryTable\` takes \`rowKey\`, which identifies a record and defaults to the row’s \`id\`. It is how the table recognizes the same record after a background refresh replaces the row objects.
- \`SelectionBar\` takes \`rows\`, the selected records. A button is disabled while one of them is already running the same action. The bar inside \`QueryTable\` passes them for you.
- New \`FormPane\` (experimental): one layout for drawer forms and full-page forms. The body scrolls, the actions stay at the bottom, and a divider appears above them while more content is below. While \`busy\` is true the surrounding drawer can’t be closed.
- \`FormActions\` takes \`hint\`, a short note left of the buttons such as Unsaved changes.
- New \`useDrawerLock\` (experimental): while saving, \`Drawer\` doesn’t report \`onDismiss\` and \`DrawerHeader\` disables Back, Previous, Next and Close. Inside a \`Dialog\`, Escape and presses on the scrim do nothing either. \`back\` and \`close\` on \`PaneHeader\` take \`disabled\`.
- \`Popover\` takes \`dismissible\`. Set it to \`false\` and Escape, outside presses and the trigger no longer close it.
- \`icon\` is now optional on \`SidebarItem\`. Without it the item is a plain text row that lines up with the group title. Collapsed to a column of icons, the row shows the first character of its label, or \`shortLabel\` when given.
- \`Sidebar\` takes \`collapsedAs\`. Set it to \`hidden\` to collapse the whole sidebar to zero width, out of reach of Tab and screen readers. The default \`icons\` works as before.

### Changed

- Context menus and the \`confirmAt\` and \`confirmNear\` popovers opened inside a \`Dialog\` appear above it instead of under its scrim. While one is open, Escape closes only it; before, the dialog closed too.
- The \`confirmNear\` popover follows its button while scrolling, returns focus to the button when it closes, and closes when the button is pressed again, except while it waits for a request. Before, it stayed where it opened, focus was not returned, and pressing the button opened it again.
- If the user has moved on by the time \`onConfirm\` of a \`ConfirmPopover\` settles, the focus stays where they are: a text field, a table, another dialog or menu, another page, or wherever Tab took them. Before, it always went back to the button. In a window without \`OverlayScope\` at its root, a click on empty space also counts as moving on; wrap a single-window app in \`<OverlayScope main>\` to tell the two apart.
- A row action in \`QueryTable\` stays disabled through a background refresh until it finishes. Before, a refresh enabled the button again and the same record could be submitted twice. Rows with neither an \`id\` nor a \`rowKey\` can’t be recognized and work as before.
- Row actions and batch actions in \`QueryTable\` share one list of what is running. Until an action finishes on a record, the same \`key\` can’t run on that record again from the row, the context menu, a batch action or another table showing it. Before, a batch action only watched its own bar, so clearing the selection and picking the same rows ran it twice. Now only the record and the action count, not the wording. While one confirmation waits for its request, you can start another record or another action, even at the same spot with the same question, and a different selection doesn’t have to wait for the previous batch.

### Fixed

- In a real macOS window, focus did not reach the Cancel button when \`ConfirmPopover\`, \`confirmAt\` or \`confirmNear\` opened, so Return did nothing.
- With \`skip\` on \`ConfirmPopover\`, a second press before the first one finished ran the action again.

## 0.5.9 (2026-12-24)

List separators now follow one rule, plus a few additions. No code changes needed; update list screenshots if you compare them.

### Added

- \`SectionList\` gains \`dividers\`: fixed-height rows can draw separators too. Preview rows draw them by default.
- \`LoadMoreBar\` gains \`compact\`: a 28-high footer for single-column lists that only shows "8/12"; the update time is in the tooltip.
- New icons \`inbox\` and \`inbox-filled\`.

### Improved

- \`SectionList\`: a separator is also drawn between a header and its first row. A separator fades out when a row next to it is hovered, selected or the keyboard cursor, and the first one fades out while its header is stuck.
- Menus (\`DropdownMenu\`, \`SelectMenu\`, \`Combobox\`, \`Cascader\`, \`MenuContent\`, context menus) opened with the pointer no longer highlight the first row; a key press brings up the current row.
- \`SidebarGroup\` with \`slide={false}\`: the selected background moves to the new item at once instead of cross-fading.

### Fixed

- \`SectionList\`: the stuck shadow under a header sometimes stayed after scrolling back to the top.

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
