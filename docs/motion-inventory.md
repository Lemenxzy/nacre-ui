# 动效清单

组件库每一种状态变化用什么动、取哪个配方、减少动态效果时怎样，按 NSH Design Guides「Motion inventory」的九类逐类列出。新组件、改组件时先在这里补行，再写代码；配方只从 `src/motion.tsx`、`src/motionTokens.ts` 取（`scripts/ui-motion.ts` 拦截自声明的时长、曲线、弹簧），取值见 [component-standard §7](component-standard.md#7-动效)。

「核对」一栏写这一行由什么确认：测试名，或「代码」（读过实现，未在真窗口逐帧看）。减少动态效果时，带透明度的配方由 `reducedFade` 换成只淡 80ms 的一份（`REDUCED`，照样播），没有透明度的由 NSH 的 `createMotion` 直接落到终点；写成类名的（`TRANSITION.*`、`drawStyle`、`turnRows`）由平台直接换成终点的样子，不淡；`AnimatedValue` 不会自己判断，库里一律经 `springTo`。

## 1. 按下与悬停

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 悬停底色 | 行、触发器、筛选片、页签、分页、输入框等 | 过渡 `TRANSITION.color`（120 `ease-out`，只过渡颜色，只挂在 `View` 上，文字颜色直接换） | 颜色照常过渡（不是位移） | 代码 |
| 命令按钮按下 | Button、IconButton、ToolbarButton、消息重发钮（ChatDeliveryIndicator） | `PRESS` 缩到 0.97（图标钮 `PRESS_ICON` 0.95）+ `TRANSITION.press`（150 `ease-press`，不过冲），底色加深一档 | `motion-safe:`，不缩放只变底色 | 代码 |
| 窗口材质上的图标钮按下 | IconButton `surface="chrome"` | 只有图标缩到 0.9，底色加深 | 只变底色 | `icon-places.test.tsx` |
| 触发器、行、卡片、标签按下 | SelectTrigger、ListRow、Sidebar 行、StatCard、StatStrip 能点的格子、Tag 等 | 只变底色，不缩放、不变淡（ADR 0020） | 同左 | 代码 |
| 图片、头像悬停与按下 | MediaButton、Avatar | 画面上盖一层淡底，按下更深，`TRANSITION.color`；画面不缩放、不挪 | 颜色照常过渡 | 代码 |

## 2. 图形或文字换了

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 指标卡涨跌反向 | StatCard 胶囊、行内和触屏趋势块 | 当帧只留新方向，单枚箭头用 `MOTION.toggle` 进场。未停稳又反向时直接换方向，沿用当前进度。首次、同方向刷新和缺值不播 | 直接到位 | `stat-card-trend.test.tsx` |
| 换图标 | IconSwap、Button、IconButton、ToolbarButton、ChoiceChip、StatusIcon、RevealableValue、QueryTable 表头、SortMenu | `MOTION.iconOut` 缩到 0.6 淡出 100，`iconIn` 晚 `FOLLOW`（内部用，30）从 0.5 放大淡入 200。空着也占位，只改颜色不播 | 只淡 80 | `icon-swap.test.tsx` |
| 空心与实心互换（收藏、置顶） | IconSwap、IconButton、ToolbarButton | 轮廓不缩放，实心用 `MOTION.toggle` 从 0.5 放大淡入 200，`toggleOut` 缩小淡出 150。直接换 `icon` 和给 `pressedIcon` 一样，只播一次 | 只淡 80 | `icon-swap.test.tsx`、`icon-places.test.tsx` |
| 开关换态，图标不换 | IconButton 的 `pressed` | `MOTION.toggle`（0.5 → 1 + 淡入，200，不回弹），给了 `expanded` 不播 | 只淡 80 | `icon-places.test.tsx` |
| 勾选 / 取消 | CheckMark、CheckBox、CheckRow | `drawStyle` 从左往右画勾 240，取消用 `drawFade` 整个淡出 100，淡完再收起裁切 | 直接换 | `choice-marks.test.tsx` |
| 半选横杠 | CheckMark | `TRANSITION.mark` 从一半宽伸开并淡入 180，`unmark` 缩回淡出 100 | 直接换 | `choice-marks.test.tsx` |
| 单选点 | RadioMark、RadioRow | `TRANSITION.mark` 从中心放大（0.5 → 1）淡入 180，换走用 `unmark` 缩回淡出 100 | 直接换 | `choice-marks.test.tsx` |
| 开关拨动 | Switch | 滑块位移走 `SPRING.switch`（620 / 36，唯一欠阻尼的弹簧，落位轻弹一下）经 `springEase('switch')` 取类名；轨道变色 `TRANSITION.color` | `motion-safe:`，直接落位 | 代码 |
| 换一块内容（切数据源、切页） | ContentSwap | 旧 80 淡出 → 新 150 淡入，不位移；连续切换只演到最新；`instant` 返回 true 的那次直接换（内容属于另一个对象了） | 旧的直接撤掉，新的淡入 80 | `motion.test.tsx`「ContentSwap：减少动态效果时直接换」 |
| 值变了换内容（明文 / 掩码） | RevealableValue | `ContentSwap`：旧 80 淡出 → 新 150 淡入，不位移 | 旧的直接撤掉，新的 80 淡入 | `description-list.test.tsx`「脱敏时隐藏复制入口，查看后可复制，收起后撤下明文」 |
| 值变了换内容 | `Swap` | 默认 `up`（从下 4 淡入），只为兼容保留 | 只淡 80，不位移 | `motion.test.tsx`「Swap：值变了换内容」 |
| 展开箭头转向 | Chevron、Disclosure、RecordDisclosure、SidebarGroup、TreeEditor、子菜单、FilterBar、SelectTrigger、Button 的 `trailingIcon` | `springTo` 走 `crispFast`，和内容撑开同一根弹簧。默认朝右转 90° 朝下，筛选栏「更多」、面板触发器和按钮文字后面的箭头用 `rest="down"` 朝下转 180° 朝上 | 直接到位 | `motion.test.tsx`（默认方向）、`icon-places.test.tsx`、`button-loading-chevron.test.tsx` |
| 计数从无到有 / 归零 | Badge | `MOTION.badgeIn`（0.96 + 淡入 120）/ `badgeOut`（80） | 只淡 80 | 代码 |
| 计数变了 | Disclosure 的条数 | 新数字从变化的方向滑入 4 + 淡入（`MOTION.countUp` / `countDown`，150），框不重排 | 只淡 80 | 代码 |
| 数字变化 | Digits、Badge 计数、Pager 页码 | 一段一段数字各自从右往左对齐，只滚变了的位，增往上、减往下，数字以外的字不动。每位走行高的 35%（取整），`MOTION.digitOut` 淡出 100，`digitIn` 晚 `FOLLOW` 淡入 200，`staggerDelay` 每位错开 22，最多 66，296 走完、300 撤层。字、符号、小数位数变了对不上位，页面切走了：直接换 | 直接换，不滚 | `digits.test.tsx` |
| 日历换月 | SkinnedCalendar | `turnRows` 让日期行从右（下月）或左（上月）滑入 8，透明度从 40% 到 100%，200 软落定。标题、箭头和星期行不动。首次打开不播；上一次还没滑完又翻，后面的直接换 | 直接换 | `calendar-turn.test.tsx` |
| 图表换数据、开关系列 | LineChart、ComboChart、DonutChart | 坐标从此刻的位置走到新位置，`DURATION.layoutBudget`（300）+ `EASE.between`（`src/chartMotion.ts` 的 `MORPH`），平台逐帧算；折线格数变了按横向位置接旧形状，环形和组合图按 key 对上段和系列；连着换从当前位置接续 | 直接到位 | `chart-changes.test.tsx`；逐帧：看板切时间范围 |
| 图表换数据 | ColumnChart、BarList、ProgressRing | 柱长、条长、弧长同一档 300；尺寸变化（拖窗口）不播 | 直接到位 | 代码 |
| 图上的数值、标签换一套 | ComboChart、可指向的 DonutChart | 换数据时先淡掉（`DURATION.micro`），变形走到后半程再淡入新的（`DURATION.fast`），不跟着形状跑；连续刷新时直接换字 | 直接换 | `chart-swap.test.tsx` |
| 横条换名次 | BarList `target` | 整行滑到新位置，`SPRING.crispFast`，和图表光标同一档 | 直接到位 | `bar-target.test.tsx` |
| 迷你趋势线换数据 | Sparkline | 直接重画：看板一次换多张，加变形后首帧 12–15ms，超过 120fps 门槛 | 同左 | 代码 |
| 复制成功 | CopyText、CopyButton | `IconSwap` 把复制图标换成勾，随后换回。悬停只换颜色 | 只淡 80 | 代码 |

## 3. 选中项移动

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 分段选中块 | Segmented | 一块选中底滑到新项（`DURATION.base` 240 + `EASE.between`），宽度用 scaleX；首次进入直接落位 | 直接落位 | 代码 |
| 别的分段里来了新内容 | Segmented 选项 `dot` | `MOTION.segmentDot`：6 的主色圆点在右上角从 0 放大，200；去掉时直接消失 | 直接出现 | `segmented-signal.test.tsx` |
| 东西刚归到某一段 | Segmented 选项 `flash` | `MOTION.segmentFlash`：主色淡底淡入 180、停到 450、淡出，共 900 | 照播（只有透明度在变） | `segmented-signal.test.tsx` |
| 下划线页签指示线 | Tabs、touch Tabs | nsh/base `Tabs` 的 `indicatorClass`，原生滑到新项 | 平台处理 | 代码 |
| 侧栏当前项 | Sidebar | 选中底和当前项的图标直接换（组件标准 3.15） | 直接换 | 代码 |
| 底部导航选中块 | TouchTabBar | `slideLens`：玻璃块用弹簧滑过去，路上放大到 1.1，到位收回；首次进入直接落位 | 直接落位 | 代码 |
| 图表光标 | LineChart、ComboChart、Sparkline | 竖线和圆点是独立图层，在图里移动时 `SPRING.crispFast` 滑到下一格；刚移进来直接落位，移出原地淡掉（`DURATION.fast`）。ComboChart 和 Sparkline 的读数框横向同样滑动，纵向跟着指针。画布不重画 | 直接落位 | 代码 |
| 指向的那格 / 行变突出 | ColumnChart、BarList | 其余的图形降到 40%（字不变淡），`TRANSITION.fade`；指着的那格随数据变短而没了就取消指向 | 透明度照常过渡 | `chart-changes.test.tsx`「柱图、横条：指着的那一格没了就取消指向」 |
| 环形图指着的那一段 | DonutChart、ChartLegend | 抬起 4，其余的段降到 40%（字不变淡），`DURATION.fast` | 直接换 | `donut-chart.test.tsx` |
| 菜单行高亮 | MenuContent、menuRow | 瞬时，不过渡（键盘连按不拖残影） | 同左 | `menu-content.test.tsx`「MenuContent 当前行」 |

## 4. 内容到达或离开

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 新消息 | ChatMessage `animate` | `MOTION.bubble`（上移 8 + 淡入，240 软落定，不缩放）；历史、补页、格子复用不播 | 只淡 80 | 代码 |
| 同一面板前进 / 返回 | `Swap motion="forward" / "back"`、PaneHeader `back` | `paneForward` / `paneBack`（横移 16 + 淡入，`glide` 不过冲） | 只淡 80 | 代码 |
| 同一浮层里进下一步 / 返回上一步 | FilterPicker | `Swap motion="next" / "prev"`（横移 8 + 淡入，150） | 只淡 80 | 代码 |
| 列表推入详情、返回列表 | PaneStack | `DURATION.base` 与 `EASE.between`，上层滑入、下层退 30%。改选只换内容，反向从当前位置接续 | 直接到位 | `pane-header.test.tsx` 连续改选、返回中重开和键盘返回 |
| 挂载即进场 | `Enter` | 调用方给配方（`fadeUp`、`rise`） | 只淡 80 | `motion.test.tsx`「Enter：挂载即进场」 |
| 离场后再卸载 | `Presence` | 子组件播完离场再卸 | 淡出 80 再卸载 | `motion.test.tsx`「Presence：收起后播完退场再卸载」 |
| 图表第一次出现 | LineChart、ComboChart、Sparkline、DonutChart、ProgressRing、ColumnChart、BarList | `DRAW_IN`：折线从左往右揭示，环从 12 点长出，柱和条从 0 长出 | 直接画完 | 代码 |
| 通知 | Toast、touch Toast | `MOTION.dropIn` / `dropOut`（250 从上 12 落下 + 淡入，150 上移 6 + 淡出，不缩放） | 只淡 80 | 代码 |
| 筛选胶囊出现 | FilterChip（FilterPicker 新加的条件） | `MOTION.chipIn`（0.95 + 淡入，200） | 只淡 80 | 代码 |
| 页面区块依次出现 | Reveal | `MOTION.reveal`（上移 8 + 淡入，360），按 `index` 错开 60；只在挂载时播一次 | 只淡 80 | 代码 |
| 定位到某条消息 | ChatMessage 的描边 | `MOTION.locate`：淡入 120、停 1200、淡出 600 | 照播（只有透明度在变） | 代码 |
| 实时到达的一行 | 调用方的列表 | `MOTION.rowDrop`：晚 60，从上 8 落下 + 淡入，280；头像外 `MOTION.halo` 荡两圈，1 → 1.7 + 淡出，每圈 900，间隔 320；滚动复用、重拉不播 | 只淡 80，不荡圈 | 使用方用例 |
| 行被挤开、补位 | `createRowShift` | 从旧位置走到新位置，让位、补位 240，有行越过去时 260，软落定；只动位移，几次增删可以叠着走 | 直接到位 | 使用方用例 |
| 行挪到另一组 | 调用方的列表 | 副本画在列表上面走：`MOTION.rowTravel`（300 到 420，路越长越久），到位后 `rowHandOver` 150 淡出换回真行；落点那一行本来就在时只把选中和淡底交过去，它不重新出现；组收着时 `rowSink`（缩到 0.96 + 淡出，300）；落点看不见时 `rowPass`（420） | 不走，副本淡出 80 | 使用方用例 |
| 一排操作不再适用 | 调用方的标题栏 | `MOTION.actionsOut`：原地淡出 120，占位不变 | 只淡 80 | 使用方用例 |
| 行离开这个列表 | 调用方的列表 | `MOTION.rowLeave`：原地缩到 0.98 + 淡出，160；平铺的搜索结果用 `rowFade` / `rowFadeOut`（150 / 80） | 只淡 80 | 使用方用例 |
| 刚归进来的行 | 调用方的列表 | `MOTION.rowTint`：中性淡底停 600、1400 褪掉；离开的是最后一行时空状态用 `MOTION.emptyIn`（延迟 220，200 淡入） | 淡底照播，空状态只淡 80 | 使用方用例 |
| 内容自己打开（用户没有点） | 调用方的面板 | 空状态 `openEmptyOut`（120，缩到 0.985），然后标题栏和消息区的滚动条 `openHeader` 150，消息 `openMessage`（上移 8 + 淡入，360，错开 40），输入区和侧栏内容 `openLate`（晚 120，200），侧栏整块 `openPanel`（右 16 滑入 + 淡入，300）；节拍在 `OPEN_BEATS`。用户自己点的照旧直接换 | 只淡 80 | 使用方用例 |
| 列表首屏 | ListRow、QueryTable | **不播波浪**：列表随筛选、轮询高频刷新，每次刷新都波一遍会读成闪 | — | 代码 |

## 5. 浮层开合

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 菜单类浮层 | DropdownMenu、ContextMenu、SelectMenu、ComboboxPopover、Cascader | `popupMotion('menu')`：**直接出现**，110 `ease-exit` 淡出（`DURATION.menuExit`） | 直接出现，淡出 80 | 代码；取舍见下文「与规范的差异」 |
| 内容卡浮层 | Popover、HoverPreview、ColumnSettings、FloatingLayer | 配方 `popup.card`（`popupMotion('card')`、`cardMotion`）：180 软落定，从 0.97 + 朝触发器 4pt 进；120 `ease-exit` 退 | 只淡 80 | 代码 |
| 账号菜单 | GrowMenu | 以最终大小直接出现，110 淡出（`popup.menu` 配方，同 `DURATION.menuExit`），不变形（ADR 0020）；桌面子菜单从侧面打开（ADR 0025），触屏子菜单在父行下原地开合，高度和箭头同用 `crispFast` | 直接开合 | `grow-menu.test.tsx`「GrowMenu：减少动态效果时直接开合」 |
| 对话框 | Dialog、FloatingLayer | 卡片 `popIn` / `popOut`（200 软落定 0.96 → 1，150 退到 0.98），遮罩 `fadeIn` / `fadeOut` 同时长 | 只淡 80 | `dialog.test.tsx`「DialogPanel：外层 Presence 挂载，关闭后退场」 |
| 命令面板 | CommandPalette | `MOTION.paletteIn`（200，0.98 → 1，下落 6）/ `popOut`，遮罩 `fadeIn` / `fadeOut` | 只淡 80 | 代码 |
| 抽屉 | Drawer | `drawerSlide`：右 32 侧滑 + 淡入（`glide`），退场 `crispFast` | 不位移，只淡 80 | 代码 |
| 手机菜单 / 面板 | touch Menu、touch Sheet | 菜单 `popIn` / `popOut`，压暗 `fadeIn` / `fadeOut`；Sheet 由 nsh/base 托管 | 菜单只淡 80；Sheet 由平台处理 | 代码 |
| 看大图 | MediaViewer、touch MediaViewer | 桌面从缩略图展开（220 减速），收回缩略图（180 减速），底和按钮途中淡入淡出；拿不到缩略图的位置时原地 0.96 ↔ 1 加淡入淡出；遮罩 `fadeIn` / `fadeOut`；手机只淡入淡出，下拉松手 `glide` 弹回 | 只淡 80；下拉松手直接到位 | 代码 |
| 提示 | Tooltip、HelpTip | 第一个延迟 500，300 内挪到旁边的立刻换；进 150、退 100，从自身中心 0.95 ↔ 1 + 淡入淡出（`popupMotion('hint')`） | 只淡 80 | 代码 |
| 小浮层 | `PopLayer` | 淡入淡出后卸载 | 只淡 80 | `motion.test.tsx`「PopLayer」 |

## 6. 用户操作引起的布局变化

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 侧栏收起 / 展开 | Sidebar | 改状态前 `animateLayout('spatial')`，`glide` | 直接跳 | 代码 |
| 图标页签收起右栏 | Tabs（rail） | 同上，组件内置 | 直接跳 | 代码 |
| 长消息展开 / 收起 | ChatCollapsibleMessage | 同上 | 直接跳 | 代码 |
| 折叠内容撑开 / 合上 | Collapse、Disclosure、DisclosureContent、RecordDisclosure | `Collapsible reveal` 的高度走 `SPRING.crispFast`（250 走完 99.7%，300 停稳），内容用 `TRANSITION.fade` 淡入淡出。下方跟着让位，中途反向从当前高度接着走。一开始收，里面的快捷键和计时就停，焦点在里面的交回标题 | 高度直接到位 | `collapse.test.tsx`、`disclosure.test.tsx` |

## 7. 拖动、轻扫后松手

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 拖分栏宽度 | DragHandle、Sidebar 抓手 | 跟手 1:1，不缓动；松手停在原地 | 同左 | 代码 |
| 拖抽屉宽度 | Drawer | 跟手 1:1，松手停在原地；键盘每按一次 16 | 同左 | `drawer.test.tsx` |
| 左滑露出动作 | SwipeRow | 跟手 1:1，露出后行身只让出 `shift`；松手按位置加 0.2 秒惯性判断，用 `glide` 展开或收起 | 跟手照旧，松手直接到位 | `touch-swipe-row.test.tsx` |
| 拖动列表行排序 | ReorderRow（SectionList `reorder`） | 整行跟手 1:1，浮层底按 `TRANSITION.fade` 出现；别的行用 `SPRING.crispFast` 让位；松手后行用 `SPRING.crispFast` 滑到落点再换位，取消时滑回原位 | 跟手照旧，让位和落下直接到位 | `row-reorder.test.tsx`；逐帧：状态管控规则页 |
| 手机底部面板下拉关闭 | touch Sheet | nsh/base `Sheet` 的 `closeOnSwipe`：跟手，松手过 30% 高或 800pt/s 关闭 | 平台处理 | 代码 |

## 8. 加载与进度

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 选择列表加载 | ChoiceList | 先报忙，等满 `SKELETON_DELAY` 才挂灰条并脉动。显示过一帧，数据到了才淡入 | 灰条静止，内容只淡 80 | `loaded-fade.test.tsx` |
| 占位块 | Skeleton、SkeletonRows、PanelLoading、QueryTable 骨架 | `animate-pulse`，限 30 帧（`LOOP_STYLE`）；`delayed` 时先透明，短加载不闪 | `motion-safe:`，静止 | 代码 |
| 确定进度 | Progress | 宽度 `TRANSITION.state` | 不过渡，直接到值 | 代码 |
| 按钮加载 | Button `loading`、Icon `loader` | `TRANSITION.cover` 让字淡出 100，`IconSwap` 换上转圈，有前置图标就换掉它。宽度不变，`motion-safe:animate-spin` 限 30 帧（`LOOP_STYLE`） | 图标只淡，转圈静止 | `button-loading.test.tsx`、代码 |
| 转圈换勾，再换回字 | Button `done` | `done` 变成 true 时 `IconSwap` 换上勾，停 1500 后换回原图标或用 `TRANSITION.uncover` 让字晚 30 淡入 150。没做成直接换回，首次挂载不打勾 | 图标只淡，照样打勾、换回 | `button-done.test.tsx` |
| 表格换一份结果时盖的骨架 | QueryTable（`-busy` 层） | 进入不过渡、退出渐隐：透明度直接到 1，回到 0 时 `TRANSITION.fade`（渐入与分帧换行叠帧，实测每帧多 2–3ms 布局） | 进入本来不动；退出同 `TRANSITION.fade` | 代码；行为：`table-row-swap.test.tsx` |
| 表格重查中的提示 | QueryTable、FooterStatus、Progress | 延迟 300ms 出现（`delayed`），快的请求不出：有底栏时左侧写「更新中…」，直接出现；没有底栏或底栏左侧放着选择栏时，表头下沿走一条不定进度线 | 文字不变；进度线见第 9 节 Progress 不定态 | 行为：`table-row-swap.test.tsx` |

## 9. 持续进行的状态

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| AI 进行中、呼入中 | Progress 不定态、状态图标 | `MOTION.breathe`（透明度 1 ↔ 0.35，900 往返，限 30 帧） | createMotion 落到终点，静止 | 代码 |
| AI 图标换状态 | AiMark | `MOTION.aiMark.enter`：从当前队形过渡到新队形，240 软落定 | 直接换成新状态的静止队形 | `ai-mark-shape.test.ts` |
| AI 图标工作中 | AiMark `think` / `search` / `write` | `MOTION.aiMark.loop`：匀速循环，一轮 12600 / 2618 / 2400，首尾队形相同；search、write 的点亮起后按 420 的时间常数冷却，think 每次聚拢到位时中心点闪 200、再把亮度传给外圈；画布只在换状态时录制，原生动画值推动。三段都限 30 帧。应用进后台（最小化、被完全遮住、隐藏）停下，回到可见再播 | 停在该状态的静止队形（跟随系统设置实时切换），颜色不变 | `ai-mark.test.tsx` |
| AI 图标完成、失败 | AiMark `done` / `fail` | `MOTION.aiMark.once`：六角带回弹拼成对勾或叉，700 播一次后不再重绘 | 直接显示对勾或叉 | `ai-mark.test.tsx` |
| 等 AI 生成的内容、字段 | Shimmer | `MOTION.shimmer` 整块扫光，1200 一轮；`placement="edge"` 用 `MOTION.shimmerEdge`，底边 2pt 细光，1300 一轮。都不限帧：30 帧下横扫会顿 | 不画 | `motion.test.tsx` |
| 进行中的文字 | ShimmerText | `MOTION.textSweep`：前景色亮光匀速扫过灰字，2000 一轮（末 250 全灰）、限 30 帧；移动小窗加反向移动的文字，都由原生动画值推动。换文字不从头播，应用进后台停下 | 只显示灰字 | `shimmer-text.test.tsx` |
| 在线状态点 | Pill、PresenceDot | 颜色与形状表达，不闪 | — | 代码 |

## 与规范的差异

**菜单直接出现，不从触发器长出来。** 规范要求菜单从靠近触发器的一角长出、滑几个点；本库的菜单类浮层（下拉、选择、组合框、级联、账号菜单）打开即到最终位置，关闭 110ms 淡出。原因：

- 这些菜单是客服类应用里最高频的操作，坐席一班要开几百次，多数靠键盘（↓ ⏎）连着用。2026-11-20 用户反馈带弹簧进场的下拉「发卡」，ADR 0020 改成直接出现。
- ADR 0020 记录的真窗口测量：直接出现比 150ms 淡入、旧的 0.96 + 2pt 进场都稳定快约 100ms（测试框架等动画播完才返回，所以这 100ms 里包含框架等待），且和普通按钮按下在同一量级。
- 方向仍由位置交代：菜单贴着触发器出现，账号菜单的底行与触发行同位同内容。

内容卡（Popover、HoverPreview）不是高频连按的东西，按规范从触发器方向 0.97 + 4pt 进场。

要恢复菜单进场，先按 ADR 0020 的要求在打包产物上逐帧录屏确认没有中途冻结，再写新 ADR 取代它。

## 下一步

- `rowIn`、`dropIn` 的位移和 `animateLayout('content')` 的 310ms 还没逐帧对比（ADR 0020 留下的），本清单照现状记录。
