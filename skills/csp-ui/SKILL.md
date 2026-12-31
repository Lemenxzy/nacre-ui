---
name: csp-ui
description: 用 Nacre UI（NSH 原生 TSX 组件库）写界面代码时读：查有哪些组件、某个组件怎么用（示例、API、键盘与无障碍）、样式该用哪个 token、缺组件怎么补进库。适用于使用 Nacre UI 的桌面和移动端界面、文档、画廊及组件库本身。触发词：组件、控件、按钮、输入框、下拉、菜单、对话框、表格、列表、筛选、标签、徽标、toast、token、packages/ui、画廊、组件库。
---

# csp-ui

Nacre UI 是 NSH 原生 TSX 组件库。以下源码路径相对包根目录。组件设计与验收依据见 `docs/component-standard.md`。

## 先选设备

手机、移动端和触控预览都使用 [移动端设计规范](../../docs/md/mobile.md)。给 `get_rules` 和 `get_tokens` 传 `{"device":"touch"}`，也可读 `nacre://rules/touch`。组件仍用 `get_component` 查。选择面板、触控目标、输入框和分段以触控规范为准。桌面锚定菜单的几何、悬停和快捷键仅适用于对应的桌面控件。

## 先查文档，再写代码

三种入口，内容是同一份源（`docs/pages/`）生成的：

| 入口 | 什么时候用 |
|---|---|
| MCP `csp-ui`（`get_rules` / `list_components` / `search_components` / `get_component` / `get_tokens`） | 客户端已接入时首选，按需取，不占上下文 |
| `docs/llms.txt` → `docs/md/<key>.md` | 没有 MCP 时：先读目录，再读要用的那页 |
| `docs/llms-full.txt` | 一次要看很多组件时 |
| `docs/llms.en.txt` / `docs/md/en/`，MCP 传 `locale: "en"` | 要英文时 |

顺序：

1. 不确定用哪个组件：`search_components`（或读 llms.txt 的一句话用途）。看「该用 / 不该用」，别凭名字猜：选项多于 10 个用组合框不用选择，查询页筛选用 FilterBar 不自己拼。
2. 用之前 `get_component` 看示例和 API。示例是可运行的真实代码，使用 `nacre-ui`、`nacre-ui/chat` 或 `nacre-ui/call` 公开入口。
3. 属性以 API 表为准，表里没有的属性不要传；类型签名拿不准时读 `src/<组件>.tsx`。

## 硬规则

- **只用组件库**：app 里不手写按钮、输入框、菜单、对话框、列表行、徽标这类控件，也不从 `nsh` 直接拿 `Menu` / `Overlay` 拼浮层。缺了就先补进库（见下）。
- **浮层用库的 `Popover`**：挂在触发器上的浮层（表单、日历、说明卡、面板）从 `nacre-ui` 导入 `Popover`（`surface` 选 menu / card），不要直接用 `nsh/base` 的 `Popover` 拼 `FLOAT_CLASS`、`floatStyle()`、`popupMotion()` 和关闭、归焦逻辑。
- **颜色只用语义 token**：`bg-background`、`text-muted-foreground`、`border-border`、`bg-selection` 等（`get_tokens` 或 `theme.json`）。不写 `bg-zinc-100`、`text-[#666]`、`rgba(...)`；`nsh check` 不拦，靠自觉。
- **品牌色四类位置**：品牌青（`primary` / `brand`）只用于「我的、当前的、要马上处理的、链接」。菜单族的指针和方向键共用一行 `menu-current` 淡底，不加内环，已选值保留勾。自绘菜单行复用 `MENU_CURRENT_ROW`，勾用 `menu-indicator`。
- **桌面尺寸走结构 token**：优先直接传组件的 `size`；自己排版时用 `h-(--control-h-sm)`、`rounded-(--r-control-sm)`，内边距按钮类 `px-(--control-px-sm)`；输入类的值离外缘同样是 13：有 1pt 描边的（输入框、搜索框）`px-(--field-inset-sm)`（描边 1 + 12），没有描边的触发器 `pl-(--field-px-sm)`（13），不自写 `pl-*`。同一行的控件用同一尺寸档（xs / sm / md / lg = 24 / 28 / 32 / 36）。
- **桌面锚定下拉对齐**：凡是「触发器 + 展开的列表」（选择框、组合框、级联、筛选芯片与条件胶囊、关键词搜索的字段切换、每页条数、显示当前值并写回的菜单 `DropdownMenu selectLike`，以及以后新增的同类；纯动作菜单、右键菜单不贴触发器，只守行的几何）：菜单选项一律从菜单左边排，选项文字（或行首的状态点、图标）离浮层左缘 13（边 1 + 行区内缩 4 + 行内边距 8），只能选一个的勾在行尾，行尾勾的中线离浮层右沿 21，字段式触发器的箭头中线离触发器右沿 16，两者不对齐；能选几个的左边放勾选框、没选的也画，行尾不打勾，方框从 13 开始；浮层左缘贴着触发器左缘，放不下先收窄、收不动改右沿对齐，不停在两边都不齐的位置（`dropdownFit.ts` 的 `createDropdownFit`，新下拉必须接它）；浮层里不为了对齐触发器里的值加缩进（前缀、字段名、状态点、行首图标在值前面时也一样），确实要对齐时挪浮层的位置（2026-12-09 定）。输入类控件的值离外缘同样是 13：有 1pt 描边的是描边 1 加 `field-inset` 12，没有描边的触发器用 `field-px` 13；没有前缀的选择框，值与选项文字自然在同一竖线上；新触发器用它们，不自写 `pl-*`。差一个渲染像素就是缺陷。量坐标的断言加进 `example/tests/dropdown-alignment.test.tsx`。
- 手机数据页可在 `touchStructureTokens(seed)` 后合入 `TOUCH_PAGE_TOKENS`。在 `TEXT_SIZE` 基础上用 `touchTextStyle(role)` 选角色，间距从 `touchPageValue` 读取。聊天正文保持 16/24。用 MCP 的 `get_tokens` 传 `device: "touch"` 查询，详见 [手机数据页](../../docs/tokens.md#手机数据页)。
- **字号经 `TEXT_SIZE`**：`TEXT_SIZE.heading`（页面标题）/ `.title`（区块、弹窗标题）/ `.body` / `.small` / `.caption`，它按端取桌面或手机字阶。两行以上的小号正文（摘要、小记、说明）用 `TEXT_SIZE.smallLoose`（桌面 12 / 18、手机 14 / 22）。字号与行高打包在一个类里，不叠任何 `leading-*`：叠的值不随端变，手机上反而更紧。指标数字 `text-metric` 只在桌面看板用，直接写。不写 `text-[15px]`。
- **可交互就要有读屏名**：图标钮传 `label`，输入框传 `accessibilityLabel` 或放进 `Field`；判断条件用枚举和字段，不用翻译后的文案。
- **键盘**：页面分区域包 `FocusRegion`（F6 切换，给入口）；一级内容分区用 `Tabs`，检查器图标页签用 `Tabs variant="rail"`，需要保留草稿或分页时配 `TabPanel`；紧凑的二级页签用 `Segmented tabs`，值筛选用 `Segmented`；不全局绑方向键，焦点落在项上时才绑（ADR 0021）。
- **动效只取配方**：先选语法（出现、变形、换内容、移动、反馈），再用 `motion.tsx` 的 `MOTION` / `SPRING` / `TRANSITION` / `motionRecipe` / `ContentSwap`；不写 `duration-*`、`transitionDuration`、新弹簧、模糊（CI 的 `ui-motion` 拦，ADR 0019）。
- **细节规则（component-standard §15）**：复合控件当前项只用底色（D1）；焦点描边按面积减重、不在内容上叠框（D2）；进度 / 最新 / 未读这类状态用 brand 系 token，不用前景黑、不借 info 蓝（D3）；悬停底包住图形不铺满命中区（D4）；一处装饰一种深度手段（D5）；线只有 1pt 一种重量、不叠线（D6）；展开内容对齐标题、上下对称（D7）；面板开合、前进返回、开关图标都要过渡（D8，`animateLayout` / `Swap forward / back / toggle`）；开关图标开态换实心（D9，IconButton `pressedIcon`）；可操作的元素悬停是手形，组件库已带；自己拼可点元素时类名加 `POINTER`（不手写 `cursor-pointer`），能拖的视图给 `col-resize` / `grab`（D10，ADR 0023）；几段内容之间画分隔圆点，不写中点字符（D11）。`node scripts/ui-detail.ts` 拦能静态查的几条。
- **分隔用圆点，不用字符**：一行里的几段内容（人、时间、状态）用 `SeparatedText`，`parts` 传各段，空段自动跳过，`class` 照抄原来那个 Text；收 `PartedText` 的属性（`PaneHeader` 的 `title` / `detail`、`DrawerHeader`、`PageIntro.detail`、`MediaViewerItem.subtitle`、`SidebarAccount.status`、`GrowMenuFooter.subtitle`、`RecordDisclosure.meta`、`TouchGroup.title`）直接传数组；读屏名、悬停提示、菜单项、通知这类纯文字用 `joinText`（按语言用逗号类标点）。测试按整串文字断言时用 `nacre-ui/testing` 的 `separatedTextContent(parts)` 拼期望值。
- **文案进 locales**：组件库自身的示例可写中文，app 里的文案一律 `t('key')`，四语同步。

## NSH 不是 React

- 组件函数只执行一次，之后靠 `signal` / `computed` / `effect` 更新；没有 hooks、没有重渲染。
- props 在 JSX 里写 `props.x`，解构会丢响应性；受控组件传 `value={v()}` + `onChange={(x) => v.set(x)}`。
- 元素是 `View` / `Text` / `List` / `Input` / `Scroll` / `Image`，没有 DOM、没有 `className`（写 `class`）。
- 平台 API 的真实签名在 `.nsh/types/`，用前 grep。

## 缺组件：补进库再用

1. 在 `src/` 写组件，按用途从核心、会话或电话入口导出，在 `exports.json` 登记入口与状态（新组件一般 `experimental`）。照 `docs/component-standard.md`：尺寸档、状态（悬停 / 按下 / 聚焦 / 禁用 / 出错）、键盘与焦点、浅深两套。
2. 文档页：`docs/pages/<key>.ts`（用法、该用 / 不该用、键盘与无障碍；英文写在 `en` 字段）+ `<key>.examples.tsx`（每个示例一个导出函数，演示文字用 `tx('中', 'En', '日', '繁')`），在 `docs/pages/index.ts` 和 `example/gallery/pages.tsx` 登记。按 `component-standard.md` 说明参考来源、沿用行为和原生差异。组件里的固定文案走 `uiText(key)`，四语加在 `locales/`（见文档「多语言」页）。
3. 测试：`example/tests/<key>.test.tsx`，开头 `// covers: 组件名`，至少覆盖渲染、交互、键盘。
4. 生成与检查：

```sh
node scripts/ui-api.ts                 # API 表
node scripts/ui-docs.ts                # 文档 Markdown、llms.txt
node scripts/ui-exports.ts --check     # 导出清单与测试覆盖
nsh check example
nsh test example/tests/<key>.test.tsx
```

改已有组件的属性也要重跑前两条，CI 的 `ui-check` 会比对生成物与源码。

5. 改了样子、属性、导出或代码，先读 `docs/component-standard.md` 第 18 节。

## 交付前

- 在包根运行 `nsh check example` 和 `nsh test example`。触控界面按 [手机验收](../../docs/mobile.md) 验证。桌面界面可用 `nsh test example/ui.test.tsx --target macos --filter 'gallery baseline'` 复查浅、深色画廊。
- 在新应用验证公开入口、主题和图标可运行 `node scripts/test-consumer.ts`。
- 平台行为及绕法记在 `FINDINGS.md`。复核其中对应的组件和适用版本后更新记录。
