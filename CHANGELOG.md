# 更新日志

> 每个版本改了什么，升级时要改哪里。

版本号写在 `nsh.json`，每个版本在仓库里有同名 tag（如 `v0.3.0`）。NSH 按版本号缓存模块，升级组件库时以 tag 为准。0.x 期间，stable API 的破坏性变更进入次版本；experimental 与 internal 的导出随时可能变，见导出清单 `exports.json`。

## 0.5.33（2026-12-31）

拖动表头调整列宽时，应用可以逐步收到新宽度。按钮、数字和折叠面板会随状态变化显示过渡。危险操作改用独立配色。

从 0.5.27 升级时，也请核对 0.5.28 中的排序把手、桌面看图、状态标签宽度和 `ConfirmPopover` 的触发器布局。表格调宽回调和操作列的留位方式以本版为准。1 倍屏没核。

### 新增

- 新增三个实验性导出。`Collapse` 按 `open` 展开或收起内容。`Digits` 接收排好格式的字符串，只滚动变化的数字。`IconSwap` 在同一位置交替显示图标。
- `Button.done` 可以传成功状态或成功次数。每次开始前设为 `false`，成功后设为 `true`，或在每次成功时把次数加一。`loading` 结束后显示对勾并播报「完成」，1.5 秒后恢复，按钮的读屏名不变。
- `StatCard` 新增 `fullValue`：值写成缩写（「1.23 亿」「12.3M」）时的全数。悬停看它，读屏念它。
- `Sparkline` 新增 `color`：折线、填色和圆点都用它，优先于 `series` 和 `tone`。这条线代表的渠道在同一页别的图里有自己的颜色时用。
- 手机上 `ColumnChart`、`LineChart`、`ComboChart`、`Sparkline` 能逐格读数：点一下停在那一格，横拖跟着手指走，松手停在最后一格；再点同一格或图外收起。竖着滑照常滚动页面。`ColumnChart` 和 `LineChart` 给了 `onActiveChange` 的，和桌面指着时一样报是哪一格，读数由页面写，放在图下方；没给的，在横轴的位置写 `describe`。以前手机上只看得到 `ComboChart` 默认的那一格。

### 调整

- `EmptyState` 的插画现在也会在触屏设备上显示。整页空态使用随主题色变化的 192 × 112 插画，表格等小区域使用 128 × 75 灰色插画。自绘插画可传 `illustrationAsArt` 沿用整页布局。
- `Avatar.placeholder` 可指定默认头像。未提供头像地址或图片加载失败时，显示这张图。
- 按钮在原图标、加载和完成状态之间过渡。徽标和分页数字按位变化，指标卡涨跌箭头在原位切换。折叠内容和箭头一起开合，日历翻月时日期行滑入。开启「减少动态效果」时，数字、折叠高度和月份直接到位，图标只短暂淡入淡出。
- `QueryTable` 的 `onColumnResize` 在拖动中逐步通知。应用每步传回新列宽时，在 NSH 0.11 上也能连续拖动，松手时不会重复通知。
- `RowActionsCell` 的 `moreSlot`：这一行没有「…」时留出它的位置。`QueryTable` 在宽度足够时自动留位。窄表优先显示正文，带菜单的行保留所有操作。
- 删除等危险操作使用独立的 `danger-action` 配色，报错和行情颜色保持原样。旧主题可整组省略这七个颜色变量，继续沿用 `destructive` 配色。只提供一部分时，`assertTheme` 会报出缺少的变量。
- 内置桌面深色下，危险次按钮和确认气泡中的同款按钮，默认、悬停和按住时分别使用 10%、18%、23% 的红底。持续选中或打开时用 28% 红底和 1pt 的 45% 红色内边。
- 鲸紫深色下，危险菜单项成为当前项时使用专用高亮底。`QueryTable` 的键盘当前行仅在行尾有可见、可用的危险操作时使用这一底色。已打开行的选中底优先。
- `RowActions` 行尾的普通操作使用主色字。删除等危险操作使用新的操作红，菜单和批量栏也采用这组颜色。
- `Tag` 的状态标签增加浅底，左右各增加 8 的内边距。沿用 `variant="dot"` 且省略 `tone` 的调用原来只有文字，现在会显示中性圆点和浅底。省略 `variant` 时默认值仍是 `text`。
- `StatCard` 的大数字放不下时，从 30 号（手机 28）降到 20 号，还放不下才出省略号，悬停看全数。同一个 `StatCardGroup` 里有一张要降，整排一起降，卡不变高。手机横排时两张卡等宽，长数字示例在标题或小号数字仍放不下时分行。原来直接截断，`12,345,6…` 看不出是几位数。
- `PaneHeader` 和 `DrawerHeader` 里带名字的返回不再出省略号：放得下写全名，放不下写「返回」，再放不下只留箭头。没写全时悬停看全名，读屏一直念全名。测试里按屏幕上的字找返回钮的，改成按读屏名找。

### 修复

- `QueryTable` 里放得下的字，悬停不再弹一条一样的提示。原来没写 `width` 的列每一格都弹，写了的按字数粗估，窄字母多的编号也会多弹。放不下的照常看全文，按内容定宽的列也是。拿不准的仍会弹：Windows 上按字数估不准的，网页上只松不到一两个点的、两行三行估不准的，字里有制表符的。
- 网页上只给 `defaultValue` 的 `TextField` 显示得出默认值，以前是空的。
- 网页上手机样式的 `Tabs`，页签撑满 44 的栏高，选中的线贴着底线；以前只有字那么高。
- 收起式的 `FilterBar` 放在窄的地方，长的条件用省略号收尾，不再伸到容器外面。
- `SeparatedText` 折行时，行末放得下字、放不下圆点的，那一处不再画圆点；按内容宽排的，最宽那一行后面不画。以前 macOS 把圆点单独放到下一行开头；网页把这一段从中间断开（金额、号码、时间、英文词都可能被拆成两行），或者把圆点顶出框外。按内容宽排时，超长的一段也会在容器内换行。
- `DragHandle` 按得到的范围从 20 见方补到 24，样子不变。
- `FloatingLayer`、`Popover`、`GrowMenu` 点空白处收起，焦点回到打开它的控件，和 `Drawer` 一样。以前焦点没了着落，按回车没有反应，下一次 Tab 从窗口开头走起。没给 `returnFocus`、打开以后也没进去过的 `FloatingLayer` 不动焦点。打开它的控件已经滚出画面的也不回，页面停在原处；按 Esc 收起照旧回去。
- macOS 上点外面的 `TextField`、`SearchField` 把浮层收起，接着打的字都进这个输入框。以前浮层一收完光标就没了，字打不进去。应用等一会儿才收的（先量完位置再改 `open`）也一样。页面直接用 nsh `Input` 的还会这样，要等 NSH 升级。
- 左键点外面收起 `FloatingLayer`、`Popover`，没收完就按回车、空格，不再按到里面的按钮；`Drawer` 里绑在窗口上的回车、空格也不再响。
- `Drawer`、`FloatingLayer`、`Popover`、`GrowMenu` 收起的途中，按 Tab 不再走回正在收起的面里。
- `GrowMenu` 和 `MenuContent` 一开始收起，Tab、方向键和首字母就归页面。以前要等动画放完，这中间按 Tab 没有反应。
- `Popover` 收起到一半又打开，和收完再打开一样：内容重新创建，焦点照样进到里面。以前焦点停在触发器上，打字没有反应。
- 页面自己收起 `Popover`、`GrowMenu` 时，焦点已经在外面的输入框、按钮、行上，就留在那里。以前会被拉回触发器，接着打的字就丢了。
- 浮层里还开着一个 `Popover`、两层一起收的，焦点回到打开外面那层的控件。
- 从没打开过的 `Popover` 随页面卸掉时，不再把焦点放到它的触发器上。
- 浮层里用 `useWindowKeymap` 绑的快捷键，一开始收起就解除。以前要等动画放完，这中间按 ⌘⏎ 还会提交。
- `ComboChart` 的「无数据」和数值不再压在网格线、参考线上。
- 手机上平铺的 `FilterBar` 把刷新、清空和导出留在首行右侧。「更多」与同排的芯片对齐，和工具各有独立的点击区。选项放不下时改写成「问题类型 2」，点开可查看全部选项。放大字体时，长名称会换行，数量仍然可见。日期区间保留头尾两天，同一年只写一次年份，读屏仍念完整日期。宽度和选项不变时，展开再收起会恢复原来的条件和「更多」计数。
- 菜单和选择框给中文和字母、数字混排的选项留足宽度，macOS 上最长的一项读得全。以前「余额USD」这类会少留一点，末尾可能变成省略号。
- `ChatReplyReference` 先截断摘要，作者名写得全；桌面上旁边有摘要时，名字最宽仍是 160。以前长摘要会把三个字的名字挤出省略号。

## 0.5.32（2026-12-30）

换皮肤多了一种选法：六张主题卡。琥珀的主色和警告色调开，用琥珀的升级后主按钮、链接和警告标签会换颜色，别的皮肤不变。

### 新增

- `SkinPicker`：皮肤单选，一行三张卡，每张用那套皮肤的颜色画一个缩小的会话页，下面是色点和名字。和 `ThemePicker` 同宽同列。

### 调整

- 琥珀的主色改深一档（浅色 `#9b4805`，深色 `#db940e`），警告色在这一套里偏黄（浅色 `#95800f`，深色 `#f2e252`），主按钮挨着警告标签时认得出是两种颜色。悬停、按下、链接字、图表主色跟着换。深色的点缀色 `brand` 改成 `#f59e0b`，和浅色一样。

## 0.5.31（2026-12-30）

分段控件能提示「别的分段里有新内容」，分组标题的条数变了会翻一位。升级不用改代码。

### 新增

- `Segmented` 的选项新增 `dot`：右上角一个主色圆点，说明那一段里来了新内容。新增 `flash`：数字每变一次，那一段亮一下主色淡底，说明东西刚归到那里。
- `ContentSwap` 新增 `instant`（换的是另一个对象时直接换，不播）和 `onSwap`（换上新内容的那一刻）。
- 列表行进出、挪动，以及内容自己打开时用的一组动效配方，见动效清单。`createRowShift` 让一行从旧位置走到新位置，`playEnter` 用来给已经挂着的东西补播进场。

### 调整

- 桌面的 `Disclosure`：`count` 变了，新数字从变化的方向滑入，和 `Badge` 一样。手机不变。

## 0.5.30（2026-12-30）

提交按钮的悬停提示能带上快捷键。升级不用改代码。

### 新增

- `FormActions` 新增 `submitTooltip`：提交按钮的悬停提示，写按键（「⌘↵」），或禁用的原因。手机没有悬停，不显示。

## 0.5.29（2026-12-30）

选择框的箭头和清除钮靠近右边框，和左边留白一致。

### 调整

- 桌面的 `SelectTrigger`（也就是 `SelectMenu`、`Cascader`、组合框用的选择框）右内边距从 15 改成 10，可清除的 `Cascader` 清除钮跟着右移。按内容定宽的触发器窄 5。菜单行尾的勾不动，不再和箭头同一条竖线。手机不变。

## 0.5.28（2026-12-30）

看大图改成贴着图片大小的面板，从缩略图展开，缩放跟着指针。拖动排序改成整行跟手，状态标签和行尾操作换了样子。升级要看下面「调整」里拖动排序、`onColumnResize` 和 `ConfirmPopover` 三条。

### 新增

- `MediaViewer` 新增 `originOf`：给出缩略图的位置，桌面就从那里展开、收回那里。`presentation="window"` 铺满专门开来看图的窗口，配 `onEntered`、`onExited`；`MediaViewerItem` 新增 `size`（原图像素），知道就给，不用等图加载完就能定大小。
- 图标 `smile`、`meh`、`frown`：三分制满意度的三档。
- 图标 `megaphone`：系统发的消息、公告。
- `Tag` 的 `variant` 新增 `status`、`level`、`category`：状态带圆点，等级和分类不带；分类不分色调，固定灰底。`dot` 是 `status` 的旧名，照常能用。
- `Button` 新增 `ink="brand"`：主色字，只配 `ghost`，给表格、列表行尾的文字操作。
- `IconBadge` 的 `tone` 新增 `brand`：主色淡底配主色图标。
- `LoadMoreBar` 和 `QueryTable` 的 `more` 新增 `count`：给 `false` 不写条数，按先后匹配的规则列表用。
- `ReorderRow`：拖动排序时一行的外层，管整行跟手和让位。`ScrollArea` 新增 `scrollValue`，接 `createRowReorder` 返回的同名值，自动滚动时拖着的行不抖。
- `RowActionsCell` 新增 `moreSlot`：这一行没有「…」时留出它的位置。`QueryTable` 自己会传，不用改。

### 调整

- `MediaViewer` 桌面不再盖住整个窗口：居中的面板按图定大小，后面是遮罩，点遮罩关闭。100% 是一个图片像素占一个点，`⌘0` 从适合窗口改成实际大小，适合窗口是 `⌘9`；滚轮、捏合、⌘ 加滚动以指针为中心缩放。翻到头时那一侧的按钮变灰，不再消失。只有一张时没有切换钮和缩略图条。手机不变。
- 拖动排序改成整行浮起来跟着指针，别的行实时让出落点（浮起行的前沿越过一行的中线，它就让开），松手滑到位以后才调用 `onMove`；不再画落点线和跟手小卡。抓手固定在行的最左边，内容排在它右边。自己拼列表的，每行外面包 `ReorderRow`，滚动容器接上 `scrollValue`；`SectionList` 不用改。`createRowReorder` 的 `handle` 只剩 `left`，指能按住的范围离行左缘多远，默认 8；`right` 去掉了。
- `QueryTable` 的 `onColumnResize` 改成松手时回调一次，拖动中不再每步回调（NSH 0.11 收到新的列定义会中止拖动）。在回调里做拖动中实时联动的，改成读松手后的宽度。
- 表格行尾的操作靠右排，「…」和表头右端的列设置钮同一条右缘。
- ghost 配 `tone="destructive"` 的按钮平常不铺底，只有红字；悬停才出浅红底和红边。
- `SectionList` 的组头高从 40 改成 34，组尾从 12 改成 4：上一组末行到组头文字 16，组头文字到首行 8。
- 五套皮肤和琥珀的浅色，`background`、`card`、`chat-surface` 换成纯白 `#ffffff`；深色不变。
- `RowActions` 行尾的操作用主色字，删除这类仍是红字；「…」菜单和批量栏不变。
- 生效的筛选条件（`FilterChip`、`FilterPicker`）用主色淡底、主色字和淡边，值加粗。
- 状态标签由没有底的圆点加字，换成浅底、圆点、同色字。左右各多出 8 的内边距，窄的地方放不下时用 `variant="text"`。
- `ConfirmPopover` 的触发器外面多了一层 `View`。触发器写成函数、自己带着的 `flex-1`、`w-full`、`ml-auto`，和横排里的 `self-end`，不再起作用：在 `ConfirmPopover` 外面包一层 `View`，写到那一层上。

### 修复

- `Popover` 的触发器直接写成元素时，用鼠标打开、按 Esc 或按里面的按钮收起，焦点也回到触发器；按 Tab 走出浮层也一样。以前只有写成函数、把 `ref` 交给 `viewRef` 的才回得去，不接的话焦点没了着落，或者停在后面的控件上。收起的同时把焦点送去了别处的，仍以那边为准。
- `ConfirmPopover`、`confirmNear`、`confirmAt` 等接口时，焦点停到页面上，不再留在气泡里的「取消」上。以前用鼠标点了确认（macOS 和网页）：等的时候切走页面，失败后按回车会把气泡收掉，看不到失败的原因；macOS 上按 Tab 走不到页面，点输入框也打不进字；用键盘确认的，这时在输入框里按回车还会再提交一次。写在页面里的 `ConfirmPopover`，等接口时按 Tab 走到触发钮的下一个控件，原来从窗口最前面重新走。
- `Popover` 里的 `ConfirmPopover` 在等接口、`FormPane` 在保存时，点外面、再点触发器都收不掉这个 `Popover`，和 `Dialog`、`Drawer` 一样；有了结果照常能收。以前收得掉，再打开就能对同一条再确认一次，请求发两遍。
- `confirmNear`、`confirmAt` 刚成功、气泡正在收起时又按一下回车或空格，不再重新弹出来，和 `ConfirmPopover` 一样。它们收起时也有了淡出，以前是直接消失。
- `Popover` 里按过 Tab、焦点还在里面时，代码把焦点挪走不再把它收起。以前会当成按 Tab 走了出去。

## 0.5.27（2026-12-29）

批量栏标得出危险操作，表头和单元格一样大，输入框多一种灰底外观。列表行能拖动排序。手机的分组行收紧了一点，行尾的箭头看得更清楚。代码不用改。

### 新增

- 颜色 `chat-surface`（消息区的底，和 `background` 同色）、`rating-star`（满意度点亮的星）、`primary-solid-hover`（`primary-solid` 的悬停底，给自己画实心主色块的页面用，组件库里的按钮不用它）。
- `TextField` 的 `variant` 新增 `filled`：灰底、没有描边，聚焦时描边换成点缀色，占位字深一档。同屏有两个输入框、要一眼分开时用，如 AI 的提问框和发给客户的输入框。底色和 `SearchField` 的 `filled` 相同。手机多行的底和别的多行框一样是卡片，聚焦时多一道描边。
- 图标 `shield`：标出敏感、受保护的内容。没有权限、已锁定仍用 `lock`。
- 图标 `book` 和 `book-filled`：知识库、文档集这类入口，当前页用实心版，图标栏的 20 号有专用图形。单篇文件仍用 `file`。
- 列表行能拖动排序：`createRowReorder` 管拖动、落点和自动滚动，`ReorderHandle` 是行上的抓手，`ReorderArea` 包在滚动容器外面画落点线和跟手小卡。`SectionList` 直接给 `reorder`，其他列表把抓手放进 `ListRow` 新增的 `handle`。松手只报 `onMove(from, to)`，换位和保存由调用方做。松手时按列表当时的位置判，在列表外松手不报；从按下到松手，列表有增减、换了顺序或换成另一条，也不报。抓手能按住的范围是 24 × 24，只有鼠标能用，另给键盘和读屏能用的「上移」「下移」。仅桌面和网页，手机上不出抓手。
- 图标 `grip`：六个点，排序抓手用。

### 调整

- `SelectionBar` 和 `QueryTable` 的批量操作给了 `destructive` 时是红字，和行尾按钮一样。以前只有行尾按钮、菜单和确认钮会变红。
- 行尾按钮和批量操作的红字（`Button` 的 `ghost` 加 `tone="destructive"`），停上去、按下和确认气泡开着时，红底不再加深，改成加一圈 1pt 的红边。行自己变深以后红字也看得清：六套皮肤、深浅两色里，对比最低从 3.65 提到 4.54。按钮大小不变，别的外观的红字不变。
- `QueryTable` 桌面的列名从 12 号改成和单元格同一档：默认 13，紧凑仍是 12。列宽按 12 号字卡得很紧的列，列名可能截断，要放宽几个点。手机不变。
- 多行的 `TextField` 聚焦时只换描边，外面不再加一圈淡色。单行不变，填错了的仍有红圈。
- 只读的灰底标签（`Tag` 的 `soft` 加 `neutral`）底色从 `secondary` 换成半透明的 `fill-subtle`，压在悬停、打开着的行和卡片上都看得出。六套皮肤、深浅两色里，和底的色差最低从 0.002 提到 0.034，标准要 0.025。平常的样子浅色稍深、深色稍淡，尺寸不变。能点的灰底标签不变：它的悬停、按下是一档比一档深的实色。
- 手机的 `TouchRow`、`TouchValueRow` 最少高从 52 改成 48，十行的一组矮 40。行间的线从文字画到卡片右边，不再缩进。
- 手机行尾的箭头换成图标库的 `chevron-right`，颜色从 30% 的灰换成 `text-tertiary`，对卡片底从 1.7 到 2.5:1 提到 4.5:1 以上。颜色 `disclosure` 的名字还在，和 `text-tertiary` 同色。
- 手机分组页面的底 `grouped` 和桌面的 `plane` 同色，浅色不再单独用 `#f2f2f7`。

### 修复

- `TouchPageSheet` 的推入页没给 `back`、或名字留空时，安卓的返回钮读「返回」，原来没有名字。没给 `onPop` 时不出返回钮，原来按了没反应；右滑和系统返回留在这一页，不退页，也不关弹层。
- `TouchPageSheet` 的 `dismissible` 是 `false` 时，iOS 的系统返回（如读屏的返回手势）不再关掉弹层。
- `QueryTable` 换数据时要分几帧换行，这几帧里按的 ↑↓、翻页、Home、End 和回车不再丢，换完照次序补上。回车只在停着的还是按键时那一条才打开，换成别的行就不打开。等请求时按的键照旧不理。

## 0.5.26（2026-12-29）

滑条能在轨道上标出几处位置，按一下跳过去；图标页签栏放不下时，能把多出来的收进「更多」。代码不用改。

### 新增

- `Slider` 新增 `marks` 和 `onMarkPress`：在轨道上标出几处位置（录音里命中的问题），按一下跳过去，标记再密也不挡拖动。指针停在标记旁、手指按住标记时，它变深，上方写着是什么，松手才跳。滑条聚焦时按 ⌥← / ⌥→ 跳到上一个、下一个标记，和按标记一样。给了 `onMarkPress`，按标记就不再调用 `onChangeEnd`。中性、警示、出错除了颜色不同，高度也不同。类型 `SliderMark` 一并导出。
- `DockTabs` 新增 `more`：放不下的条目整个收进末尾的「更多」，不切一半；当前条目一直露着。收起来的有提示时，点亮在「更多」上，菜单里写明是哪个。菜单里的行能拖回页签栏，也能用键盘「移到最前」。不给时照旧横向滚动。类型 `DockTabsMore` 一并导出。
- `DockTabs` 新增 `handle`：创建时交出 `focus()`，把焦点放到当前条目的页签上。用快捷键跳到这一栏时用。类型 `DockTabsHandle` 一并导出。

## 0.5.25（2026-12-29）

键盘和焦点修了一批，图例、横条这类一组能点的行现在只占一次 Tab。代码不用改；测试里连按 Tab 走到第几行、按角色找对话框的，要跟着改。

### 升级时要改

- 图例、给了 `onOpen` 的横条、顶替图例的读数表，一组在 Tab 顺序里只占一站，组里用方向键走，Home、End 到头尾。原来每一行都停。测试里连按几下 Tab 走到某一行的，改成按方向键。
- `Dialog` 的对话框角色只报一次，报在模态层上，标识是 `<testID>-layer`。`<testID>` 那张卡片还接焦点、还有名字，不再说自己也是对话框。
- 占位字放不下时，输入框上面不再另盖一层，`<testID>-placeholder-tip` 没有了。要验占位看不看得全，悬停后找提示里的全文。

### 新增

- `ComposerFrame` 的占位字放不下时出省略号，悬停看全文，和其他输入框一样。
- `Tag` 新增 `returnFocus`、`viewRef`。删一枚要等接口的，标签没了那一刻焦点交给 `returnFocus`；先弹确认框、删完框才关的，写在 `confirmDialog` 的 `returnFocus` 上。一组删完了，用 `viewRef` 把焦点交给「添加」那一枚。
- `ChoiceList` 没写 `invalid` 时跟着外面的 `Field`：有 `error` 就红整块的外框。里面的搜索框不红，读屏也不念「无效」。

### 修复

- 命令面板开着时，Tab 不再走到背后的页面。方向键走到最后一行，下面照样留 8，不贴着底栏。
- 抽屉点空白处收起后，焦点回到打开它的按钮（窗口的根要有 `OverlayScope`）；停在左缘改宽的地方按 Esc 收起，也回得去。
- `Drawer`、`FloatingLayer`、`GrowMenu`、`Popover` 按 Esc 收起后，动画没放完就在外面的按钮、输入框上按的回车、空格不再被吞掉，`GrowMenu` 点外面收起的也一样。按回车、点里面的按钮收起的，和 ⌘⏎，照旧到收完才算。
- `Drawer`、`FloatingLayer`、`Popover` 收起的途中焦点还在里面时（右键点外面收起，或者又按 Tab 走了回去），里面的按钮不再响应。左键点外面收起的 `FloatingLayer`、`Popover` 还不行：没收完就按回车、空格，仍会按到里面的按钮。
- `TextField`、`SearchField` 的占位字被截断时，右键照常弹出粘贴菜单。截得也更准：能放下的字都留着，「が」、键帽和一家人的表情这类组合字不会被拆开。
- `SelectMenu` 只按选项的名字搜。原来搜「错误」会搜出标了错的选项，搜得到不能选的原因。
- `ComboChart` 指着的那一格只换颜色，不加粗，横轴上旁边的字不再跟着消失。焦点环把图上沿、下沿的数值一起圈进去。堆叠柱之间的缝落在整数上，1 倍屏上不再发虚。
- `CheckBox` 半选的那一横是 8 × 2 的实心条，1 倍屏上看得清。
- `AvatarCropper` 窄到两列放不下时，预览排到裁剪区下面，不再挤出对话框。

## 0.5.24（2026-12-28）

组合图能指定停在哪一格、读数放哪里，横条的目标线可以只标数值。代码不用改；测试里按英文图例或读屏文字找图表的，要跟着看一下。

### 新增

- `ComboChart` 新增 `current`：没指着图时看的是哪一格，例如「现在」。底色停在这一格，横轴上的字加粗，图上只写这一格的数值，挤不下的不写，读屏都念得到。指着别的格时先看那一格，移开后回来。
- `ComboChart` 新增 `readout`：`dock` 把读数固定在图下方；`none` 不写读数，页面按 `onActiveChange` 写在自己的位置。不给还是放得下就跟着指针，放不下移到图下方。
- `ComboChart` 新增 `tickCount`，定纵轴写几个刻度，图矮得放不下时少写几个。`left`、`right` 新增 `tick`，只改刻度怎么写，读数和图上的数值不变。`references` 新增 `tag`，定线旁边牌子上的字。
- `BarList` 的 `target` 新增 `missed`：`value` 只让没达标的数值和记号变红，条保持自己的颜色。有目标线时可以用 `legend={false}` 收起图例。

### 修复

- `ComboChart` 指到没达标的那一格时，线上的红圈不再被普通的圆点盖掉。
- 图例的英文大小写统一：「below Target」改成「Below Target」，「above Limit」改成「Above Limit」。横条图例的「On target」改成「Met」，目标是上限时也说得通；读屏念「Target met」。

## 0.5.23（2026-12-28）

状态图标换成一套实心的，只放在要一眼扫到的地方。对话框标题前、字段报错和加载失败行不再放图标，提示条的字改成中性色。代码不改也能编译，主题要补一个 token，另有几处要看一眼。

### 升级时要改

- `Dialog` 的 `icon` 和 `tone` 弃用，直接去掉。危险操作由确认按钮的 `tone="destructive"` 交代，出错和提醒放进正文的 `Alert`；头像、标签这类内容用 `header`。还给着的照样会画。
- `Field`、`FormRow` 有 `error` 时，里面的 `TextField`、`FixedTextField`、`SearchField`、`TimeField`、`ComposerFrame`、`SelectTrigger` 没写 `invalid` 就跟着描红边，并向读屏报「无效」。一个字段里有几个控件、只错了一个时，给对的那个写 `invalid={false}`。
- `Field` 的 `${errorTestID}-icon` 没有了，按它找图标的测试要改。
- 新增颜色 token `info-strong`（中性色文字旁边的说明图标）。用 `theme-import.ts` 生成主题的接入方，升级后重跑一次（`node <组件库>/theme/theme-import.ts --app .`），否则 `assertTheme()` 会报缺这个 token。没重跑的项目照常能运行，但说明图标会变成纯黑，深色下几乎看不见，`nsh check` 也会在 `StatusIcon.tsx` 报错。自己写皮肤的，在浅深两套里各给一个值，在 `info` 的 10% 淡底上对比度 ≥ 3:1。
- 自己画的 `warning`、`circle-x`、`info` 状态图标换成 `StatusIcon`，图标加一句话换成 `StatusText`。这三个线性图标还在，菜单、清除按钮和空状态照旧用它们。

### 新增

- `StatusIcon`：按 `tone` 给图形和颜色。警告是三角，出错是圆圈感叹号，成功是圆圈勾，说明是圆圈 i，只看轮廓也分得开。图标名在 `STATUS_ICONS` 里。
- `StatusText`：图标加一句状态，跟在字段、列表行或消息旁边。折行时图标留在首行；`announce` 让读屏念出操作之后才出现的结果。
- 图标 `warning-filled`、`circle-alert-filled`、`circle-check-filled`、`info-filled`，和小字旁边用的 `info-small`。

### 调整

- `Alert`：标题和正文一律是中性色，语气只染底和图标。桌面图标统一成 14，`sm` 的图标和文字隔 6 → 8。
- `toast`、`Alert`、`StatCard` 的 `attention`、`ChatDeliveryIndicator` 的发送失败换成新图标；出错不再用三角或圆圈叉。`toast` 的「说明」（没写 `tone` 时就是它）图标由灰改蓝，和 `Alert` 一致。手机常驻横幅的图标和文字隔 10 → 8。
- `IconBadge` 的 `warning`、`destructive` 图标换成更醒目的基础色，`success` 换成 `success-strong`。
- `HelpTip` 的 ⓘ 从 12 改成 14，换成笔画合适的小号图形。
- `Segmented`、`SelectMenu` 选项的 `error` 换成出错的圆圈感叹号，大小 12 → 14。
- `Field` 的错误文字、`RetryRow` 和筛选里「结束早于开始」「最小大于最大」的原因只剩文字，左边和控件对齐。`RetryRow` 出现时读屏会念失败原因。

### 修复

- 从 `Field` 里打开的 `Popover`、`Dialog`、`Drawer`、`FloatingLayer`、`TouchSheet`、`TouchPageSheet`，里面的输入框不再把外面那个字段的标签当成自己的读屏名。

## 0.5.22（2026-12-28）

输入框能报光标位置，自己画图也有现成的颜色。代码不用改。

### 新增

- `TextField` 新增 `onSelectionChange`：报光标或选区的位置，只在有焦点时报。按别的按钮以后，最后报的仍是用户离开时的位置，可以在那里插入内容。类型 `FieldSelection` 一并导出。
- 新增 `chartClass`：用 `nsh/base/plot` 自己画图时的颜色，和库里的图同一套。语义色写 `chartClass('success')`，按次序的系列色写 `chartClass({ series: 2 })`，淡一档加 `soft`；第二个参数选节点、连线还是折线。类型 `ChartPart` 一并导出。

### 修复

- `Timeline` 同时给 `continues` 和 `collapseAfter` 时，「展开其余」上面不再多画一段连线。
- 直接写在 `PageIntro` 的 `leading`、`aside`、`children` 里的组件只建一份。以前建两份，都活着，里面的请求、定时器跟着翻倍。

## 0.5.21（2026-12-28）

全库照新版组件标准过了一遍：状态的颜色、尺寸、圆角、键盘和读屏统一。属性改名的地方旧名都还能用。主题要补几个 token；有截图比对，或按读屏名、`testID` 找控件的测试要跟着看一下。

### 升级时要改

- 新增颜色 token `primary-pressed`、`destructive-pressed`、`primary-solid-pressed`、`destructive-solid-pressed`（按下时的颜色）和 `chart-brand`（图表主色）。用 `theme-import.ts` 生成主题的接入方，升级后重跑一次（`node <组件库>/theme/theme-import.ts --app .`），否则 `assertTheme()` 会报缺这几个 token。自己写皮肤的，在浅深两套里各给一个值；皮肤改了某个颜色，而默认主题里它的悬停或按下档写的是固定色值，那一档也要一起给，否则 `theme-import.ts` 报出缺哪个。
- `Segmented` 放不下时自动换成下拉。测试里按 `<testID>-<值>` 找选项的，放不下时改成先打开，再找 `<testID>-list-option-<值>`。
- 加载中的 `Button`、`IconButton` 不再禁用：读屏报忙碌、再按没有反应、焦点留在原处。断言「加载时不可点」的测试改查 `busy`。`RowActionsCell`、`SelectionBar` 里正在执行的按钮也一样，不再变灰，改成转圈。
- 读屏名写全了，按名字找控件的测试要改：标签的删除钮是「移除某某」，通知的关闭钮是「关闭：标题」，可复制的值是「标签 值，复制」，行尾的「详情」带上行名，能点的 `StatCard` 连副指标一起念，`GrowMenuFooter` 连着念下面那一行。
- `SectionList`、`QueryTable` 的当前行改成跟着记录走，不再记第几行。行里没有 `id` 字段的要给 `rowKey`，不给的话数据一刷新就没有当前行了。
- `Combobox` 用 `onSearch` 远程搜索时，从打字那一刻起 `loading` 就要是 true，别等防抖过了才设：等结果时，上一次搜索的选项和「重试」那一行都按不动。
- `confirmDialog` 给了 `destructive` 的，打开时焦点在「取消」上：按回车是取消，按一下 Tab 到确认钮。用键盘操作它的测试，按 Tab 的次数要改。
- 每个窗口的根视图加上 `antialiased`（见「快速开始」）。不加时 macOS 会把深色底上的浅色字加粗，中文笔画容易粘连。

### 改名，旧名仍可用

规则统一成四条：看不见、只给读屏的名字叫 `accessibilityLabel`；等待中叫 `loading`；选中叫 `selected`；几种样子用 `variant`，不用布尔值。新旧都给时以新名为准。

| 新 | 组件和旧名 |
|---|---|
| `accessibilityLabel` | `label`：`Avatar`、`Badge`、`ChatDeliveryIndicator`、`CheckBox`、`CopyText`、`DockIconTab`、`GrowMenuTrigger`、`IconBadge`、`InlineAction`、`MediaButton`、`PresenceDot`、`Progress`、`RatioBar`、`SegmentBar`、`Slider`、`TouchAction`、`TouchTrigger` |
| `loading` | `busy`：`AvatarCropper`、`FormActions`、`RetryRow`；`pending`：`ChatMessage`、`RecordDisclosure`；`refreshing`：`FilterBar`；`submitting`：`TouchComposer`；`active`：`Shimmer`、`ShimmerText`；`loadingText`：`ChoiceList` |
| `selected` | `active`：`SidebarItem`、`TabPanel`；`current`：`ChatBubble` |
| `variant` | `Badge` 的 `dot`、`ring`；`ColumnSettingsButton` 的 `iconOnly`；`Dock` 的 `compact`；`FilterBar` 的 `mode`；`FloatingLayer` 的 `surface`；`GrowMenuTrigger` 的 `footer`；`Kbd` 的 `bare`；`ListRow` 的 `flush`；`LongPressMenu` 的 `scrim`、`inverse`；`MediaButton` 的 `framed`；`PresenceDot` 的 `ring`；`RadioRow` 的 `selectedTint`；`RevealableValue` 的 `indicator`；`SectionHeader` 的 `size`；`Sidebar` 的 `rail`、`collapsed`、`collapsedAs`；`SidebarAccount`、`SidebarGroup`、`SidebarItem`、`SidebarStatusEntry` 的 `collapsed`；`SkeletonRows` 的 `shape`；`SortMenu` 的 `compact`；`StatCardGroup` 的 `joined`；`TouchComposer` 的 `titled`；`TouchGroup` 的 `plain`；`RowActionConfirm` 的 `weight` |
| 回调 | `RadioRow` 的 `onSelect` → `onChange`；`RecordDisclosure` 的 `onToggle` → `onPress`；`RevealableValue` 的 `onToggle` → `onChange`；`ColumnSettingsButton` 的 `onDensity` → `onDensityChange`；`RowActionsCell` 的 `onFocusIn` → `onFocusChange` |
| 语气和颜色 | `FormActions` 的 `destructive` → `tone="destructive"`；`ChatBubble` 的 `borderClass` → `tone`；`TouchRow` 的 `detailClass` → `detailTone`；`Avatar` 的 `tone` → `colors`；`ThemePicker` 的 `accent` → `colors`；取值 `muted`、`default` → `neutral`；指标变化的 `good`、`bad` → `success`、`destructive`；图表 `tone` 的 `chart-1` 到 `chart-5` → `series={1}` 到 `series={5}`，`brand-soft` → `tone="brand"` 加 `soft` |
| 其他 | `Avatar` 的 `ringed` → `hovered`；`Chevron` 的 `open` → `expanded`；`ComposerFrame` 的 `stacked` → `orientation="vertical"`；`RevealableValue` 的 `hoverCopy` → `reveal`、`textClass` → `textSize`；`SeparatedText`、`SeparatorDot` 的 `size` → `textSize`；`SkeletonRows` 的 `leading` → `leadingShape`；`EmptyState` 的 `size="inline"` → `variant="inline"`；`StatStrip` 的 `size` 取 `xs`、`sm`；`SidebarItem`、图标栏 `Tabs` 的 `size="default"` → `md` |

`ChatJumpToLatestButton` 的 `text` 改叫 `label`，原来的 `label` 改叫 `accessibilityLabel`；`SidebarStatusEntry` 的 `title` 和 `label` 也这样改。不给新名时按旧写法认。`ListRow`、`SectionList` 的 `selectOnPress`、`Avatar` 的 `ring`、`Tag` 的 `medium`、`SidebarAccount` 的 `width` 和 `rail`、`DescriptionItem` 的 `copyLabel` 不用再给。

### 新增

- `SelectTrigger` 新增 `opens`：打开的是选项（默认，上下双箭头）还是日历、时间段这类面板（`panel`，朝下的单箭头）。
- 新增公开组件 `LinkedText`：正文里夹链接，每个链接能用 Tab 停到。`ToastLayer` 升为 experimental。
- 输入类补齐 `readOnly`、`invalid`、`disabled`：`TextField`、`SearchField`、`TimeField`、`ComposerFrame`、`TouchSearchField`、`TouchComposer`。`TimeField` 新增 `size`。
- 图片类补齐加载和失败：`MediaButton` 新增 `loading`、`failed`，`MediaViewer` 新增 `onRetry`，`AvatarCropper` 读不出图片时写明原因。
- `Shimmer` 新增 `radius`：光带的圆角跟着包住的那块内容，包一整张卡用 `xl`，亮光不再从四角漏出去。`FilterChip` 新增 `viewRef`，`DateRangeEditor` 新增 `clearable`。
- `Avatar` 新增 `hovered`、`pressed`、`disabled`；`Card` 新增 `selected`；`StatCard`、`TitleSelect`、`CommandTrigger`、`ThemePicker`、`LanguagePicker`、`SwatchPicker` 新增 `disabled`；`CommandTrigger` 新增 `expanded`。
- `Drawer` 新增 `accessibilityLabel`、`autoFocus`、`returnFocus`、`level`；`Dock` 的分栏和 `Drawer` 的宽度能用键盘调。
- `FloatingLayer` 新增 `returnFocus`：按 Tab 走进去以后收起，焦点回到它返回的视图。不给时回到锚点；锚点是选区、或者停靠在窗口边缘的要自己给。
- 按完自己就收走的控件能写焦点交给谁：`returnFocus` 加到 `Button`、`IconButton`、`ToolbarButton`、`InlineAction`、`LoadMore`、`Alert`、`EmptyState`、`ChatReplyReference`、`ChatJumpToLatestButton`、`CallPanelHeader`、`ToastHost`、`ToastLayer`，和 `PaneHeader` 的 `back`、`close`。不写时和原来一样，下一下 Tab 从窗口开头走。
- `MediaButton` 新增 `focusable`，`Disclosure` 新增 `viewRef`。`focusedField()` 能指定窗口：传 `useOverlayWindow()` 拿到的那个，不传时看最近聚焦的窗口。
- `FloatSurface` 新增 `onTouchStartCapture`：按在这块面里的任何地方都会先收到。
- `QueryTable`、`RowActionsCell` 新增 `rowLabel`：行尾操作的读屏名带上是哪一行。
- `SectionList` 新增 `rowKey`：换了数据以后，凭它认出还是哪一条。新增 `onMovePastStart`：停在第一行还往上按时调用，上面有搜索框的，把焦点还给它。
- `ListRow` 新增 `checked`：只能选一个的列表，选中的那行给 true，在行尾打勾；其余行给 false，这一列照样留着，勾上前后文字不挪。
- `ListRow` 新增 `onPointerMove`：指针真的在行上移动时才调用。当前项跟着指针走的建议列表改用它，别再用 `onHoverChange`：方向键把列表滚起来以后，停着不动的指针也会报悬停，当前项就被抢走了。
- `Button` 新增 `autoFocus`：所在的对话框打开时，焦点先落在它上面。给危险确认里的「取消」用。
- `InlineAction` 新增 `tone`，`InlineLink` 新增 `surface`，`ToolbarButton` 新增 `pressedIcon`，`CopyText` 新增 `onError`，`SkinnedCalendar` 新增 `defaultMonth`，`TouchTabBar` 新增 `action`，`SwipeRow` 新增 `defaultOpen`，图表新增 `series`、`soft`。
- `Timeline` 新增 `continues`：长列表一行放一个时，末项也画连线。新增 `ChromeFillContext`：图标栏的底色会变时，状态点外面那一圈跟着变。`ListRow` 悬停、选中时，行里头像上的状态点和角标外面那一圈也跟着行的底变，不再留一圈浅色。
- `ListBox` 新增 `variant="framed"`：边框由它画，圆角和卡片一样，和行同心。
- 几十个叶子组件补上布局用的 `class`。
- `Segmented` 的每一项新增 `disabled` 和 `disabledReason`：只有这一段不能选。它降到 40%，按不动，方向键跳过，悬停看到原因，读屏跟在名称后面念。放在可按的卡片或列表行里时，按它不会执行整行。
- `Segmented` 的每一项新增 `error`：名称后出警示图标，切到别的段也还在，读屏念「有错误」。分语言、分层级填的表单用它标出没填对的那几段。
- `Segmented` 的每一项新增 `icon`：画在名称前。
- `Segmented` 新增 `dropCounts`：放不下时先去掉计数，名称也放不下才换成下拉，宽了再换回来，读屏一直念得到。计数变短时宽度不缩回去。不给时整条换成下拉，计数跟着进选项。
- `SelectMenu` 的选项新增 `error` 和 `disabledReason`：这一项里有没填对的内容、为什么不能选。`Segmented` 换成下拉以后，这两样照样看得到、读得到。

### 调整

- 按下比悬停再深一档，全库不再用变透明表示按下。列表行的悬停、按下、选中、当前项只铺一层底，不再叠深。
- 加载中的按钮不再淡到七成，字读得清。没有图标的按钮用圈盖住字，宽度不变，平时也不再给圈留出一截空位。操作在 `run` 里自己弹确认（`confirmDialog`、`confirmAt`、`confirmNear`）时，问的时候按钮保持按下，点了确认才转圈。
- `confirmDialog` 的 `destructive`：确认按钮从浅红底红字改成实底的红。气泡确认（`confirmAt`、`ConfirmPopover`）不变。
- `Avatar` 悬停不再画品牌色的圈，改成在头像上盖一层。`Timeline` 进行中的那一步有一圈环，没有标题的步骤排在一行。图表里对比用的灰线加深；组合图的柱子、带目标的横条、参考线的牌子圆角 3 → 4。
- `PaneHeader`、`CallPanelHeader`、`Alert`、`EmptyState`、`ConfirmPopover` 的标题从中等字重改成半粗。只有一行的 `ComposerFrame` 两头是半圆；`ChatJumpToLatestButton` 不给文字时是圆形。
- 未勾的框、未选的圈、滑条没走到的那段加深到 3:1 以上。焦点环统一成 1.5 粗、隔 1。
- 提示消失快一点：退场 150 → 100 毫秒。
- `SidebarGroup` 换页时选中底直接换到新的一项，不再滑过去；`slide` 不用再给。
- `ComposerFrame` 聚焦时换成 1 粗的实色边，不再有半透明的边和光晕；`ScrollArea` 里的焦点环也换成实色，都到 3:1 以上。
- `ListRow` 新增 `selectedTone="accent"`：选中铺主色的淡底，只给主列表里正打开的那一行。颜色 token `row-selected` 换成这个颜色；整行贴边的行选中时改用 `selected-tint`，和内缩的行一样。
- `Combobox` 选多个、`ChoiceList` 的 `multiple` 改成左边放勾选框，没选的也画，一眼看出能选几个；行尾不再打勾。`TreeEditor` 的展开箭头挪到最前面，后面是勾选框和文字。手机上 `TouchRow` 的 `checkRole="checkbox"` 和选几个的面板也把圆框放到左边。只能选一个的不变，仍在行尾打勾。
- 桌面 `Switch` 关着时换成浅底、深边、12 的灰滑块，看得出这里有个开关；开着的和手机上的不变。
- 桌面 `Card` 圆角 16 → 14；勾选行、单选行的字 12 → 13，整行的高不变，`RadioRow` 的 `inline` 排版高从 16 改成 20，和 `CheckRow` 一样；带 `footer` 的 `ListRow` 高 8，上下留白和别的行一样；最小一档输入框的左右留白 6 → 13；多行输入的文字右移 4。
- 下拉和最长的选项一样宽，选项再多也停在半行，打开时已选的那项就在眼前；菜单里的字从同一条线开始。
- `StatCard` 的 `tray` 从卡里套卡改成一块平的面板；`tile` 选中时铺底、右上角打勾，不再描一圈边。给了 `attention` 又选中的，描边仍是提醒色。
- 可按的 `Card` 悬停、按下、选中都只换整张卡的底，描边不变；0.5.17 里 `tile` 悬停时描边会变深。
- 页签、图标按钮和收起的侧栏上的提示点，压在选中底上时换成深一档的颜色，外面留一圈所在那一格的底，各套皮肤的深浅色都够 3:1。
- `ChatUnreadDivider` 用主题色的字，两边各一段短线，和日期分隔分得开。`ChatDeliveryIndicator` 的「已读」改成实心圆里打勾。
- `QueryTable` 刷新时旧内容不再变淡，超过 0.3 秒才在底栏写「更新中」。骨架和真内容对齐。
- `QueryTable` 勾选的行不再铺底，只看勾选框；打开着的行和键盘当前行各有自己的底。用鼠标勾选不换当前行，方向键从勾的那一行接着走；详情开着时从打开的那一行接着走，不跳回第一行。
- `QueryTable`：焦点落在某一行的勾选框、行尾操作上时，当前行跟到这一行；0.5.11 起是不设当前行。
- `QueryTable` 按 ↑↓ 时，目标行已经看得见就不滚动；看不见时才滚到刚好露出来。原来每按一下整张表都跟着跳一行。
- `SelectTrigger` 的 `ghost`（排序、每页条数）也有上下双箭头，紧跟在值后面。
- `SidebarItem` 的当前页不再加粗。侧栏每组、`SectionList` 整个列表各占一个 Tab 停靠点，进去以后用方向键走。
- 没选过值的 `Combobox`、`Cascader` 用鼠标点开后，第一下 ↑ 到最后一项，原来是第一项。
- 对话框、浮层打开后焦点落进第一个输入框；`Popover` 按 Tab 走出去就收起。通知画在对话框上面。
- `DonutChart`、`ChartLegend`、`BarList` 指着一项时，其余的只淡图形，名称和数值不变淡；能点的行悬停、按下都有底。折线末端的点、段与段之间的缝跟着图所在的底走，放在选中的卡上不露出一圈白。
- 图上能点的行（图例、顶替图例的读数表、环形图的清单、横条）至少接住 24 高，手机 44，上下两行的点击区不重叠。桌面上只有读数表看得出来，每行高 2；手机上这几种行都隔开到 44。
- 「减少动态效果」打开时，浮层只用 0.08 秒淡入淡出。对话框、看大图、命令面板、通知条，进场没放完就关、关到一半又打开，都从当前画面接着走，不再跳一下。
- `CopyText`、可复制的描述项一直显示复制图标，复制失败默认弹提示。
- `ColumnSettingsButton` 的 `variant="icon"` 从 28 改成 24，和表头里别的图标钮一样大。
- `DateRangeEditor` 已经选了一段时，打开就停在开始日那个月；原来停在本月。
- 琥珀浅色的图表主色换成深一档的橙；表示完成、达标的绿在浅色下深一档。中性皮肤改成纯灰，中性、琥珀补齐了悬停、按下、分隔线、提示字的取值，深色里的离线圈亮一档；海蓝、玫瑰补了手机上主按钮按下的颜色。
- 基础主题、鲸紫、海蓝、玫瑰换了一批取值：提示字、占位字加深到 4.5:1；分隔线改成半透明，在灰底、侧栏上也看得见；悬停、按下、菜单当前行分得开；在线、离线的点在加深的图标栏和选中的行上够 3:1；提示气泡改成不透明；基础主题浅色的图表主色换成深一档的青 `#007a7a`。

### 修复

- `FilterBar` 的「筛选」面板：按 Tab 就收起，键盘到不了「清空筛选」、每条的 × 和「返回」；第二步是日期时，焦点没有跟过去。
- `FilterBar` 里必填的日期条件，编辑器还能「清空」。
- `GrowMenu` 的子菜单，第一项比父行高 1。
- `Highlight`：一行放不下、又命中十几处时，整个应用会退出（引擎 `invalid key`）。命中再多也照常显示，用法不变。
- `QueryTable` 放在 `Dialog`、`Popover` 里时，按回车也会打开当前行；放在里面的 `SectionList` 也能用方向键了。
- `QueryTable` 有自绘按钮或行尾操作时，按 Tab 进来再按 ↓，焦点会丢，回车没反应。
- 带搜索的 `Combobox`、`SelectMenu` 选过值以后再打开，停在最上面，选中的那项可能看不见；用键盘打开后直接按回车，会换成第一项。现在停在选中的那项上。手机上的选择面板、`Cascader` 和菜单，`FilterBar` 里的树，打开时也都看得见选中的那项。选项打开以后才加载完的，到了再停过去。
- `SectionList`、`QueryTable` 停在一行上时数据刷新了，上面插进一条、少了一条或换了顺序，按回车会打开别的记录。现在一直停在原来那条；那条没了，停到它的下一条；一条都认不出就没有当前行。
- `SectionList` 的焦点在一行上时数据刷新，焦点会丢，方向键和回车都没反应。
- `Combobox` 远程搜索，打完字马上按回车，选中的是上一次搜索的第一个。
- `Dialog`、`Popover` 写在 `QueryTable` 的格子里、内容能滚动时，里面的按钮按不动，点到的是底下的行。
- `SkinnedCalendar`：鼠标停在选中的那天上，数字看不见；点开标题里的月份、年份，所有月份挤成一行；选一段时点了第一下没有反应。
- `DateRangeEditor`：结束日落在月末露出来的下月头几天时，数字看不清；鼠标停在日期框上，浅色里几乎看不出变化。
- `DateRangeEditor` 带时间时，同一天里结束早于开始，「应用」变灰却没说原因，没给 `isValid` 的还能应用。现在一律不能应用，在「共 N 天」的位置写明原因，两个时间框的边变红。
- `FilterBar` 从「筛选」菜单点进树形条件时，右边空出一条 20 宽的缝，行底和分隔线到不了边。
- `SkinnedCalendar`：日子、箭头、月份、年份按下有反应；星期那一行不能点，指上去不再变底；翻到五周的月份、点开月份表时高度不变。
- `Tag` 能删、能选的，和 `DocumentTabs` 的页签，按下时底叠了两层，字偏淡。
- `DropdownMenu` 里禁用的子菜单，指上去仍会变底。
- `TouchCascader` 给了 `variant="ghost"` 没有效果，仍是带底、撑满一行的选择框。
- `QueryTable`、`ListRow` 打开着的行和键盘当前行、`TreeEditor` 的键盘当前行上，没勾的框边线太淡。
- `SidebarItem` 收起时，普通计数的圆点错画成红色。
- `DonutChart` 从深色切到浅色时整圈消失（NSH 的问题，绕开了）。
- `BarList` 很短的条画成两头尖；`ColumnChart`、`LineChart` 横轴的日期叠在一起。
- `MediaViewer` 的底是半透明的，底下页面的字透上来。开着时外面重建了 `items`、图还是那几张，也不会再丢掉放大的倍数、把已经看到的图退回加载中。
- `FilterBar` 的树形条件用方向键走到列表滚起来以后，停着不动的鼠标会把当前行抢走，回车勾错一项。
- `LongPressMenu` 的反色菜单在深色里，组标题和补充说明太淡，加深到 4.5:1 以上。
- `Popover`、`DropdownMenu`、`LongPressMenu` 的触发器（内容）、`FilterBar` 的 `leading` 多建了一份看不见的。
- macOS 上 `Popover` 打开后，在 `onOpen` 里把焦点放进输入框，字打不进去；输入框用 `autoFocus` 的有时也会。
- `FloatingLayer`：按 Tab 走进去，或用鼠标按过里面的按钮以后收起，焦点丢了，下一下 Tab 从窗口开头走。点外面收起的，焦点留在点中的地方。
- 用键盘按完，按的那个控件变灰或收走了，焦点会丢，下一下 Tab 从窗口开头走。现在自动接上的：`Button`、`IconButton`、`ToolbarButton`、`InlineAction` 按完变灰；`PaneStack` 进出下一层；`QueryTable` 展开另一行、取消选择；`SelectMenu` 带搜索时按 Tab；`SearchField`、`Cascader` 清空；`FilterBar` 移除条件，或清空以后被收进「更多」；`DocumentTabs` 关掉一页；`ComposerFrame` 的按钮换成另一个；连着弹出的对话框；`MediaViewer` 翻到头。
- `ComposerFrame`：双击「发送」，第二下会按到换上来的「停止」，刚发出去就停了。
- 被截断的字，悬停看不到全文：`DropdownMenu` 的组标题、`ListRow` 的副标题、`ChatBubble` 的名字、`KeywordSearch` 的字段名、`QueryTable` 的合计、`ColumnSettingsButton` 的列名、`FilterBar` 面板里的标题、`LanguagePicker` 的语言名。`ChoiceChip` 放在窄的地方，字不再冲出边框。
- `Segmented` 换成下拉以后，外面比下拉按钮还窄时，按钮会盖住右边的内容。现在跟着收，名称出省略号。
- 同时开着几个窗口，别的窗口的输入框拿过焦点以后，这个窗口的 `CommandPalette` 关掉时，焦点会还到那个窗口去。现在每个窗口各记各的。
- `MediaViewer` 的缩略图每张占一个 Tab 停靠点，图多了要按很多下。现在整条只占一站，停在当前项，换了一项焦点跟过去；Home、End 到第一项、最后一项。
- `ListRow` 禁用时，行里的 `CheckMark` 仍跟着悬停、按下变深。
- 手机上的 `TouchCascader` 还没选时，读屏只念标签，现在和桌面一样念「标签：占位」；占位和标签是同一句的，只念一次。
- 设置的齿轮图标偏了、缺一角。
- 悬停提示折行时把英文单词和数字从中间断开，句号、逗号会落到行首。
- 弹层开始收起以后还能按：双击里面的按钮、连按两下回车，会执行两遍；连按两下 Esc、连点两下幕布，`onClose` 会叫两次。`Dialog`、`MediaViewer`、`Drawer`、`FloatingLayer`、`GrowMenu`、`Popover`，手机的对话框、`TouchSheet`、`TouchPageSheet` 都有。`CommandPalette` 是第二下点到底下的页面，第二下回车进了刚拿回焦点的输入框。现在一开始收起就不再接点按和按键。
- 双击按钮打开 `Dialog`、`CommandPalette`、`MediaViewer`，第二下落在幕布上，刚打开就关了。
- `PaneStack`：连点两下返回会退两级。
- `GrowMenu`：点外面的输入框收起菜单，焦点又被抢回触发器。
- 手机的 `TouchSheet` 开始收起时，高度会先跳一下。
- `TitleSelect` 和 `PaneHeader` 的 `titleSelect`：选项比栏头还宽时，盖住箭头和计数。现在标题出省略号。
- 桌面单行 `TextField` 的占位放不下时，最后一个字被切掉一半。现在出省略号，悬停看全文，和 `SearchField` 一样。
- `DonutChart` 能指的环，圆心自己放几行字时是左对齐的，短的那行偏在一边。
- `CallPanelHeader`：地方不够时标题先被截掉，旁边的热线名却是全的。现在热线名先让。
- `CommandPalette`：窗口矮于 584 时，列表的最后一行和底下的说明条跑到窗口外面。现在列表跟着窗口收。
- 英文文案有四句每个词都大写，改成只有句首大写：「Refresh query results」「Clear filters」「Table settings」「Table columns」。
- `Dialog`、`DialogPanel` 的 `header`、`children`、`footer` 里直接写的组件只建一份。以前标题行和正文建两份，按钮行建三份，几份都活着，里面的请求、轮询、定时器跟着翻倍。为此把正文写成函数的，可以改回直接写。
- `DropdownMenu` 行尾的长说明，截掉一点就有全文提示，刚好放得下就没有。以前按字数估：行里带 ⌘、⇧ 这类符号时会漏，英文放得下时又会多出来。

## 0.5.20（2026-12-28）

会话消息更新时，头像不再重新加载。代码不用改。

### 修复

- `ChatMessage`（桌面和手机）：消息内容、状态更新时，`avatar` 传的头像保持不动。以前每次更新都会重建头像、重新加载图片，看着会闪一下。

## 0.5.19（2026-12-28）

「和 AI 对话」有了自己的图标，和「智能回答」这类入口放在一起时分得开。代码不用改。

### 新增

- 图标 `ai-chat` 和 `ai-chat-filled`：气泡里装着七个点，表示打开以后是和 AI 一来一回的对话，选中时用实心版。点一下就生成的入口、说明内容来自 AI 的标记，仍用 `ai`。

## 0.5.18（2026-12-28）

页签能标出「这一页有事」：点或数字跟着页签走，收进「更多」也看得到、读得到。代码不用改。

### 新增

- `Tabs` 的每一项新增 `badge`（下划线、胶囊、图标三种都有，手机上也有），写 `{ label, count }`。`label` 是提示的内容，比如「等你确认」，读屏跟在页签名后面念。文字页签不给 `count` 是一个点，给了是数字，0 和负数当没有提示。图标页签总是在图标右上角亮一个点，悬停提示里写着 `label`。类型 `TabBadge` 一并导出。
- 有提示的页签收进「更多」时，点亮在「更多」上，读屏念得出是哪几项，菜单里那一行的行尾写着 `label`。
- `DockTabs` 的面板和 `DockIconTab` 也有同样的 `badge`，面板拖到别处时点跟着走。以前自己在图标页签上叠一个定位的点，改成给 `badge`。

### 改进

- 菜单项的 `detail` 写得长、一行放不下时，先截断 `detail`，项名留住；桌面上悬停看全文。以前是项名被挤掉。放得下的和短的 `detail` 没有变化。

## 0.5.17（2026-12-28）

整张可按的卡片不用再自己包一层 `View`，指标卡能标出要注意的数。代码不用改。

### 新增

- `Card` 新增 `onPress`：整张卡是一个按钮，悬停和按下有底色，有焦点环，回车和空格执行。内容里的按钮、开关置灰或加载中时，按它们不会打开卡片。`onDoublePress` 是双击才打开，键盘照样用回车，手机点一下就打开。配套的有 `role`、`selected`、`expanded`、`disabled`、`onContextMenu`、`tooltip`、`onFocus`、`onBlur`，以及焦点进出整张卡的 `onFocusIn`、`onFocusOut`。
- `Card` 新增 `actions` 和 `header`：右上角的「更多」或开关，和内容第一行对齐；按它不会触发卡片，读屏里是单独一项。第一行写进 `header`，右边自动让出位置。`flush` 的卡片用 `actionsInset` 给出操作离边多远。
- `Card` 新增 `height`、`contentClass`（内容怎么排）、`borderTone`（只换描边的颜色，标出要处理的那张），`variant` 新增 `dashed`（「新建」那张）。
- `Popover` 函数式触发器多给一个 `press`：触发器是可按的 `Card` 时，交给它的 `onPress`。`Button`、`IconButton` 照旧不用管。
- `StatCard` 新增 `attention`：写一句原因，标题前出警示图标，描边换成提醒色。指针停在图标上、键盘走到卡片上都能看到原因，手机点图标看。

### 修复

- `ListRow`、`TouchRow` 和 `QueryTable` 的行：里面的按钮、开关、勾选框置灰或加载中时，按它们不再执行整行。以前 macOS、网页和手机都会，例如连点两下「启用」，第二下就打开了这一行。表格里按在置灰的控件上，只选中这一行，不打开。

## 0.5.16（2026-12-28）

菜单和行操作能写清楚「为什么不能点」，菜单项能标出外链。代码不用改。

### 新增

- `RowAction` 新增 `disabledReason`：置灰的原因。直接显示的按钮和批量栏按钮悬停看到，收进「更多」的和 `actionMenu` 的右键菜单写在名称下面，读屏都读得到。能点的时候、正在执行的时候不显示。
- `MenuEntry`（`DropdownMenu`、`openContextMenu`、`LongPressMenu`、`GrowMenu`）新增 `disabledReason`：写在项名下面，长了折行，不跟着项名变淡。没写原因的禁用项和以前一样。`GrowMenu` 的子菜单里有原因时最宽 320。`MenuContent` 的项没有这个字段和下面的 `external`。
- `MenuEntry` 新增 `external`：行尾画外链图标，在快捷键右边，和别的行的勾同一右缘；这一项自己有勾或子菜单箭头时，排在它们左边。读屏名末尾加「打开外部页面」。行首图标照常用。

### 修复

- `GrowMenu`：置灰的父行悬停时不再展开子菜单。以前停一会儿仍会弹出子菜单，里面的项还能执行。

### 修正说明

- 「禁用的按钮不响应悬停，提示出不来」写错了：禁用的 `Button`、`IconButton` 悬停仍会出 `tooltip`，只是 Tab 停不上去，键盘和手机看不到。`Dialog` 的 `footerHint` 照旧用。

## 0.5.15（2026-12-27）

报表用的图表补齐：双轴、参考线、图上数值、可指向的环形图。0.5.14 的代码大多不用改；环形图的默认颜色变了，旁边另放图例的要看一眼「改进」。

### 新增

- 新增 `ComboChart`（experimental）：柱、折线、面积、堆叠和柱线双轴。有负数时往 0 以下画，堆叠的正负分开叠，双轴的 0 对齐。能画参考线并标出没达标的数据，图上可以直接写数值，点图例显示或隐藏系列。指针、方向键和读屏都能逐格读全部系列的值、单位、同期对比和离目标差多少。
- 新增 `ChartFrame`（experimental）：包在任何一种图外面，加载、没数据、出错、未就绪占同一块地方，出错可以重试。
- `DonutChart` 新增 `onActiveChange`、`onOpen`、`active`：各段可以指向、点击、用方向键移动，也能由外面指定哪一段亮着。新增 `labels`：名称和占比写在环外，段数多或地方小时改成清单，段数不限。另有 `unit`、`formatValue`、`class`，每段可给任意 `color`。
- `ChartLegend` 新增 `active`、`onActiveChange`、`onOpen`，和环形图双向联动；新增 `class`，给了高度就能滚动；每行可给任意 `color`。
- `BarList` 新增 `target`：一条贯穿全部行的目标线，没达标的行换警示色并加 ▼ 或 ▲，换了名次整行滑到新位置。新增 `onOpen`，每行可给任意 `color`。
- `Sparkline` 新增 `labels`、`formatValue`、`readout`：指向或用方向键逐点读时间和数值，读数浮在线的旁边，不占布局。手机上由读屏读出每一点。
- 新增 `createSeriesColors`、`chartPalette`（experimental）：默认系列色 24 个，浅深两套；没指定颜色的系列依次取色，并避开已经指定的颜色。几张图要用同一套颜色时用它。

### 改进

- `DonutChart`：几段都没给 `tone` 时，每段取不同的默认色；以前全是品牌色，分不出来。只有一段时仍是品牌色。旁边另放了 `ChartLegend` 又都没给颜色的要改：图例没给颜色时仍全是品牌色，和图对不上。用 `createSeriesColors` 建一份，图和图例都传它给的 `color`，或者两边都写明颜色。
- `RetryRow`：`onRetry` 可以不给，这时不显示「重试」，`actions` 照样能用。
- `EscapeClose`（internal）：取到的是一个函数，调用它才得到此刻的关闭函数，没有提供关闭处理时是 `undefined`。直接用过它的，把 `const close = EscapeClose()` 之后的 `close?.()` 改成 `close()?.()`；只用对话框、抽屉、气泡和输入框的不用改。

### 修复

- `DonutChart`：数据全部变成 0 或清空后，环上会留下一整圈最后那段的颜色，看着像 100%；现在只剩底轨。
- `FilterBar` 收起档在没有可选字段时（字段都进了关键词框）不再放「筛选」按钮，以前点开是一个「暂无选项」的空面板。
- `SeparatedText`：给了 `tooltip`、各段又多到放不下时，整个应用会崩溃（引擎 `invalid key`）。提示改挂在外层的 `View` 上，占位用的类（`flex-1`、`shrink`、`min-w-0` 等）跟着给外层，用法不变。
- `CommandPalette`：底栏的结果数只数能选的行，「没有找到客户」这类禁用的提示行不再算进去。

## 0.5.14（2026-12-26）

新增两套皮肤和几处小接口，另有几处性能改进。代码不用改。

### 新增

- `RetryRow` 新增 `actions`：放在「重试」左边的次要操作，比如复制错误信息的图标按钮。
- `toast.dismiss` 除了 id 也能传 `key`：收起用这个 `key` 弹出的提示，已经不在时什么也不做。手机上的失败提示不会自己消失，问题解决后可以用它收起。
- 新增皮肤 `ocean`（海蓝）和 `rose`（玫瑰）：只换品牌层，明度关系和现有皮肤一致，`theme-import.ts` 和 csp-ui MCP 的 `get_tokens` 都认这两个名字。

### 调整

- 桌面和 web 的 `toast` 带动作按钮时，在 1440 及以上宽的窗口里按内容加宽，最小 356、最大 480；按钮文字较长（英文、日文）时，标题不再被挤成两行。不带动作的，以及更窄的窗口里，仍是 356；手机不变。

### 性能

- `Icon` 的 `loader` 转圈和 `Skeleton`、`SkeletonRows`、`PanelLoading`、`QueryTable` 的骨架脉动限 30 帧，以前按屏幕刷新率一直出帧。
- `SeparatedText`：只有文字变化时（比如每秒走一次的时长）不再把整行连圆点重建，只换那段字。
- `Tag`：文字被截断时，换文字不再重建悬停提示，开着的提示也不会因此关掉。
- 日历（日期、日期范围选择）：打开那一帧新建的视图少了近一半，焦点环等键盘焦点进了日历再建；两个月并排时日期晚一帧画出，静止画面不变，公开属性也不变。

## 0.5.13（2026-12-25）

只有修复，0.5.12 的代码不用改。

### 修复

- `DockTabs`：面板拖到两个页签之间的 4 点间隙里松手，不再掉回原处，会插到插入线所在的位置。页签栏窄、拖动时跟着自动滚动的时候最容易碰到。
- `DockTabs`：把连体条目里的第一枚拖到它左边的插入线上松手，`onDetach` 的 `before` 不再是被拖的面板自己，改报同组剩下的第一枚；以前按它找位置会插错地方。独立页签放到前一枚的右半边等于没挪，不再报 `onDetach`。

## 0.5.12（2026-12-25）

修正 `FixedTextField` 三处问题，代码不用改。

### 修复

- 正在编辑时被禁用，或者随对话框、抽屉一起关掉，现在会触发 `onBlur`，和 `TextField` 一致；以前不触发，命令面板关闭后还可能把焦点还给已经不能编辑的框。
- 界面忙时连着按键，其中的 ⌘Delete 有时少删。框里只有一行时改正；折成几行时仍可能少删，可以撤销。
- 界面忙时连着按键，其中的 ⌥Delete 跨过固定文字、正好删到一个表情中间时会抛异常。现在删到这个表情前面为止。

## 0.5.11（2026-12-25）

表格底栏改成一行注脚，另有几处新增。代码不用改；断言底栏文案、高度或有截图比对的要更新。

### 新增

- 新增 `AiMark`：七个点组成的图标，专门表示 AI，有静止、思考、查资料、输出、完成、失败六种状态。图标新增 `ai`。
- 新增语义色 `ai` 和 `ai-dot`，只给 AI 图标和等 AI 填写的字段用。
- `Button`、`IconButton` 新增 `loadingIcon`：加载时用它替换转圈。
- `Shimmer` 新增 `placement`：`edge` 只在底边扫一道细光，给等 AI 填写的字段用；默认 `fill`，和原来一样。
- 新增 `ShimmerText`：「正在思考」这类文字，进行中时一道亮光从左到右扫过。
- `QueryTable` 的 `loadMore`、`pager` 和 `LoadMoreBar`、`Pager` 新增 `updateFailed`：重查失败、表里还是旧数据时，底栏写「更新失败」。
- `RowActionsCell` 新增 `onFocusIn`：焦点落到里面的按钮上时调。`QueryTable` 据此知道焦点在行里的控件上。

### 改进

- 表格底栏从 48 高改为 28 高，里面的按钮用 `xs` 档。手机不变。
- 计数没加载完写「200 / 450」，加载完写「共 450 条」，不知道总数写「200+」。`Pager` 写「1–20 / 120」，只有一页时写「共 N 条」。
- 「更新于」平时不显示，在计数的悬停提示里；正在更新、更新失败或数据超过 5 分钟没更新时才出现在底栏左侧。
- `SelectionBar` 的按钮改为无底色，与底栏同高；计数写「已选 N 项」。

### 修复

- `QueryTable`：表格还没有当前行时，第一行的「更多」，和画在自定义格子里的菜单、对话框，第一次点会一闪就关，要点第二次。点别的行的，或在格子里打开气泡、按 Esc 收起下拉，第一行会被误标成当前行。NSH 0.11.0 上，「更多」第一次点已经不会关，剩下的是按 Esc 收起后误标第一行；更早的 NSH 两处都有。
- `QueryTable`：Tab 落在第一行的行尾操作按钮上时，按钮会丢掉焦点，按回车没反应。现在焦点留在按钮上，回车执行这个操作，这时不把第一行设成当前行。

## 0.5.10（2026-12-25）

0.5.9 的代码不用改。对话框里的菜单和气泡、`confirmNear`、`ConfirmPopover`、表格行操作的表现有五处调整。

### 新增

- `confirmDialog`、`confirmAt`、`confirmNear` 新增 `onConfirm`、`errorText`：确认后等接口，等待时转圈、防重复点，取消、Esc、点外面都不关；成功才关，失败留在原处写明原因，可以重试或取消。请求没结束前再问同一个操作，不弹确认，按取消返回，中间换成过别的确认也一样，手机同样。等待期间用户去了别处（输入框、按钮、表格、后开的对话框或菜单），接口返回时不抢焦点，按回车也不会重试；从保活的页面（`Activity`）里弹的 `confirmAt`、`confirmNear`，切走页面也算，页面放在对话框里也一样。`confirmDialog` 盖着整个窗口，切走页面不算，新页面里的输入框拿走键盘才算。手机走系统确认框，没有转圈，失败后再弹一次。
- 这三个函数新增 `key`，说明问的是哪个操作，如 `rule:12:delete`；相同就是同一个，不管在哪个窗口、怎么问。不给时，同一个窗口里标题、说明和弹出的位置（按钮或坐标）都相同才算。几条记录用同一句话问时要给，否则一条没结束，另一条点了没反应。
- 上面三个新增 `alternative`（第三个按钮，如「不保存」）和 `checkbox`（勾选项）：给了任意一个就返回 `{ action, checked }`，取消是 `null`；都不给仍返回布尔值。手机的系统确认框放不下勾选项，`checked` 一律是 `false`。
- `ConfirmPopover` 新增 `errorText`、`alternative`、`checkbox`、`anchor`，`onConfirm` 带上勾选结果；不给 `errorText` 时失败照样收起。
- `confirmDialog`、`confirmAt`、`confirmNear` 新增 `returnFocus`：传一个函数，返回收起后焦点还给谁。
- `confirmNear` 的按钮也可以传函数，返回此刻的那一个：表格会重建格子，气泡换到新按钮上。
- `RowAction` 新增 `confirm`：执行前先确认。`weight` 默认 `popover`，气泡贴着按钮或「更多」；给 `dialog` 用居中对话框。确认后等 `run` 返回，失败留在原处。`QueryTable`、`RowActionsCell`、`SelectionBar` 都支持；`run` 多一个可选参数，是勾选项的状态。
- `actionMenu` 新增第三个参数 `at`（右键的位置），确认气泡弹在那里；状态从 internal 升为 experimental。第二个参数 `row` 要给，不给分不出是哪条记录：一条没执行完，在同一处对另一条做同一个操作会没反应。
- `RowActionsCell` 新增 `paused`：返回 `true` 时点了不执行、也不弹确认；新增 `onAsk`：要弹确认时先调。`QueryTable` 用它把那一行设成当前行。新增 `owner`：同一张表的格子传同一个对象，格子重建后开着的确认接到新按钮上。
- `QueryTable` 新增 `rowKey`：一条记录的标识，默认用行的 `id`。后台刷新换了新的行对象时，凭它认出还是同一条。
- `SelectionBar` 新增 `rows`：勾选的是哪几条，其中有一条正在执行同一个操作时按钮不可点。`QueryTable` 里的批量栏已经带上。
- 新增 `FormPane`（experimental）：抽屉表单和整页表单共用的版面，正文滚动、操作行固定在底部，下面还有内容时操作行上缘出分隔线；`busy` 为真时所在的抽屉关不掉。
- `FormActions` 新增 `hint`：按钮左边的一句提示，如「有未保存的修改」。
- 新增 `useDrawerLock`（experimental）：保存中让 `Drawer` 不报 `onDismiss`，并禁用 `DrawerHeader` 的返回、上一条、下一条和关闭；放在 `Dialog` 里时，对话框的 Esc 和点遮罩也不生效。`PaneHeader` 的 `back`、`close` 新增 `disabled`。
- `Popover` 新增 `dismissible`：给 `false` 时 Esc、点外面、再点触发器都不关。
- `SidebarItem` 的 `icon` 改为可选：不给就是纯文字行，文字与组标题左缘对齐；侧栏收成一列图标时显示名字的第一个字，可用 `shortLabel` 指定。
- `Sidebar` 新增 `collapsedAs`：给 `hidden` 时整栏收到 0 宽，Tab 和读屏都进不去；默认 `icons`，和原来一样。

### 调整

- `Dialog` 里弹的右键菜单和 `confirmAt`、`confirmNear` 气泡画在对话框上面，不再被遮罩压住。它们开着时按 Esc 只收它们；原来会连对话框一起关。
- `confirmNear` 的气泡跟着按钮滚动，收起后焦点回到按钮，再点一次按钮是收起，等接口时不收；原来气泡停在原处，焦点不还，再点会重新弹出。
- `ConfirmPopover` 等 `onConfirm` 返回时，用户已经去了别处（进了输入框或表格、按 Tab 走开、开了对话框或菜单、切了页面），收起后焦点留在那边；原来总会把焦点拉回按钮。窗口的根没有 `OverlayScope` 时，点空白处也算去了别处；单窗口应用包一层 `<OverlayScope main>` 就能分清。
- `QueryTable` 的行操作执行中遇到后台刷新，按钮仍然禁用，直到这次操作有结果；原来刷新后就能再点，同一条记录会提交两次。行既没有 `id`、也没给 `rowKey` 时认不出，和原来一样。
- `QueryTable` 的行操作和批量操作共用一份执行中的记录：同一条记录上 `key` 相同的操作没结束前，行尾、右键菜单、批量操作和画着这条记录的别的表格都不能再执行它。原来批量操作只看批量栏自己，取消勾选再选同样的行就能再执行一次；现在只看记录和操作，不看问话：上一个确认还在等接口时，别的记录、别的操作照常能问，在同一处、问同一句话也行，改选别的记录不用等上一批结束。

### 修复

- macOS 真窗口里，`ConfirmPopover`、`confirmAt`、`confirmNear` 打开后焦点没有落到取消钮上，回车没有反应。
- `ConfirmPopover` 的 `skip`：没回来之前再点，会重复执行一次。

## 0.5.9（2026-12-24）

列表的分隔线按统一规则显隐，另有几处新增。代码不用改；有截图比对的列表要更新。

### 新增

- `SectionList` 新增 `dividers`：等高行也能画行间分隔线，预览行默认就有。
- `LoadMoreBar` 新增 `compact`：给单列列表用的底栏，28 高，只写「8/12」，更新时间在悬停提示里。
- 图标新增 `inbox`、`inbox-filled`。

### 改进

- `SectionList`：组头与首行之间也画分隔线；上下任一行悬停、选中或是键盘当前行时，那条线淡出；组头吸顶时首行那条淡出。
- 下拉（`DropdownMenu`、`SelectMenu`、`Combobox`、`Cascader`、`MenuContent`、右键菜单）用指针点开时不再高亮第一行，按了键才有当前行。
- `SidebarGroup` 传 `slide={false}` 时，选中底直接换到新项，不再淡入淡出。

### 修复

- `SectionList`：滚回最顶上后，组头的吸顶投影有时还留着。

## 0.5.8（2026-12-23）

图表换数据时连续变形，另修正几处颜色和截断。代码不用改；用 `brand-soft` 画的段和线会比原来浅，有截图比对的要更新。

### 改进

- `LineChart`、`DonutChart`：换数据时从原来的形状变到新形状，不再整张重画；折线格数变了也接得上，连着换几次不跳。环形图删段、换顺序时始终是完整的一圈。`ColumnChart`、`BarList` 第一次出现时从 0 长出。
- `LineChart`：光标线和圆点随指针滑到下一格，圆点贴着线走，换数据时也不离开线；中间缺数据时断口两端各画一个小点，看得出是缺数据。

### 修复

- 图表：`brand-soft` 在画布上画成了实色，和 `brand` 分不出来，也和图例的点对不上。改正后，用 `brand-soft` 的段和线会比原来浅。
- 图表：网格线在深色下几乎看不见，改用 `chart-track`。
- `LineChart`：纵轴的「100%」被截成「100…」；换成更短的数据后，光标仍指着已经没有的格。`ColumnChart`、`BarList` 指着的那一格没了之后，其余的一直淡着。现在折线和柱图改指指针下面的那一格，横条在指针下面没有行了就取消指向。

## 0.5.7（2026-12-23）

只有新增，0.5.6 的代码不用改。

### 新增

- 新增 `FixedTextField`（experimental）：一句话里夹一段改不了、删不掉的文字，前后随便写；外框、聚焦、出错和字数同 `TextField`，写满一行后换行、框跟着长高。

## 0.5.6（2026-12-23）

只有新增，0.5.5 的代码不用改。

### 新增

- `QueryTable` 新增 `actionsOverflow`，`RowActionsCell` 新增 `overflow`，`splitActions`、`actionsWidth` 新增第三个参数：默认 `absorb`，只多出一个操作时仍直接显示；`strict` 照样收进「…」，各行直接显示的个数一致。
- `SectionList` 的行新增 `revealActions`：给 `always` 时行尾操作一直显示，内容给它让出宽度；不给仍是悬停或行内有焦点时显现。

## 0.5.5（2026-12-23）

只有修复，0.5.4 的代码不用改。

### 修复

- `TitleSelect`：标题字号与行高放在按钮自己的文字上（`Button` 新增 `labelClass`），panel 档 16 号标题不再被按钮 12 号字的行高夹住、英文的 g、y 下伸部被裁；pane 档的文字也按 13 号的行高 20 排。标题文字的 testID 是 `${testID}-label`。当前值暂时不在 `options` 里（选项还在加载）时，按最长选项留的宽度不再丢失，计数不往左挪。

## 0.5.4（2026-12-23）

新增面板组 `Dock`、`DockTabs`，另按设计复审调整 0.5.0 的三个列表组件：间距、对齐、吸顶投影和搜索命中的对比度。代码不用改；断言了下面几项尺寸或颜色的测试要跟着看一下。

### 升级

- 新增颜色 token `brand-text-selected`：用 `theme-import.ts` 生成主题的接入方，升级后重跑一次（`node <组件库>/theme/theme-import.ts --app .`），否则 `assertTheme()` 会报缺这个 token。自己写皮肤的，在浅深两套里各给一个值（选中底上对比度 ≥ 4.5:1）。

### 新增

- 新增 `Dock`（experimental）：NSH `DockArea` 套上工作台皮肤的面板组，页签栏 48 高、组之间只有 1pt 分隔线，拖页签可拆组、并组、调顺序；配套 `DockIconTab`（28 见方图标页签）、`DockDragPreview`（拖动预览）、`DockDropIndicator`（放置提示），`onDropTarget` 报出拖动中的落点。
- 新增 `DockTabs`（experimental）：多个可切换组合的页签栏，独立面板是一枚图标页签，组合是连体页签；图标可拖出、可插到别的条目前后，由 `onDetach` 报出。`dockDragValue` 从拖放值里取出面板 id，给内容区的放置目标用。
- `Avatar` 新增 `ring` 与 `ringed`：可点头像桌面悬停画一圈品牌色环，悬停提示随之外移，和环之间保持普通提示的间距；头像和名字共用悬停态时用 `ringed` 由调用方控制。`textTooltip` 新增第四个参数 `gap`。

### 修复

- `Pill`：外层变窄时文字截断，不再从胶囊里溢出。
- `MediaViewer`：放大后可以拖动平移，点图片以外的空白处关闭，底色改为半透明。
- `DropdownMenu`、右键菜单：带子菜单的项给了 `disabled` 时，父行像普通禁用行一样淡出，读屏报 disabled，箭头照样显示。
- `Highlight`：选中行里的命中段换 `brand-text-selected`（新 token），青、紫、琥珀三套浅色皮肤在选中底上也到 4.5:1；本来是 500 / 600 的文字（`ListPreview` 的标题、主题），命中段另加 1pt 点状下划线。
- `ListPreview`：单行摘要也至少 20 高；标题与时间之间只隔一次 8，没有时间时不留空。
- `SectionList`：预览行带头像（leading）时，头像左缘与组头文字对齐，头像到正文 12。
- `stuckShadow()`：去掉叠在投影上的 0.5pt 分界线，改为单层向下的软影（浅色同 Whale 的吸顶投影）。
- `TitleSelect`：在栏头里箭头到计数 8，与纯文字标题到计数相同；panel 档按 16 号字给触发器留宽，换成短的数据源时箭头和计数不挪。`DropdownMenu` 新增 `valueFontSize`。

## 0.5.3（2026-12-23）

只有新增，0.5.2 的代码不用改。

### 新增

- 菜单项新增可选字段 `testID`（`DropdownMenu` 的 `MenuEntry`、`MenuContent` 的项，触控菜单同样生效）：写了就用它做这一行的 id，不写仍是 `${菜单 testID}-item-${序号}`。按权限、状态增减的菜单在每一项上写它，其余项的 id 就不随增减变化。子菜单的行 id 前缀改为父行自己的 id。

## 0.5.2（2026-12-23）

多窗口应用里，确认框、右键菜单和提示显示在触发它的窗口。单窗口应用和手机不用改，行为不变。

### 新增

- `OverlayScope`（experimental）：包在每个窗口的根，里面再各放一个 `ContextMenuHost` 和 `ToastHost`。`focused` 报本窗口是否聚焦，主窗口另传 `main`。窗口关闭时，没回答的确认 resolve false，没收起的提示移到主窗口。
- `confirmDialog`、`confirmAt`、`confirmNear`、`openContextMenu`、`toast.show` 新增可选的 `window`。不传时用最近聚焦的窗口，右键菜单用指针所在的窗口；传 `'main'` 固定在主窗口。
- `useOverlayWindow()`、`activeOverlayWindow()`（experimental）：在组件体里、在事件处理函数里拿到窗口，等完请求再弹确认时传给 `window`，用户中途切了窗口也弹在发起的窗口。

### 修复

- `Dialog`：两个窗口各开着一个对话框时，Esc 关的是聚焦窗口里的那个。

## 0.5.0（2026-12-23）

新增三个列表组件（都是 experimental），另有几处细节调整。0.4.0 的代码不用改；断言了下面几项外观的测试要跟着看一下。

### 新增

- `SectionList`：分组长列表（按天、按状态插组头），基于 `List` 虚拟滚动。
  - 组头：滚过时吸顶，吸住时才带投影；底色跟随所在的面，放在抽屉、浮层里不会露出窗口底色。
  - 键盘：↑↓ 换打开的那条，回车打开。`keyScope` 决定按键在什么范围响应：默认只在列表有焦点时，也可以整页。已打开一条时，右键别的行不移动键盘光标。
  - 加载：`onLoadMore` 滚到底追加；`footer` 放加载更多、骨架、失败重试；`onMovePastEnd` 在 ↓ 走过最后一条时取下一页。
  - 状态：`hidden` 在列表收起时从打开的那条起算；`active` 是受控光标。
  - 行：由 `renderRow` 给出内容、`testID`、`tooltip` 和读屏名。
- `ListPreview`：收件箱式列表行的内容。标题与时间、主题与状态、摘要、信息行从上到下依次减重。放在 `ListRow` 或 `SectionList` 的行里，字号、颜色、行高由组件定。
- `TitleSelect`：标题本身就是切换（「在线留言 ⌄」），切换的是整份数据。`PaneHeader` 新增 `titleSelect`，给了就代替 `title`，读屏标题仍在原处。
- `stuckShadow()`：组头、表头吸住时的下投影，浅深两套。

### 调整

- `Segmented` 的计数与名称同字号、常规字重：选中时次要色，未选中与名称同色；名称与计数的间距加大一档。
- `Button` 的 `trailingIcon="chevron-down"` 全库统一为 12。
- `Highlight` 的命中段只加重不减重：放在 semibold 标题里时，命中段仍是 semibold。

### 修复

- 开发热重载下，竖排 `Timeline` 不再报「not a function」。

## 0.4.0（2026-12-22）

组件库改名 Nacre UI，包名从 `nacre` 改为 `nacre-ui`，组件和 API 没有变化。公开仓库改为 `Lemenxzy/nacre-ui`，旧地址自动跳转。

### 升级

- 先把依赖换到 0.4.0：本地克隆在克隆目录里 `git fetch --tags && git checkout v0.4.0`（目录可顺手改名为 `nacre-ui`，同时改 `nsh.json` 里的 `path`）；Git 依赖把 `tag` 改为 `v0.4.0`、地址改为 `Lemenxzy/nacre-ui`。0.3.x 只有 `nacre` 入口，不换版本只改名会找不到 `nacre-ui`。
- 应用的 `nsh.json` 依赖键从 `"nacre"` 改为 `"nacre-ui"`，再运行 `nsh build` 刷新 `nsh.lock`。
- 导入路径整体替换：`'nacre'` → `'nacre-ui'`，`'nacre/chat'`、`'nacre/call'`、`'nacre/testing'`、`'nacre/theme.json'`、`'nacre/tailwind.json'` 同样把前缀换成 `nacre-ui/`。
- 主题校验的报错前缀从 `Nacre theme` 改为 `Nacre UI theme`，断言了报错原文的测试要跟着改。
- MCP 资源地址仍是 `nacre://…`，不用改。

## 0.3.5（2026-12-21）

只有新增，0.3.4 的代码不用改。已在 NSH 正式版 0.10.1 上验证。

### 新增

- `Cascader` 新增 `variant`：`ghost` 只有字和 ⌄，悬停才有底，按内容收缩，用在描述列表里就地改值；默认 `field`，行为不变。

## 0.3.4（2026-12-18）

只有新增与修复，0.3.3 的代码不用改。

### 新增

- `ListRow` 新增 `selectOnPress`：按下就选中的主从列表（左列表右详情）不画按下底，切换时不再闪一下灰。

### 修复

- `RevealableValue` 的 `truncate` 传 `false` 时，脱敏值和明文都可以换行，长邮箱能完整核对；默认仍只截断脱敏值。

## 0.3.3（2026-12-18）

只有新增与改进，0.3.2 的代码不用改。

### 新增

- `Avatar` 新增 `onImageError(src)`：图片加载失败时回传失败的地址，调用方可以换一张备用图。

### 改进

- 桌面 `Avatar` 边长 64 以上时，首字按边长的三分之一放大，和人形一样随尺寸变化，两个宽字母也能完整显示；适合展开查看的大图（可配 `shape="rounded"`）。

## 0.3.2（2026-12-18）

只有新增与修复，0.3.1 的代码不用改。

### 新增

- `Tabs` 的 `variant="document"` 新增 `onReorder`：传入后可左右拖动文档页签，相邻页签让位，松手时回传含首页和溢出项的完整顺序；键盘用 Ctrl+Shift+← / → 移动聚焦的页签。首页固定，选中项不变。
- experimental：`TouchTabBarAction`，与 `TouchTabBar` 同一底线、靠右的单独玻璃圆钮（iOS 26 tab 栏旁的搜索钮）。
- `TouchSearchField` 新增 `surface="glass"`（玻璃顶栏里的搜索框）、`size`（`sm` 36 / `md` 44，整页搜索用 `md`）与 `autoFocus`。
- `ChatBubble` 新增 `wrapSurface`：只包住气泡面，给长按菜单这类以气泡为对象的包装用，iOS 系统菜单浮起时名字和时间不跟着浮起。
- 新图标 `arrow-right-left`。

### 修复

- `QueryTable` 所在页面隐藏后交出焦点，不再截走其他页面的 ⌘C 复制。

## 0.3.1（2026-12-18）

只有新增与改进，0.3.0 的代码不用改。

### 新增

- `Tabs` 新增 `variant="document"`：浏览器式文档页签，用于在同一面板并行打开多份记录。首页固定在第一位，其余页签可关闭（`onClose` 只报告目标，关闭后选中哪一项由调用方决定），放不下的收进「更多」菜单，可带编号后缀。
- `FilterBar` 收起档新增 `sidebar`：用于列表侧栏时，字段搜索、筛选和 `controls` 排成一行，生效条件在筛选浮层里管理；`summaryField` 指定的条件单独生效时，筛选入口直接显示它的短值。
- `SortMenu` 新增 `compact`：只显示排序图标，悬停提示和读屏读出当前字段。
- `CommandPalette` 的 `renderPreview` 多一个参数 `select`，预览里的按钮可以直接选中当前项。
- `PaneHeader` 的 `close` 新增 `shortcut`，在悬停提示里显示快捷键（按键由所属面板绑定）。
- `animateLayout` 新增 `'resize'`：分栏变宽或变窄时只移动现有视图，换行的控件不留淡出的副本。

### 改进与修复

- 可点的 `Avatar` 在桌面悬停时用 `label` 显示提示。
- 「概览」这类页签按内容占宽，与下方内容左对齐。

## 0.3.0（2026-12-17）

已在 NSH 正式版 0.10.0 上验证，也兼容 0.9。

### 升级时要改

- `DropdownMenu` 的 `alignToValue` 改名为 `selectLike`，行为不变，旧名不留别名。
- 删除导出 `ChatTimeDivider`（`nacre/chat`），改用 `ChatSystemLine`：居中的系统行，撤回提示和系统文字消息都用它，可被定位、搜索命中、右键。
- 删除导出 `TOUCH_CELL`，改用 `touchCell()`，配 `touchSeparator()` 使用。
- NSH 0.10 起，没写参数类型的 `computed((previous) => …)` 会被推成加载信息而报类型错（NSH #6341 在 0.10.0 之后修复）。组件库内部已按 `(previous: T | undefined) => …` 写明；应用里有同样写法的也要这样改。

### 改名，旧名仍可用

显示模式不再用布尔参数。旧参数标为弃用，新旧都给时以新参数为准：

| 组件 | 旧 | 新 |
|---|---|---|
| `Tabs`（rail） | `compact` | `size: 'default' \| 'sm'` |
| `ToolbarButton` | `compact` | `display: 'labeled' \| 'icon'` |
| `Pager`（`QueryTable` 的 `pager` 一并透传） | `compact` | `variant: 'default' \| 'minimal'` |
| `PaneHeader` 返回钮 | `back.compact` | `back.variant: 'labeled' \| 'icon'` |
| `RadioRow` | `inline` | `variant: 'default' \| 'inline'` |
| `Alert` | `inline` | `variant: 'default' \| 'inline'` |

### 新增

- stable：`PanelLoading`，面板统一的加载与空态。
- experimental：`FormGroup` / `FormRow`（分组设置卡），`LanguagePicker`，`RecordDisclosure`，`DisclosureContent`，`SeparatedText` / `SeparatorDot`（用圆点分隔的行内文字），`SwipeRow`（触控左滑操作），`ChatSystemLine`，`bubbleRadii`，`textParts` / `joinText`，`touchContentInset` / `touchPageValue` / `touchTextStyle` / `TOUCH_PAGE_TOKENS`。
- `QueryTable` 新增 `headerAccessory`：叠在表头行右端、不占列宽，适合放列设置钮。
- `Tabs` 新增 `bar="pane"`：页签栏与栏头同高（48）。
- `Avatar` 新增 `shape`（`circle` / `rounded`）与按人取色的 `colorSeed` / `colorIndex`。

### 改进与修复

- 消息气泡改为两侧同色的干净版，名字和时间移到气泡外，组头对齐收发气泡外沿。
- 统计横条的格子可点、可平分整行；`StatCard` 的环比固定在数字下面。
- 图标栏放大一号（格子 36、图标 20），当前页用实心图标；纯图标操作都有悬停提示。
- 筛选菜单与下拉按触发器和选项定宽；命令面板在窄窗口里不再偏左。
- `QueryTable` 换完一批后重查不再先看到骨架淡出；换页与筛选后的重建分帧进行。
- 动效散值收进 token；颜色主题与文档站色表同步更新。
- 文档站与画廊重做，手机画廊与 PC 画廊同一套结构。

## 0.2.0（2026-12-09）

尺寸名与语气名按组件标准（`docs/component-standard.md`）§1、§2 统一。

### 升级时要改

- `ListRow` 的 `size`：`md` 从 36 改为 32（原来 `sm` 的紧凑行），默认档改名 `lg`（36）。原来写 `size="md"` 的改成 `size="lg"`；原来的 `sm` 仍可用，等同新的 `md`。显式给了 `height` 时一律以它为准，不再被 `size` 盖掉；紧凑行的水平内边距不随 `height` 变，触控端定高不到 44 的可点行由 hitSlop 把点击区补到 44。
- `QueryTable` 的 `density` 与 `ColumnSettings` 的 `density` / `onDensity`：紧凑档叫 `compact`，`onDensity` 现在回调 `'compact'`（原为 `'dense'`），参数类型收窄为新增的 `TableDensityValue`（`'default' | 'compact'`），只存这两个值的调用方可以直接把 setter 传进去。输入一侧（`density`、`TableDensity`）仍认 `'dense'`、按紧凑画；读回旧版本存下的值时，校验要同时认 `'compact'` 和 `'dense'`。
- 下面这些导出已删除，没有保留旧名：
  - `nacre/chat` 的 `ChatComposerFrame` → `ComposerFrame`。
  - `nacre/call` 的 `CallStatusCard` → `CallPanelHeader`（通话面板的表头，状态卡的其余部分由应用自己排）。
  - `TouchTextArea` → `TextField` 加 `multiline`（行数用 `rows`）。
  - `RailTabs` / `RailTabItem` → `Tabs variant="rail"`。
  - `POPUP_CARD`、`fadeStyle`、`SHELL_CARD_CLASS`：没有替代。内容区不再画浮卡，弹出面用 `FloatSurface`。

### 改名，旧名仍可用

已标弃用，两者都给时以新名为准：`ListActionRow` `size="md"` → `lg`，`IconBadge` `size="sm"` → `xs`，`Button` `tone="danger"` → `destructive`，`Badge` `tone="attention"` → `destructive`，`toast.show` 的 `kind` → `tone`（`error` → `destructive`），`QueryColumn` 的 `tone` → `emphasis`，`DescriptionList` `density="comfortable"` → `default`，`FloatSurface` 的 `bare` / `solid` / `mark` → `variant`（`shadow` / `solid` / `mark`）。

### 其他

`TEXT_SIZE` 升为 stable。
