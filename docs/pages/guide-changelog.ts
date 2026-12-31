import type { GuideDoc } from '../types'

/** 更新日志：文档站「开始」分组的一页，MCP 经 get_component('changelog') 与 nacre://changelog 读到；包根目录的 CHANGELOG.md 由 ui-docs 从这里生成 */
export const doc: GuideDoc = {
  kind: 'guide',
  key: 'changelog',
  title: '更新日志',
  summary: '每个版本改了什么，升级时要改哪里。',
  markdown: `版本号写在 \`nsh.json\`，每个版本在仓库里有同名 tag（如 \`v0.3.0\`）。NSH 按版本号缓存模块，升级组件库时以 tag 为准。0.x 期间，stable API 的破坏性变更进入次版本；experimental 与 internal 的导出随时可能变，见导出清单 \`exports.json\`。

## 0.5.33（2026-12-31）

拖动表头调整列宽时，应用可以逐步收到新宽度。按钮、数字和折叠面板会随状态变化显示过渡。危险操作改用独立配色。

从 0.5.27 升级时，也请核对 0.5.28 中的排序把手、桌面看图、状态标签宽度和 \`ConfirmPopover\` 的触发器布局。表格调宽回调和操作列的留位方式以本版为准。1 倍屏没核。

### 新增

- 新增三个实验性导出。\`Collapse\` 按 \`open\` 展开或收起内容。\`Digits\` 接收排好格式的字符串，只滚动变化的数字。\`IconSwap\` 在同一位置交替显示图标。
- \`Button.done\` 可以传成功状态或成功次数。每次开始前设为 \`false\`，成功后设为 \`true\`，或在每次成功时把次数加一。\`loading\` 结束后显示对勾并播报「完成」，1.5 秒后恢复，按钮的读屏名不变。
- \`StatCard\` 新增 \`fullValue\`：值写成缩写（「1.23 亿」「12.3M」）时的全数。悬停看它，读屏念它。
- \`Sparkline\` 新增 \`color\`：折线、填色和圆点都用它，优先于 \`series\` 和 \`tone\`。这条线代表的渠道在同一页别的图里有自己的颜色时用。
- 手机上 \`ColumnChart\`、\`LineChart\`、\`ComboChart\`、\`Sparkline\` 能逐格读数：点一下停在那一格，横拖跟着手指走，松手停在最后一格；再点同一格或图外收起。竖着滑照常滚动页面。\`ColumnChart\` 和 \`LineChart\` 给了 \`onActiveChange\` 的，和桌面指着时一样报是哪一格，读数由页面写，放在图下方；没给的，在横轴的位置写 \`describe\`。以前手机上只看得到 \`ComboChart\` 默认的那一格。

### 调整

- \`EmptyState\` 的插画现在也会在触屏设备上显示。整页空态使用随主题色变化的 192 × 112 插画，表格等小区域使用 128 × 75 灰色插画。自绘插画可传 \`illustrationAsArt\` 沿用整页布局。
- \`Avatar.placeholder\` 可指定默认头像。未提供头像地址或图片加载失败时，显示这张图。
- 按钮在原图标、加载和完成状态之间过渡。徽标和分页数字按位变化，指标卡涨跌箭头在原位切换。折叠内容和箭头一起开合，日历翻月时日期行滑入。开启「减少动态效果」时，数字、折叠高度和月份直接到位，图标只短暂淡入淡出。
- \`QueryTable\` 的 \`onColumnResize\` 在拖动中逐步通知。应用每步传回新列宽时，在 NSH 0.11 上也能连续拖动，松手时不会重复通知。
- \`RowActionsCell\` 的 \`moreSlot\`：这一行没有「…」时留出它的位置。\`QueryTable\` 在宽度足够时自动留位。窄表优先显示正文，带菜单的行保留所有操作。
- 删除等危险操作使用独立的 \`danger-action\` 配色，报错和行情颜色保持原样。旧主题可整组省略这七个颜色变量，继续沿用 \`destructive\` 配色。只提供一部分时，\`assertTheme\` 会报出缺少的变量。
- 内置桌面深色下，危险次按钮和确认气泡中的同款按钮，默认、悬停和按住时分别使用 10%、18%、23% 的红底。持续选中或打开时用 28% 红底和 1pt 的 45% 红色内边。
- 鲸紫深色下，危险菜单项成为当前项时使用专用高亮底。\`QueryTable\` 的键盘当前行仅在行尾有可见、可用的危险操作时使用这一底色。已打开行的选中底优先。
- \`RowActions\` 行尾的普通操作使用主色字。删除等危险操作使用新的操作红，菜单和批量栏也采用这组颜色。
- \`Tag\` 的状态标签增加浅底，左右各增加 8 的内边距。沿用 \`variant="dot"\` 且省略 \`tone\` 的调用原来只有文字，现在会显示中性圆点和浅底。省略 \`variant\` 时默认值仍是 \`text\`。
- \`StatCard\` 的大数字放不下时，从 30 号（手机 28）降到 20 号，还放不下才出省略号，悬停看全数。同一个 \`StatCardGroup\` 里有一张要降，整排一起降，卡不变高。手机横排时两张卡等宽，长数字示例在标题或小号数字仍放不下时分行。原来直接截断，\`12,345,6…\` 看不出是几位数。
- \`PaneHeader\` 和 \`DrawerHeader\` 里带名字的返回不再出省略号：放得下写全名，放不下写「返回」，再放不下只留箭头。没写全时悬停看全名，读屏一直念全名。测试里按屏幕上的字找返回钮的，改成按读屏名找。

### 修复

- \`QueryTable\` 里放得下的字，悬停不再弹一条一样的提示。原来没写 \`width\` 的列每一格都弹，写了的按字数粗估，窄字母多的编号也会多弹。放不下的照常看全文，按内容定宽的列也是。拿不准的仍会弹：Windows 上按字数估不准的，网页上只松不到一两个点的、两行三行估不准的，字里有制表符的。
- 网页上只给 \`defaultValue\` 的 \`TextField\` 显示得出默认值，以前是空的。
- 网页上手机样式的 \`Tabs\`，页签撑满 44 的栏高，选中的线贴着底线；以前只有字那么高。
- 收起式的 \`FilterBar\` 放在窄的地方，长的条件用省略号收尾，不再伸到容器外面。
- \`SeparatedText\` 折行时，行末放得下字、放不下圆点的，那一处不再画圆点；按内容宽排的，最宽那一行后面不画。以前 macOS 把圆点单独放到下一行开头；网页把这一段从中间断开（金额、号码、时间、英文词都可能被拆成两行），或者把圆点顶出框外。按内容宽排时，超长的一段也会在容器内换行。
- \`DragHandle\` 按得到的范围从 20 见方补到 24，样子不变。
- \`FloatingLayer\`、\`Popover\`、\`GrowMenu\` 点空白处收起，焦点回到打开它的控件，和 \`Drawer\` 一样。以前焦点没了着落，按回车没有反应，下一次 Tab 从窗口开头走起。没给 \`returnFocus\`、打开以后也没进去过的 \`FloatingLayer\` 不动焦点。打开它的控件已经滚出画面的也不回，页面停在原处；按 Esc 收起照旧回去。
- macOS 上点外面的 \`TextField\`、\`SearchField\` 把浮层收起，接着打的字都进这个输入框。以前浮层一收完光标就没了，字打不进去。应用等一会儿才收的（先量完位置再改 \`open\`）也一样。页面直接用 nsh \`Input\` 的还会这样，要等 NSH 升级。
- 左键点外面收起 \`FloatingLayer\`、\`Popover\`，没收完就按回车、空格，不再按到里面的按钮；\`Drawer\` 里绑在窗口上的回车、空格也不再响。
- \`Drawer\`、\`FloatingLayer\`、\`Popover\`、\`GrowMenu\` 收起的途中，按 Tab 不再走回正在收起的面里。
- \`GrowMenu\` 和 \`MenuContent\` 一开始收起，Tab、方向键和首字母就归页面。以前要等动画放完，这中间按 Tab 没有反应。
- \`Popover\` 收起到一半又打开，和收完再打开一样：内容重新创建，焦点照样进到里面。以前焦点停在触发器上，打字没有反应。
- 页面自己收起 \`Popover\`、\`GrowMenu\` 时，焦点已经在外面的输入框、按钮、行上，就留在那里。以前会被拉回触发器，接着打的字就丢了。
- 浮层里还开着一个 \`Popover\`、两层一起收的，焦点回到打开外面那层的控件。
- 从没打开过的 \`Popover\` 随页面卸掉时，不再把焦点放到它的触发器上。
- 浮层里用 \`useWindowKeymap\` 绑的快捷键，一开始收起就解除。以前要等动画放完，这中间按 ⌘⏎ 还会提交。
- \`ComboChart\` 的「无数据」和数值不再压在网格线、参考线上。
- 手机上平铺的 \`FilterBar\` 把刷新、清空和导出留在首行右侧。「更多」与同排的芯片对齐，和工具各有独立的点击区。选项放不下时改写成「问题类型 2」，点开可查看全部选项。放大字体时，长名称会换行，数量仍然可见。日期区间保留头尾两天，同一年只写一次年份，读屏仍念完整日期。宽度和选项不变时，展开再收起会恢复原来的条件和「更多」计数。
- 菜单和选择框给中文和字母、数字混排的选项留足宽度，macOS 上最长的一项读得全。以前「余额USD」这类会少留一点，末尾可能变成省略号。
- \`ChatReplyReference\` 先截断摘要，作者名写得全；桌面上旁边有摘要时，名字最宽仍是 160。以前长摘要会把三个字的名字挤出省略号。

## 0.5.32（2026-12-30）

换皮肤多了一种选法：六张主题卡。琥珀的主色和警告色调开，用琥珀的升级后主按钮、链接和警告标签会换颜色，别的皮肤不变。

### 新增

- \`SkinPicker\`：皮肤单选，一行三张卡，每张用那套皮肤的颜色画一个缩小的会话页，下面是色点和名字。和 \`ThemePicker\` 同宽同列。

### 调整

- 琥珀的主色改深一档（浅色 \`#9b4805\`，深色 \`#db940e\`），警告色在这一套里偏黄（浅色 \`#95800f\`，深色 \`#f2e252\`），主按钮挨着警告标签时认得出是两种颜色。悬停、按下、链接字、图表主色跟着换。深色的点缀色 \`brand\` 改成 \`#f59e0b\`，和浅色一样。

## 0.5.31（2026-12-30）

分段控件能提示「别的分段里有新内容」，分组标题的条数变了会翻一位。升级不用改代码。

### 新增

- \`Segmented\` 的选项新增 \`dot\`：右上角一个主色圆点，说明那一段里来了新内容。新增 \`flash\`：数字每变一次，那一段亮一下主色淡底，说明东西刚归到那里。
- \`ContentSwap\` 新增 \`instant\`（换的是另一个对象时直接换，不播）和 \`onSwap\`（换上新内容的那一刻）。
- 列表行进出、挪动，以及内容自己打开时用的一组动效配方，见动效清单。\`createRowShift\` 让一行从旧位置走到新位置，\`playEnter\` 用来给已经挂着的东西补播进场。

### 调整

- 桌面的 \`Disclosure\`：\`count\` 变了，新数字从变化的方向滑入，和 \`Badge\` 一样。手机不变。

## 0.5.30（2026-12-30）

提交按钮的悬停提示能带上快捷键。升级不用改代码。

### 新增

- \`FormActions\` 新增 \`submitTooltip\`：提交按钮的悬停提示，写按键（「⌘↵」），或禁用的原因。手机没有悬停，不显示。

## 0.5.29（2026-12-30）

选择框的箭头和清除钮靠近右边框，和左边留白一致。

### 调整

- 桌面的 \`SelectTrigger\`（也就是 \`SelectMenu\`、\`Cascader\`、组合框用的选择框）右内边距从 15 改成 10，可清除的 \`Cascader\` 清除钮跟着右移。按内容定宽的触发器窄 5。菜单行尾的勾不动，不再和箭头同一条竖线。手机不变。

## 0.5.28（2026-12-30）

看大图改成贴着图片大小的面板，从缩略图展开，缩放跟着指针。拖动排序改成整行跟手，状态标签和行尾操作换了样子。升级要看下面「调整」里拖动排序、\`onColumnResize\` 和 \`ConfirmPopover\` 三条。

### 新增

- \`MediaViewer\` 新增 \`originOf\`：给出缩略图的位置，桌面就从那里展开、收回那里。\`presentation="window"\` 铺满专门开来看图的窗口，配 \`onEntered\`、\`onExited\`；\`MediaViewerItem\` 新增 \`size\`（原图像素），知道就给，不用等图加载完就能定大小。
- 图标 \`smile\`、\`meh\`、\`frown\`：三分制满意度的三档。
- 图标 \`megaphone\`：系统发的消息、公告。
- \`Tag\` 的 \`variant\` 新增 \`status\`、\`level\`、\`category\`：状态带圆点，等级和分类不带；分类不分色调，固定灰底。\`dot\` 是 \`status\` 的旧名，照常能用。
- \`Button\` 新增 \`ink="brand"\`：主色字，只配 \`ghost\`，给表格、列表行尾的文字操作。
- \`IconBadge\` 的 \`tone\` 新增 \`brand\`：主色淡底配主色图标。
- \`LoadMoreBar\` 和 \`QueryTable\` 的 \`more\` 新增 \`count\`：给 \`false\` 不写条数，按先后匹配的规则列表用。
- \`ReorderRow\`：拖动排序时一行的外层，管整行跟手和让位。\`ScrollArea\` 新增 \`scrollValue\`，接 \`createRowReorder\` 返回的同名值，自动滚动时拖着的行不抖。
- \`RowActionsCell\` 新增 \`moreSlot\`：这一行没有「…」时留出它的位置。\`QueryTable\` 自己会传，不用改。

### 调整

- \`MediaViewer\` 桌面不再盖住整个窗口：居中的面板按图定大小，后面是遮罩，点遮罩关闭。100% 是一个图片像素占一个点，\`⌘0\` 从适合窗口改成实际大小，适合窗口是 \`⌘9\`；滚轮、捏合、⌘ 加滚动以指针为中心缩放。翻到头时那一侧的按钮变灰，不再消失。只有一张时没有切换钮和缩略图条。手机不变。
- 拖动排序改成整行浮起来跟着指针，别的行实时让出落点（浮起行的前沿越过一行的中线，它就让开），松手滑到位以后才调用 \`onMove\`；不再画落点线和跟手小卡。抓手固定在行的最左边，内容排在它右边。自己拼列表的，每行外面包 \`ReorderRow\`，滚动容器接上 \`scrollValue\`；\`SectionList\` 不用改。\`createRowReorder\` 的 \`handle\` 只剩 \`left\`，指能按住的范围离行左缘多远，默认 8；\`right\` 去掉了。
- \`QueryTable\` 的 \`onColumnResize\` 改成松手时回调一次，拖动中不再每步回调（NSH 0.11 收到新的列定义会中止拖动）。在回调里做拖动中实时联动的，改成读松手后的宽度。
- 表格行尾的操作靠右排，「…」和表头右端的列设置钮同一条右缘。
- ghost 配 \`tone="destructive"\` 的按钮平常不铺底，只有红字；悬停才出浅红底和红边。
- \`SectionList\` 的组头高从 40 改成 34，组尾从 12 改成 4：上一组末行到组头文字 16，组头文字到首行 8。
- 五套皮肤和琥珀的浅色，\`background\`、\`card\`、\`chat-surface\` 换成纯白 \`#ffffff\`；深色不变。
- \`RowActions\` 行尾的操作用主色字，删除这类仍是红字；「…」菜单和批量栏不变。
- 生效的筛选条件（\`FilterChip\`、\`FilterPicker\`）用主色淡底、主色字和淡边，值加粗。
- 状态标签由没有底的圆点加字，换成浅底、圆点、同色字。左右各多出 8 的内边距，窄的地方放不下时用 \`variant="text"\`。
- \`ConfirmPopover\` 的触发器外面多了一层 \`View\`。触发器写成函数、自己带着的 \`flex-1\`、\`w-full\`、\`ml-auto\`，和横排里的 \`self-end\`，不再起作用：在 \`ConfirmPopover\` 外面包一层 \`View\`，写到那一层上。

### 修复

- \`Popover\` 的触发器直接写成元素时，用鼠标打开、按 Esc 或按里面的按钮收起，焦点也回到触发器；按 Tab 走出浮层也一样。以前只有写成函数、把 \`ref\` 交给 \`viewRef\` 的才回得去，不接的话焦点没了着落，或者停在后面的控件上。收起的同时把焦点送去了别处的，仍以那边为准。
- \`ConfirmPopover\`、\`confirmNear\`、\`confirmAt\` 等接口时，焦点停到页面上，不再留在气泡里的「取消」上。以前用鼠标点了确认（macOS 和网页）：等的时候切走页面，失败后按回车会把气泡收掉，看不到失败的原因；macOS 上按 Tab 走不到页面，点输入框也打不进字；用键盘确认的，这时在输入框里按回车还会再提交一次。写在页面里的 \`ConfirmPopover\`，等接口时按 Tab 走到触发钮的下一个控件，原来从窗口最前面重新走。
- \`Popover\` 里的 \`ConfirmPopover\` 在等接口、\`FormPane\` 在保存时，点外面、再点触发器都收不掉这个 \`Popover\`，和 \`Dialog\`、\`Drawer\` 一样；有了结果照常能收。以前收得掉，再打开就能对同一条再确认一次，请求发两遍。
- \`confirmNear\`、\`confirmAt\` 刚成功、气泡正在收起时又按一下回车或空格，不再重新弹出来，和 \`ConfirmPopover\` 一样。它们收起时也有了淡出，以前是直接消失。
- \`Popover\` 里按过 Tab、焦点还在里面时，代码把焦点挪走不再把它收起。以前会当成按 Tab 走了出去。

## 0.5.27（2026-12-29）

批量栏标得出危险操作，表头和单元格一样大，输入框多一种灰底外观。列表行能拖动排序。手机的分组行收紧了一点，行尾的箭头看得更清楚。代码不用改。

### 新增

- 颜色 \`chat-surface\`（消息区的底，和 \`background\` 同色）、\`rating-star\`（满意度点亮的星）、\`primary-solid-hover\`（\`primary-solid\` 的悬停底，给自己画实心主色块的页面用，组件库里的按钮不用它）。
- \`TextField\` 的 \`variant\` 新增 \`filled\`：灰底、没有描边，聚焦时描边换成点缀色，占位字深一档。同屏有两个输入框、要一眼分开时用，如 AI 的提问框和发给客户的输入框。底色和 \`SearchField\` 的 \`filled\` 相同。手机多行的底和别的多行框一样是卡片，聚焦时多一道描边。
- 图标 \`shield\`：标出敏感、受保护的内容。没有权限、已锁定仍用 \`lock\`。
- 图标 \`book\` 和 \`book-filled\`：知识库、文档集这类入口，当前页用实心版，图标栏的 20 号有专用图形。单篇文件仍用 \`file\`。
- 列表行能拖动排序：\`createRowReorder\` 管拖动、落点和自动滚动，\`ReorderHandle\` 是行上的抓手，\`ReorderArea\` 包在滚动容器外面画落点线和跟手小卡。\`SectionList\` 直接给 \`reorder\`，其他列表把抓手放进 \`ListRow\` 新增的 \`handle\`。松手只报 \`onMove(from, to)\`，换位和保存由调用方做。松手时按列表当时的位置判，在列表外松手不报；从按下到松手，列表有增减、换了顺序或换成另一条，也不报。抓手能按住的范围是 24 × 24，只有鼠标能用，另给键盘和读屏能用的「上移」「下移」。仅桌面和网页，手机上不出抓手。
- 图标 \`grip\`：六个点，排序抓手用。

### 调整

- \`SelectionBar\` 和 \`QueryTable\` 的批量操作给了 \`destructive\` 时是红字，和行尾按钮一样。以前只有行尾按钮、菜单和确认钮会变红。
- 行尾按钮和批量操作的红字（\`Button\` 的 \`ghost\` 加 \`tone="destructive"\`），停上去、按下和确认气泡开着时，红底不再加深，改成加一圈 1pt 的红边。行自己变深以后红字也看得清：六套皮肤、深浅两色里，对比最低从 3.65 提到 4.54。按钮大小不变，别的外观的红字不变。
- \`QueryTable\` 桌面的列名从 12 号改成和单元格同一档：默认 13，紧凑仍是 12。列宽按 12 号字卡得很紧的列，列名可能截断，要放宽几个点。手机不变。
- 多行的 \`TextField\` 聚焦时只换描边，外面不再加一圈淡色。单行不变，填错了的仍有红圈。
- 只读的灰底标签（\`Tag\` 的 \`soft\` 加 \`neutral\`）底色从 \`secondary\` 换成半透明的 \`fill-subtle\`，压在悬停、打开着的行和卡片上都看得出。六套皮肤、深浅两色里，和底的色差最低从 0.002 提到 0.034，标准要 0.025。平常的样子浅色稍深、深色稍淡，尺寸不变。能点的灰底标签不变：它的悬停、按下是一档比一档深的实色。
- 手机的 \`TouchRow\`、\`TouchValueRow\` 最少高从 52 改成 48，十行的一组矮 40。行间的线从文字画到卡片右边，不再缩进。
- 手机行尾的箭头换成图标库的 \`chevron-right\`，颜色从 30% 的灰换成 \`text-tertiary\`，对卡片底从 1.7 到 2.5:1 提到 4.5:1 以上。颜色 \`disclosure\` 的名字还在，和 \`text-tertiary\` 同色。
- 手机分组页面的底 \`grouped\` 和桌面的 \`plane\` 同色，浅色不再单独用 \`#f2f2f7\`。

### 修复

- \`TouchPageSheet\` 的推入页没给 \`back\`、或名字留空时，安卓的返回钮读「返回」，原来没有名字。没给 \`onPop\` 时不出返回钮，原来按了没反应；右滑和系统返回留在这一页，不退页，也不关弹层。
- \`TouchPageSheet\` 的 \`dismissible\` 是 \`false\` 时，iOS 的系统返回（如读屏的返回手势）不再关掉弹层。
- \`QueryTable\` 换数据时要分几帧换行，这几帧里按的 ↑↓、翻页、Home、End 和回车不再丢，换完照次序补上。回车只在停着的还是按键时那一条才打开，换成别的行就不打开。等请求时按的键照旧不理。

## 0.5.26（2026-12-29）

滑条能在轨道上标出几处位置，按一下跳过去；图标页签栏放不下时，能把多出来的收进「更多」。代码不用改。

### 新增

- \`Slider\` 新增 \`marks\` 和 \`onMarkPress\`：在轨道上标出几处位置（录音里命中的问题），按一下跳过去，标记再密也不挡拖动。指针停在标记旁、手指按住标记时，它变深，上方写着是什么，松手才跳。滑条聚焦时按 ⌥← / ⌥→ 跳到上一个、下一个标记，和按标记一样。给了 \`onMarkPress\`，按标记就不再调用 \`onChangeEnd\`。中性、警示、出错除了颜色不同，高度也不同。类型 \`SliderMark\` 一并导出。
- \`DockTabs\` 新增 \`more\`：放不下的条目整个收进末尾的「更多」，不切一半；当前条目一直露着。收起来的有提示时，点亮在「更多」上，菜单里写明是哪个。菜单里的行能拖回页签栏，也能用键盘「移到最前」。不给时照旧横向滚动。类型 \`DockTabsMore\` 一并导出。
- \`DockTabs\` 新增 \`handle\`：创建时交出 \`focus()\`，把焦点放到当前条目的页签上。用快捷键跳到这一栏时用。类型 \`DockTabsHandle\` 一并导出。

## 0.5.25（2026-12-29）

键盘和焦点修了一批，图例、横条这类一组能点的行现在只占一次 Tab。代码不用改；测试里连按 Tab 走到第几行、按角色找对话框的，要跟着改。

### 升级时要改

- 图例、给了 \`onOpen\` 的横条、顶替图例的读数表，一组在 Tab 顺序里只占一站，组里用方向键走，Home、End 到头尾。原来每一行都停。测试里连按几下 Tab 走到某一行的，改成按方向键。
- \`Dialog\` 的对话框角色只报一次，报在模态层上，标识是 \`<testID>-layer\`。\`<testID>\` 那张卡片还接焦点、还有名字，不再说自己也是对话框。
- 占位字放不下时，输入框上面不再另盖一层，\`<testID>-placeholder-tip\` 没有了。要验占位看不看得全，悬停后找提示里的全文。

### 新增

- \`ComposerFrame\` 的占位字放不下时出省略号，悬停看全文，和其他输入框一样。
- \`Tag\` 新增 \`returnFocus\`、\`viewRef\`。删一枚要等接口的，标签没了那一刻焦点交给 \`returnFocus\`；先弹确认框、删完框才关的，写在 \`confirmDialog\` 的 \`returnFocus\` 上。一组删完了，用 \`viewRef\` 把焦点交给「添加」那一枚。
- \`ChoiceList\` 没写 \`invalid\` 时跟着外面的 \`Field\`：有 \`error\` 就红整块的外框。里面的搜索框不红，读屏也不念「无效」。

### 修复

- 命令面板开着时，Tab 不再走到背后的页面。方向键走到最后一行，下面照样留 8，不贴着底栏。
- 抽屉点空白处收起后，焦点回到打开它的按钮（窗口的根要有 \`OverlayScope\`）；停在左缘改宽的地方按 Esc 收起，也回得去。
- \`Drawer\`、\`FloatingLayer\`、\`GrowMenu\`、\`Popover\` 按 Esc 收起后，动画没放完就在外面的按钮、输入框上按的回车、空格不再被吞掉，\`GrowMenu\` 点外面收起的也一样。按回车、点里面的按钮收起的，和 ⌘⏎，照旧到收完才算。
- \`Drawer\`、\`FloatingLayer\`、\`Popover\` 收起的途中焦点还在里面时（右键点外面收起，或者又按 Tab 走了回去），里面的按钮不再响应。左键点外面收起的 \`FloatingLayer\`、\`Popover\` 还不行：没收完就按回车、空格，仍会按到里面的按钮。
- \`TextField\`、\`SearchField\` 的占位字被截断时，右键照常弹出粘贴菜单。截得也更准：能放下的字都留着，「が」、键帽和一家人的表情这类组合字不会被拆开。
- \`SelectMenu\` 只按选项的名字搜。原来搜「错误」会搜出标了错的选项，搜得到不能选的原因。
- \`ComboChart\` 指着的那一格只换颜色，不加粗，横轴上旁边的字不再跟着消失。焦点环把图上沿、下沿的数值一起圈进去。堆叠柱之间的缝落在整数上，1 倍屏上不再发虚。
- \`CheckBox\` 半选的那一横是 8 × 2 的实心条，1 倍屏上看得清。
- \`AvatarCropper\` 窄到两列放不下时，预览排到裁剪区下面，不再挤出对话框。

## 0.5.24（2026-12-28）

组合图能指定停在哪一格、读数放哪里，横条的目标线可以只标数值。代码不用改；测试里按英文图例或读屏文字找图表的，要跟着看一下。

### 新增

- \`ComboChart\` 新增 \`current\`：没指着图时看的是哪一格，例如「现在」。底色停在这一格，横轴上的字加粗，图上只写这一格的数值，挤不下的不写，读屏都念得到。指着别的格时先看那一格，移开后回来。
- \`ComboChart\` 新增 \`readout\`：\`dock\` 把读数固定在图下方；\`none\` 不写读数，页面按 \`onActiveChange\` 写在自己的位置。不给还是放得下就跟着指针，放不下移到图下方。
- \`ComboChart\` 新增 \`tickCount\`，定纵轴写几个刻度，图矮得放不下时少写几个。\`left\`、\`right\` 新增 \`tick\`，只改刻度怎么写，读数和图上的数值不变。\`references\` 新增 \`tag\`，定线旁边牌子上的字。
- \`BarList\` 的 \`target\` 新增 \`missed\`：\`value\` 只让没达标的数值和记号变红，条保持自己的颜色。有目标线时可以用 \`legend={false}\` 收起图例。

### 修复

- \`ComboChart\` 指到没达标的那一格时，线上的红圈不再被普通的圆点盖掉。
- 图例的英文大小写统一：「below Target」改成「Below Target」，「above Limit」改成「Above Limit」。横条图例的「On target」改成「Met」，目标是上限时也说得通；读屏念「Target met」。

## 0.5.23（2026-12-28）

状态图标换成一套实心的，只放在要一眼扫到的地方。对话框标题前、字段报错和加载失败行不再放图标，提示条的字改成中性色。代码不改也能编译，主题要补一个 token，另有几处要看一眼。

### 升级时要改

- \`Dialog\` 的 \`icon\` 和 \`tone\` 弃用，直接去掉。危险操作由确认按钮的 \`tone="destructive"\` 交代，出错和提醒放进正文的 \`Alert\`；头像、标签这类内容用 \`header\`。还给着的照样会画。
- \`Field\`、\`FormRow\` 有 \`error\` 时，里面的 \`TextField\`、\`FixedTextField\`、\`SearchField\`、\`TimeField\`、\`ComposerFrame\`、\`SelectTrigger\` 没写 \`invalid\` 就跟着描红边，并向读屏报「无效」。一个字段里有几个控件、只错了一个时，给对的那个写 \`invalid={false}\`。
- \`Field\` 的 \`\${errorTestID}-icon\` 没有了，按它找图标的测试要改。
- 新增颜色 token \`info-strong\`（中性色文字旁边的说明图标）。用 \`theme-import.ts\` 生成主题的接入方，升级后重跑一次（\`node <组件库>/theme/theme-import.ts --app .\`），否则 \`assertTheme()\` 会报缺这个 token。没重跑的项目照常能运行，但说明图标会变成纯黑，深色下几乎看不见，\`nsh check\` 也会在 \`StatusIcon.tsx\` 报错。自己写皮肤的，在浅深两套里各给一个值，在 \`info\` 的 10% 淡底上对比度 ≥ 3:1。
- 自己画的 \`warning\`、\`circle-x\`、\`info\` 状态图标换成 \`StatusIcon\`，图标加一句话换成 \`StatusText\`。这三个线性图标还在，菜单、清除按钮和空状态照旧用它们。

### 新增

- \`StatusIcon\`：按 \`tone\` 给图形和颜色。警告是三角，出错是圆圈感叹号，成功是圆圈勾，说明是圆圈 i，只看轮廓也分得开。图标名在 \`STATUS_ICONS\` 里。
- \`StatusText\`：图标加一句状态，跟在字段、列表行或消息旁边。折行时图标留在首行；\`announce\` 让读屏念出操作之后才出现的结果。
- 图标 \`warning-filled\`、\`circle-alert-filled\`、\`circle-check-filled\`、\`info-filled\`，和小字旁边用的 \`info-small\`。

### 调整

- \`Alert\`：标题和正文一律是中性色，语气只染底和图标。桌面图标统一成 14，\`sm\` 的图标和文字隔 6 → 8。
- \`toast\`、\`Alert\`、\`StatCard\` 的 \`attention\`、\`ChatDeliveryIndicator\` 的发送失败换成新图标；出错不再用三角或圆圈叉。\`toast\` 的「说明」（没写 \`tone\` 时就是它）图标由灰改蓝，和 \`Alert\` 一致。手机常驻横幅的图标和文字隔 10 → 8。
- \`IconBadge\` 的 \`warning\`、\`destructive\` 图标换成更醒目的基础色，\`success\` 换成 \`success-strong\`。
- \`HelpTip\` 的 ⓘ 从 12 改成 14，换成笔画合适的小号图形。
- \`Segmented\`、\`SelectMenu\` 选项的 \`error\` 换成出错的圆圈感叹号，大小 12 → 14。
- \`Field\` 的错误文字、\`RetryRow\` 和筛选里「结束早于开始」「最小大于最大」的原因只剩文字，左边和控件对齐。\`RetryRow\` 出现时读屏会念失败原因。

### 修复

- 从 \`Field\` 里打开的 \`Popover\`、\`Dialog\`、\`Drawer\`、\`FloatingLayer\`、\`TouchSheet\`、\`TouchPageSheet\`，里面的输入框不再把外面那个字段的标签当成自己的读屏名。

## 0.5.22（2026-12-28）

输入框能报光标位置，自己画图也有现成的颜色。代码不用改。

### 新增

- \`TextField\` 新增 \`onSelectionChange\`：报光标或选区的位置，只在有焦点时报。按别的按钮以后，最后报的仍是用户离开时的位置，可以在那里插入内容。类型 \`FieldSelection\` 一并导出。
- 新增 \`chartClass\`：用 \`nsh/base/plot\` 自己画图时的颜色，和库里的图同一套。语义色写 \`chartClass('success')\`，按次序的系列色写 \`chartClass({ series: 2 })\`，淡一档加 \`soft\`；第二个参数选节点、连线还是折线。类型 \`ChartPart\` 一并导出。

### 修复

- \`Timeline\` 同时给 \`continues\` 和 \`collapseAfter\` 时，「展开其余」上面不再多画一段连线。
- 直接写在 \`PageIntro\` 的 \`leading\`、\`aside\`、\`children\` 里的组件只建一份。以前建两份，都活着，里面的请求、定时器跟着翻倍。

## 0.5.21（2026-12-28）

全库照新版组件标准过了一遍：状态的颜色、尺寸、圆角、键盘和读屏统一。属性改名的地方旧名都还能用。主题要补几个 token；有截图比对，或按读屏名、\`testID\` 找控件的测试要跟着看一下。

### 升级时要改

- 新增颜色 token \`primary-pressed\`、\`destructive-pressed\`、\`primary-solid-pressed\`、\`destructive-solid-pressed\`（按下时的颜色）和 \`chart-brand\`（图表主色）。用 \`theme-import.ts\` 生成主题的接入方，升级后重跑一次（\`node <组件库>/theme/theme-import.ts --app .\`），否则 \`assertTheme()\` 会报缺这几个 token。自己写皮肤的，在浅深两套里各给一个值；皮肤改了某个颜色，而默认主题里它的悬停或按下档写的是固定色值，那一档也要一起给，否则 \`theme-import.ts\` 报出缺哪个。
- \`Segmented\` 放不下时自动换成下拉。测试里按 \`<testID>-<值>\` 找选项的，放不下时改成先打开，再找 \`<testID>-list-option-<值>\`。
- 加载中的 \`Button\`、\`IconButton\` 不再禁用：读屏报忙碌、再按没有反应、焦点留在原处。断言「加载时不可点」的测试改查 \`busy\`。\`RowActionsCell\`、\`SelectionBar\` 里正在执行的按钮也一样，不再变灰，改成转圈。
- 读屏名写全了，按名字找控件的测试要改：标签的删除钮是「移除某某」，通知的关闭钮是「关闭：标题」，可复制的值是「标签 值，复制」，行尾的「详情」带上行名，能点的 \`StatCard\` 连副指标一起念，\`GrowMenuFooter\` 连着念下面那一行。
- \`SectionList\`、\`QueryTable\` 的当前行改成跟着记录走，不再记第几行。行里没有 \`id\` 字段的要给 \`rowKey\`，不给的话数据一刷新就没有当前行了。
- \`Combobox\` 用 \`onSearch\` 远程搜索时，从打字那一刻起 \`loading\` 就要是 true，别等防抖过了才设：等结果时，上一次搜索的选项和「重试」那一行都按不动。
- \`confirmDialog\` 给了 \`destructive\` 的，打开时焦点在「取消」上：按回车是取消，按一下 Tab 到确认钮。用键盘操作它的测试，按 Tab 的次数要改。
- 每个窗口的根视图加上 \`antialiased\`（见「快速开始」）。不加时 macOS 会把深色底上的浅色字加粗，中文笔画容易粘连。

### 改名，旧名仍可用

规则统一成四条：看不见、只给读屏的名字叫 \`accessibilityLabel\`；等待中叫 \`loading\`；选中叫 \`selected\`；几种样子用 \`variant\`，不用布尔值。新旧都给时以新名为准。

| 新 | 组件和旧名 |
|---|---|
| \`accessibilityLabel\` | \`label\`：\`Avatar\`、\`Badge\`、\`ChatDeliveryIndicator\`、\`CheckBox\`、\`CopyText\`、\`DockIconTab\`、\`GrowMenuTrigger\`、\`IconBadge\`、\`InlineAction\`、\`MediaButton\`、\`PresenceDot\`、\`Progress\`、\`RatioBar\`、\`SegmentBar\`、\`Slider\`、\`TouchAction\`、\`TouchTrigger\` |
| \`loading\` | \`busy\`：\`AvatarCropper\`、\`FormActions\`、\`RetryRow\`；\`pending\`：\`ChatMessage\`、\`RecordDisclosure\`；\`refreshing\`：\`FilterBar\`；\`submitting\`：\`TouchComposer\`；\`active\`：\`Shimmer\`、\`ShimmerText\`；\`loadingText\`：\`ChoiceList\` |
| \`selected\` | \`active\`：\`SidebarItem\`、\`TabPanel\`；\`current\`：\`ChatBubble\` |
| \`variant\` | \`Badge\` 的 \`dot\`、\`ring\`；\`ColumnSettingsButton\` 的 \`iconOnly\`；\`Dock\` 的 \`compact\`；\`FilterBar\` 的 \`mode\`；\`FloatingLayer\` 的 \`surface\`；\`GrowMenuTrigger\` 的 \`footer\`；\`Kbd\` 的 \`bare\`；\`ListRow\` 的 \`flush\`；\`LongPressMenu\` 的 \`scrim\`、\`inverse\`；\`MediaButton\` 的 \`framed\`；\`PresenceDot\` 的 \`ring\`；\`RadioRow\` 的 \`selectedTint\`；\`RevealableValue\` 的 \`indicator\`；\`SectionHeader\` 的 \`size\`；\`Sidebar\` 的 \`rail\`、\`collapsed\`、\`collapsedAs\`；\`SidebarAccount\`、\`SidebarGroup\`、\`SidebarItem\`、\`SidebarStatusEntry\` 的 \`collapsed\`；\`SkeletonRows\` 的 \`shape\`；\`SortMenu\` 的 \`compact\`；\`StatCardGroup\` 的 \`joined\`；\`TouchComposer\` 的 \`titled\`；\`TouchGroup\` 的 \`plain\`；\`RowActionConfirm\` 的 \`weight\` |
| 回调 | \`RadioRow\` 的 \`onSelect\` → \`onChange\`；\`RecordDisclosure\` 的 \`onToggle\` → \`onPress\`；\`RevealableValue\` 的 \`onToggle\` → \`onChange\`；\`ColumnSettingsButton\` 的 \`onDensity\` → \`onDensityChange\`；\`RowActionsCell\` 的 \`onFocusIn\` → \`onFocusChange\` |
| 语气和颜色 | \`FormActions\` 的 \`destructive\` → \`tone="destructive"\`；\`ChatBubble\` 的 \`borderClass\` → \`tone\`；\`TouchRow\` 的 \`detailClass\` → \`detailTone\`；\`Avatar\` 的 \`tone\` → \`colors\`；\`ThemePicker\` 的 \`accent\` → \`colors\`；取值 \`muted\`、\`default\` → \`neutral\`；指标变化的 \`good\`、\`bad\` → \`success\`、\`destructive\`；图表 \`tone\` 的 \`chart-1\` 到 \`chart-5\` → \`series={1}\` 到 \`series={5}\`，\`brand-soft\` → \`tone="brand"\` 加 \`soft\` |
| 其他 | \`Avatar\` 的 \`ringed\` → \`hovered\`；\`Chevron\` 的 \`open\` → \`expanded\`；\`ComposerFrame\` 的 \`stacked\` → \`orientation="vertical"\`；\`RevealableValue\` 的 \`hoverCopy\` → \`reveal\`、\`textClass\` → \`textSize\`；\`SeparatedText\`、\`SeparatorDot\` 的 \`size\` → \`textSize\`；\`SkeletonRows\` 的 \`leading\` → \`leadingShape\`；\`EmptyState\` 的 \`size="inline"\` → \`variant="inline"\`；\`StatStrip\` 的 \`size\` 取 \`xs\`、\`sm\`；\`SidebarItem\`、图标栏 \`Tabs\` 的 \`size="default"\` → \`md\` |

\`ChatJumpToLatestButton\` 的 \`text\` 改叫 \`label\`，原来的 \`label\` 改叫 \`accessibilityLabel\`；\`SidebarStatusEntry\` 的 \`title\` 和 \`label\` 也这样改。不给新名时按旧写法认。\`ListRow\`、\`SectionList\` 的 \`selectOnPress\`、\`Avatar\` 的 \`ring\`、\`Tag\` 的 \`medium\`、\`SidebarAccount\` 的 \`width\` 和 \`rail\`、\`DescriptionItem\` 的 \`copyLabel\` 不用再给。

### 新增

- \`SelectTrigger\` 新增 \`opens\`：打开的是选项（默认，上下双箭头）还是日历、时间段这类面板（\`panel\`，朝下的单箭头）。
- 新增公开组件 \`LinkedText\`：正文里夹链接，每个链接能用 Tab 停到。\`ToastLayer\` 升为 experimental。
- 输入类补齐 \`readOnly\`、\`invalid\`、\`disabled\`：\`TextField\`、\`SearchField\`、\`TimeField\`、\`ComposerFrame\`、\`TouchSearchField\`、\`TouchComposer\`。\`TimeField\` 新增 \`size\`。
- 图片类补齐加载和失败：\`MediaButton\` 新增 \`loading\`、\`failed\`，\`MediaViewer\` 新增 \`onRetry\`，\`AvatarCropper\` 读不出图片时写明原因。
- \`Shimmer\` 新增 \`radius\`：光带的圆角跟着包住的那块内容，包一整张卡用 \`xl\`，亮光不再从四角漏出去。\`FilterChip\` 新增 \`viewRef\`，\`DateRangeEditor\` 新增 \`clearable\`。
- \`Avatar\` 新增 \`hovered\`、\`pressed\`、\`disabled\`；\`Card\` 新增 \`selected\`；\`StatCard\`、\`TitleSelect\`、\`CommandTrigger\`、\`ThemePicker\`、\`LanguagePicker\`、\`SwatchPicker\` 新增 \`disabled\`；\`CommandTrigger\` 新增 \`expanded\`。
- \`Drawer\` 新增 \`accessibilityLabel\`、\`autoFocus\`、\`returnFocus\`、\`level\`；\`Dock\` 的分栏和 \`Drawer\` 的宽度能用键盘调。
- \`FloatingLayer\` 新增 \`returnFocus\`：按 Tab 走进去以后收起，焦点回到它返回的视图。不给时回到锚点；锚点是选区、或者停靠在窗口边缘的要自己给。
- 按完自己就收走的控件能写焦点交给谁：\`returnFocus\` 加到 \`Button\`、\`IconButton\`、\`ToolbarButton\`、\`InlineAction\`、\`LoadMore\`、\`Alert\`、\`EmptyState\`、\`ChatReplyReference\`、\`ChatJumpToLatestButton\`、\`CallPanelHeader\`、\`ToastHost\`、\`ToastLayer\`，和 \`PaneHeader\` 的 \`back\`、\`close\`。不写时和原来一样，下一下 Tab 从窗口开头走。
- \`MediaButton\` 新增 \`focusable\`，\`Disclosure\` 新增 \`viewRef\`。\`focusedField()\` 能指定窗口：传 \`useOverlayWindow()\` 拿到的那个，不传时看最近聚焦的窗口。
- \`FloatSurface\` 新增 \`onTouchStartCapture\`：按在这块面里的任何地方都会先收到。
- \`QueryTable\`、\`RowActionsCell\` 新增 \`rowLabel\`：行尾操作的读屏名带上是哪一行。
- \`SectionList\` 新增 \`rowKey\`：换了数据以后，凭它认出还是哪一条。新增 \`onMovePastStart\`：停在第一行还往上按时调用，上面有搜索框的，把焦点还给它。
- \`ListRow\` 新增 \`checked\`：只能选一个的列表，选中的那行给 true，在行尾打勾；其余行给 false，这一列照样留着，勾上前后文字不挪。
- \`ListRow\` 新增 \`onPointerMove\`：指针真的在行上移动时才调用。当前项跟着指针走的建议列表改用它，别再用 \`onHoverChange\`：方向键把列表滚起来以后，停着不动的指针也会报悬停，当前项就被抢走了。
- \`Button\` 新增 \`autoFocus\`：所在的对话框打开时，焦点先落在它上面。给危险确认里的「取消」用。
- \`InlineAction\` 新增 \`tone\`，\`InlineLink\` 新增 \`surface\`，\`ToolbarButton\` 新增 \`pressedIcon\`，\`CopyText\` 新增 \`onError\`，\`SkinnedCalendar\` 新增 \`defaultMonth\`，\`TouchTabBar\` 新增 \`action\`，\`SwipeRow\` 新增 \`defaultOpen\`，图表新增 \`series\`、\`soft\`。
- \`Timeline\` 新增 \`continues\`：长列表一行放一个时，末项也画连线。新增 \`ChromeFillContext\`：图标栏的底色会变时，状态点外面那一圈跟着变。\`ListRow\` 悬停、选中时，行里头像上的状态点和角标外面那一圈也跟着行的底变，不再留一圈浅色。
- \`ListBox\` 新增 \`variant="framed"\`：边框由它画，圆角和卡片一样，和行同心。
- 几十个叶子组件补上布局用的 \`class\`。
- \`Segmented\` 的每一项新增 \`disabled\` 和 \`disabledReason\`：只有这一段不能选。它降到 40%，按不动，方向键跳过，悬停看到原因，读屏跟在名称后面念。放在可按的卡片或列表行里时，按它不会执行整行。
- \`Segmented\` 的每一项新增 \`error\`：名称后出警示图标，切到别的段也还在，读屏念「有错误」。分语言、分层级填的表单用它标出没填对的那几段。
- \`Segmented\` 的每一项新增 \`icon\`：画在名称前。
- \`Segmented\` 新增 \`dropCounts\`：放不下时先去掉计数，名称也放不下才换成下拉，宽了再换回来，读屏一直念得到。计数变短时宽度不缩回去。不给时整条换成下拉，计数跟着进选项。
- \`SelectMenu\` 的选项新增 \`error\` 和 \`disabledReason\`：这一项里有没填对的内容、为什么不能选。\`Segmented\` 换成下拉以后，这两样照样看得到、读得到。

### 调整

- 按下比悬停再深一档，全库不再用变透明表示按下。列表行的悬停、按下、选中、当前项只铺一层底，不再叠深。
- 加载中的按钮不再淡到七成，字读得清。没有图标的按钮用圈盖住字，宽度不变，平时也不再给圈留出一截空位。操作在 \`run\` 里自己弹确认（\`confirmDialog\`、\`confirmAt\`、\`confirmNear\`）时，问的时候按钮保持按下，点了确认才转圈。
- \`confirmDialog\` 的 \`destructive\`：确认按钮从浅红底红字改成实底的红。气泡确认（\`confirmAt\`、\`ConfirmPopover\`）不变。
- \`Avatar\` 悬停不再画品牌色的圈，改成在头像上盖一层。\`Timeline\` 进行中的那一步有一圈环，没有标题的步骤排在一行。图表里对比用的灰线加深；组合图的柱子、带目标的横条、参考线的牌子圆角 3 → 4。
- \`PaneHeader\`、\`CallPanelHeader\`、\`Alert\`、\`EmptyState\`、\`ConfirmPopover\` 的标题从中等字重改成半粗。只有一行的 \`ComposerFrame\` 两头是半圆；\`ChatJumpToLatestButton\` 不给文字时是圆形。
- 未勾的框、未选的圈、滑条没走到的那段加深到 3:1 以上。焦点环统一成 1.5 粗、隔 1。
- 提示消失快一点：退场 150 → 100 毫秒。
- \`SidebarGroup\` 换页时选中底直接换到新的一项，不再滑过去；\`slide\` 不用再给。
- \`ComposerFrame\` 聚焦时换成 1 粗的实色边，不再有半透明的边和光晕；\`ScrollArea\` 里的焦点环也换成实色，都到 3:1 以上。
- \`ListRow\` 新增 \`selectedTone="accent"\`：选中铺主色的淡底，只给主列表里正打开的那一行。颜色 token \`row-selected\` 换成这个颜色；整行贴边的行选中时改用 \`selected-tint\`，和内缩的行一样。
- \`Combobox\` 选多个、\`ChoiceList\` 的 \`multiple\` 改成左边放勾选框，没选的也画，一眼看出能选几个；行尾不再打勾。\`TreeEditor\` 的展开箭头挪到最前面，后面是勾选框和文字。手机上 \`TouchRow\` 的 \`checkRole="checkbox"\` 和选几个的面板也把圆框放到左边。只能选一个的不变，仍在行尾打勾。
- 桌面 \`Switch\` 关着时换成浅底、深边、12 的灰滑块，看得出这里有个开关；开着的和手机上的不变。
- 桌面 \`Card\` 圆角 16 → 14；勾选行、单选行的字 12 → 13，整行的高不变，\`RadioRow\` 的 \`inline\` 排版高从 16 改成 20，和 \`CheckRow\` 一样；带 \`footer\` 的 \`ListRow\` 高 8，上下留白和别的行一样；最小一档输入框的左右留白 6 → 13；多行输入的文字右移 4。
- 下拉和最长的选项一样宽，选项再多也停在半行，打开时已选的那项就在眼前；菜单里的字从同一条线开始。
- \`StatCard\` 的 \`tray\` 从卡里套卡改成一块平的面板；\`tile\` 选中时铺底、右上角打勾，不再描一圈边。给了 \`attention\` 又选中的，描边仍是提醒色。
- 可按的 \`Card\` 悬停、按下、选中都只换整张卡的底，描边不变；0.5.17 里 \`tile\` 悬停时描边会变深。
- 页签、图标按钮和收起的侧栏上的提示点，压在选中底上时换成深一档的颜色，外面留一圈所在那一格的底，各套皮肤的深浅色都够 3:1。
- \`ChatUnreadDivider\` 用主题色的字，两边各一段短线，和日期分隔分得开。\`ChatDeliveryIndicator\` 的「已读」改成实心圆里打勾。
- \`QueryTable\` 刷新时旧内容不再变淡，超过 0.3 秒才在底栏写「更新中」。骨架和真内容对齐。
- \`QueryTable\` 勾选的行不再铺底，只看勾选框；打开着的行和键盘当前行各有自己的底。用鼠标勾选不换当前行，方向键从勾的那一行接着走；详情开着时从打开的那一行接着走，不跳回第一行。
- \`QueryTable\`：焦点落在某一行的勾选框、行尾操作上时，当前行跟到这一行；0.5.11 起是不设当前行。
- \`QueryTable\` 按 ↑↓ 时，目标行已经看得见就不滚动；看不见时才滚到刚好露出来。原来每按一下整张表都跟着跳一行。
- \`SelectTrigger\` 的 \`ghost\`（排序、每页条数）也有上下双箭头，紧跟在值后面。
- \`SidebarItem\` 的当前页不再加粗。侧栏每组、\`SectionList\` 整个列表各占一个 Tab 停靠点，进去以后用方向键走。
- 没选过值的 \`Combobox\`、\`Cascader\` 用鼠标点开后，第一下 ↑ 到最后一项，原来是第一项。
- 对话框、浮层打开后焦点落进第一个输入框；\`Popover\` 按 Tab 走出去就收起。通知画在对话框上面。
- \`DonutChart\`、\`ChartLegend\`、\`BarList\` 指着一项时，其余的只淡图形，名称和数值不变淡；能点的行悬停、按下都有底。折线末端的点、段与段之间的缝跟着图所在的底走，放在选中的卡上不露出一圈白。
- 图上能点的行（图例、顶替图例的读数表、环形图的清单、横条）至少接住 24 高，手机 44，上下两行的点击区不重叠。桌面上只有读数表看得出来，每行高 2；手机上这几种行都隔开到 44。
- 「减少动态效果」打开时，浮层只用 0.08 秒淡入淡出。对话框、看大图、命令面板、通知条，进场没放完就关、关到一半又打开，都从当前画面接着走，不再跳一下。
- \`CopyText\`、可复制的描述项一直显示复制图标，复制失败默认弹提示。
- \`ColumnSettingsButton\` 的 \`variant="icon"\` 从 28 改成 24，和表头里别的图标钮一样大。
- \`DateRangeEditor\` 已经选了一段时，打开就停在开始日那个月；原来停在本月。
- 琥珀浅色的图表主色换成深一档的橙；表示完成、达标的绿在浅色下深一档。中性皮肤改成纯灰，中性、琥珀补齐了悬停、按下、分隔线、提示字的取值，深色里的离线圈亮一档；海蓝、玫瑰补了手机上主按钮按下的颜色。
- 基础主题、鲸紫、海蓝、玫瑰换了一批取值：提示字、占位字加深到 4.5:1；分隔线改成半透明，在灰底、侧栏上也看得见；悬停、按下、菜单当前行分得开；在线、离线的点在加深的图标栏和选中的行上够 3:1；提示气泡改成不透明；基础主题浅色的图表主色换成深一档的青 \`#007a7a\`。

### 修复

- \`FilterBar\` 的「筛选」面板：按 Tab 就收起，键盘到不了「清空筛选」、每条的 × 和「返回」；第二步是日期时，焦点没有跟过去。
- \`FilterBar\` 里必填的日期条件，编辑器还能「清空」。
- \`GrowMenu\` 的子菜单，第一项比父行高 1。
- \`Highlight\`：一行放不下、又命中十几处时，整个应用会退出（引擎 \`invalid key\`）。命中再多也照常显示，用法不变。
- \`QueryTable\` 放在 \`Dialog\`、\`Popover\` 里时，按回车也会打开当前行；放在里面的 \`SectionList\` 也能用方向键了。
- \`QueryTable\` 有自绘按钮或行尾操作时，按 Tab 进来再按 ↓，焦点会丢，回车没反应。
- 带搜索的 \`Combobox\`、\`SelectMenu\` 选过值以后再打开，停在最上面，选中的那项可能看不见；用键盘打开后直接按回车，会换成第一项。现在停在选中的那项上。手机上的选择面板、\`Cascader\` 和菜单，\`FilterBar\` 里的树，打开时也都看得见选中的那项。选项打开以后才加载完的，到了再停过去。
- \`SectionList\`、\`QueryTable\` 停在一行上时数据刷新了，上面插进一条、少了一条或换了顺序，按回车会打开别的记录。现在一直停在原来那条；那条没了，停到它的下一条；一条都认不出就没有当前行。
- \`SectionList\` 的焦点在一行上时数据刷新，焦点会丢，方向键和回车都没反应。
- \`Combobox\` 远程搜索，打完字马上按回车，选中的是上一次搜索的第一个。
- \`Dialog\`、\`Popover\` 写在 \`QueryTable\` 的格子里、内容能滚动时，里面的按钮按不动，点到的是底下的行。
- \`SkinnedCalendar\`：鼠标停在选中的那天上，数字看不见；点开标题里的月份、年份，所有月份挤成一行；选一段时点了第一下没有反应。
- \`DateRangeEditor\`：结束日落在月末露出来的下月头几天时，数字看不清；鼠标停在日期框上，浅色里几乎看不出变化。
- \`DateRangeEditor\` 带时间时，同一天里结束早于开始，「应用」变灰却没说原因，没给 \`isValid\` 的还能应用。现在一律不能应用，在「共 N 天」的位置写明原因，两个时间框的边变红。
- \`FilterBar\` 从「筛选」菜单点进树形条件时，右边空出一条 20 宽的缝，行底和分隔线到不了边。
- \`SkinnedCalendar\`：日子、箭头、月份、年份按下有反应；星期那一行不能点，指上去不再变底；翻到五周的月份、点开月份表时高度不变。
- \`Tag\` 能删、能选的，和 \`DocumentTabs\` 的页签，按下时底叠了两层，字偏淡。
- \`DropdownMenu\` 里禁用的子菜单，指上去仍会变底。
- \`TouchCascader\` 给了 \`variant="ghost"\` 没有效果，仍是带底、撑满一行的选择框。
- \`QueryTable\`、\`ListRow\` 打开着的行和键盘当前行、\`TreeEditor\` 的键盘当前行上，没勾的框边线太淡。
- \`SidebarItem\` 收起时，普通计数的圆点错画成红色。
- \`DonutChart\` 从深色切到浅色时整圈消失（NSH 的问题，绕开了）。
- \`BarList\` 很短的条画成两头尖；\`ColumnChart\`、\`LineChart\` 横轴的日期叠在一起。
- \`MediaViewer\` 的底是半透明的，底下页面的字透上来。开着时外面重建了 \`items\`、图还是那几张，也不会再丢掉放大的倍数、把已经看到的图退回加载中。
- \`FilterBar\` 的树形条件用方向键走到列表滚起来以后，停着不动的鼠标会把当前行抢走，回车勾错一项。
- \`LongPressMenu\` 的反色菜单在深色里，组标题和补充说明太淡，加深到 4.5:1 以上。
- \`Popover\`、\`DropdownMenu\`、\`LongPressMenu\` 的触发器（内容）、\`FilterBar\` 的 \`leading\` 多建了一份看不见的。
- macOS 上 \`Popover\` 打开后，在 \`onOpen\` 里把焦点放进输入框，字打不进去；输入框用 \`autoFocus\` 的有时也会。
- \`FloatingLayer\`：按 Tab 走进去，或用鼠标按过里面的按钮以后收起，焦点丢了，下一下 Tab 从窗口开头走。点外面收起的，焦点留在点中的地方。
- 用键盘按完，按的那个控件变灰或收走了，焦点会丢，下一下 Tab 从窗口开头走。现在自动接上的：\`Button\`、\`IconButton\`、\`ToolbarButton\`、\`InlineAction\` 按完变灰；\`PaneStack\` 进出下一层；\`QueryTable\` 展开另一行、取消选择；\`SelectMenu\` 带搜索时按 Tab；\`SearchField\`、\`Cascader\` 清空；\`FilterBar\` 移除条件，或清空以后被收进「更多」；\`DocumentTabs\` 关掉一页；\`ComposerFrame\` 的按钮换成另一个；连着弹出的对话框；\`MediaViewer\` 翻到头。
- \`ComposerFrame\`：双击「发送」，第二下会按到换上来的「停止」，刚发出去就停了。
- 被截断的字，悬停看不到全文：\`DropdownMenu\` 的组标题、\`ListRow\` 的副标题、\`ChatBubble\` 的名字、\`KeywordSearch\` 的字段名、\`QueryTable\` 的合计、\`ColumnSettingsButton\` 的列名、\`FilterBar\` 面板里的标题、\`LanguagePicker\` 的语言名。\`ChoiceChip\` 放在窄的地方，字不再冲出边框。
- \`Segmented\` 换成下拉以后，外面比下拉按钮还窄时，按钮会盖住右边的内容。现在跟着收，名称出省略号。
- 同时开着几个窗口，别的窗口的输入框拿过焦点以后，这个窗口的 \`CommandPalette\` 关掉时，焦点会还到那个窗口去。现在每个窗口各记各的。
- \`MediaViewer\` 的缩略图每张占一个 Tab 停靠点，图多了要按很多下。现在整条只占一站，停在当前项，换了一项焦点跟过去；Home、End 到第一项、最后一项。
- \`ListRow\` 禁用时，行里的 \`CheckMark\` 仍跟着悬停、按下变深。
- 手机上的 \`TouchCascader\` 还没选时，读屏只念标签，现在和桌面一样念「标签：占位」；占位和标签是同一句的，只念一次。
- 设置的齿轮图标偏了、缺一角。
- 悬停提示折行时把英文单词和数字从中间断开，句号、逗号会落到行首。
- 弹层开始收起以后还能按：双击里面的按钮、连按两下回车，会执行两遍；连按两下 Esc、连点两下幕布，\`onClose\` 会叫两次。\`Dialog\`、\`MediaViewer\`、\`Drawer\`、\`FloatingLayer\`、\`GrowMenu\`、\`Popover\`，手机的对话框、\`TouchSheet\`、\`TouchPageSheet\` 都有。\`CommandPalette\` 是第二下点到底下的页面，第二下回车进了刚拿回焦点的输入框。现在一开始收起就不再接点按和按键。
- 双击按钮打开 \`Dialog\`、\`CommandPalette\`、\`MediaViewer\`，第二下落在幕布上，刚打开就关了。
- \`PaneStack\`：连点两下返回会退两级。
- \`GrowMenu\`：点外面的输入框收起菜单，焦点又被抢回触发器。
- 手机的 \`TouchSheet\` 开始收起时，高度会先跳一下。
- \`TitleSelect\` 和 \`PaneHeader\` 的 \`titleSelect\`：选项比栏头还宽时，盖住箭头和计数。现在标题出省略号。
- 桌面单行 \`TextField\` 的占位放不下时，最后一个字被切掉一半。现在出省略号，悬停看全文，和 \`SearchField\` 一样。
- \`DonutChart\` 能指的环，圆心自己放几行字时是左对齐的，短的那行偏在一边。
- \`CallPanelHeader\`：地方不够时标题先被截掉，旁边的热线名却是全的。现在热线名先让。
- \`CommandPalette\`：窗口矮于 584 时，列表的最后一行和底下的说明条跑到窗口外面。现在列表跟着窗口收。
- 英文文案有四句每个词都大写，改成只有句首大写：「Refresh query results」「Clear filters」「Table settings」「Table columns」。
- \`Dialog\`、\`DialogPanel\` 的 \`header\`、\`children\`、\`footer\` 里直接写的组件只建一份。以前标题行和正文建两份，按钮行建三份，几份都活着，里面的请求、轮询、定时器跟着翻倍。为此把正文写成函数的，可以改回直接写。
- \`DropdownMenu\` 行尾的长说明，截掉一点就有全文提示，刚好放得下就没有。以前按字数估：行里带 ⌘、⇧ 这类符号时会漏，英文放得下时又会多出来。

## 0.5.20（2026-12-28）

会话消息更新时，头像不再重新加载。代码不用改。

### 修复

- \`ChatMessage\`（桌面和手机）：消息内容、状态更新时，\`avatar\` 传的头像保持不动。以前每次更新都会重建头像、重新加载图片，看着会闪一下。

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

## 0.5.33 (2026-12-31)

Table columns now report changes throughout a drag. Buttons, numbers and disclosure panels respond to state changes. Destructive actions have dedicated colors.

If you are upgrading from 0.5.27, also check drag handles, the desktop image viewer, status tag widths and the trigger layout in \`ConfirmPopover\` described in 0.5.28. The changes below supersede the resize callback and action column behavior described there. We did not verify the appearance on a 1× display.

### Added

- Three new exports are experimental. \`Collapse\` expands and collapses content according to \`open\`. \`Digits\` accepts a formatted string and rolls only the digits that change. \`IconSwap\` transitions between icons in the same space.
- \`Button.done\` accepts a success flag or count. Reset the flag to \`false\` before each attempt and set it to \`true\` on success, or increment the count for each success. Once \`loading\` ends, the button shows a checkmark for 1.5 seconds and announces completion. Its accessible name stays the same.
- \`StatCard\` gains \`fullValue\`: the full number behind an abbreviated value (“123.5M”). Hover shows it and screen readers read it.
- \`Sparkline\` gains \`color\`: the line, the fill and the dots all use it, ahead of \`series\` and \`tone\`. Use it when the line stands for a channel that has its own color in a chart on the same page.
- On phones, \`ColumnChart\`, \`LineChart\`, \`ComboChart\` and \`Sparkline\` can be read slot by slot: tap to stay on a slot, drag sideways to move along, and lift to stay on the last one; tap the same slot or outside the chart to close it. Swiping up or down still scrolls the page. With \`onActiveChange\`, \`ColumnChart\` and \`LineChart\` report the slot as they do on hover on desktop, and the page writes the readout below the chart; without it, \`describe\` shows in place of the axis labels. Before, a phone showed only the default slot of \`ComboChart\`.

### Changed

- \`EmptyState\` illustrations now appear on touch devices too. Full-page states use 192 × 112 illustrations in the theme color. Smaller areas such as tables use 128 × 75 grayscale illustrations. Use \`illustrationAsArt\` for a custom illustration with the full-page layout.
- \`Avatar.placeholder\` supplies a fallback image when the avatar URL is missing or the image fails to load.
- Buttons transition between the original icon, the loading indicator and the checkmark. Badge and pagination counts roll by digit. Stat card trend arrows change in place. Disclosure arrows move with the content, and calendar rows slide in when changing months. With reduced motion, numbers, disclosure height and month changes settle immediately, and icons use a short fade.
- \`QueryTable\` calls \`onColumnResize\` at each step of the drag as before. Passing the width back at each step now keeps the drag going on NSH 0.11. Releasing the pointer adds no extra call.
- \`RowActionsCell\` uses \`moreSlot\`: keeps the place of the “…” button when this row has none. \`QueryTable\` reserves this space when the text fits. In narrow tables it gives the space back to the text and keeps every menu accessible.
- Destructive actions such as Delete use a separate \`danger-action\` palette. Error and market colors stay the same. Older themes can omit all seven color tokens to keep their \`destructive\` palette. If a theme supplies only some of them, \`assertTheme\` reports the missing tokens.
- In the built-in dark desktop themes, secondary destructive buttons, including those in confirmation popovers, use a red fill at 10% opacity at rest, 18% on hover and 23% while held down. A selected button or one that keeps a popover open uses 28% with a 1pt inner border at 45%.
- In dark Whale, the current destructive menu item gets a dedicated highlight. The keyboard row in \`QueryTable\` uses this highlight only when a visible, enabled destructive action appears at the end of the row. An open row keeps its selected background.
- \`RowActions\` uses brand-colored text for ordinary row actions. Destructive actions in rows, menus and the selection bar use the new action red.
- Status tags gain a light fill and 8 points of padding on each side. An existing \`Tag\` with \`variant="dot"\` and no \`tone\` previously showed only text. It now includes a neutral dot and a light fill. Omitting \`variant\` still defaults to \`text\`.
- A \`StatCard\` number that does not fit goes from 30pt (28 on phones) to 20pt, and only a number that still does not fit is truncated, with the full number on hover. When one card in a \`StatCardGroup\` has to do this, the whole row does, and the cards keep their height. On phones, grouped cards share the row equally. The long-number example wraps the cards if a title or the smaller number still needs more room. It used to be cut right away, and \`12,345,6…\` does not say how many digits there are.
- The named back button in \`PaneHeader\` and \`DrawerHeader\` no longer shows an ellipsis: it writes the full name when it fits, “Back” when it does not, and only the arrow when there is no room for that either. Hover a shortened label for the full name; screen readers always read it. Tests that find this button by the text on screen should find it by its accessible name.

### Fixed

- Text that fits its cell in \`QueryTable\` no longer shows a tooltip repeating it on hover. Columns without \`width\` used to show one on every cell, and columns with it went by a rough estimate, so numbers and codes full of narrow letters often got one too. Text that is cut off still shows in full, including in columns sized to their content. When it cannot be sure, the table still shows the tooltip: on Windows when the estimate is close, on the web when the text fits by only a point or two or the cell has two or three lines and the estimate is close, and whenever the text contains a tab.
- On the web, \`TextField\` with only \`defaultValue\` shows that value. It used to be empty.
- On the web, the phone style of \`Tabs\` fills the 44 height of the bar and the selected line sits on the bottom rule. Tabs used to be only as tall as their text.
- In a narrow place, a long condition in the collapsed \`FilterBar\` ends with an ellipsis instead of sticking out of its container.
- \`SeparatedText\` no longer draws the dot at the end of a line that has room for the words but not for the dot. Text sized to its content draws none after its widest line. Before, macOS put the dot alone at the start of the next line, and the web broke that part in the middle, which could split an amount, a number, a time or an English word, or pushed the dot past the edge. A part wider than its container wraps inside it even when the text is sized to its content.
- The press area of \`DragHandle\` grows from 20 × 20 to 24 × 24. It looks the same.
- Closing \`FloatingLayer\`, \`Popover\` or \`GrowMenu\` by pressing an empty spot returns focus to the control that opened it, as \`Drawer\` already did. Before, focus was lost: Enter did nothing and the next Tab started at the top of the window. A \`FloatingLayer\` without \`returnFocus\` that never had focus leaves it alone. A control that has been scrolled out of sight does not get it back either, so the page stays where it is; Escape still returns focus to it.
- On macOS, pressing a \`TextField\` or \`SearchField\` outside to close a layer lets you keep typing in that field. Before, the caret went away once the layer had closed and nothing could be typed. This also holds when the app closes the layer a moment later, after measuring something first. A page that uses the nsh \`Input\` directly still does this until NSH is upgraded.
- After a press outside starts to close \`FloatingLayer\` or \`Popover\`, Enter and Space no longer press the button inside that had focus. Enter and Space bound to the window inside a \`Drawer\` stay quiet too.
- While \`Drawer\`, \`FloatingLayer\`, \`Popover\` or \`GrowMenu\` is closing, Tab no longer goes back into it.
- As soon as \`GrowMenu\` or \`MenuContent\` starts to close, Tab, the arrow keys and the first letters belong to the page. They used to wait for the animation to end, and Tab did nothing until then.
- A \`Popover\` reopened halfway through closing now behaves as if it had closed first: its content is created again and takes the focus. Focus used to stay on the trigger, and typing did nothing.
- When the page closes a \`Popover\` or \`GrowMenu\` while the focus is in a text field or on a button or row outside, the focus stays there. It used to be pulled back to the trigger, and whatever was typed next was lost.
- When a \`Popover\` is still open inside a layer and both close together, focus returns to the control that opened the outer one.
- A \`Popover\` that was never opened no longer puts focus on its trigger when the page takes it away.
- Shortcuts bound with \`useWindowKeymap\` inside a layer are released as soon as it starts to close. Before, they stayed until the animation ended, and ⌘⏎ in that time still submitted.
- “No data” and the numbers in \`ComboChart\` no longer sit on a grid line or a reference line.
- On phones, the inline \`FilterBar\` keeps refresh, clear and export at the right of the first row. More aligns with its neighboring chips and keeps a separate tap area. An option chip that would overflow shows the field name and selection count, such as “Issue type 2”. With larger text, a long name wraps to keep the count visible. Tap to see all options. Date ranges show both days and omit a repeated year. Screen readers still read both full dates. Expanding and collapsing restores the same chips and More count when the width and selection stay the same.
- Menus and select boxes leave enough width for options that mix Chinese with Latin letters or digits, so the longest one reads in full on macOS. Options like “余额USD” used to come out slightly too narrow and could end in an ellipsis.
- \`ChatReplyReference\` shortens the quoted text first and keeps the author's name whole; next to quoted text on desktop, the name is still at most 160 wide. A long quote used to squeeze a name of three characters into an ellipsis.

## 0.5.32 (2026-12-30)

A new way to pick a skin: six skin cards. Amber’s primary and warning colors move apart; if you use amber, primary buttons, links and warning tags change color after upgrading. Other skins stay the same.

### Added

- \`SkinPicker\`: radio cards for the skin, three to a row, each drawing a small chat page in that skin’s colors with a color dot and the name below. Same width and columns as \`ThemePicker\`.

### Changed

- Amber’s primary goes one step deeper (light \`#9b4805\`, dark \`#db940e\`), and its warning color turns yellower in this skin only (light \`#95800f\`, dark \`#f2e252\`), so a primary button next to a warning tag reads as two colors. Hover, press, link text and the chart primary follow. The dark \`brand\` accent becomes \`#f59e0b\`, same as light.

## 0.5.31 (2026-12-30)

Segments can say that something new arrived in another segment, and a group title's count rolls when it changes. No code changes needed to upgrade.

### Added

- \`Segmented\` options take \`dot\`: a primary dot in the top-right corner, for something new in that segment. They also take \`flash\`: each time the number changes, the segment lights up once in the light primary fill, for something that has just moved there.
- \`ContentSwap\` takes \`instant\` (switch without the animation when the content belongs to another object) and \`onSwap\` (the moment the new content is in place).
- Motion recipes for list rows that arrive, leave and move, and for content that opens by itself; see the motion inventory. \`createRowShift\` moves a row from its old place to its new one, and \`playEnter\` plays an entrance on something already mounted.

### Changed

- \`Disclosure\` on desktop: when \`count\` changes, the new number slides in from the direction of the change, like \`Badge\`. Mobile is unchanged.

## 0.5.30 (2026-12-30)

The submit button can show its shortcut on hover. No code changes needed to upgrade.

### Added

- \`FormActions\` adds \`submitTooltip\`: the submit button's hover hint, for its shortcut (“⌘↵”) or why it is disabled. Phones have no hover, so nothing is shown.

## 0.5.29 (2026-12-30)

The arrow and clear button in select triggers sit closer to the right edge, matching the left padding.

### Changed

- The desktop \`SelectTrigger\` (used by \`SelectMenu\`, \`Cascader\` and combobox fields) has a right padding of 10 instead of 15, and the clear button of a clearable \`Cascader\` moves with it. Content-sized triggers are 5 narrower. Menu check marks stay where they were, so they no longer line up with the arrow. Touch is unchanged.

## 0.5.28 (2026-12-30)

The image viewer is now a panel sized to the image that grows out of its thumbnail and zooms around the pointer. Dragging to reorder moves the whole row, and status tags and row actions have a new look. When upgrading, read the entries on reordering, \`onColumnResize\` and \`ConfirmPopover\` under Changed.

### Added

- \`MediaViewer\` gains \`originOf\`: tell it where the thumbnail is, and on desktop the viewer grows out of it and returns to it. \`presentation="window"\` fills a window opened just for viewing, with \`onEntered\` and \`onExited\`. \`MediaViewerItem\` gains \`size\` (original pixels): pass it when you know it, so the size is set before the image loads.
- Icons \`smile\`, \`meh\` and \`frown\`: the three levels of a three-level satisfaction rating.
- Icon \`megaphone\`: messages sent by the system, announcements.
- \`Tag\` gains the variants \`status\`, \`level\` and \`category\`: a status has a dot, a level and a category do not; a category takes no tone and is always gray. \`dot\` is the old name of \`status\` and still works.
- \`Button\` gains \`ink="brand"\`: text in the brand color, only with \`ghost\`, for text actions at the end of a table or list row.
- \`IconBadge\` gains the tone \`brand\`: a light brand fill with a brand icon.
- \`LoadMoreBar\` and the \`more\` of \`QueryTable\` gain \`count\`: \`false\` leaves out the number of rows, for rule lists matched in order.
- \`ReorderRow\`: the wrapper of one row in a reorderable list; it makes the whole row follow the pointer and the others move aside. \`ScrollArea\` gains \`scrollValue\`; connect the value of the same name returned by \`createRowReorder\` so the dragged row stays steady while the list scrolls.
- \`RowActionsCell\` gains \`moreSlot\`: keeps the place of the “…” button when this row has none. \`QueryTable\` passes it by itself, nothing to change.

### Changed

- \`MediaViewer\` on desktop no longer covers the whole window: a centered panel is sized to the image, with an overlay behind it that closes the viewer when clicked. 100% is one image pixel per point. \`⌘0\` is now actual size instead of fit to window, which is \`⌘9\`. The wheel, a pinch and ⌘ with scrolling zoom around the pointer. At either end the side button is disabled instead of going away. A single item has no side buttons and no filmstrip. Phones are unchanged.
- Dragging to reorder now lifts the whole row, the other rows move aside to show where it will land (a row gives way once the leading edge of the lifted row passes its middle), and \`onMove\` is called after the row has slid into place. The drop line and the card that followed the pointer are gone. The handle is always at the far left of the row, with the content to its right. If you build the list yourself, wrap each row in \`ReorderRow\` and connect \`scrollValue\` on the scroll container; \`SectionList\` needs no change. \`handle\` in \`createRowReorder\` now only takes \`left\`, the distance from the row’s left edge to the area you can grab, 8 by default; \`right\` is removed.
- \`QueryTable\` calls \`onColumnResize\` once on release instead of on each step of the drag (NSH 0.11 aborts the drag when it receives new columns). Code that reacted during the drag should read the width after release.
- Row actions in a table are aligned to the right, so “…” shares its right edge with the column settings button at the end of the header.
- A ghost button with \`tone="destructive"\` has no fill at rest, only red text; the light red fill and the red edge show on hover.
- \`SectionList\` group headers are 34 high instead of 40 and the group footer is 4 instead of 12: 16 from the last row of a group to the next header text, 8 from the header text to the first row.
- In the light mode of all skins, \`background\`, \`card\` and \`chat-surface\` are now pure white, \`#ffffff\`. Dark mode is unchanged.
- \`RowActions\` draws row actions in the brand color; actions such as delete stay red. The “…” menu and the selection bar are unchanged.
- Filters in effect (\`FilterChip\`, \`FilterPicker\`) use a light brand fill, brand text and a light edge, with the value in semibold.
- A status tag now has a light fill, a dot and text in the same color, instead of a dot and text with no fill. It has 8 of padding on each side; use \`variant="text"\` where that does not fit.
- The trigger of \`ConfirmPopover\` now sits inside one more \`View\`. \`flex-1\`, \`w-full\` and \`ml-auto\` on a trigger written as a function, and \`self-end\` in a row, no longer take effect: wrap \`ConfirmPopover\` in a \`View\` and put them there.

### Fixed

- \`Popover\` with a plain element as its trigger now returns focus to the trigger when it was opened with the mouse and closed with Escape or a button inside, and when Tab leaves it. Before, this needed a function trigger that passed \`ref\` to \`viewRef\`; without it focus was lost, or stayed on the next control. Focus you move elsewhere as it closes still stays there.
- \`ConfirmPopover\`, \`confirmNear\` and \`confirmAt\` move focus onto the page while the request runs, instead of leaving it on Cancel inside the bubble. Before, after confirming with the mouse on macOS or the web, switching pages while it ran and then pressing Return closed the bubble, so the reason it failed was never seen. On macOS, Tab could not reach the page either, and typing in a field you clicked did nothing; after confirming with the keyboard, pressing Return in that field sent the request again. With a \`ConfirmPopover\` placed in the page, Tab now goes to the control after its trigger; it used to start again from the top of the window.
- While a \`ConfirmPopover\` inside a \`Popover\` waits for its request, or a \`FormPane\` inside it is saving, pressing outside or pressing the trigger again no longer closes that \`Popover\`, as with \`Dialog\` and \`Drawer\`. It closes as usual once there is a result. Before, it could be closed and opened again, and the same item confirmed a second time, sending the request twice.
- Pressing Return or Space just after \`confirmNear\` or \`confirmAt\` succeeds, while the bubble is still closing, no longer opens it again, as with \`ConfirmPopover\`. They now fade out as they close; before, they vanished at once.
- \`Popover\` no longer closes when code moves focus out after Tab was pressed inside it. It used to take that for tabbing out.

## 0.5.27 (2026-12-29)

The selection bar marks destructive actions, table headers match the size of the cells, and TextField gains a gray fill. List rows can be dragged to reorder. Grouped rows on phones are a little tighter, and the arrow at the end of a row is easier to see. No code changes are needed.

### Added

- Colors \`chat-surface\` (behind the message list, the same as \`background\`), \`rating-star\` (a lit satisfaction star) and \`primary-solid-hover\` (hover fill for \`primary-solid\`, for pages that draw their own solid brand blocks; the library’s buttons do not use it).
- \`TextField\` gains \`variant="filled"\`: a gray fill with no border until it is focused, when the border takes the accent color, and a darker placeholder. Use it when two inputs share a screen and must read apart, such as a question for AI next to a message to a customer. The fill is the one \`SearchField\` uses for \`filled\`. On phones a multiline field keeps the card fill of other multiline fields and gains a border while focused.
- Icon \`shield\`: marks sensitive or protected content. Keep \`lock\` for no access and for locked items.
- Icons \`book\` and \`book-filled\`: for entries such as a knowledge base or a set of documents. Use the filled one for the current page; the icon rail has its own drawing at 20. Keep \`file\` for a single file.
- List rows can be dragged to reorder: \`createRowReorder\` handles the drag, the drop position and auto-scrolling, \`ReorderHandle\` is the handle on a row, and \`ReorderArea\` wraps the scroll container to draw the drop line and the card that follows the pointer. \`SectionList\` takes \`reorder\` directly; other lists put the handle in the new \`handle\` prop of \`ListRow\`. On drop it only calls \`onMove(from, to)\`; the caller reorders and saves. The drop is judged against where the list is at that moment, and releasing outside it calls nothing; neither does a drag during which, from press to release, rows were added, removed, reordered or replaced. The area you can grab is 24 × 24 and works with a mouse only, so also provide Move up and Move down for keyboards and screen readers. Desktop and web only, phones show no handle.
- Icon \`grip\`: six dots, for the reorder handle.

### Changed

- Batch actions in \`SelectionBar\` and \`QueryTable\` marked \`destructive\` have red text, like the buttons at the end of a row. Before, only row buttons, menus and the confirm button turned red.
- Red buttons at the end of a row and in batch actions (\`Button\` with \`ghost\` and \`tone="destructive"\`) no longer darken their fill on hover, on press or while their confirmation is open. They gain a 1pt red border instead, so the text stays readable when the row itself darkens: across six skins in light and dark, the lowest contrast goes from 3.65 to 4.54. The size is the same, and red text in other variants is unchanged.
- Column names in \`QueryTable\` on desktop go from 12 to the size of the cells: 13 by default, still 12 when compact. A column sized tightly for 12 may now cut its name off; give it a few more points. Phones are unchanged.
- A focused multiline \`TextField\` only changes its border, without the soft ring around it. Single-line fields are unchanged, and an invalid field keeps its red ring.
- Read-only gray tags (\`Tag\` with \`soft\` and \`neutral\`) are filled with the translucent \`fill-subtle\` instead of \`secondary\`, so they show on hovered rows, open rows and cards. Across six skins in light and dark, the smallest color difference from the ground goes from 0.002 to 0.034; the standard asks for 0.025. At rest they are slightly darker in light mode and slightly fainter in dark mode, at the same size. Pressable gray tags keep their solid fill, because hover and press each go a step darker.
- \`TouchRow\` and \`TouchValueRow\` on phones are at least 48 tall instead of 52, so a group of ten is 40 shorter. The line between rows runs from the text to the right edge of the card instead of stopping short.
- The arrow at the end of a row on phones is now \`chevron-right\` from the icon set, in \`text-tertiary\` instead of a 30% gray. Its contrast on the card goes from between 1.7 and 2.5:1 to over 4.5:1. The color name \`disclosure\` stays and equals \`text-tertiary\`.
- \`grouped\`, the page color behind grouped rows on phones, now equals \`plane\` on desktop. Light mode no longer uses its own \`#f2f2f7\`.

### Fixed

- When a pushed page in \`TouchPageSheet\` has no \`back\`, or a blank name, the back button on Android reads “Back”; it used to have no name. Without \`onPop\` there is no back button, which used to do nothing when pressed; swiping right and the system back stay on that page, without popping it or closing the sheet.
- With \`dismissible\` set to \`false\`, \`TouchPageSheet\` on iOS is no longer closed by the system back, such as the screen reader’s back gesture.
- While \`QueryTable\` swaps rows over a few frames, ↑↓, page keys, Home, End and Enter are no longer lost: they replay in order once the swap is done. Enter opens a row only if it is still the one you were on when you pressed. Keys pressed while a request is pending are still ignored.

## 0.5.26 (2026-12-29)

Sliders can point out places on the track, and pressing one jumps there. When an icon tab bar runs out of room, the extra tabs can go into More. No code changes needed.

### Added

- \`Slider\` takes \`marks\` and \`onMarkPress\`: points out places on the track, such as issues found in a recording. Pressing one jumps there, and dragging still works however many there are. Point near a mark, or hold a finger on it, and it darkens, with its label above it; the jump happens on release. With the slider focused, ⌥← / ⌥→ go to the previous / next mark, the same as pressing it. With \`onMarkPress\`, pressing a mark no longer calls \`onChangeEnd\`. Neutral, warning and error marks differ in height as well as color. The type \`SliderMark\` is exported too.
- \`DockTabs\` takes \`more\`: entries that do not fit move whole into More at the end, none cut in half, and the current entry always shows. When a hidden one has a badge, the dot is on More and the menu says which. Menu rows drag back onto the tab bar, or use Move to front from the keyboard. Without it the bar scrolls sideways as before. The type \`DockTabsMore\` is exported too.
- \`DockTabs\` takes \`handle\`: called once on creation with \`focus()\`, which moves focus to the current entry's tab. Use it when a shortcut jumps to this bar. The type \`DockTabsHandle\` is exported too.

## 0.5.25 (2026-12-29)

A round of keyboard and focus fixes. A group of rows you can press, such as a legend or a bar list, is now a single Tab stop. No code changes needed; tests that press Tab several times to reach a row, or that find a dialog by its role, need changing.

### Changes required when upgrading

- A legend, a bar list with \`onOpen\` and a readout table that stands in for the legend are now one Tab stop each. Arrow keys move inside, and Home and End go to the first and last row. Every row used to be a stop, so tests that press Tab several times to reach a row should use the arrow keys.
- \`Dialog\` reports its dialog role once, on the modal layer, whose test ID is \`<testID>-layer\`. The card at \`<testID>\` still takes the focus and keeps its name, but no longer calls itself a dialog too.
- A placeholder that does not fit is no longer covered by an extra layer, so \`<testID>-placeholder-tip\` is gone. To check whether a placeholder is cut, hover the field and look for the full text in the tooltip.

### Added

- The placeholder of \`ComposerFrame\` ends in an ellipsis when it does not fit and shows in full on hover, like the other fields.
- \`Tag\` gains \`returnFocus\` and \`viewRef\`. When removing a tag waits for a request, \`returnFocus\` takes the focus as the tag goes away. If a confirmation dialog stays open until the tag is gone, set \`returnFocus\` on \`confirmDialog\` instead. When the last one is gone, \`viewRef\` lets you move the focus to the “add” tag.
- \`ChoiceList\` without \`invalid\` follows the \`Field\` around it: with an \`error\`, the frame of the whole list turns red. The search box inside does not, and screen readers do not call it invalid.

### Fixed

- With the command palette open, Tab no longer reaches the page behind it. Moving down to the last row keeps the 8 points below it, so the row no longer touches the footer.
- After a drawer closes because you pressed a blank area, the focus returns to the button that opened it (the window root needs an \`OverlayScope\`). Escape pressed on the resize edge returns the focus too.
- When \`Drawer\`, \`FloatingLayer\`, \`GrowMenu\` or \`Popover\` closes with Escape, Return and Space pressed on a button or field outside before the animation ends are no longer swallowed. The same goes for a \`GrowMenu\` closed by a press outside. After closing with Return or a button inside, and for ⌘Return, presses still count only once the layer is gone.
- While \`Drawer\`, \`FloatingLayer\` or \`Popover\` is closing with the focus still inside, because a right click outside closed it or you tabbed back in, its buttons no longer respond. A left click outside is not covered yet for \`FloatingLayer\` and \`Popover\`: until they are gone, Return and Space still press the button inside.
- Right-clicking a \`TextField\` or \`SearchField\` whose placeholder is cut opens the paste menu as usual. The cut is also more exact: every character that fits stays, and combined ones such as が, keycaps and family emoji are never split.
- \`SelectMenu\` searches option names only. Searching for “error” used to find options marked with an error, and the reason an option is disabled was searched too.
- In \`ComboChart\`, the slot you point at changes color only. It no longer turns bold, so its neighbors on the x axis stay. The focus ring now also goes around the values above and below the chart, and the seams in stacked bars sit on whole points, so they are no longer blurry at 1x.
- The dash of a mixed \`CheckBox\` is a solid 8 × 2 bar, clear at 1x.
- When \`AvatarCropper\` is too narrow for two columns, its previews go under the crop area instead of out of the dialog.

## 0.5.24 (2026-12-28)

You can now choose the slot a combo chart rests on and where its readout goes, and a target line on a bar list can mark only the values. No code changes needed; tests that find charts by English legend or screen reader text need a look.

### Added

- \`ComboChart\` gains \`current\`: the slot shown while nobody points at the chart, such as “now”. The tint rests there, its x label turns bold, only its values are written on the chart, leaving out any that do not fit, and screen readers read them all. Pointing at another slot shows that one first, and the chart returns when the pointer leaves.
- \`ComboChart\` gains \`readout\`: \`dock\` keeps the readout under the chart; \`none\` leaves it out, so the page can write it elsewhere from \`onActiveChange\`. Without it the readout still follows the pointer where it fits and moves under the chart where it does not.
- \`ComboChart\` gains \`tickCount\`, the number of ticks on the y axes, fewer when the chart is too short for them. \`left\` and \`right\` gain \`tick\`, which changes how the ticks are written and leaves the readout and the values on the chart alone. \`references\` gain \`tag\`, the words on the tag beside the line.
- The \`target\` of \`BarList\` gains \`missed\`: \`value\` turns only the value that misses and its mark red, and the bar keeps its own color. With a target, \`legend={false}\` hides the legend.

### Fixed

- In \`ComboChart\`, pointing at a slot that misses the target no longer covers the red ring on the line with a plain dot.
- English legend items now all start with a capital letter: “below Target” is “Below Target” and “above Limit” is “Above Limit”. “On target” in the \`BarList\` legend is now “Met”, which also reads right for an upper limit; screen readers say “Target met”.

## 0.5.23 (2026-12-28)

Status icons are now one solid set, used only where the eye has to find them. Dialog titles, field errors and retry rows no longer have an icon, and alert text is neutral. Existing code still compiles; themes need one more token, and a few places are worth a look.

### Changes required when upgrading

- \`icon\` and \`tone\` of \`Dialog\` are deprecated; remove them. The confirm button’s \`tone="destructive"\` carries the danger, errors and warnings go in an \`Alert\` in the body, and an avatar or a tag goes in \`header\`. If you still pass them, they are still drawn.
- When \`Field\` or \`FormRow\` has an \`error\`, a \`TextField\`, \`FixedTextField\`, \`SearchField\`, \`TimeField\`, \`ComposerFrame\` or \`SelectTrigger\` inside it without \`invalid\` now gets a red border and reports invalid to screen readers. When a field holds several controls and only one is wrong, pass \`invalid={false}\` to the others.
- \`\${errorTestID}-icon\` of \`Field\` is gone; tests that look for that icon need changing.
- New color token \`info-strong\`: the info icon next to neutral text. If you generate your theme with \`theme-import.ts\`, run it again after upgrading (\`node <library>/theme/theme-import.ts --app .\`); otherwise \`assertTheme()\` reports the missing token. Without that step the app still runs, but info icons turn pure black, which is almost invisible in dark mode, and \`nsh check\` fails in \`StatusIcon.tsx\`. In your own skins, set it for light and dark, with a contrast of at least 3:1 on the 10% \`info\` fill.
- Replace status icons you draw yourself with \`warning\`, \`circle-x\` or \`info\` by \`StatusIcon\`, and an icon with one line of text by \`StatusText\`. The three line icons are still there for menus, clear buttons and empty states.

### Added

- \`StatusIcon\` picks the shape and color from \`tone\`: a triangle for warning, an exclamation mark in a circle for error, a check in a circle for success and an i in a circle for info, so the outline alone tells them apart. The icon names are in \`STATUS_ICONS\`.
- \`StatusText\`: an icon with one line of status, next to a field, a row or a message. When it wraps, the icon stays on the first line; \`announce\` has screen readers say a result that appears after an action.
- Icons \`warning-filled\`, \`circle-alert-filled\`, \`circle-check-filled\` and \`info-filled\`, plus \`info-small\` for small text.

### Changed

- \`Alert\`: the title and text are always neutral, and the tone colors only the fill and the icon. On desktop every icon is 14, and the gap between icon and text at \`sm\` goes from 6 to 8.
- \`toast\`, \`Alert\`, \`attention\` of \`StatCard\` and a failed \`ChatDeliveryIndicator\` use the new icons; errors no longer show a triangle or a circled X. The info icon of \`toast\` (also the default when \`tone\` is not set) goes from gray to blue, matching \`Alert\`. The gap between icon and text in the sticky banner on phones goes from 10 to 8.
- The \`warning\` and \`destructive\` icons of \`IconBadge\` use the stronger base colors, and \`success\` uses \`success-strong\`.
- The ⓘ of \`HelpTip\` goes from 12 to 14, with a shape drawn for small sizes.
- The \`error\` mark on \`Segmented\` and \`SelectMenu\` options is now the circled exclamation mark used for errors, and goes from 12 to 14.
- Error text of \`Field\`, \`RetryRow\` and the reasons shown in filters when a range is reversed are text only, aligned with the control. Screen readers announce the reason when a \`RetryRow\` appears.

### Fixed

- A text field in a \`Popover\`, \`Dialog\`, \`Drawer\`, \`FloatingLayer\`, \`TouchSheet\` or \`TouchPageSheet\` opened from inside a \`Field\` no longer takes that field’s label as its own accessible name.

## 0.5.22 (2026-12-28)

Text fields report the caret, and your own plots have ready-made colors. No code changes are needed.

### Added

- \`TextField\` takes \`onSelectionChange\`, which reports the caret or selection while the field has focus. After another button is pressed, the last report is still where the user left off, so you can insert there. The type \`FieldSelection\` is exported too.
- New \`chartClass\`: colors for plots you draw yourself with \`nsh/base/plot\`, the same set the library’s charts use. Write \`chartClass('success')\` for a semantic color, \`chartClass({ series: 2 })\` for the series colors in order, and add \`soft\` for a lighter step; the second argument picks nodes, links or lines. The type \`ChartPart\` is exported too.

### Fixed

- With both \`continues\` and \`collapseAfter\`, \`Timeline\` no longer draws an extra connector above the “Show more” row.
- Components written directly in \`leading\`, \`aside\` or \`children\` of \`PageIntro\` are built once. They used to be built twice, both alive, so requests and timers inside ran twice.

## 0.5.21 (2026-12-28)

The whole library was checked against the new component standard: state colors, sizes, corner radii, keyboard use and accessible names are now consistent. Where a prop was renamed, the old name still works. Themes need a few new tokens. Review tests that compare screenshots or find controls by accessible name or \`testID\`.

### Changes required when upgrading

- New color tokens \`primary-pressed\`, \`destructive-pressed\`, \`primary-solid-pressed\` and \`destructive-solid-pressed\` (pressed colors) and \`chart-brand\` (the main chart color). If you generate the theme with \`theme-import.ts\`, run it again after upgrading (\`node <library>/theme/theme-import.ts --app .\`), or \`assertTheme()\` reports them as missing. For a skin you write yourself, give each a light and a dark value. When a skin changes a color whose hover or pressed step is a fixed color in the default theme, it has to give that step too, or \`theme-import.ts\` names the one that is missing.
- \`Segmented\` turns into a dropdown when it does not fit. Tests that find an option by \`<testID>-<value>\` need to open the dropdown first and then look for \`<testID>-list-option-<value>\`.
- A loading \`Button\` or \`IconButton\` is no longer disabled: it is announced as busy, ignores presses and keeps focus. Tests that expect it to be unavailable should check \`busy\` instead. The same goes for a running action in \`RowActionsCell\` and \`SelectionBar\`, which now shows a spinner rather than fading.
- Accessible names are more complete, so tests that find controls by name need changing: the remove button of a tag is “Remove …”, the close button of a toast includes its title, a copyable value reads its label, its value and “Copy”, a row’s details button includes the row’s name, a pressable \`StatCard\` also reads its secondary figures, and \`GrowMenuFooter\` reads the line below the name too.
- The current row of \`SectionList\` and \`QueryTable\` now follows its record instead of its position. Rows without an \`id\` field need a \`rowKey\`; without one, no row is current after the data is refreshed.
- When a \`Combobox\` searches remotely with \`onSearch\`, set \`loading\` to true as soon as the user types, not after the debounce: while it is true, the options of the previous search and the retry row cannot be chosen.
- A \`confirmDialog\` with \`destructive\` opens with the focus on Cancel: Enter cancels, and one Tab reaches the confirm button. Tests that work it from the keyboard need a different number of Tab presses.
- Add \`antialiased\` to the root view of every window (see Quick start). Without it macOS thickens light text on dark backgrounds, and the strokes of Chinese characters run together.

### Renamed, old names still work

There are four rules: a name that is not visible is \`accessibilityLabel\`; waiting is \`loading\`; a chosen item is \`selected\`; different looks are a \`variant\`, not a boolean. When both are given, the new one wins.

| New | Components and old names |
|---|---|
| \`accessibilityLabel\` | \`label\` of \`Avatar\`, \`Badge\`, \`ChatDeliveryIndicator\`, \`CheckBox\`, \`CopyText\`, \`DockIconTab\`, \`GrowMenuTrigger\`, \`IconBadge\`, \`InlineAction\`, \`MediaButton\`, \`PresenceDot\`, \`Progress\`, \`RatioBar\`, \`SegmentBar\`, \`Slider\`, \`TouchAction\`, \`TouchTrigger\` |
| \`loading\` | \`busy\` of \`AvatarCropper\`, \`FormActions\`, \`RetryRow\`; \`pending\` of \`ChatMessage\`, \`RecordDisclosure\`; \`refreshing\` of \`FilterBar\`; \`submitting\` of \`TouchComposer\`; \`active\` of \`Shimmer\` and \`ShimmerText\`; \`loadingText\` of \`ChoiceList\` |
| \`selected\` | \`active\` of \`SidebarItem\`, \`TabPanel\`; \`current\` of \`ChatBubble\` |
| \`variant\` | \`dot\` and \`ring\` of \`Badge\`; \`iconOnly\` of \`ColumnSettingsButton\`; \`compact\` of \`Dock\`; \`mode\` of \`FilterBar\`; \`surface\` of \`FloatingLayer\`; \`footer\` of \`GrowMenuTrigger\`; \`bare\` of \`Kbd\`; \`flush\` of \`ListRow\`; \`scrim\` and \`inverse\` of \`LongPressMenu\`; \`framed\` of \`MediaButton\`; \`ring\` of \`PresenceDot\`; \`selectedTint\` of \`RadioRow\`; \`indicator\` of \`RevealableValue\`; \`size\` of \`SectionHeader\`; \`rail\`, \`collapsed\` and \`collapsedAs\` of \`Sidebar\`; \`collapsed\` of \`SidebarAccount\`, \`SidebarGroup\`, \`SidebarItem\`, \`SidebarStatusEntry\`; \`shape\` of \`SkeletonRows\`; \`compact\` of \`SortMenu\`; \`joined\` of \`StatCardGroup\`; \`titled\` of \`TouchComposer\`; \`plain\` of \`TouchGroup\`; \`weight\` of \`RowActionConfirm\` |
| Callbacks | \`onSelect\` → \`onChange\` of \`RadioRow\`; \`onToggle\` → \`onPress\` of \`RecordDisclosure\`; \`onToggle\` → \`onChange\` of \`RevealableValue\`; \`onDensity\` → \`onDensityChange\` of \`ColumnSettingsButton\`; \`onFocusIn\` → \`onFocusChange\` of \`RowActionsCell\` |
| Tone and color | \`destructive\` → \`tone="destructive"\` of \`FormActions\`; \`borderClass\` → \`tone\` of \`ChatBubble\`; \`detailClass\` → \`detailTone\` of \`TouchRow\`; \`tone\` → \`colors\` of \`Avatar\`; \`accent\` → \`colors\` of \`ThemePicker\`; the values \`muted\` and \`default\` → \`neutral\`; \`good\` and \`bad\` of a metric change → \`success\` and \`destructive\`; the chart tones \`chart-1\` to \`chart-5\` → \`series={1}\` to \`series={5}\`, and \`brand-soft\` → \`tone="brand"\` with \`soft\` |
| Others | \`ringed\` → \`hovered\` of \`Avatar\`; \`open\` → \`expanded\` of \`Chevron\`; \`stacked\` → \`orientation="vertical"\` of \`ComposerFrame\`; \`hoverCopy\` → \`reveal\` and \`textClass\` → \`textSize\` of \`RevealableValue\`; \`size\` → \`textSize\` of \`SeparatedText\` and \`SeparatorDot\`; \`leading\` → \`leadingShape\` of \`SkeletonRows\`; \`size="inline"\` → \`variant="inline"\` of \`EmptyState\`; \`size\` of \`StatStrip\` takes \`xs\` and \`sm\`; \`size="default"\` → \`md\` of \`SidebarItem\` and rail \`Tabs\` |

In \`ChatJumpToLatestButton\`, \`text\` is now \`label\` and the former \`label\` is \`accessibilityLabel\`; \`title\` and \`label\` of \`SidebarStatusEntry\` change the same way. Without the new names the old meaning applies. These are no longer needed: \`selectOnPress\` of \`ListRow\` and \`SectionList\`, \`ring\` of \`Avatar\`, \`medium\` of \`Tag\`, \`width\` and \`rail\` of \`SidebarAccount\`, \`copyLabel\` of \`DescriptionItem\`.

### Added

- \`SelectTrigger\` gains \`opens\`: whether it opens options (the default, with a double arrow) or a panel such as a calendar or a time range (\`panel\`, with a single arrow pointing down).
- New public component \`LinkedText\`: text with links in it, each reachable with Tab. \`ToastLayer\` is now experimental.
- Inputs gain the missing \`readOnly\`, \`invalid\` and \`disabled\`: \`TextField\`, \`SearchField\`, \`TimeField\`, \`ComposerFrame\`, \`TouchSearchField\`, \`TouchComposer\`. \`TimeField\` gains \`size\`.
- Images gain loading and failed states: \`loading\` and \`failed\` on \`MediaButton\`, \`onRetry\` on \`MediaViewer\`; \`AvatarCropper\` says why when a picture cannot be read.
- \`Shimmer\` gains \`radius\`: the band of light takes the corner radius of what it wraps. Use \`xl\` around a whole card, so no light shows past its corners. \`viewRef\` on \`FilterChip\` and \`clearable\` on \`DateRangeEditor\`.
- \`Avatar\` gains \`hovered\`, \`pressed\` and \`disabled\`; \`Card\` gains \`selected\`; \`StatCard\`, \`TitleSelect\`, \`CommandTrigger\`, \`ThemePicker\`, \`LanguagePicker\` and \`SwatchPicker\` gain \`disabled\`; \`CommandTrigger\` gains \`expanded\`.
- \`Drawer\` gains \`accessibilityLabel\`, \`autoFocus\`, \`returnFocus\` and \`level\`. The splits of a \`Dock\` and the width of a \`Drawer\` can be changed from the keyboard.
- \`FloatingLayer\` gains \`returnFocus\`: if Tab has moved into the layer by the time it closes, focus goes to the view returned here. It defaults to the anchor. A layer placed at a selection or docked to the window needs one.
- Controls that go away once pressed can name what takes the focus: \`returnFocus\` on \`Button\`, \`IconButton\`, \`ToolbarButton\`, \`InlineAction\`, \`LoadMore\`, \`Alert\`, \`EmptyState\`, \`ChatReplyReference\`, \`ChatJumpToLatestButton\`, \`CallPanelHeader\`, \`ToastHost\`, \`ToastLayer\`, and on \`back\` and \`close\` of \`PaneHeader\`. Without it nothing changes: the next Tab starts at the top of the window.
- \`focusable\` on \`MediaButton\` and \`viewRef\` on \`Disclosure\`. \`focusedField()\` can be asked about one window: pass what \`useOverlayWindow()\` returns; without it, the window focused last is used.
- \`FloatSurface\` gains \`onTouchStartCapture\`: it hears every press inside the surface first.
- \`QueryTable\` and \`RowActionsCell\` gain \`rowLabel\`, so the accessible name of a row action says which row it belongs to.
- \`SectionList\` gains \`rowKey\`, which tells it which record is which after the data changes, and \`onMovePastStart\`, called when ↑ is pressed again on the first row, for giving the focus back to a search field above.
- \`ListRow\` gains \`checked\` for lists where one item can be picked: \`true\` draws a check at the end of the row, \`false\` on the other rows keeps the same space, so text does not move when the choice changes.
- \`ListRow\` gains \`onPointerMove\`, called only when the pointer really moves over the row. Use it instead of \`onHoverChange\` in suggestion lists whose current item follows the pointer: once arrow keys scroll the list, a pointer at rest reports hover too and would steal the current item.
- \`Button\` gains \`autoFocus\`: it starts with the focus when the dialog it is in opens. Meant for Cancel in a dangerous confirmation.
- \`tone\` on \`InlineAction\`, \`surface\` on \`InlineLink\`, \`pressedIcon\` on \`ToolbarButton\`, \`onError\` on \`CopyText\`, \`defaultMonth\` on \`SkinnedCalendar\`, \`action\` on \`TouchTabBar\`, \`defaultOpen\` on \`SwipeRow\`, and \`series\` and \`soft\` on charts.
- \`Timeline\` gains \`continues\`: the last item also gets a connector, for long lists with one timeline per row. New \`ChromeFillContext\`: the gap around a presence dot follows when the rail’s color changes. Inside a \`ListRow\`, the gap around presence dots and overlaid badges now follows the row’s hovered and selected color.
- \`ListBox\` gains \`variant="framed"\`: it draws the border itself, with the same corner radius as a card and concentric with the rows.
- Dozens of leaf components gain \`class\` for layout.
- \`Segmented\` options take \`disabled\` and \`disabledReason\`, for when just one segment can’t be chosen. It drops to 40%, can’t be pressed, arrow keys skip it, hovering shows the reason, and screen readers read it after the name. Inside a pressable card or list row, pressing it doesn’t trigger the row.
- \`Segmented\` options take \`error\`: a warning icon follows the name, stays when you switch to another segment, and screen readers say “Has errors”. Use it in forms filled in per language or per level.
- \`Segmented\` options take \`icon\`, drawn before the name.
- \`Segmented\` takes \`dropCounts\`: when space runs out, counts go first, and it becomes a dropdown only when the names don’t fit either. Both come back when there is room, and screen readers always read them. The width doesn’t shrink when a count gets shorter. Without it the whole control becomes a dropdown, with the counts inside the options.
- \`SelectMenu\` options take \`error\` and \`disabledReason\`: something inside the option still needs fixing, and why it can’t be chosen. When a \`Segmented\` becomes a dropdown, both are still shown and read.

### Changed

- Pressed is one shade deeper than hover everywhere; nothing turns transparent when pressed. Hover, pressed, selected and current rows of a list share one fill layer, so they no longer add up.
- A loading button no longer fades to 70%, so its label stays readable. A button without an icon shows its spinner over the label, so the width stays the same and no gap is kept for it beforehand. When an action opens its own confirmation inside \`run\` (\`confirmDialog\`, \`confirmAt\` or \`confirmNear\`), the button stays pressed while it asks and spins only after it is confirmed.
- \`destructive\` in \`confirmDialog\` now draws the confirm button in solid red instead of red text on a light red fill. Confirm popovers (\`confirmAt\`, \`ConfirmPopover\`) are unchanged.
- Hovering an \`Avatar\` no longer draws a brand-colored ring; a light layer covers the picture instead. The step in progress in a \`Timeline\` has a ring around it, and steps without a title sit on one line. The gray comparison line in charts is darker, and the corner radius of \`ComboChart\` columns, \`BarList\` bars with a target and reference tags goes from 3 to 4.
- Pointing at one item in a \`DonutChart\`, \`ChartLegend\` or \`BarList\` dims only the other shapes; names and values stay as they are, and rows that can be pressed have a hover and a pressed ground. The dot at the end of a line and the seams between segments take the color of the surface the chart is on, so nothing shows a white edge on a selected card.
- Every row on a chart that can be pressed (legend, the table that replaces the legend, the list beside a donut, horizontal bars) now accepts a press at least 24 high, 44 on phones, without overlapping its neighbors. On desktop only the table looks different, each row 2 taller; on phones all of these rows are 44 apart.
- Titles in \`PaneHeader\`, \`CallPanelHeader\`, \`Alert\`, \`EmptyState\` and \`ConfirmPopover\` are semibold instead of medium. A single-line \`ComposerFrame\` has round ends, and \`ChatJumpToLatestButton\` without text is a circle.
- Unchecked boxes, unselected radio circles and the unreached part of a slider are darker, above 3:1. Focus rings are all 1.5 thick with a gap of 1.
- Tooltips leave a little faster: 150 → 100 ms.
- When the page changes, the selected fill of a \`SidebarGroup\` moves to the new item at once instead of sliding. \`slide\` is no longer needed.
- A focused \`ComposerFrame\` has a solid 1 pt edge instead of a translucent edge with a glow, and the focus ring inside \`ScrollArea\` is solid too. Both reach 3:1.
- \`ListRow\` has \`selectedTone="accent"\`: a light tint of the primary color for the open item in a main list. The color token \`row-selected\` now holds this tint; a flush row that is selected uses \`selected-tint\`, like an inset row.
- \`Combobox\` with \`multiple\` and \`ChoiceList\` with \`mode="multiple"\` have a checkbox on the left of every row instead of a check at the end, so it is clear that several can be picked. In \`TreeEditor\` the disclosure arrow comes first, then the checkbox and the text. On phones, \`TouchRow\` with \`checkRole="checkbox"\` and sheets with multiple selection have the round box on the left too. Single selection is unchanged, with a check at the end of the row.
- A desktop \`Switch\` that is off now has a light track, a dark edge and a 12 pt gray thumb, so its outline can be seen. The on state and the phone switch are unchanged.
- Desktop \`Card\` radius 16 → 14; the text of check and radio rows 12 → 13; full rows keep their height, the \`inline\` \`RadioRow\` is laid out 20 high instead of 16, like \`CheckRow\`; a \`ListRow\` with a \`footer\` is 8 taller, with the same padding as other rows; side padding of the smallest field 6 → 13; text in multiline inputs starts 4 further right.
- Dropdowns are as wide as their longest option, end at half a row when there are more, and open with the selected option in view. Text in a menu starts on one line.
- The \`tray\` look of \`StatCard\` is one flat panel instead of a card inside a card. A selected \`tile\` has a fill and a check mark at the top right instead of an outline; with \`attention\` it keeps the warning border.
- On a pressable \`Card\`, hover, press and selection only change the fill of the whole card and the border stays as it is. In 0.5.17 the border of a \`tile\` darkened on hover.
- Notice dots on tabs, icon buttons and the collapsed sidebar use a stronger color on the selected fill and keep a ring in the fill of their cell, so they reach 3:1 in every skin, light and dark.
- \`ChatUnreadDivider\` uses the brand color with a short line on each side, so it stands apart from the date divider. “Read” in \`ChatDeliveryIndicator\` is a check mark in a solid circle.
- \`QueryTable\` no longer fades its content while refreshing; the footer says so only after 0.3 seconds. Skeletons line up with the real content.
- A checked row in \`QueryTable\` no longer gets a fill, only its checkbox changes; the open row and the current row for the keyboard each have their own fill. Checking a row with the mouse does not make it current, but the arrow keys continue from it; while a detail is open they continue from the open row instead of jumping to the first one.
- \`QueryTable\`: when the focus is on the checkbox or an action of a row, that row becomes the current one. Since 0.5.11 no row was made current then.
- With ↑ and ↓, \`QueryTable\` scrolls only when the next row is out of view, and just far enough to show it. It used to move by one row on every press.
- The \`ghost\` look of \`SelectTrigger\` (sort, page size) also has the double arrows, right behind the value.
- The current page in a \`SidebarItem\` is no longer bold. Each sidebar group and each \`SectionList\` takes one Tab stop, with the arrow keys moving inside.
- After opening a \`Combobox\` or \`Cascader\` without a value by mouse, the first ↑ goes to the last option instead of the first.
- Dialogs and popovers move focus to their first input when they open; a \`Popover\` closes when Tab leaves it. Toasts are drawn above dialogs.
- With Reduce Motion on, popovers only fade, in 0.08 seconds. Dialogs, the picture viewer, the command palette and toasts continue from the current frame when closed while opening, or reopened while closing.
- \`CopyText\` and copyable description items always show the copy icon, and a failed copy shows a toast by default.
- \`variant="icon"\` of \`ColumnSettingsButton\` is 24 instead of 28, like the other icon buttons in a table header.
- With a range already chosen, \`DateRangeEditor\` opens on the month of its start date instead of the current month.
- The main chart color of the amber skin is a deeper orange in light mode, and greens that mean done or on target are one step deeper in light mode. The neutral skin is pure gray, the neutral and amber skins gain values for hover, pressed, dividers and hint text and a brighter offline ring in dark mode, and the ocean and rose skins gain a pressed color for the primary button on phones.
- The base, whale, ocean and rose skins get new values: hint and placeholder text reaches 4.5:1; dividers are translucent and show on gray and sidebar grounds; hover, pressed and the current menu row can be told apart; online and offline dots reach 3:1 on the darker icon rail and on selected rows; the tooltip bubble is opaque; the main chart color of the base skin is a deeper cyan, \`#007a7a\`, in light mode.

### Fixed

- \`Highlight\`: a dozen or more matches in a line too long to fit closed the whole app (engine \`invalid key\`). Any number of matches now shows as usual. Usage is unchanged.
- In a \`Dialog\` or \`Popover\`, Enter now opens the current row of a \`QueryTable\`, and the arrow keys work in a \`SectionList\`.
- In a \`QueryTable\` with buttons in its cells or row actions, pressing ↓ after tabbing in lost the focus, and Enter did nothing.
- A searchable \`Combobox\` or \`SelectMenu\` with a value opened at the top, so the selected option could be out of view, and Enter right after opening it from the keyboard switched to the first option. It now opens on the selected option. The selection sheets, \`Cascader\` and menus on phones, and the tree in \`FilterBar\`, open there too. When the options arrive after the list is open, it moves there once they do.
- When the data of a \`SectionList\` or \`QueryTable\` was refreshed and a row was added above, removed or moved, Enter opened a different record. The current row now stays on its record; if that record is gone, it moves to the next one, and if none is recognized, no row is current.
- A \`SectionList\` lost the focus when its data was refreshed while a row had it, so the arrow keys and Enter did nothing.
- In a \`Combobox\` with remote search, pressing Enter right after typing chose the first option of the previous search.
- When a \`Dialog\` or \`Popover\` with scrolling content was drawn in a cell of a \`QueryTable\`, its buttons could not be pressed; the press went to the row underneath.
- \`SkinnedCalendar\`: the number of the selected day disappeared under the pointer; pressing the month or year in the title squeezed all the months into one line; picking a range showed nothing after the first press.
- \`DateRangeEditor\`: an end date in the first days of the next month, shown at the end of this one, was hard to read; hovering a date box was barely visible in light mode.
- \`DateRangeEditor\` with time: when the end was before the start on the same day, Apply was dimmed without a reason, and without \`isValid\` it could still be applied. It can no longer be applied, the reason takes the place of the day count, and both time boxes get a red edge.
- \`FilterBar\`: Tab closed the Filter panel, so the keyboard could not reach Clear filters, the × of each condition or Back; when the second step was a date, the focus did not follow.
- The editor of a required date condition in \`FilterBar\` still offered Clear.
- The first item of a \`GrowMenu\` submenu sat 1 higher than its parent row.
- \`FilterBar\`: a tree condition opened from the Filter menu left a gap 20 wide on the right, so row fills and dividers stopped short of the edge.
- \`SkinnedCalendar\`: days, arrows, months and years now react when pressed; the weekday row can’t be pressed and no longer reacts to the pointer; the height stays the same for months of five weeks and when the month table opens.
- A \`Tag\` that can be removed or selected, and the tabs of \`DocumentTabs\`, had two layers of fill when pressed, which left the text too faint.
- A disabled submenu in a \`DropdownMenu\` still changed its fill on hover.
- \`TouchCascader\` ignored \`variant="ghost"\` and stayed a filled, full-width field.
- The edge of an unchecked box was too faint on the open row and the current row of a \`QueryTable\` or \`ListRow\`, and on the current row of a \`TreeEditor\`.
- The dot for a plain count in a collapsed \`SidebarItem\` was drawn in red.
- \`DonutChart\` disappeared when switching from dark to light (an NSH issue, worked around).
- Very short bars in \`BarList\` had pointed ends; dates under \`ColumnChart\` and \`LineChart\` overlapped.
- \`MediaViewer\` had a see-through backdrop, so text from the page showed through. Rebuilding \`items\` with the same pictures while it is open no longer resets the zoom or sends a picture that has loaded back to loading.
- In a tree condition of \`FilterBar\`, once arrow keys scrolled the list, a pointer at rest took over the current row and Enter checked the wrong item.
- In the inverse menu of \`LongPressMenu\`, group titles and details were too faint in dark mode. They now reach 4.5:1.
- The trigger of \`Popover\` and \`DropdownMenu\`, the content of \`LongPressMenu\` and \`leading\` of \`FilterBar\` were built twice, one copy never shown.
- On macOS, a text field focused in \`onOpen\` of a \`Popover\` took no typing. The same could happen with \`autoFocus\`.
- \`FloatingLayer\` lost the focus when it closed after Tab had moved into it, or after a button in it was clicked, so the next Tab started from the top of the window. When a press outside closes it, the focus stays where the press went.
- Keyboard focus was lost when the control just pressed turned disabled or went away, so the next Tab started at the top of the window. These now keep it: \`Button\`, \`IconButton\`, \`ToolbarButton\` and \`InlineAction\` that disable themselves; a \`PaneStack\` going in or back; expanding another row or clearing the selection in a \`QueryTable\`; Tab in a searchable \`SelectMenu\`; clearing a \`SearchField\` or \`Cascader\`; removing a condition from a \`FilterBar\`, or clearing one that then folds into More; closing a page in \`DocumentTabs\`; the \`ComposerFrame\` button that turns into another; dialogs that open one after another; a \`MediaViewer\` at its first or last picture.
- \`ComposerFrame\`: the second half of a double-click on Send landed on Stop, which stopped the reply at once.
- Truncated text did not show in full on hover: group titles of a \`DropdownMenu\`, the subtitle of a \`ListRow\`, the name on a \`ChatBubble\`, the field name of a \`KeywordSearch\`, the totals of a \`QueryTable\`, column names in \`ColumnSettingsButton\`, titles in the \`FilterBar\` panel, and language names in \`LanguagePicker\`. The label of a \`ChoiceChip\` no longer runs past its border in a tight space.
- When a \`Segmented\` that had turned into a menu got narrower than the menu button, the button covered what was next to it. It now shrinks and truncates its label.
- With several windows open, once a text field in another window had taken the focus, closing the \`CommandPalette\` in this one gave the focus to that window. Each window now keeps its own record.
- Every thumbnail in a \`MediaViewer\` was a Tab stop of its own, a long way through a large set. The filmstrip is now one stop, on the current item, and the focus follows when the item changes; Home and End go to the first and last item.
- \`CheckMark\` in a disabled \`ListRow\` still darkened on hover and press.
- A \`TouchCascader\` with nothing chosen was read by its label alone. It now reads “label: placeholder”, as on desktop; a placeholder that repeats the label is read once.
- The settings gear icon was off center with a missing corner.
- Tooltips broke English words and numbers in the middle when wrapping, and could start a line with a period or comma.
- A layer that had started to close still took input. A double click on a button inside ran it twice, as did two quick presses of Enter; two presses of Esc or two clicks on the scrim called \`onClose\` twice. It affected \`Dialog\`, \`MediaViewer\`, \`Drawer\`, \`FloatingLayer\`, \`GrowMenu\` and \`Popover\`, and on phones the dialog, \`TouchSheet\` and \`TouchPageSheet\`. In \`CommandPalette\` the second click reached the page below, and the second Enter went to the field that had just got the focus back. Layers now stop taking input as soon as they start to close.
- A double click on the button that opens a \`Dialog\`, \`CommandPalette\` or \`MediaViewer\` closed it again at once: the second click landed on the scrim.
- \`PaneStack\`: a double click on Back went back two levels.
- \`GrowMenu\`: a press on a text field outside closed the menu, but the trigger took the focus back.
- On phones, \`TouchSheet\` jumped to another height as it started to close.
- \`TitleSelect\`, and \`titleSelect\` of \`PaneHeader\`: an option wider than the header covered the arrow and the count. The title now truncates.
- The placeholder of a single-line \`TextField\` on desktop was cut through its last character when it didn’t fit. It now truncates and shows in full on hover, as in \`SearchField\`.
- \`DonutChart\`: in a ring that can be pointed at, lines of your own center content were left-aligned, so the shorter one sat to one side.
- \`CallPanelHeader\` truncated its title first while the hotline name next to it stayed whole. The hotline name now gives way first.
- \`CommandPalette\`: in a window shorter than 584, the last row and the key hints fell outside the window. The list now shrinks with the window.
- Four English strings had every word capitalized. They now use sentence case: “Refresh query results”, “Clear filters”, “Table settings” and “Table columns”.
- Components written directly in \`header\`, \`children\` or \`footer\` of \`Dialog\` and \`DialogPanel\` are built once. The header and body used to be built twice and the footer three times, all of them alive, so requests, polling and timers inside ran that many times. If you wrapped the body in a function to avoid this, you can write it directly again.
- A long \`detail\` at the end of a \`DropdownMenu\` row shows its full text on hover as soon as any of it is cut, and not when it just fits. It used to be estimated by character count, which missed rows with symbols such as ⌘ or ⇧ and showed it for English that fit.

## 0.5.20 (2026-12-28)

Avatars no longer reload when a chat message updates. No code changes are needed.

### Fixed

- \`ChatMessage\` (desktop and phones): what you pass to \`avatar\` stays in place when the message content or status updates. It used to be rebuilt on every update, so the image loaded again and flickered.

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
