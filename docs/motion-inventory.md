# 动效清单

组件库每一种状态变化用什么动、取哪个配方、减少动态效果时怎样，按 NSH Design Guides「Motion inventory」的九类逐类列出。新组件、改组件时先在这里补行，再写代码；配方只从 `src/motion.tsx`、`src/motionTokens.ts` 取（`scripts/ui-motion.ts` 拦截自声明的时长、曲线、弹簧），取值见 [component-standard §7](component-standard.md#7-动效)。

「核对」一栏写这一行由什么确认：测试名，或「代码」（读过实现，未在真窗口逐帧看）。NSH 的 `createMotion` 在用户要求减少动态效果时直接落到终点（`index.d.ts` 的 `createMotion` 说明），`AnimatedValue` 不会，库里一律经 `springTo` 判断。

## 1. 按下与悬停

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 悬停底色 | 行、触发器、筛选片、页签、分页、输入框等 | 过渡 `TRANSITION.color`（150 `ease-ui`，只过渡颜色） | 颜色照常过渡（不是位移） | 代码 |
| 命令按钮按下 | Button、IconButton、ToolbarButton、消息重发钮（ChatDeliveryIndicator） | `PRESS` 缩到 0.98 + `TRANSITION.press`（100 `ease-press`，不过冲） | `motion-safe:`，不缩放只变底色 | 代码 |
| 触发器、行、卡片、标签按下 | SelectTrigger、ListRow、Sidebar 行、StatCard（描边加深）、Tag、MediaButton 等 | 只变底色、描边或透明度，不缩放（ADR 0020） | 同左 | 代码 |
| 头像按下 | Avatar | `TRANSITION.press` | 同上 | 代码 |

## 2. 图形或文字换了

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 开关类图标换态（收藏、置顶、静音） | IconButton `pressed` / `pressedIcon` | motion `MOTION.toggle`（0.8 → 1，`crisp` 弹簧） | 直接换 | 代码 |
| 开关拨动 | Switch | 滑块位移走 `SPRING.switch`（620 / 36，唯一欠阻尼的弹簧，落位轻弹一下）经 `springEase('switch')` 取类名；轨道变色 `TRANSITION.color` | `motion-safe:`，直接落位 | 代码 |
| 换一块内容（切数据源、切页） | ContentSwap | 旧 80 淡出 → 新 150 淡入，不位移；连续切换只演到最新 | 直接换，没有离场期 | `motion.test.tsx`「ContentSwap：减少动态效果时直接换」 |
| 值变了换内容（明文 / 掩码） | RevealableValue、`Swap` | `Swap` 默认 `up`（下 6 淡入） | 直接换 | `motion.test.tsx`「Swap：值变了换内容」 |
| 展开箭头转向 | Disclosure、`Chevron` | `springTo` 旋转 0 ↔ 90（`crisp`） | 直接到位 | `motion.test.tsx`「Chevron：随展开态转向」 |
| 计数从无到有 / 归零 | Badge | `MOTION.badgeIn`（0.96 + 淡入 120）/ `badgeOut`（80） | 直接出现 / 消失 | 代码 |
| 图表换数据、开关系列 | LineChart、ComboChart、DonutChart | 坐标从此刻的位置走到新位置，`DURATION.layoutBudget`（300）+ `EASE.between`（`src/chartMotion.ts` 的 `MORPH`），平台逐帧算；折线格数变了按横向位置接旧形状，环形和组合图按 key 对上段和系列；连着换从当前位置接续 | 直接到位 | `chart-changes.test.tsx`；逐帧：看板切时间范围 |
| 图表换数据 | ColumnChart、BarList、ProgressRing | 柱长、条长、弧长同一档 300；尺寸变化（拖窗口）不播 | 直接到位 | 代码 |
| 图上的数值、标签换一套 | ComboChart、可指向的 DonutChart | 换数据时先淡掉（`DURATION.micro`），变形走到后半程再淡入新的（`DURATION.fast`），不跟着形状跑；连续刷新时直接换字 | 直接换 | `chart-swap.test.tsx` |
| 横条换名次 | BarList `target` | 整行滑到新位置，`SPRING.crispFast`，和图表光标同一档 | 直接到位 | `bar-target.test.tsx` |
| 迷你趋势线换数据 | Sparkline | 直接重画：看板一次换多张，加变形后首帧 12–15ms，超过 120fps 门槛 | 同左 | 代码 |
| 复制成功 | CopyText、CopyButton | 图标换态 `TRANSITION.fade` | 直接换 | 代码 |

## 3. 选中项移动

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 分段选中块 | Segmented | 一块选中底，`springTo`（`crisp`）滑到新项，宽度用 scaleX | 直接落位 | 代码 |
| 下划线页签指示线 | Tabs、touch Tabs | nsh/base `Tabs` 的 `indicatorClass`，原生滑到新项 | 平台处理 | 代码 |
| 侧栏当前项 | Sidebar | 选中底滑到新项（240ms `between`）；`SidebarGroup slide={false}` 直接换，无过渡 | 直接换 | 代码 |
| 图表光标 | LineChart、ComboChart、Sparkline | 竖线和圆点是独立图层，在图里移动时 `SPRING.crispFast` 滑到下一格；刚移进来直接落位，移出原地淡掉（`DURATION.fast`）。ComboChart 和 Sparkline 的读数框横向同样滑动，纵向跟着指针。画布不重画 | 直接落位 | 代码 |
| 指向的那格 / 行变突出 | ColumnChart、BarList | 其余降到约 40%，`TRANSITION.fade`；指着的那格随数据变短而没了就取消指向 | 透明度照常过渡 | `chart-changes.test.tsx`「柱图、横条：指着的那一格没了就取消指向」 |
| 环形图指着的那一段 | DonutChart、ChartLegend | 抬起 4，其余降到 40%，`DURATION.fast` | 直接换 | `donut-chart.test.tsx` |
| 菜单行高亮 | MenuContent、menuRow | 瞬时，不过渡（键盘连按不拖残影） | 同左 | `menu-content.test.tsx`「MenuContent 当前行」 |

## 4. 内容到达或离开

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 新消息 | ChatMessage `animate` | `MOTION.rise`（上移 8 + 0.94，原点在气泡下角）；历史、补页、格子复用不播 | 直接出现 | 代码 |
| 同一面板前进 / 返回 | `Swap motion="forward" / "back"`、PaneHeader `back` | `paneForward` / `paneBack`（横移 16 + 淡入，`glide` 不过冲） | 直接换 | 代码 |
| 列表推入详情、返回列表 | PaneStack | `DURATION.base` 与 `EASE.between`，上层滑入、下层退 30%。改选只换内容，反向从当前位置接续 | 直接到位 | `pane-header.test.tsx` 连续改选、返回中重开和键盘返回 |
| 挂载即进场 | `Enter` | 调用方给配方（`fadeUp`、`rise`） | 直接出现 | `motion.test.tsx`「Enter：挂载即进场」 |
| 离场后再卸载 | `Presence` | 子组件播完离场再卸 | 直接卸载 | `motion.test.tsx`「Presence：收起后播完退场再卸载」 |
| 图表第一次出现 | LineChart、ComboChart、Sparkline、DonutChart、ProgressRing、ColumnChart、BarList | `DRAW_IN`：折线从左往右揭示，环从 12 点长出，柱和条从 0 长出 | 直接画完 | 代码 |
| 通知 | Toast、touch Toast | `MOTION.dropIn` / `dropOut`（从上 14 + 0.96 进，上移 6 退） | 直接出现 / 消失 | 代码 |
| 列表首屏 | ListRow、QueryTable | **不播波浪**：列表随筛选、轮询高频刷新，每次刷新都波一遍会读成闪 | — | 代码 |

## 5. 浮层开合

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 菜单类浮层 | DropdownMenu、SelectMenu、ComboboxPopover、Cascader | `popupMotion('menu')`：**直接出现**，110 `ease-exit` 淡出（`DURATION.menuExit`） | 直接出现与消失 | 代码；取舍见下文「与规范的差异」 |
| 内容卡浮层 | Popover、HoverPreview、ColumnSettings | `popupMotion('card')`：200 `ease-out` 从 0.97 + 2pt 进（原点朝触发器），150 `ease-exit` 退 | `motion-safe:`，直接出现 | 代码 |
| 账号菜单 | GrowMenu | 以最终大小直接出现，110 淡出（`popup.menu` 配方，同 `DURATION.menuExit`），不变形（ADR 0020）；侧边子菜单同（ADR 0025） | 直接开合 | `grow-menu.test.tsx`「GrowMenu：减少动态效果时直接开合」 |
| 对话框 | Dialog、FloatingLayer | 卡片 `popIn` / `popOut`（0.96 → 1），遮罩 `fadeIn` / `fadeOut` 同一根弹簧 | 直接出现 | `dialog.test.tsx`「DialogPanel：外层 Presence 挂载，关闭后退场」 |
| 命令面板 | CommandPalette | `MOTION.popIn` | 直接出现 | 代码 |
| 抽屉 | Drawer | `drawerSlide`：右 32 侧滑 + 淡入（`glide`），退场 `crispFast` | 不位移，只淡入 150 / 淡出 100 | 代码 |
| 手机菜单 / 面板 | touch Menu、touch Sheet | 底部面板 `popIn` / `fadeIn`；Sheet 由 nsh/base 托管 | 直接出现 | 代码 |
| 提示 | Tooltip、HelpTip | 延迟 500；进 100 挪近 2pt，退 100 | `motion-safe:`，直接出现 | 代码 |
| 小浮层 | `PopLayer` | 淡入淡出后卸载 | 直接 | `motion.test.tsx`「PopLayer」 |

## 6. 用户操作引起的布局变化

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 侧栏收起 / 展开 | Sidebar | 改状态前 `animateLayout('spatial')`，`glide` | 直接跳 | 代码 |
| 图标页签收起右栏 | Tabs（rail） | 同上，组件内置 | 直接跳 | 代码 |
| 长消息展开 / 收起 | ChatCollapsibleMessage | 同上 | 直接跳 | 代码 |

## 7. 拖动、轻扫后松手

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 拖分栏宽度 | DragHandle、Sidebar 抓手 | 跟手 1:1，不缓动；松手停在原地 | 同左 | 代码 |
| 手机底部面板下拉关闭 | touch Sheet | nsh/base `Sheet` 的 `closeOnSwipe`：跟手，松手过 30% 高或 800pt/s 关闭 | 平台处理 | 代码 |

## 8. 加载与进度

| 变化 | 组件 | 工具与配方 | 减少动态效果 | 核对 |
|---|---|---|---|---|
| 占位块 | Skeleton、SkeletonRows、PanelLoading、QueryTable 骨架 | `animate-pulse`，限 30 帧（`LOOP_STYLE`）；`delayed` 时先透明，短加载不闪 | `motion-safe:`，静止 | 代码 |
| 确定进度 | Progress | 宽度 `TRANSITION.state` | 不过渡，直接到值 | 代码 |
| 按钮加载 | Button `loading`、Icon `loader` | `motion-safe:animate-spin` 转圈，限 30 帧（`LOOP_STYLE`），宽度不变 | 静止的转圈图标 | 宽度：`button-loading.test.tsx`（在减少动态效果下跑）；转圈：代码 |
| 表格加载态的淡化 | QueryTable（`-busy` 层） | 进入不过渡、退出渐隐：透明度直接到 1，回到 0 时 `TRANSITION.fade`（渐入与分帧换行叠帧，实测每帧多 2–3ms 布局） | 进入本来不动；退出同 `TRANSITION.fade` | 代码；行为：`table-row-swap.test.tsx` |
| 表格「数据更新中」小胶囊 | QueryTable、FloatSurface、Icon `loader` | 延迟 300ms 淡入（`delayed` + `TRANSITION.fade`），出现时才挂转圈（占位常在，胶囊不变宽）；快的请求不出 | 静止的转圈图标；淡入同 `TRANSITION.fade` | 代码 |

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

内容卡（Popover、HoverPreview）不是高频连按的东西，按规范从触发器方向 0.97 + 2pt 进场。

要恢复菜单进场，先按 ADR 0020 的要求在打包产物上逐帧录屏确认没有中途冻结，再写新 ADR 取代它。

## 下一步

- ADR 0020 留下待评估的几项（`crisp` 的 3.7% 过冲、`rise` / `rowIn` / `dropIn` 的位移与缩放、`animateLayout('content')` 310ms）还没逐帧对比，本清单照现状记录。
