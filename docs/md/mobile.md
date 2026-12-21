# 移动端设计规范

> 用 Nacre UI 组件搭建手机界面，统一触控尺寸、排版、间距、投影和交互。适用于 iOS、Android 和触控预览。

## 先选组件

手机界面用 `nacre-ui` 的公开组件和语义颜色。跨端页面共享数据与操作，布局按设备安排。按钮、输入框、选项和弹层的状态反馈交给组件处理。

- 顶栏用 `TouchNavigationBar`，标题居中。一级目的地用 `TouchTabBar`，选中值和页内容共用状态。滚动内容底部用 `touchTabBarInset()` 留出安全区和浮栏空间。详情页保留返回入口。
- 列表用 `TouchGroup` 包一组 `TouchRow`。说明放 `description`，行尾开关放 `trailing`，成对的标签和值用 `TouchValueRow`。进入下一级或选择时整行可点。
- 选择用 `SelectMenu`、`ComboboxPopover`、`Cascader`。手机上用底部面板。单选点行提交，多选确认后提交，取消或下滑关闭时丢弃草稿。级联逐级返回。
- 自定义面板用 `TouchSheet`。取消和返回共用标题栏起始侧，固定的确认操作留在底部。工具图标用 `TouchAction`，提供可读名称和展开状态。
- 列表行的尾部动作（标记、删除、更多）用 `SwipeRow` 左滑露出，同一动作在详情或长按菜单里也要能到；滚动时调 `closeSwipeRows()`。

## 尺寸与形状

将 `touchStructureTokens(seed)` 合入主题的 `cssVars.theme`。标准预设下，`xs / sm / md / lg` 按钮、单行输入框与选择框的可见高度依次为 28 / 36 / 44 / 50 pt。常规操作用 `sm`，主要操作用 `md`。分段、搜索和芯片有自己的可见高度。

普通触控目标至少 44 pt，较小的控件由组件补足命中区。`TouchAction` 默认 48 × 48 pt。按压反馈只覆盖可见区域。行尾操作常显，清除按钮可独立点按。

按钮、图标按钮、搜索框、分段轨道和滑块使用 `r-pill`。分段选项保留内圆角。单行输入框和选择框使用 `r-control-*` 和实色底。圆角、内边距和密度随主题变化。

## 字阶与间距

通用文本用 `TEXT_SIZE`，多行说明用 `smallLoose`，聊天正文用 `body`，让字号和行高一起变化。数据页可以在触控尺寸之后合入 `TOUCH_PAGE_TOKENS`，保留原有浅深色表。未启用时保持原主题。

在 `TEXT_SIZE` 上叠加 `touchTextStyle(role)`。以 `m-text-size` 的 16px 为基准。页面、区块和导航标题用 `page`、`section`、`navigation`，组名用 `group`，行标题和正文用 `row`、`body`，说明和注释用 `supporting`、`caption`，指标用 `metric` 搭配等宽数字。聊天正文、固定高度控件和图表轴沿用各自字阶。

布局用 `touchPageValue(key)` 取值。组名用 `touchContentInset()` 与卡内首行文字对齐。标准数据页采用以下间距。

- 页面左右边距：`m-page-inset`，16px
- 卡片内边距：`m-card-inset`，16px
- 分组之间：`m-section-gap`，20px
- 行内上下各留：`m-row-inset-y`，12px
- 相关内容之间：`m-content-gap`，8px
- 标题与说明之间：`m-label-gap`，4px

## 表面与投影

页面用 `plane`，分组用 `card`。已有分组的内容直接放到页面上。独立卡片用 `Card` 的 `tile` 变体。`m-tile-shadow` 控制卡片外影模糊半径，默认 10px。`m-float-shadow` 控制浮层外影，默认 9px。设为 0 关闭对应外影，光照预设保留内高光。`m-press-overlay` 为 1 时行和工具按钮使用 `touch-press` 蒙层。

表单和选择面板使用实底，底部导航和轻量操作由组件选择系统玻璃或回退材质。分组列表靠留白和从文字起始处对齐的分隔线区分行。

## 在手机上检查

在窄屏、浅色和深色下检查长译文、较大字号、按压和禁用状态。检查最后一行能滚到浮栏上方、键盘弹出后仍可操作、切换时草稿不丢失、返回后列表位置正确。检查读屏名称、选中状态和系统减少动态效果设置。

用 csp-ui MCP 查移动端规则和主题参数时，给 `get_rules` 和 `get_tokens` 传 `{"device":"touch"}`。用 `get_component` 按组件名查示例和 API。
