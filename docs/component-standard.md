# 组件标准与基线

Nacre UI 的组件使用同一套 API、颜色、结构值和交互规则。颜色和风格参数见[设计 token](tokens.md)。本指南中的路径均相对组件包根目录。

[移动端设计规范](md/mobile.md)适用于手机和触控预览。桌面与手机共用公开 API、语义色和组件状态，各端使用自己的尺寸和交互。触控示例与验收见[手机画廊](mobile.md)。

**桌面基线**是组件库画廊（`example/App.tsx`）：每个组件的全部变体 × 尺寸 × 状态，浅深各一屏。改组件先跑 `nsh test example/ui.test.tsx --target macos --filter baseline`，和改前的截图并排看。

新增通用组件或扩展交互时，在对应画廊文档写明参考的上游组件（链接到具体用法或源码）、沿用的行为，以及为原生桌面有意做的区别。没有直接参照就说明原生契约或业务来源；仅使用 ReUI 的颜色、尺寸，不等于复刻了其键盘和焦点行为。

## 1. API 约定

| prop | 含义 | 规则 |
|---|---|---|
| `variant` | 结构外观（有没有底 / 边 / 凸起）与显示形态（只显示图标、折叠功能、行内排布） | 不叫 `look`、`kind`、`style`；**显示形态不用布尔值**（`compact`、`inline`），改用 `variant` 或专门的枚举名（`variant` 已表示结构外观时另起名，如 ToolbarButton 的 `display`） |
| `tone` | 语义色 | `neutral` `quiet` `brand` `success` `warning` `destructive` `info`；危险与出错一律叫 `destructive`（Button 旧名 `danger`、Badge 旧名 `attention`、Toast 旧参数 `kind` 的 `error` 仍兼容、已标弃用） |
| `size` | 尺寸档 | 只用 §2 的名字；不用布尔值（`compact`、`inline`）表示尺寸 |
| `density` | 密度 | 只有 `default`（默认）/ `compact` 两档（QueryTable、DescriptionList、TableDensity）；旧名 `dense`、`comfortable` 仍兼容、已标弃用。风格种子的密度（`structureTokens`）挪控件高与按钮内边距，桌面输入类左右内边距 `field-px`（sm–lg）固定 13 不跟着挪（带 1pt 真描边的输入框用 `field-inset` = 12，值离外缘同为 13），见 [tokens.md](tokens.md) |
| `value` / `onChange(value)` | 取值 | 受控：`value` 是值本身（不收 Signal / 取值函数），回调参数是新值，不传事件对象；文本输入另有 `defaultValue`。Segmented、CheckBox、CheckRow、Switch 都按这条（2026-11-23 统一，原 `CheckBox onToggle`、`Segmented value={signal}` 已去掉） |
| `onPress` `onSubmit(value)` `onCommit(value)` | 动作 / 回车 / 提交式搜索 | 勾选也走 `onChange(checked)`，不用 `onToggle` |
| `disabled` `invalid` `loading` | 禁用 / 出错 / 进行中 | 同时报给读屏（`accessibilityState`） |
| `selected` `pressed` `expanded` `checked` `mixed` | 当前项 / 切换钮按下 / 展开 / 勾选 / 半选 | 各管一件事，不用 `active`；半选只在勾选家族（CheckBox、CheckRow） |
| `label` | 可见文字 | IconButton 例外：必填，兼作无障碍名与提示 |
| `accessibilityLabel` | 只给读屏的名字 | 没有可见标签的输入类控件必须给；placeholder 不算名字 |
| `tooltip` `shortcut` | 悬停提示 / 快捷键 | 提示一律 `textTooltip`；快捷键排在提示右侧，不拼进文案 |
| `testID` | 可选 | 子部件 `${testID}-part` |
| `class` | 根节点的布局逃生口 | 每个叶子组件都有；只放宽、外边距、flex、self，不改颜色 |

菜单项（DropdownMenu、GrowMenu、系统菜单共用 `MenuEntry`）用 `type` 显式区分：`item`（默认可省）、`heading`（组标题）、`separator`。没有 `onSelect` 的普通项是禁用行，不再被当成组标题。

单选：`RadioRow` 放在库的 `RadioGroup` 里（`direction="row"` 横排），应用不直接引 `nsh/base` 的 RadioGroup。

公开导出：`exports.json` 登记每个导出的状态——stable（对外承诺）、experimental（可用但可能改）、internal（库内与本仓库应用在用，不进文档）；`node scripts/ui-exports.ts --check` 在 CI 的 ui-check 里跑。
| `icon` `trailingIcon` `leading` `trailing` `footer` | 图标名 / 插槽 | 图标走 IconName（颜色要走 token） |

拆组件：结构不同就拆（`CheckBox` 只有框、`CheckRow` 框 + 字）；两个以上布尔互相牵制时改成一个 `variant`。

## 2. 尺寸档

下表及其后的指针规则适用于桌面。移动端读取 `touchStructureTokens(seed)`。macOS 默认控件 28、最小 20（HIG）；指针命中下限 24（WCAG 2.5.8）。

| size | 高 | 字 | 随字图标 | 纯图标钮图标 | 内边距 按钮 / 输入 | 圆角 |
|---|---|---|---|---|---|---|
| `2xs` | 16 | — | — | 12 | — | inner-xs（嵌在行内，16 的盒子用 control 档会变整圆）；`hitSlop` 补到 24；media、round 仍是圆形 |
| `xs` | 24 | small 12 | 12 | 14 | 8 / 6 | 8 |
| **`sm`（默认）** | **28** | small 12 | 14 | 16 | 10 / 8 | 10 |
| `md` | 32 | body 13 | 14 | 16 | 10 / 10 | 10 |
| `lg` | 36 | body 13 | 16 | 18 | 12 / 12 | 10 |

- 全库默认 `sm`；对话框表单显式写 `md`。**同一行的按钮、输入、下拉、搜索框同一档。**
- 每档都实现的：Button、IconButton、TextField、SelectTrigger、SearchField（xs–lg）；Segmented 只有 xs / sm / md（36 高的分段没有用处）；IconButton 另有 2xs。
- 圆角档在 `tailwind.json`：`rounded-xs` 4 / `sm` 6 / `md` 8 / `lg` 10 / `xl` 14，控件按尺寸档读 `--r-control-*`。圆角只看高：24 → 8，≥ 28 → 10。同心：内圆角 = 外圆角 − 内缩（手机浮层 14 − 6 = 8，桌面浮层外圆角 10、内缩 4、行圆角 8，不按同心（ADR 0027 §3），分段 10 − 3 = 7、8 − 2 = 6）。
- 指示类另一套：Tag `sm` 18 / `md` 20（字 12，medium，圆角 4）；Badge 18（字 12），叠角 14（字 10）；账号菜单行首的两字标记（18×16 方块里放「简」「繁」）字 10；24 及以下的 Avatar 首字 11（`TEXT_SIZE.avatarInitial`，12 号字会压到头像的状态点）。只有这三处低于 12。
- 页签上的提示用各项的 `badge`，不自己叠一个定位的点：文字页签在名称后面放 Badge（8 的点或数字）；只有图标的页签在图标右上角放 6 的点，和 IconButton 的 `dot` 同一位置、同一颜色，数字写进 `badge.label`。`label` 必填，读屏跟在名称后面念；收进「更多」的，点亮在「更多」上，菜单行尾写 `label`。`count` 写有多少，`badge` 写有事，两个可以同时有。
- 图标只用 10（芯片箭头）、12、14、16、18、20（空态）。下拉箭头全库 12（筛选芯片里 10）；菜单、列表、下拉行首的勾 14，勾选框 16 方框里的勾 12（14 会顶到框线）。
- Button 另有 `inline`：嵌在一行小字里，不占高（12pt）。
- 列表行与类型徽记也按上表的档位取名，看控件档位、不看实际像素（普通行会随内容撑高）：`ListRow` `lg`（默认，单行 36、双行 52）/ `md`（紧凑定高 32）；`ListActionRow` `sm`（默认，28）/ `lg`（36）；`IconBadge` `xs` 24 / `md` 32（默认）/ `lg` 36。旧名（ListRow `sm`、ListActionRow `md`、IconBadge `sm`）仍兼容、已标弃用；ListRow 旧的 `md`（36）现名 `lg`。
- 表格（`QueryTable`）：桌面表头 36、白底、13 / 500 次要色，底边一条 `border`；行 44，dense 表头与行 32。
- 空态与加载：桌面整页空态在标题上方画灰阶插画（`EmptyState` 的 `art`，按无数据、无结果、出错、无权限选），分区里的小空态默认不画；首次加载用形状贴近内容的骨架（`PanelLoading` 的 `shape`），不画居中转圈，也不写「加载中…」。

## 3. 状态

| 状态 | 透明底（ghost、行、芯片） | 不透明底（secondary、凸起、输入） | primary |
|---|---|---|---|
| 悬停 | `hover-tint`（窗口材质上 `chrome-hover`） | 不透明 `*-hover`（`secondary-hover`、`muted`）；输入框不做悬停 | `primary-hover`（不透明，不写 `/80`） |
| 按下 | 行与触发器只换底色；行内复制只降至 70% 透明度 | 命令按钮用 `PRESS`，字段不缩放 | 命令按钮用 `PRESS` |
| 焦点 | 独立停靠点：`FOCUS_RING` 1.5pt `ring`；贴裁切边的行用 `FOCUS_RING_INSET`，分段、图标页签与独立文字提示用 1pt `FOCUS_RING_COMPACT`。**复合控件里的当前项只用底色，不画环（§15 D1）** | 单行输入类（含搜索框）：边框换 `ring` + 2pt `ring/20` 光晕；大面积输入区（Composer）`ring/50` + `ring/15`（§15 D2） | `FOCUS_RING` |
| 禁用 | 整体 40%，不响应 | 同 | 同 |
| 出错 | — | `destructive` 边；聚焦时外加 2pt `destructive` 65% 环（对底 ≥ 3:1；实色环叠红边太刺眼、25% 光晕看不出焦点），不改盒尺寸；必须配错误文字 | — |
| 加载 | 图标换 loader，尺寸不变 | Button 前置图标换 loader，宽不变，70%，`busy` | 同 |
| 选中 / 打开 | 底色常亮、不挂 hover；比悬停深一档以上，并有非颜色指示（勾、描边、实底、图标换强调色），**不用字重**（字重变化会让宽度跳动，见 §6） | 打开 / 按下用再深一档的不透明 token：`raised-pressed`、`secondary-pressed`（其上 `muted-foreground` 仍 ≥ 4.5:1，`theme-import` 校验） | |

- 指针：可操作的元素悬停是手形（`POINTER`），禁用的控件与输入框是禁止符号；I 形给输入与可选文字；拖动改尺寸 `col-resize` / `row-resize`，挪位置 `grab` / `grabbing`；遮罩与只读内容是箭头（§15 D10，ADR 0023）。
- 每个 `role="button"` 都要有按下态与焦点环。菜单行、表格行按下不缩放，高亮瞬时切换（键盘驱动）。
- 选中 / 当前态不加装饰性指示（行首竖条、色块）：用底色深浅、图标或文字换 `selection-indicator`、勾、凸起实底这类原生手段（2026-11-27 用户定）。主栏列表的贴边行（`ListRow flush`）也不例外：选中只换更浅一档的 `row-selected` 底，不画左缘竖条（ADR 0035 取代 ADR 0032 第 4 条）。开关类图标钮（`pressed`）用 `selected-tint` 底 + 图标换 `selection-indicator`。
- 浮层 / 菜单的焦点：card 面的 Popover 打开时内容里没人拿焦点，就聚焦内容层（画内描焦点环，不留看不见的停靠点），下一次 Tab 进浮层第一项；只有给了名字才报 `dialog`。自绘菜单（GrowMenu、MenuContent）开着时 Tab / Shift+Tab 收起并把焦点还给触发器，GrowMenu 先停一次收起行；MenuContent 放在 Popover 里没给 `onClose` 时用 `PopoverClose`。
- 菜单族（DropdownMenu、SelectMenu / Combobox、Cascader、MenuContent / GrowMenu、CommandPalette）共用 `MENU_CURRENT_ROW`：指针与方向键移动同一行 `menu-current` 淡品牌底，**只有底色、没有内环**（§15 D1，2026-11-27 用户定，推翻原先的 1.5pt 内环）。只挂 `focus:`，停在旧行的指针不会留下第二条高亮。
  - 下拉用指针点开时没有当前行（2026-12-24 用户定）：只有指针停着的行有底色，按了键才亮出当前行，第一下 ↓ 落在第一行（已选过值的从选中的那行往下）。键盘打开的照旧直接亮出当前行，搜索后第一项照旧高亮。行的类名用 `menuRowClass()`（`menuReveal.ts`）。命令面板不算下拉，打开时仍高亮第一条。
  - 正文对当前行 ≥ 4.5:1，勾对当前行、普通浮层与明暗玻璃面 ≥ 3:1。危险项的图标和文字保留语义色。
  - 已选值始终显示行尾勾，禁用项跳过导航。焦点留在编辑器的建议列表由 `ListRow currentTone="strong"` 给当前行同一层淡品牌底。
  - Cascader 的已展开 / 已选路径与当前导航行分开：路径在面包屑里，路径上的项只打勾、不用实底；← 返回上级后高亮落在刚才下钻的那一项，只有这条当前导航行是实底。
  - GrowMenu 的收起行是最后一个可操作项。Tab 和 ↓ 都能从上一行到达，End 直接定位，Enter 或空格收起后把焦点还给入口。它与上方各行共用当前行的底色。
  - `ListRow` 不跟着换：普通悬停保持淡色；`current` 只做业务定位时保留 `highlight` 淡底；行是建议列表里唯一的键盘当前项指示（行不拿焦点）时给 `currentTone="strong"`，用同一套实底，且不被 `selected` 盖住。
- 命令按钮统一用 `PRESS`（0.98）和 `TRANSITION.press`（100ms，`ease-press`，不过冲），缩放与位移一律 `motion-safe:`。触屏与键盘沿用同一套反馈参数；行尾独立操作在触屏常显，留出命中区，不靠悬停发现。

## 4. 颜色角色

- `primary`（跟品牌走，青色主题下是深青，中性主题下近黑，ADR 0016）：每个视图 1–2 个主操作；开关开态、勾选、发送。危险操作不用主按钮。
- `brand`：只在 `tokens.md` 中的品牌强调位置；不承载文字；做非文本指示用 `brand-strong`（≥ 3:1）。
- `ring`：只给焦点。
- 状态色：必须配图标、文字或形状，文字用 `*-text`。
- 文字四级：`foreground` → `muted-foreground` → `text-tertiary`（只给占位、禁用、装饰）。**可交互图标、有信息量的计数不用 `text-tertiary`。**
- 控件边界 ≥ 3:1（WCAG 1.4.11）：勾选框、单选圈、开关关态用 `control-border`；输入框边可继续 `input`（靠底色与占位可辨）。
- 深色靠 token 翻转；`dark:` 与 hex 只允许在 `surface.ts`，注明由哪个 token 推导。

## 5. 表面

`plane` → tile（`tileStyle`）→ float（`FLOAT_CLASS` + `floatStyle`：桌面实底、手机玻璃；圆角桌面 10、手机 14，只由 `FLOAT_CLASS` 定；FloatingLayer 的 compact 是 8 的小圆角、panel 走 overlay 档）→ overlay（`OVERLAY_CLASS` + `overlayStyle`，不透明，圆角 14）；提示 `tipStyle`（不透明）。浮起用投影，分隔用 1pt `border`，二者不叠（内容卡、浮层除外）。

## 6. 排版

- 字号只用 token：caption 12 / small 12 / body 13 / title 16 / heading 20 / metric 30（手机 m-* 一套，经 `TEXT_SIZE` 按端取）。桌面正文、控件、表格与表头 13，标签、时间戳、元信息 12，不用 11。库里不写 `text-[Npx]`。
- 间距、尺寸、圆角也不写任意像素值：走 4pt 一步的刻度（可到 0.5 步，`h-4.5` 即 18）、`--space-panel` 13 / `--space-section` 21 与控件结构 token、圆角档。照搬平台控件的几何（iOS 开关、分段）、1.5pt 描边、光学居中这类物理或外部尺寸是例外，同一行或上一行写 `scale-allow: <原因>`；原始颜色只在 `surface.ts` 的投影档与 `style.ts` 的覆盖色里。`scripts/ui-scale.ts` 在 CI 拦截。
- 字重 400 / 500 / 600；按钮、分段、表头、Tag 用 500，标题 600；**悬停与选中不改字重**（选中的非颜色指示用勾、描边、实底或图标换强调色，§3；2026-11-20 评分系列 B 发现两处说法矛盾后定）。
- `tabular-nums`：计数、时间、页码、表格数字列、下拉值。
- 截断的是用户数据时必须能悬停看全文。
- 几段内容排在一行时，段间是分隔圆点（`SeparatedText`、`SeparatorDot`），不写中点字符：字符的高低、粗细和两侧留白随字体与语言变，空格还会让它折到行首。圆点直径随字号（12–14 号 3、16–17 号 4、20 号 5），两侧各 4，默认 `text-tertiary`，不进读屏树。组件里接收「几段内容」的文字属性用 `PartedText`（字符串或分段数组）。画不了圆点的纯文字（读屏名、悬停提示、原生菜单、通知、复制的文字）用 `joinText`，按当前语言用逗号类标点连接。日文的并列标点「・」不是分隔，照常写（§15 D11）。

## 7. 动效

每种状态变化用什么动记在[动效清单](motion-inventory.md)，新组件、改组件先补清单再写代码。先从画廊的[动效指南](md/motion.md)选择语法（出现 / 消失、变形、换内容、移动、反馈），再从 `motion.tsx` 取配方；组件不写时长、曲线、弹簧、模糊（`scripts/ui-motion.ts`，ADR 0019）。

| 场景 | 值 |
|---|---|
| 悬停、颜色 | `TRANSITION.color`：150 `ease-ui`，只过渡颜色；开关轨道变色同此。只给 `View`（底色、边框），`Text` 的文字颜色直接换，不挂过渡（FINDINGS 142：变色那一帧 5–36ms） |
| 计数徽标 | 从无到有时 0.96 + 淡入 120ms，归零时 80ms 缩小淡出（`MOTION.badgeOut`）；挂载时已有数不播入场 |
| 按下 | 命令按钮 `PRESS` 0.98 + `TRANSITION.press`（100 `ease-press`，无过冲）；触发器、行、卡片、标签只变底色（ADR 0020） |
| 换内容 | `ContentSwap`：旧 80 淡出 → 新 150 淡入，不位移；连续切换只演到最新。切 tab 后的内容 `Swap`（默认 `up`，下 6 淡入） |
| 层级导航 | 同一面板里前进 / 返回（列表 → 详情、详情 → 二级页、PaneHeader 的 `back`）：`Swap motion="forward" / "back"`，从右 / 左 16 滑入 + 淡入，`glide` 弹簧不过冲；抽屉栈的层用 `drawerSlide`。不瞬切（§15 D8） |
| 当前项移动 | 分段（Segmented）与侧栏（SidebarItem，含图标栏）的当前项：一个选中底滑到新的一项（NSH Design Guides「One selection, sliding」），240ms ease-in-out 的定时动画、不过冲，不是各项各自淡入淡出；侧栏的选中底画在每一行里、跟着行滚，新项从上一项此刻所在处滑过来；图标栏的项按下不换底色（只缩图标），免得按下的底与滑过来的底同时出现。首次进入与减少动态效果时直接落位（2026-12-02 用户定回滑动）。切页频繁的导航给 `SidebarGroup` 传 `slide={false}`，选中底直接换到新项，没有任何过渡（2026-12-24 用户，工作台左侧菜单） |
| 窗口材质上的图标钮（顶栏 IconButton surface="chrome"、图标栏 SidebarItem） | 一套反馈：悬停浅底（chrome-hover）淡入、图标提到前景色；按下只缩图标到 0.9、底色加深，整颗钮不缩；打开弹层 / 当前项是 chrome-press 底，150ms 淡入淡出。弹层触发器打开时不播开关的「弹一下」（那只给真正的开关）。只有图标栏上面那组导航页另有身份：当前页实心图标放大 1.1、悬停 1.05、选中底在页之间滑动；下面那组（电话、通知、设置）与顶栏钮完全一致（2026-12-02 用户：工具箱与通知的点击要统一） |
| 面板开合 | 栏宽会变的开合（侧栏、右栏、Tabs 的 rail 变体收起 / 打开）：改状态前 `animateLayout('spatial')`，`glide` 弹簧；改宽度的组件自己配（rail 变体已内置），不指望调用方记得 |
| 开关图标 | 收藏、置顶、静音这类开关：开态换实心图标（IconButton `pressedIcon`），换态 0.8 → 1 弹一下（`MOTION.toggle`，IconButton `pressed` 自带；自绘的用 `Swap motion="toggle"`） |
| 浮层 | `popupMotion`：菜单立即出现、110 `ease-exit` 淡出（同 macOS 原生菜单，ADR 0020）；内容卡 200 `ease-out` 进，从 0.97 + 2pt、原点朝触发器，150 `ease-exit` 退（高频交互不用弹簧，2026-11-20 用户反馈下拉发卡） |
| 提示 | 延迟 500；进 100（挪近 2pt）、退 100 |
| 菜单行高亮 | 瞬时 |
| 减少动态效果 | 位移、缩放、脉动一律 `motion-safe:`；模糊进退去掉 |

## 8. 可访问性

- 所有可交互元素有 role 与名字；下拉触发器的名字带字段名（「语言：简体中文」）。
- 命中区桌面 ≥ 24（推荐 28），手机按[触控目标](md/mobile.md#尺寸与形状)验收。
- 文字 ≥ 4.5:1；非文本指示与控件边界 ≥ 3:1；浅深都测。

## 9. 菜单与选择（HIG）

- **下拉对齐是铁规**（2026-12-02 定，2026-12-09 改）：凡是「触发器 + 展开的列表」（选择框、组合框、级联、筛选芯片与条件胶囊、关键词搜索的字段切换、每页条数、显示当前值并写回的菜单 `DropdownMenu selectLike`，以及以后新增的同类；纯动作菜单、右键菜单不贴触发器，只守行的几何）：菜单选项一律从菜单左边排，选项文字（或行首的状态点、图标）离浮层左缘 13（边 1 + 行区内缩 4 + 行内边距 8），勾在行尾，字段式触发器的行尾勾对着上下箭头；浮层左缘贴着触发器左缘，放不下先收掉选项之外的余量（不窄于最长选项读得全）、收不动改右沿对齐，不为贴住触发器把选项截成省略号，不停在两边都不齐的位置；选项读全优先于贴边：窗口比选项行还窄时，浮层允许被窗口边推开、不贴触发器，也不截选项（`dropdownFit.ts` 的 `createDropdownFit`，新下拉必须接它）；浮层里不为了对齐触发器里的值加缩进（前缀、字段名、状态点、行首图标在值前面时也一样），确实要对齐时挪浮层的位置（2026-12-09 定）。输入类控件的值离外缘同样是 13：有 1pt 描边的是描边 1 加 `field-inset` 12，没有描边的触发器用 `field-px` 13；没有前缀的选择框，值与选项文字自然在同一竖线上；新触发器用它们，不自写 `pl-*`。差一个渲染像素就是缺陷。新增或改动下拉类控件必须在 `packages/ui/example/tests/dropdown-alignment.test.tsx` 加一条量坐标的断言。
- 选择框（弹出按钮，`SelectTrigger variant="field"`）用上下双箭头，和命令下拉（「导出 ▾」）的单箭头区分。
- 菜单：不可用的项变暗；省略号「…」只在菜单项里按 macOS 惯例加（见下）；相关项分组、分隔；危险项标红；勾 14 `selection-indicator`，放**行尾**固定 16 宽的一列，四种菜单（DropdownMenu、SelectMenu / Combobox、Cascader、GrowMenu）一致（2026-11-24 用户定，同 Radix Select / shadcn；推翻 11-23 的「放行首」）：选项一律从菜单左边排（文字离浮层左缘 13，不为对齐触发器里的值加缩进，2026-12-09 定）、左侧不留空勾列，文字起点不再随勾选列有无跳动；列表会滚动时行宽先让出 10 给覆盖式滚动条，勾不被压住。DropdownMenu 里任一项给了 `checked` 才留这一列，没勾的行也留位，快捷键竖向对齐；Cascader 有下级的行，箭头在最右、勾在箭头前。不能选的原因用 `disabledReason` 写在项名下面：折行不截断，和名称左对齐；名称那一行（图标、名称、行尾）照常变淡，原因不变淡；不把原因拼进项名，也不只靠悬停提示（手机和键盘看不到）。会打开应用外页面的项给 `external`，行尾画 14 的外链图标，占和勾同宽的一格，行首图标留给项自己。行尾从左到右是说明、快捷键、外链图标、勾或子菜单箭头：这一项自己没有勾和箭头时，外链图标和别的行的勾同一右缘；有的时候排在它们左边。
- 省略号规则（只管桌面，手机视图不加）：
  - 直接摆在页面上的文字按钮不加「…」，点了还要再填、再选、再确认也不加。行内操作、工具栏、选择栏、卡片、对话框正文里的按钮都算。
  - 点开才看得到的菜单项（下拉菜单、「更多」菜单、右键菜单、菜单栏、命令面板），点了还要再选、再填或再确认的加「…」（分配…、删除…、清理已关闭…），同 macOS 的「清倒废纸篓…」。
  - 菜单项不加的情况：点了立即执行；导航、打开面板或窗口；子菜单父项；只在部分情况下才要确认或输入的。例外是「检查更新…」「查找…」，跟 macOS 自带应用。
  - 文案本身没说完的，在哪都保留「…」，如「复制到…」「移动到…」。
  - 仅图标按钮的提示和读屏名、选择框与筛选器的触发器和选项不加。
  - 写法：四语统一用单字符「…」（U+2026），前面不加空格，不用三个半角点。同一个动作既有按钮又有菜单项时，用两个 key。发给服务端的文案（如审计记录）用的 key 不改字。
- 下拉列表（Combobox / Cascader）过滤后超过 8 行会滚动：行右侧让出 10 给覆盖式滚动条，不让滑块压住行尾。选项文字截断时悬停看全文。输入搜索词后第一项自动高亮，回车即选（`Command` 自带）。
- 浮层里的搜索行统一为无边框行（放大镜 + 输入 + 底部分隔线），不放带描边的输入框：浮层里只留键盘当前行一个焦点指示。
- 右键菜单只放与当前对象相关的操作。

## 10. 表单字段（Field）

- 表单里的「标签 + 控件 + 说明 / 错误」一律 `Field`，不手写标签行。
- 竖排（默认）：标签在上，间距 6；控件与说明 / 错误间距 4。右栏与浮层 `size="sm"`（标签 11 `muted-foreground`），对话框 `md`（标签 12 `text-secondary`）。
- 横排：设置页一行一项，标签列 96、13 `muted-foreground`，和控件间 16；多行控件 `alignTop`。
- 必填：标签前红星（与网页版一致）。字段级操作（「AI 填写」）放 `action`，标签后的小标记（AI 已填）放 `labelAccessory`。
- 错误：警示图标 + 11 `destructive-text` 文字，替换说明；控件同时 `invalid`。不只靠红边。
- NSH 没有 label-for：控件自己的 `accessibilityLabel` 写同一句标签。

## 11. 库组件一览

按钮 `Button` / `IconButton`；标签 `Tag`（状态、标记；可点、可选 `selected`、可删 `onRemove`，`outline` 描边小操作、`dashed` 添加钮）/ `Pill`（人与分组）/ `Badge`（计数）；展开 `Disclosure`（分组标题）/ `DisclosureRow`（整行点开的记录行）；输入 `TextField` / `SearchField`、表单字段 `Field`；选择 `SelectMenu` + `SelectTrigger`、`Combobox`、`Cascader`；勾选 `CheckBox` / `CheckRow`、单选 `RadioRow`、开关 `Switch`、滑条 `Slider`、分段 `Segmented`；菜单 `DropdownMenu` / `GrowMenu`（底行 `GrowMenuFooter`）；列表 `ListRow`、带行尾操作的行 `ListActionRow`、表格 `QueryTable`；侧栏 `Sidebar` / `SidebarItem` / `SidebarAccount`（底部账号入口 + 账号菜单）；占位 `Skeleton`；空态 `EmptyState`；分隔 `Divider`、几段文字之间的分隔圆点 `SeparatedText` / `SeparatorDot`；头像 `Avatar`；键帽 `Kbd`；提示 `textTooltip` / `HelpTip`；通知 `toast`。页面里不手写这些。

## 12. 测试

- 每个公开组件（`exports.json` 里非 internal、从 `.tsx` 导出的 PascalCase 值）都要有测试。测试文件开头写 `// covers: 组件名, …`；`node scripts/ui-exports.ts --check`（CI `ui-check`）检查每个公开组件都被某个测试 covers，漏了或写错名字都会失败。
- 一个画廊页一个文件：`example/tests/<页面 key>.test.tsx`，用 `example/tests/gallery.ts` 的 `openPage(key)` 打开画廊并切到该页，在示例上断言。新组件先在画廊里有示例，再写测试。
- 测的是行为契约，不是截图：受控值与 `onChange`、展开 / 勾选 / 选中在读屏树上的状态（`app.accessibility`）、禁用不可点、键盘（Esc、回车、方向键）、尺寸档跟结构 token。视觉回归由「画廊基线」截图负责。
- 读屏名要能当选择器用：优先 `label:`，其次给示例加 `testID`；文字会重复的（标题里也有的按钮名）用 `id:容器 >> text:…` 限定范围。
- 单个文件跑：`nsh test example/tests/<key>.test.tsx`（约 1 秒）；改完一批再跑一次全量。

## 13. API 文档

- 画廊每页末尾的「API」表由 `node scripts/ui-api.ts` 从源码生成（`example/gallery/api.generated.ts`），不手写；CI `ui-check` 跑 `--check`，改了 props 没重新生成会失败。
- 写法要让脚本读得懂：`export function X(props: XProps)` 或内联 `props: { … }`；`XProps` 是对象字面量，可带 `Omit<Other, 'a'> & { … }`。
- 每个属性上面写一行 `/** … */` 说明；默认值写 `@default 值`，没写时取组件体里第一处 `props.x ?? 值`（`?? ''` 不算）。

## 14. 文档页

- 一份源产出两种形态：`docs/pages/<key>.ts`（元数据，纯数据）+ `<key>.examples.tsx`（示例，一个示例一个导出函数）→ 画廊组件页（给人看）与 `docs/md/<key>.md`、`docs/llms.txt`、`docs/llms-full.txt`（给 AI 编程助手看）。新页在 `docs/pages/index.ts` 登记，`example/gallery/pages.tsx` 的页面挂上 `doc` 与 `examples`。
- 组件页结构固定：标题区（状态、复制给 AI）→ 用法 → 引入 → 示例（预览 / 代码）→ 更多（画廊专有节）→ 键盘与无障碍 → 该用 / 不该用 → API → 相关；右侧本页目录，底部上一页 / 下一页。
- 示例就是展示代码：写成用户会照抄的样子（受控值、真实文案），不引用画廊内部的辅助组件；用到的顶层常量与 import 由 `scripts/ui-docs.ts` 一起带上，生成的导入按符号使用 `nacre-ui`、`nacre-ui/chat` 或 `nacre-ui/call`。
- 改了 `docs/pages` 跑 `node scripts/ui-docs.ts`；CI `ui-check` 跑 `--check`。
- 多语言（ADR 0018）：正文写中文，英文写在同一文件的 `en` 字段（标题、摘要、示例标题与说明、键盘行为、无障碍、该用 / 不该用），繁中读中文、日文读英文；示例里给人看的演示文字写成 `tx('中', 'En', '日'?, '繁'?)`，只在组件函数里调（模块顶层不跟语言）。生成物多出 `docs/md/en/`、`llms.en.txt`、`llms-full.en.txt`；`--check` 报英文缺几页。

## 15. 细节规则（审查发现 → 规则）

逐条来自真窗口审查（2026-11-27 用户审查 12 处）。每条写「规则 / 为什么 / 怎么验」，代码注释引用条目号（`§15 D1`）。能静态查的由 `scripts/ui-detail.ts` 零容忍拦（CI ui-check，无基线），其余进评审清单和真窗口截图。参照：Apple HIG（菜单与表格的高亮、焦点环只给可单独聚焦的控件）、shadcn / Radix（Command、Menu 的当前项是 `data-[highlighted]` 底色，不加 outline）、Material 3 state layer（状态层只覆盖容器自身）、shadcn Sidebar / react-resizable-panels（面板开合过渡宽度）。

| # | 规则 | 为什么 | 怎么验 |
|---|---|---|---|
| D1 | **复合控件的当前项只用底色。** 菜单、列表框、命令面板、级联、表格行、时间分段的当前项（指针与方向键共用）是 `menu-current` 淡品牌底，不加描边、内环；焦点环只给可单独 Tab 到的控件 | 当前项本身就是焦点指示，再加 1.5pt 深色内环读成「被框住」、比选中还重（审查 #1 #8） | `ui-detail` 的 `composite-ring`、`menu-indicator-ring` |
| D2 | **焦点描边按面积减重，不在内容上画框。** 单行字段 `ring` 实色 + `ring/20`；大面积输入区 `ring/50` + `ring/15`；表格、列表这类容器不在内容上叠画整块焦点框，键盘焦点落在当前行（D1）；整块阅读区这类必须标出区域焦点的，用 `ring/50` 并留出边距，让内容在环里面滚、不从环底下穿过 | 描边的视觉重量 = 颜色 × 周长：同一种实色描边，绕整块输入区一圈就是一条黑框（#12）；内缩的框横穿首末行，读成多出来的线（#6） | `ui-detail` 的 `overlay-frame`；Composer 浅深截图 |
| D3 | **状态指示跟主题。** 进度、最新 / 当前节点、未读分界、空态徽记、开关开态用 brand 系 token（`brand-strong` 实底与线、`brand-text` 字、`brand-subtle` 底、`brand-subtle-border` 细线）；不用 `foreground` 黑实底、不借 `info` 蓝 | 这些是「系统在为你推进 / 这是新的」，是主题点缀色的穷举位置之一；黑色读成禁用或未完成，蓝色在青色主题里是外来色相，换肤也不跟（#2 #9 #11） | `ui-detail` 的 `foreground-fill`、`info-hue`；三套皮肤各看一眼 |
| D4 | **反馈面 = 视觉面。** 悬停、按下底色包住看得见的图形（图标钮 24 / 28 方块，触控操作内层 36 圆角），命中区靠 `hitSlop` 或外层透明区补，不让底色铺满 48 命中区 | 底色比图形大一圈半，读成「按钮突然变大」（#5） | 评审：截图里悬停底边缘到图形 ≤ 6pt |
| D5 | **一处装饰一种深度手段。** 徽记、标签、卡片只用一种：底色 / 描边 / 投影 / 第二层卡 四选一 | 淡底套白卡再加描边投影，读成多出来的一圈边（#10）；同 emil-unslop「一面一个深度提示」 | 评审 |
| D6 | **线只有一种重量。** 分隔、轮廓一律 1pt `border`；同一位置不叠两条线（容器描边 + 焦点框、行线 + 选中描边）；表示状态的线换颜色不换线宽 | 两条线叠在一起读成粗黑线（#6 #12） | 评审 + `overlay-frame` |
| D7 | **展开内容对齐标题、上下对称。** 折叠行展开的内容左缘对齐标题文字（行内边距 + 箭头 + 间距），与标题行隔 4，底边距等于行的上内边距 | 内容贴着标题行、底边空一截，读成没排好（#3） | 评审：量左缘与上下边距 |
| D8 | **会改几何或层级的变化必须有过渡。** 面板开合 → `animateLayout('spatial')`（改宽度的组件自己配）；层级导航 → `Swap forward / back` 或 `drawerSlide`；换内容 → `Swap` / `ContentSwap`；开关图标 → 实心图标 + `toggle`。减少动态效果由原语处理，组件不判断 | 瞬切让人找不到东西去哪了、从哪来（#4 #7）。会被裁掉的内容先于几何变化消失、晚于它出现：侧栏收起时标签 80ms 先淡出，展开时等宽度让出来再淡入（`underlayFade`），否则文字会被收窄的边缘裁成半个字；时长曲线只从配方取（§7、`ui-motion`） | 真窗口录屏 / 逐帧；`ui-motion` |
| D9 | **开关类图标开态换形，不只换色。** 收藏、置顶、静音：关态线框、开态实心 + 品牌色（IconButton `pressedIcon`） | 只换颜色在中性主题、色弱下分不出开关（WCAG 1.4.1）；实心是 macOS / iOS 的通用写法（#5） | 评审：灰度截图里开关两态可分 |
| D10 | **可操作即手形，其余按语义分工。** 手形：按钮、图标钮、菜单与下拉的行及触发器、页签、分段、勾选 / 单选 / 开关 / 滑条、可点的卡片与标签、可点开的行、分页、日历格子、链接，统一经 `POINTER`（`cursor-pointer disabled:cursor-not-allowed`），只在可点时才给的写成条件；箭头：遮罩、只读内容；I 形：输入与可选文字（自带）；禁止符号：禁用的控件与输入框（同 Ant Design，悬停就知道点不了）；`col-resize` / `row-resize`：改尺寸的拖动条；`grab` / `grabbing`：挪位置的浮动面板；不用 `wait` / `progress` | 坐席同时用网页版（Ant Design），可操作的东西两边都是手形才一致；手形只经一个常量给，禁用自动换禁止符号、不可点的不会误给（ADR 0023，取代 11-24 的「控件一律箭头」）。能拖却没给光标，用户发现不了（抽屉宽度拖动条曾漏） | `ui-detail` 的 `pressable-pointer`（带 onPress 的元素没 POINTER）、`raw-pointer`、`busy-cursor`、`drag-cursor`；真窗口 `cliclick` 移鼠标 + `screencapture -C` 截光标 |

| D11 | **分隔画圆点，不写字符。** 一行里的几段内容用 `SeparatedText`（行内圆点，整段仍是一个 Text），属性收 `PartedText`；纯文字用 `joinText`；组件库源码连注释都不写中点字符 | 中点的位置和宽度跟着字体与语言变，混排时忽高忽低，空格还让它折到行首；读屏会念出符号或连成一串没有停顿。注释里的写法会被复制回代码 | `ui-detail` 的 `middle-dot`；真窗口截 12 / 13 / 16 号字 |
| D12 | **组件只收一个 props。** 大写开头的函数一律当组件：只收一个 `props` 参数，别的值放进 props；要多收参数的帮手函数用小写开头 | 开发时的热重载把大写开头的函数包成组件，只传 props，第二个参数变成 undefined；测试和正式包不包这一层，只有 `nsh run` 里才崩（时间轴的展开状态曾因此在客诉工单报「not a function」） | `ui-detail` 的 `component-arity` |
| D13 | **整张可按的卡片用 `Card onPress`，角上的操作和它并排。** 不在外面包 `View` 写悬停底色和焦点环；「更多」、开关放 `actions`，不套进按钮里；读屏名把名称、状态和关键数字连成一句；一片卡片一样高。内容里的控件置灰、加载中时，按它不能打开卡片：库里新增会置灰的控件（自己也能按的行和卡片算在内），都要调 `usePressBlock`（`src/pressArea.ts`），`ListRow`、`TouchRow`、`QueryTable` 的行用同一套 | 按钮套按钮时，读屏念完卡片找不到里面的操作，两层悬停底色也会叠在一起；各写各的，按下深浅、焦点环和选中的样子就不一致 | `pressable-card` 用例查读屏树、键盘和点按，`press-block` 用例逐个按置灰的控件；真窗口看悬停与焦点 |

新增审查发现时：能归到上面某条就补「为什么」里的例子；归不进去的新开一条（D10…），同时判断能不能进 `ui-detail.ts`。

## 16. 与 NSH Design Guides 的差异

[NSH Design Guides](https://nsh.dev/docs/design-guides.md)（`nsh-design-guides` skill）是 NSH 应用的通用要求；本组件库按它建设，下列几处是有意偏离，写明理由，评审时不当作缺陷：

| 规范条目 | NSH Design Guides | 本库 | 理由 |
|---|---|---|---|
| 光标（Pointer conventions） | 按钮、菜单项、页签用默认箭头，手形只给链接 | 可操作即手形（§15 D10，ADR 0023） | 坐席同时用网页版（Ant Design），可点的东西两边都是手形才一致；禁用换禁止符号由同一个常量给。组件库若给其他 NSH 应用用，可再做成主题项 |
| 焦点环（Component standards：Focus ring outside the border） | 焦点环画在控件边框外 | 单独可 Tab 的控件照此（`FOCUS_RING` 外描）；复合控件的当前项只用底色（§15 D1），整块阅读区、侧栏行这类贴着滚动边或裁切边的用内描并减重（§15 D2） | 当前项本身就是焦点指示，再加描边读成「被框住」；外描会被滚动区裁掉一半，内描留出边距让内容在环里滚 |

