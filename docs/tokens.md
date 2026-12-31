# 设计 token

共享主题在 `theme.json` 的 `cssVars` 中声明结构值和浅深成对的颜色值。品牌皮肤位于 `theme/amber.json`、`theme/neutral.json`、`theme/whale.json`。圆角、字号与缓动预设在 `tailwind.json`。

| 角色 | 组件如何使用 |
| --- | --- |
| 表面 | `background` 用于页面，`plane` 托住内容卡，`tile` 和 `float` 配方提供对应的表面与投影。 |
| 主操作与品牌 | `primary` 用于主要动作。选中、进度和未读提示取 `brand` 系列。小字使用 `brand-text` 或适合背景的文字角色，图形指示用 `brand-strong`，图表里的线和柱用 `chart-brand`。 |
| 文字 | 正文用 `foreground`，说明用 `muted-foreground`，占位字和空值用 `text-tertiary`：它只放在 `background`、`card`、`popover`、`field`、`sidebar` 上，浅色的 `raised` 也行；灰底、深色的凸起面，以及悬停、按下、选中的底上换 `muted-foreground`。禁用是整体 40%，不换颜色。字号从 `TEXT_SIZE` 选择：桌面正文、控件、表格与表头 13，紧凑表格的表头和单元格都是 12，标签、时间戳与元信息 12，标题 16 / 20，指标 30；行高 20 / 16 / 24 / 28 / 36。 |
| 筛选 | 生效的筛选芯片与条件胶囊用 `brand-subtle` 底、`brand-subtle-border` 描边、`brand-text-selected` 字，值加粗。 |
| 焦点与状态 | 焦点环用 `ring`。错误、告警和成功状态配上文字或有意义的图形，同时使用对应的文字颜色。 |
| 尺寸 | `src/style.ts` 的 `structureTokens` 按密度和圆角生成控件尺寸。触控目标叠加 `touchStructureTokens()`。桌面密度挪高度和按钮内边距，不挪输入类的左右内边距 `field-px`（四档都固定 13，同菜单行左右内边距），好让输入框、选择框、搜索框里的值与展开后的选项文字在任何密度下同一竖线（下拉对齐铁规）。代价是紧凑 / 宽松档的输入框左右内边距不再 −2 / +2。`field-px` 是值离控件外缘的距离：选择框的描边是阴影、不占布局，直接用它作左内边距；输入框、搜索框、时间框、筛选编辑器里的输入是 1pt 真描边，用 `field-inset`（`field-px` − 1 = 12）作左右内边距，值离外缘同为 13。手机端（`touchStructureTokens`）同一规则：`field-px` xs / sm / md / lg = 8 / 10 / 12 / 14，`field-inset` = 7 / 9 / 11 / 13（各少 1），手机输入框的值离外缘与手机选择框的值一样，sm 档都是 10。 |
| 动效 | 按钮按压、浮层进出、内容更替和面板收展使用 `src/motion.tsx`、`src/motionTokens.ts` 提供的配方。位移与缩放响应系统减少动效设置。 |

### 自定义控件尺寸

- `control-h-sm` 决定同档按钮、选择框和单行输入框的高度，桌面默认 28（`xs` 24、`md` 32、`lg` 36）。多行框按行数或显式高度保留编辑区，只调整上下留白。触控分段的 sm、md 轨道比同档按钮矮 4pt，点击区仍补足 44pt。开关的轨道与滑块共同调整，保持两端等距。
- `r-control-sm` 决定控件圆角，显式 `round` 保留圆形。分段选中块用 `r-control-inner-sm`，从外圆角减去 3pt 的内缩，最小为 0。
- `field-px-sm` 决定字段内容离外缘的距离。带描边的单行、多行和搜索框用 `field-inset-sm` 扣掉 1pt。桌面 SelectMenu 的搜索栏与选项跟随触发器的左内边距，勾与箭头始终对齐。
- `control-gap-sm` 控制同档控件的元素间距。卡片默认保留内容间距与控件间距的差值，显式传入 `gap` 的卡片保留指定值。`control-icon-*` 调整对应尺寸的图标，图标按钮保留相对文字按钮的尺寸差。
- `menu-item-h` 同时决定菜单行高、虚拟列表估高和滚动预留。`r-menu-item` 用于当前行。选择框、组合框、级联和筛选共用左侧留白的算法，修改字段内边距不会推走右侧的勾。
- 触控主题也可通过 `touchStructureTokens(seed)` 应用密度和圆角预设。普通触控目标用命中区补足 44pt，菜单行本身至少 44pt。

### 手机数据页

手机画廊把 `TOUCH_PAGE_TOKENS` 叠加在 `touchStructureTokens(seed)` 上。应用可将两者依次合入现有主题的 `cssVars.theme`，保留 `cssVars.light` 和 `cssVars.dark`。从「主题实验室」复制的 JSON 是可合并的 `cssVars.theme` 片段。MCP 调用 `get_tokens` 时传 `{"device":"touch","kind":"structure"}` 可查看触控预设及手机数据页参数。不传设备时查询桌面。

| 参数 | 默认值 | 作用 |
| --- | --- | --- |
| `m-text-size` | 16px | 数据页内容字号基准。按角色同步改变字号和行高，最小字号 12pt。 |
| `m-page-inset`、`m-card-inset` | 16px、16px | 页边距与组内边距。分组标题和首行共用这两层内距。常规 md 卡跟随卡片内边距。 |
| `m-section-gap`、`m-content-gap` | 20px、8px | 区块间距、相关内容间距。 |
| `m-row-inset-y`、`m-label-gap` | 12px、4px | 列表行每侧的上下留白、标签与内容的间距。 |
| `m-tile-shadow`、`m-float-shadow` | 10px、9px | 独立卡片和浮层的投影模糊半径。设为 0 关闭外投影。光照预设保留内高光，系统玻璃沿用系统材质。 |
| `m-press-overlay` | 1 | 行和工具按钮使用 `touch-press` 蒙层，文字维持原有对比度。设为 0 恢复原按压底色。 |

自定义容器用 `touchPageValue('m-section-gap')` 读间距，分组标题用 `touchContentInset()` 取对齐位置。文字保留 `TEXT_SIZE` 作为回退，把 `touchTextStyle(role)` 传给 `style`。默认页面标题为 24/28，区块标题 20/26，导航标题 17/24，行标题和正文 16/22，短说明 14/18，注释 12/16，指标 28/34。指标搭配 `tabular-nums`。聊天正文保持 16/24。原手机主题未启用这些参数时，共享组件维持原有表现。

### 图表与读数

| 组件 | 调整主题后的效果 |
| --- | --- |
| `ColumnChart` | `r-control-sm` 同时改变柱子、底轨和当前格外圈。`control-gap-sm` 改变柱间距，超过 16 格时缩小间距，狭窄时至少留一半槽宽给柱子。密度改变横轴留白。 |
| `BarList`、`ChartLegend` | 横条行高取 `control-h-sm`，底轨和填充共用 `r-control-sm`，行距跟随 `control-gap-sm`。 |
| `LineChart`、`Sparkline` | 密度调整线宽、标记和边缘留白。坐标轴、网格和悬停读数使用相同的绘图范围。 |
| `DonutChart`、`ProgressRing` | 密度调整默认直径和线宽，显式传入的 `size` 和 `thickness` 各自优先。 |
| `RatioBar`、`SegmentBar`、`Progress` | 轨道厚度跟随密度，端部圆角跟随 `r-control-sm`。 |

密度按 `control-h-sm` 相对本端默认高度的变化计算，每 4pt 一档。数据值、占比、图表宿主的显式高度保持不变。圆形单选标记、头像、状态点和显式的 `round` 保留各自的形状。

修改共享色源后运行 `node theme/theme-import.ts`，在消费应用运行同一命令并加 `--app <目录>`。生成器校验颜色对比度、派生色和各皮肤的结构，再同步 Tailwind 预设。对比度的配对里少一个颜色就是没过。应用自己加的颜色，把它和谁挨着写进 `themes/app.json` 的 `contrast`，在应用的主题里一起查：`{ "fg": "muted-foreground", "ground": "rail", "layers": [], "where": "图标栏的图标", "min": 3 }`；`layers` 从下往上写叠在底上的颜色和透明度，`min` 不写是 4.5。CI 加 `--check` 逐键核对。

[组件标准的动效章节](component-standard.md#7-动效)规定时长选择、输入反馈和打断行为。[画廊动效示例](md/motion.md)提供可运行代码。
