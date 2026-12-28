import { tx } from '../../docs/i18n'
import * as callPanelHeaderExamples from '../../docs/pages/call-panel-header.examples'
import * as SidebarStatusEntryExamples from '../../docs/pages/sidebar-status-entry.examples'
import * as InlineActionExamples from '../../docs/pages/inline-action.examples'
import type { JSX } from 'nsh'
import type { IconName } from 'nacre-ui'
import { DOCS } from '../../docs/pages'
import type { Doc } from '../../docs/types'
import * as buttonExamples from '../../docs/pages/button.examples'
import * as checkboxExamples from '../../docs/pages/checkbox.examples'
import * as choiceChipExamples from '../../docs/pages/choice-chip.examples'
import * as selectExamples from '../../docs/pages/select.examples'
import * as dialogExamples from '../../docs/pages/dialog.examples'
import * as touchSheetExamples from '../../docs/pages/touch-sheet.examples'
import * as drawerExamples from '../../docs/pages/drawer.examples'
import * as paneHeaderExamples from '../../docs/pages/pane-header.examples'
import * as tableExamples from '../../docs/pages/table.examples'
import * as textFieldExamples from '../../docs/pages/text-field.examples'
import * as fixedTextFieldExamples from '../../docs/pages/fixed-text-field.examples'
import * as searchFieldExamples from '../../docs/pages/search-field.examples'
import * as fieldExamples from '../../docs/pages/field.examples'
import * as segmentedExamples from '../../docs/pages/segmented.examples'
import * as comboboxExamples from '../../docs/pages/combobox.examples'
import * as cascaderExamples from '../../docs/pages/cascader.examples'
import * as radioExamples from '../../docs/pages/radio.examples'
import * as switchExamples from '../../docs/pages/switch.examples'
import * as sliderExamples from '../../docs/pages/slider.examples'
import * as timeFieldExamples from '../../docs/pages/time-field.examples'
import * as iconButtonExamples from '../../docs/pages/icon-button.examples'
import * as toolbarButtonExamples from '../../docs/pages/toolbar-button.examples'
import * as tagExamples from '../../docs/pages/tag.examples'
import * as badgeExamples from '../../docs/pages/badge.examples'
import * as presenceExamples from '../../docs/pages/presence.examples'
import * as avatarExamples from '../../docs/pages/avatar.examples'
import * as statCardExamples from '../../docs/pages/stat-card.examples'
import * as chartsExamples from '../../docs/pages/charts.examples'
import * as columnChartExamples from '../../docs/pages/column-chart.examples'
import * as lineChartExamples from '../../docs/pages/line-chart.examples'
import * as comboChartExamples from '../../docs/pages/combo-chart.examples'
import * as donutChartExamples from '../../docs/pages/donut-chart.examples'
import * as barListExamples from '../../docs/pages/bar-list.examples'
import * as sparklineExamples from '../../docs/pages/sparkline.examples'
import * as progressRingExamples from '../../docs/pages/progress-ring.examples'
import * as chartFrameExamples from '../../docs/pages/chart-frame.examples'
import * as descriptionListExamples from '../../docs/pages/description-list.examples'
import * as timelineExamples from '../../docs/pages/timeline.examples'
import * as highlightExamples from '../../docs/pages/highlight.examples'
import * as kbdExamples from '../../docs/pages/kbd.examples'
import * as cardExamples from '../../docs/pages/card.examples'
import * as formGroupExamples from '../../docs/pages/form-group.examples'
import * as formPaneExamples from '../../docs/pages/form-pane.examples'
import * as dividerExamples from '../../docs/pages/divider.examples'
import * as separatorDotExamples from '../../docs/pages/separator-dot.examples'
import * as scrollAreaExamples from '../../docs/pages/scroll-area.examples'
import * as disclosureExamples from '../../docs/pages/disclosure.examples'
import * as recordDisclosureExamples from '../../docs/pages/record-disclosure.examples'
import * as listExamples from '../../docs/pages/list.examples'
import * as sidebarExamples from '../../docs/pages/sidebar.examples'
import * as tabsExamples from '../../docs/pages/tabs.examples'
import * as touchNavigationExamples from '../../docs/pages/touch-navigation.examples'
import * as touchSwipeRowExamples from '../../docs/pages/touch-swipe-row.examples'
import * as mediaButtonExamples from '../../docs/pages/media-button.examples'
import * as mediaViewerExamples from '../../docs/pages/media-viewer.examples'
import * as dockExamples from '../../docs/pages/dock.examples'
import * as skeletonExamples from '../../docs/pages/skeleton.examples'
import * as emptyStateExamples from '../../docs/pages/empty-state.examples'
import * as progressExamples from '../../docs/pages/progress.examples'
import * as toastExamples from '../../docs/pages/toast.examples'
import * as alertExamples from '../../docs/pages/alert.examples'
import * as chatMessageExamples from '../../docs/pages/chat-message.examples'
import * as chatReplyExamples from '../../docs/pages/chat-reply.examples'
import * as chatTimelineExamples from '../../docs/pages/chat-timeline.examples'
import * as chatSystemLineExamples from '../../docs/pages/chat-system-line.examples'
import * as composerExamples from '../../docs/pages/composer.examples'
import * as dropdownMenuExamples from '../../docs/pages/dropdown-menu.examples'
import * as growMenuExamples from '../../docs/pages/grow-menu.examples'
import * as popoverExamples from '../../docs/pages/popover.examples'
import * as commandPaletteExamples from '../../docs/pages/command-palette.examples'
import * as tooltipExamples from '../../docs/pages/tooltip.examples'
import * as filterExamples from '../../docs/pages/filter.examples'
import * as iconExamples from '../../docs/pages/icon.examples'
import * as aiMarkExamples from '../../docs/pages/ai-mark.examples'
import * as motionExamples from '../../docs/pages/motion.examples'
import { CardSection } from './CardSection'
import { ControlsSection } from './ControlsSection'
import { FieldSection } from './FieldSection'
import { KitSection } from './KitSection'
import { ListSection } from './ListSection'
import { MenuSection } from './MenuSection'
import { NavSection } from './NavSection'
import { StatSection } from './StatSection'
import { SurfaceSection } from './SurfaceSection'
import { TableSection } from './TableSection'
import { TagSection } from './TagSection'
import { TextSection } from './TextSection'
import { TokenSection } from './TokenSection'
import {
  AvatarDemo, BadgeDemo, ButtonDemo, CascaderDemo, CheckboxDemo, ComboboxDemo, DisclosureDemo, DividerDemo, DropdownMenuDemo, EmptyStateDemo,
  DialogDemo, FieldDemo, GrowMenuDemo, HighlightDemo, IconButtonDemo, IconDemo, KbdDemo, MotionDemo, PresenceDemo, RadioDemo, SearchFieldDemo,
  SegmentedDemo, SelectDemo, SkeletonDemo, SliderDemo, SwitchDemo, TextFieldDemo, ToastDemo, TooltipDemo, ButtonTokens, SelectTokens, DropdownMenuTokens, IconButtonTokens, IconVariableCompare, SearchFieldTokens, SegmentedTokens, TextFieldTokens,
} from './demos'

export type GalleryPage = {
  key: string
  group: string
  icon: IconName
  label: string
  /** 一句话：这个组件做什么、什么时候用 */
  summary: string
  /** 这一页覆盖的库导出（packages/ui/exports.json 里的名字） */
  components: string[]
  dos: string[]
  donts: string[]
  sections: (() => JSX.Element)[]
  /** 新文档页的源（docs/pages）：有它就按文档页渲染，sections 变成「更多」里的画廊专有节 */
  doc?: Doc
  /** 文档页示例函数（docs/pages/<key>.examples.tsx 的导出） */
  examples?: Record<string, () => JSX.Element>
}

/**
 * 分类（2026-11-23，与 codex 评审对齐）：分类是查找入口，不反过来决定源码怎么拆。
 * 基础、操作、输入与选择、展示、图表、布局与容器、列表与查询、导航、菜单、浮层、反馈。
 * 「总览」把旧的整页 section 全铺开，是库测试、截图与 UI 评分的基线，保留。
 */
export { GROUPS } from '../../docs/groups'

const OVERVIEW = [ControlsSection, NavSection, ListSection, SurfaceSection, FieldSection, KitSection, TagSection, MenuSection, CardSection, StatSection, TableSection, TextSection]

const page = (p: GalleryPage): GalleryPage => p.doc?.kind === 'component'
  ? { ...p, components: [...new Set([...p.components, ...p.doc.components])] }
  : p

export const PAGES: readonly GalleryPage[] = [
  page({ key: 'intro', group: '开始', icon: 'info', label: '介绍', summary: DOCS.intro!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS.intro }),
  page({ key: 'quick-start', group: '开始', icon: 'zap', label: '快速开始', summary: DOCS['quick-start']!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS['quick-start'] }),
  page({ key: 'changelog', group: '开始', icon: 'history', label: '更新日志', summary: DOCS.changelog!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS.changelog }),
  page({ key: 'ai', group: '开始', icon: 'sparkles', label: 'AI 接入', summary: DOCS.ai!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS.ai }),
  page({ key: 'i18n', group: '开始', icon: 'globe', label: '多语言', summary: DOCS.i18n!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS.i18n }),
  page({ key: 'typography', group: '开始', icon: 'file', label: '字阶与正文排版', summary: DOCS.typography!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS.typography }),
  page({ key: 'mobile', group: '开始', icon: 'file', label: '移动端设计规范', summary: DOCS.mobile!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS.mobile }),
  page({ key: 'overview', group: '开始', icon: 'dashboard', label: '总览', get summary() { return tx('全部组件铺在一页，是组件库的基线：库测试、截图与 UI 评分都开这一页。改组件先对照这里。', 'All components on one page for baseline tests, screenshots and UI reviews.', 'テスト・スクリーンショット・UI レビューで使うコンポーネント一覧です。', '所有元件的總覽，供基線測試、截圖與介面評審使用。') }, components: [], dos: [], donts: [], sections: OVERVIEW }),

  // 基础
  page({ key: 'tokens', group: '基础', icon: 'sun-moon', label: 'Token 与主题', summary: '颜色、尺寸、圆角、字阶、动效分三层：品牌层可换、语义层可覆盖、结构层锁定。顶栏切换品牌主题，看整套组件怎么跟着变。', components: ['token()', 'setTheme()'], dos: ['颜色只用语义 token（bg-background、text-muted-foreground）', '换品牌只改品牌层：primary*、brand*、ring', '覆盖语义层时浅深两套一起给，并过对比度'], donts: ['写死 hex 或用调色板类（bg-zinc-100）', '在 surface.ts 以外写 dark:', '为一个页面改圆角、字号或控件高'], sections: [TokenSection] }),
  page({ key: 'type', group: '基础', icon: 'quote', label: '排版', summary: '六档字阶（caption 到 metric），三档字重。数字一律等宽。', components: ['Text 字阶类'], dos: ['正文 13 body，次要信息 12 small，角标 11 caption', '按钮、表头、标签 500；标题 600', '数字用 tabular-nums'], donts: ['用字重表示选中（宽度会跳）', '用 700', '自定义字号（text-[15px]）'], sections: [TextSection] }),
  page({ key: 'icon', group: '基础', icon: 'star', label: '图标 Icon', summary: '线性图标，五档尺寸；颜色走 token。图标钮必须有名字。', components: ['Icon', 'ICONS'], dos: ['尺寸只用 12 / 14 / 16 / 18 / 20', '状态图标配状态色 token'], donts: ['用图标代替文字表达唯一含义', '图标染品牌色当装饰'], sections: [IconVariableCompare], doc: DOCS['icon'], examples: iconExamples }),
  page({ key: 'ai-mark', group: '基础', icon: 'ai', label: 'AI 图标 AiMark', summary: DOCS['ai-mark']!.summary, components: ['AiMark'], dos: ['只表示与 AI 有关的事'], donts: ['当普通加载图标用'], sections: [], doc: DOCS['ai-mark'], examples: aiMarkExamples }),
  page({ key: 'surface', group: '基础', icon: 'copy', label: '表面与层级', summary: '层级靠明度与投影：plane → tile → float → overlay。', components: ['FLOAT_CLASS', 'OVERLAY_CLASS', 'tileStyle()', 'floatStyle()'], dos: ['tile 放在 plane 上', '浮层（菜单、弹层）用 float 玻璃面', '内外圆角同心：外 14 − 内缩 6 = 行 8'], donts: ['tile 直接放在白底上', '浮层叠浮层'], sections: [SurfaceSection] }),
  page({ key: 'sizes', group: '基础', icon: 'columns', label: '尺寸与对齐', summary: '系统规则：同一行的按钮、图标钮、输入、选择框、搜索、分段同一档、同高同圆角。这一页跨组件对照，改任何一个控件的高度都先看这里。', components: [], dos: ['一行里只用一档尺寸', '≤ 28 高圆角 8，≥ 32 高圆角 10'], donts: ['一行里混用两档'], sections: [FieldSection] }),
  page({ key: 'motion', group: '基础', icon: 'zap', label: '动效', summary: '动效原语：Enter 进场、Presence 退场后卸载、Swap 换内容、PopLayer 退场容器；弹簧与时长在 MOTION / SPRING。', components: ['Enter', 'Presence', 'Swap', 'PopLayer', 'MOTION', 'SPRING', 'animateLayout'], dos: ['动画解释变化（从哪来、到哪去）', '菜单 150ms，卡片浮层 200ms', '键盘高亮瞬时，不加过渡'], donts: ['给焦点环加过渡', '减少动态效果时仍播放'], sections: [], doc: DOCS['motion'], examples: motionExamples }),

  // 操作
  page({ key: 'button', group: '操作', icon: 'zap', label: '按钮 Button', summary: '触发一个动作。七种外观、五档尺寸；按下沉陷，键盘聚焦有环。', components: ['Button'], dos: ['每个视图 1–2 个主按钮', '需要再输入的动作文案加「…」', '提交中用 loading，不要禁用后不给反馈'], donts: ['危险操作用主按钮', '同一行混用不同尺寸档'], sections: [ButtonTokens], doc: DOCS['button'], examples: buttonExamples }),
  page({ key: 'icon-button', group: '操作', icon: 'more', label: '图标钮 IconButton', summary: '只有图标的按钮；label 必填，是读屏名，不默认当悬停提示。', components: ['IconButton'], dos: ['label 写动作（「收起右侧面板」）', '切换类用 pressed 表示开着'], donts: ['用图标钮做主要操作（用 Button）'], sections: [IconButtonTokens], doc: DOCS['icon-button'], examples: iconButtonExamples }),
  page({ key: 'toolbar-button', group: '操作', icon: 'toolbox', label: '工具栏按钮 ToolbarButton', summary: '工具栏里的图标 + 文字按钮：可只留图标、有切换态、带快捷键提示。', components: ['ToolbarButton'], dos: ['一条工具栏同一档尺寸、一起切 display', '切换类用 pressed'], donts: ['当提交按钮用（用 Button）'], sections: [], doc: DOCS['toolbar-button'], examples: toolbarButtonExamples }),
  page({ key: 'command-palette', group: '操作', icon: 'search', label: '命令面板 CommandPalette', summary: '⌘K 的模态搜索 + 分组命令；入口 CommandTrigger 长得像搜索框。', components: ['CommandPalette', 'CommandTrigger'], dos: ['快捷键写进 items 显示'], donts: ['在面板里放表单'], sections: [], doc: DOCS['command-palette'], examples: commandPaletteExamples }),

  // 输入与选择
  page({ key: 'text-field', group: '输入与选择', icon: 'pencil', label: '输入框 TextField', summary: '单行与多行文本；出错红边 + 聚焦红环，禁用不进 Tab 序列。', components: ['TextField'], dos: ['配 Field 给标签与错误文字', '没有可见标签时给 accessibilityLabel'], donts: ['占位符代替标签', '只用颜色表示出错'], sections: [TextFieldTokens], doc: DOCS['text-field'], examples: textFieldExamples }),
  page({ key: 'fixed-text-field', group: '输入与选择', icon: 'pencil', label: '固定文字 FixedTextField', summary: DOCS['fixed-text-field'].summary, components: ['FixedTextField'], dos: [], donts: [], sections: [], doc: DOCS['fixed-text-field'], examples: fixedTextFieldExamples }),
  page({ key: 'search-field', group: '输入与选择', icon: 'search', label: '搜索框 SearchField', summary: '放大镜 + 输入 + 清除；回车提交。', components: ['SearchField'], dos: ['列表顶部的即时过滤', '服务端搜索用回车提交（onCommit）'], donts: ['在搜索框里放筛选条件（用筛选芯片）'], sections: [SearchFieldTokens], doc: DOCS['search-field'], examples: searchFieldExamples }),
  page({ key: 'field', group: '输入与选择', icon: 'clipboard-list', label: '表单字段 Field', summary: '标签、必填星号、说明、错误文字的统一容器；竖排与横排。', components: ['Field'], dos: ['错误文字写怎么改', '必填用星号，不写「（必填）」'], donts: ['把说明写进占位符'], sections: [], doc: DOCS['field'], examples: fieldExamples }),
  page({ key: 'segmented', group: '输入与选择', icon: 'columns', label: '分段 Segmented', summary: '在 2–5 个互斥值里选一个；受控 value + onChange。', components: ['Segmented'], dos: ['项数少且都要一眼看到', '可带计数（「待处理 3」）'], donts: ['超过 5 项（用选择框）', '当导航用'], sections: [SegmentedTokens], doc: DOCS['segmented'], examples: segmentedExamples }),
  page({ key: 'select', group: '输入与选择', icon: 'chevrons-up-down', label: '选择 Select', summary: '选择框 + 下拉列表，从固定选项里选一个值；上下双箭头表示选值。', components: ['SelectTrigger', 'SelectMenu'], dos: ['选项少于 10 个', '打开期间触发器保持打开外观'], donts: ['用下拉菜单（DropdownMenu）选值'], sections: [SelectTokens], doc: DOCS['select'], examples: selectExamples }),
  page({ key: 'combobox', group: '输入与选择', icon: 'search', label: '组合框 Combobox', summary: '可搜索的选择：选项多、可分组、可多选。', components: ['Combobox', 'SelectMenu'], dos: ['超过 10 项出搜索行', '长选项截断并悬停看全文'], donts: ['选项少时也出搜索行'], sections: [], doc: DOCS['combobox'], examples: comboboxExamples }),
  page({ key: 'cascader', group: '输入与选择', icon: 'chevron-right', label: '级联 Cascader', summary: '树形数据逐级下钻，只能选叶子；可搜索整条路径。', components: ['Cascader'], dos: ['层级 ≤ 3', '选中后显示完整路径'], donts: ['平铺的选项用级联'], sections: [], doc: DOCS['cascader'], examples: cascaderExamples }),
  page({ key: 'checkbox', group: '输入与选择', icon: 'check-check', label: '勾选 Checkbox', summary: '多选与开关式确认；支持半选。回调统一 onChange(checked)。', components: ['CheckBox', 'CheckRow', 'CheckMark'], dos: ['父项部分选中时用半选', '要确认才生效的设置用勾选'], donts: ['立即生效的设置用勾选（用开关）'], sections: [], doc: DOCS['checkbox'], examples: checkboxExamples }),
  page({ key: 'choice-chip', group: '输入与选择', icon: 'check', label: '选择芯片 ChoiceChip', summary: '一组可多选的短选项：读作 checkbox，选中用淡底和勾，按下只变底色。', components: ['ChoiceChip'], dos: ['反馈原因、兴趣标签这类可多选的短选项'], donts: ['当筛选条件用（用 FilterChip）', '一组只能选一个'], sections: [], doc: DOCS['choice-chip'], examples: choiceChipExamples }),
  page({ key: 'radio', group: '输入与选择', icon: 'circle-dot', label: '单选 Radio', summary: '在几个互斥项里选一个，项需要说明时用整行。', components: ['RadioGroup', 'RadioRow', 'RadioMark'], dos: ['放在 RadioGroup 里（方向键在组内走）', '「是 / 否」用横排'], donts: ['只有一个选项', '直接引 nsh/base 的 RadioGroup'], sections: [], doc: DOCS['radio'], examples: radioExamples }),
  page({ key: 'switch', group: '输入与选择', icon: 'circle-dot', label: '开关 Switch', summary: '立即生效的二选一设置。', components: ['Switch'], dos: ['切换后立刻生效'], donts: ['需要点保存才生效的表单项'], sections: [], doc: DOCS['switch'], examples: switchExamples }),
  page({ key: 'slider', group: '输入与选择', icon: 'minus', label: '滑条 Slider', summary: '连续数值：音量、播放进度。', components: ['Slider'], dos: ['seek 类用 onChangeEnd'], donts: ['要精确输入的数值（用输入框）'], sections: [], doc: DOCS['slider'], examples: sliderExamples }),
  page({ key: 'time-field', group: '输入与选择', icon: 'history', label: '时间输入 TimeField', summary: DOCS['time-field'].summary, components: ['TimeField'], dos: [], donts: [], sections: [], doc: DOCS['time-field'], examples: timeFieldExamples }),

  // 展示
  page({ key: 'tag', group: '展示', icon: 'clipboard-check', label: '标签 Tag', summary: '状态与标记：dot / text / soft 三种长相、七种色调；可点、可选、可删。', components: ['Tag'], dos: ['状态用 dot，标记用 text，强调用 soft', '可选标签选中时打勾'], donts: ['用颜色作为唯一区分'], sections: [], doc: DOCS['tag'], examples: tagExamples }),
  page({ key: 'badge', group: '展示', icon: 'bell', label: '徽标 Badge', summary: '未读计数。', components: ['Badge', 'formatBadge'], dos: ['0 不显示，超过 99 显示 99+'], donts: ['放非数字内容'], sections: [], doc: DOCS['badge'], examples: badgeExamples }),
  page({ key: 'presence', group: '展示', icon: 'circle-dot', label: '在线状态', summary: '坐席状态：圆点与胶囊。', components: ['PresenceDot', 'Pill'], dos: ['颜色之外圆点形状也区分（离线是空心）'], donts: ['用来表示业务状态（用 Tag）'], sections: [], doc: DOCS['presence'], examples: presenceExamples }),
  page({ key: 'separator-dot', group: '展示', icon: 'minus', label: '分隔圆点 SeparatedText', summary: '几段文字连成一行，段间画分隔圆点；纯文字用 joinText。', components: ['SeparatedText', 'SeparatorDot'], dos: ['元信息行用 SeparatedText'], donts: ['用中点字符拼分隔'], sections: [], doc: DOCS['separator-dot'], examples: separatorDotExamples }),
  page({ key: 'avatar', group: '展示', icon: 'user', label: '头像 Avatar', summary: '人：按名字取色的字头像，人形兜底，右下角叠状态。', components: ['Avatar'], dos: ['自己用 self 区分'], donts: ['放 logo 或图标'], sections: [], doc: DOCS['avatar'], examples: avatarExamples }),
  page({ key: 'inline-action', group: '展示', icon: 'external-link', label: '行内动作 InlineAction', summary: DOCS['inline-action']!.summary, components: ['InlineAction', 'InlineLink', 'LinkedText'], dos: ['一句话里的一段可点（工单号、可回拨号码）', '文字样式交给调用处'], donts: ['当普通按钮用（用 Button）', '整行可点（用 ListRow）'], sections: [], doc: DOCS['inline-action'], examples: InlineActionExamples }),
  page({ key: 'media-button', group: '展示', icon: 'image', label: '媒体按钮 MediaButton', summary: '图片与视频的可点表面：按下 80% 不缩放，焦点环画在图里，选中有描边。', components: ['MediaButton'], dos: ['label 写文件名', '缩略图条给 selected'], donts: ['在 overlay 里放可点控件', '给媒体加按下缩放'], sections: [], doc: DOCS['media-button'], examples: mediaButtonExamples }),
  page({ key: 'media-viewer', group: '展示', icon: 'image', label: '媒体查看器 MediaViewer', summary: DOCS['media-viewer']!.summary, components: ['MediaViewer'], dos: [], donts: [], sections: [], doc: DOCS['media-viewer'], examples: mediaViewerExamples }),
  page({ key: 'stat-card', group: '展示', icon: 'trending-up', label: '指标卡 StatCard', summary: '看板指标：标题、数值、环比、附加指标；可点可选中。一行统计数字用 StatStrip。', components: ['StatCard', 'StatStrip'], dos: ['放在 plane 上', '环比的好坏由指标方向决定（tone）'], donts: ['在白底上直接放'], sections: [], doc: DOCS['stat-card'], examples: statCardExamples }),
  page({ key: 'description-list', group: '展示', icon: 'clipboard-list', label: '描述列表 DescriptionList', summary: '只读的 label / value 行：定宽标签、可折行的值、复制钮、空值占位。', components: ['DescriptionList', 'DescriptionItem', 'CopyButton', 'RevealableValue'], dos: ['右栏、详情、预览里的只读字段用它排'], donts: ['当表单用（可编辑的用 Field）'], sections: [], doc: DOCS['description-list'], examples: descriptionListExamples }),
  page({ key: 'timeline', group: '展示', icon: 'history', label: '时间轴 Timeline', summary: '按时间排的节点：圆点、连线、当前节点；正文由调用方给。', components: ['Timeline'], dos: ['正文首行用 text-small，和圆点对齐'], donts: ['当步骤条用'], sections: [], doc: DOCS['timeline'], examples: timelineExamples }),
  page({ key: 'highlight', group: '展示', icon: 'search', label: '高亮 Highlight', summary: '搜索结果里命中的关键字加粗。', components: ['Highlight'], dos: ['只高亮用户输入的关键字'], donts: ['用来强调普通文案'], sections: [], doc: DOCS['highlight'], examples: highlightExamples }),
  page({ key: 'kbd', group: '展示', icon: 'monitor', label: '键帽 Kbd', summary: '快捷键的显示。', components: ['Kbd'], dos: ['用 macOS 符号（⌘ ⇧ ⌥）'], donts: ['把快捷键拼进按钮文字'], sections: [], doc: DOCS['kbd'], examples: kbdExamples }),

  // 图表
  page({ key: 'charts', group: '图表', icon: 'trending-up', label: '图表总览', summary: DOCS['charts']!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS['charts'], examples: chartsExamples }),
  page({ key: 'column-chart', group: '图表', icon: 'kanban', label: '柱图 ColumnChart', summary: DOCS['column-chart']!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS['column-chart'], examples: columnChartExamples }),
  page({ key: 'line-chart', group: '图表', icon: 'trending-up', label: '折线图 LineChart', summary: DOCS['line-chart']!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS['line-chart'], examples: lineChartExamples }),
  page({ key: 'combo-chart', group: '图表', icon: 'dashboard', label: '组合图 ComboChart', summary: DOCS['combo-chart']!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS['combo-chart'], examples: comboChartExamples }),
  page({ key: 'donut-chart', group: '图表', icon: 'circle-dot', label: '环形图 DonutChart', summary: DOCS['donut-chart']!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS['donut-chart'], examples: donutChartExamples }),
  page({ key: 'bar-list', group: '图表', icon: 'clipboard-list', label: '横条 BarList', summary: DOCS['bar-list']!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS['bar-list'], examples: barListExamples }),
  page({ key: 'sparkline', group: '图表', icon: 'trending-up', label: '迷你趋势线 Sparkline', summary: DOCS['sparkline']!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS['sparkline'], examples: sparklineExamples }),
  page({ key: 'progress-ring', group: '图表', icon: 'clock', label: '进度环 ProgressRing', summary: DOCS['progress-ring']!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS['progress-ring'], examples: progressRingExamples }),
  page({ key: 'chart-frame', group: '图表', icon: 'loader', label: '图表状态 ChartFrame', summary: DOCS['chart-frame']!.summary, components: [], dos: [], donts: [], sections: [], doc: DOCS['chart-frame'], examples: chartFrameExamples }),

  // 布局与容器
  page({ key: 'card', group: '布局与容器', icon: 'copy', label: '卡片 Card', summary: '一块内容装在一个圆角框里；区块标题 SectionHeader 可在卡片外用。', components: ['Card', 'SectionHeader'], dos: ['tile 卡放 plane 上'], donts: ['手写 rounded-* bg-card border'], sections: [], doc: DOCS['card'], examples: cardExamples }),
  page({ key: 'form-group', group: '布局与容器', icon: 'sliders-horizontal', label: '分组设置 FormGroup', summary: '设置页的分组卡与一行一项的设置行。', components: ['FormGroup', 'FormRow'], dos: ['一组只放同一件事'], donts: ['卡里再套卡'], sections: [], doc: DOCS['form-group'], examples: formGroupExamples }),
  page({ key: 'form-pane', group: '布局与容器', icon: 'clipboard-list', label: '表单版面 FormPane', summary: DOCS['form-pane']!.summary, components: ['FormPane'], dos: [], donts: [], sections: [], doc: DOCS['form-pane'], examples: formPaneExamples }),
  page({ key: 'pane-header', group: '布局与容器', icon: 'columns', label: '栏头 PaneHeader', summary: '一栏或一块面板顶上的标题行：48 高、16 内边、1pt 线。', components: ['PaneHeader'], dos: ['布局里的栏用 pane，浮层与抽屉用 panel'], donts: ['自己写 h-12 px-[13px] 的标题行'], sections: [], doc: DOCS['pane-header'], examples: paneHeaderExamples }),
  page({ key: 'divider', group: '布局与容器', icon: 'minus', label: '分隔线 Divider', summary: '同一块里的分组；块与块之间用留白。', components: ['Divider'], dos: ['横竖两种'], donts: ['每行之间都画线'], sections: [], doc: DOCS['divider'], examples: dividerExamples }),
  page({ key: 'dock', group: '布局与容器', icon: 'columns', label: '面板组 Dock', summary: DOCS['dock']!.summary, components: ['Dock', 'DockTabs', 'DockIconTab', 'DockDragPreview', 'DockDropIndicator'], dos: [], donts: [], sections: [], doc: DOCS['dock'], examples: dockExamples }),
  page({ key: 'scroll-area', group: '布局与容器', icon: 'arrow-down', label: '滚动区 ScrollArea', summary: DOCS['scroll-area']!.summary, components: ['ScrollArea', 'scrollbarTheme'], dos: ['定高列表、弹层正文用 fade'], donts: ['整页滚动加渐隐'], sections: [], doc: DOCS['scroll-area'], examples: scrollAreaExamples }),
  page({ key: 'disclosure', group: '布局与容器', icon: 'chevron-down', label: '展开收起 Disclosure', summary: '可收起的分组标题与整行。', components: ['Disclosure', 'DisclosureRow'], dos: ['默认展开最常用的一组'], donts: ['把唯一的内容收起来'], sections: [], doc: DOCS['disclosure'], examples: disclosureExamples }),
  page({ key: 'record-disclosure', group: '布局与容器', icon: 'history', label: '记录条 RecordDisclosure', summary: DOCS['record-disclosure']!.summary, components: ['RecordDisclosure'], dos: ['一次只展开一条'], donts: ['再套一层卡片'], sections: [], doc: DOCS['record-disclosure'], examples: recordDisclosureExamples }),

  // 列表与查询
  page({ key: 'list', group: '列表与查询', icon: 'sidebar-left', label: '列表 List', summary: '列表行、行尾操作行、内缩容器。', components: ['ListRow', 'ListBox', 'ListActionRow', 'ChoiceList'], dos: ['长标题截断并悬停看全文'], donts: ['行内放多个主按钮', '悬停改高度'], sections: [], doc: DOCS['list'], examples: listExamples }),
  page({ key: 'filter', group: '列表与查询', icon: 'filter', label: '筛选栏与条件 FilterBar / FilterChip', summary: DOCS.filter!.summary, components: ['FilterBar', 'FilterChip', 'KeywordSearch', 'MultiEditor', 'TreeEditor', 'RangeEditor', 'DateRangeEditor'], dos: ['按编辑器的提交时机更新结果', '长值截断并悬停看全文'], donts: ['把筛选做成表单 + 查询按钮'], sections: [], doc: DOCS['filter'], examples: filterExamples }),
  page({ key: 'table', group: '列表与查询', icon: 'columns', label: '查询表格 QueryTable', summary: DOCS.table!.summary, components: ['QueryTable', 'Pager', 'ColumnSettingsButton', 'RowActionsCell', 'SelectionBar'], dos: ['数字列右对齐、等宽', '「操作」列常驻，加载与空结果时表头不跳', '空结果给「清空筛选」'], donts: ['加载时整表闪白'], sections: [TableSection], doc: DOCS['table'], examples: tableExamples }),

  // 导航
  page({ key: 'sidebar', group: '导航', icon: 'sidebar-left', label: '侧栏 Sidebar', summary: '应用主导航：分组、当前项、收起成图标栏、底部账号入口。', components: ['Sidebar', 'SidebarGroup', 'SidebarItem', 'SidebarAccount'], dos: ['当前项用实底 + 品牌字色', '收起后每项有提示'], donts: ['当前项加粗'], sections: [], doc: DOCS['sidebar'], examples: sidebarExamples }),
  page({ key: 'call-panel-header', group: '展示', icon: 'phone', label: '软电话来电与拨号表头 CallPanelHeader', summary: DOCS['call-panel-header']!.summary, components: ['CallPanelHeader'], dos: [], donts: [], sections: [], doc: DOCS['call-panel-header'], examples: callPanelHeaderExamples }),
  page({ key: 'tabs', group: '导航', icon: 'columns', label: '页签 Tabs', summary: DOCS['tabs']!.summary, components: ['Tabs', 'TabPanel'], dos: ['一个区域只有一排', '二级视图放进内容区首行'], donts: ['两排页签叠在一起', '横向滚动'], sections: [], doc: DOCS['tabs'], examples: tabsExamples }),
  page({ key: 'touch-navigation', group: '导航', icon: 'columns', label: '标题栏与底部导航', summary: DOCS['touch-navigation']!.summary, components: ['TouchNavigationBar', 'TouchTabBar'], dos: [], donts: [], sections: [], doc: DOCS['touch-navigation'], examples: touchNavigationExamples }),
  page({ key: 'touch-swipe-row', group: '列表与查询', icon: 'columns', label: '左滑行 SwipeRow', summary: DOCS['touch-swipe-row']!.summary, components: ['SwipeRow', 'closeSwipeRows'], dos: [], donts: [], sections: [], doc: DOCS['touch-swipe-row'], examples: touchSwipeRowExamples }),
  page({ key: 'sidebar-status-entry', group: '导航', icon: 'headset', label: '侧栏状态入口 SidebarStatusEntry', summary: DOCS['sidebar-status-entry']!.summary, components: ['SidebarStatusEntry'], dos: ['外观同导航项，平铺不画卡', '状态点给读屏名'], donts: ['行里嵌套可点控件（用 action）'], sections: [], doc: DOCS['sidebar-status-entry'], examples: SidebarStatusEntryExamples }),

  // 菜单
  page({ key: 'dropdown-menu', group: '菜单', icon: 'more', label: '下拉菜单 DropdownMenu', summary: DOCS['dropdown-menu']!.summary, components: ['DropdownMenu', 'MenuContent', 'LongPressMenu', 'ContextMenuHost'], dos: ['危险项标红放最后', '组标题显式写 heading'], donts: ['用来选值（用 Select）'], sections: [DropdownMenuTokens], doc: DOCS['dropdown-menu'], examples: dropdownMenuExamples }),
  page({ key: 'grow-menu', group: '菜单', icon: 'user', label: '账号菜单 GrowMenu', summary: DOCS['grow-menu']!.summary, components: ['GrowMenu', 'GrowMenuFooter', 'GrowMenuTrigger', 'MenuMark'], dos: ['关闭后焦点回到入口（returnFocus）'], donts: ['用于普通下拉'], sections: [], doc: DOCS['grow-menu'], examples: growMenuExamples }),

  // 浮层
  page({ key: 'popover', group: '浮层', icon: 'info', label: '浮层 Popover', summary: '触发器或选区旁的浮层、窗口停靠面板。', components: ['Popover', 'HoverPreview', 'FloatingLayer'], dos: ['一列可选的行用 surface="menu"', '触发器把 ref 交给 viewRef，关闭后焦点回去'], donts: ['直接用 nsh/base 的 Popover 拼外观', '浮层里再开浮层'], sections: [], doc: DOCS['popover'], examples: popoverExamples }),
  page({ key: 'dialog', group: '浮层', icon: 'insert', label: '对话框 Dialog', summary: '要用户做决定（确认型 alertdialog）或填一段表单（表单型）时打断当前操作。标题、说明、可滚动正文、底部按钮行。', components: ['Dialog', 'DialogPanel'], dos: ['确认型用 role="alertdialog"、宽 sm', '提交中 dismissible={false}，Esc 与遮罩不关', '「确认」点不了的原因写在 footerHint'], donts: ['只告知结果（用 toast）', '对话框里再开对话框', '系统级确认能满足时自绘（用 AlertDialog.show）'], sections: [], doc: DOCS['dialog'], examples: dialogExamples }),
  page({ key: 'drawer', group: '浮层', icon: 'sidebar-right', label: '抽屉 Drawer', summary: '浮在页面右侧的详情面：不压暗、不改页面宽度，多级时覆盖加返回。', components: ['Drawer', 'DrawerHeader'], dos: ['多级时整栈同宽'], donts: ['加遮罩压暗页面'], sections: [], doc: DOCS['drawer'], examples: drawerExamples }),
  page({ key: 'touch-sheet', group: '浮层', icon: 'chevron-up', label: '底部面板 TouchSheet', summary: DOCS['touch-sheet'].summary, components: ['TouchSheet', 'TouchSearchField', 'TouchTrigger'], dos: [], donts: [], sections: [], doc: DOCS['touch-sheet'], examples: touchSheetExamples }),

  // 反馈
  page({ key: 'toast', group: '反馈', icon: 'bell', label: '通知 Toast', summary: '操作结果与错误；不打断操作，错误可重试。', components: ['toast', 'ToastHost'], dos: ['错误给重试动作', '同类请求错误用 key 去重'], donts: ['用来要用户做决定（用对话框）'], sections: [], doc: DOCS['toast'], examples: toastExamples }),
  page({ key: 'alert', group: '反馈', icon: 'warning', label: '提示条 Alert', summary: '内容流里一直在的状态说明：失败、被截断、未匹配、冲突；可带操作、可关闭。', components: ['Alert'], dos: ['按严重程度选语气，失败才用 destructive', '失败给重试动作'], donts: ['几秒就该消失的结果（用 toast）', '要用户做决定（用对话框）'], sections: [], doc: DOCS['alert'], examples: alertExamples }),
  page({ key: 'tooltip', group: '反馈', icon: 'info', label: '提示 Tooltip', summary: '悬停或键盘聚焦时的说明；长文字自己折行，快捷键在右侧。', components: ['textTooltip()', 'HelpTip'], dos: ['截断的用户数据给全文提示'], donts: ['放操作或链接'], sections: [], doc: DOCS['tooltip'], examples: tooltipExamples }),
  page({ key: 'skeleton', group: '反馈', icon: 'loader', label: '骨架 Skeleton', summary: '首屏加载的占位，形状和真实内容一致。', components: ['Skeleton'], dos: ['行高、列宽与真实内容相同'], donts: ['翻页时整块换成骨架'], sections: [], doc: DOCS['skeleton'], examples: skeletonExamples }),
  page({ key: 'progress', group: '反馈', icon: 'loader', label: '进度条 Progress', summary: '任务完成进度与只读数值占比。', components: ['Progress', 'RatioBar'], dos: ['旁边用文字写清做到第几项'], donts: ['一两秒就完成的请求'], sections: [], doc: DOCS['progress'], examples: progressExamples }),
  page({ key: 'empty-state', group: '反馈', icon: 'clipboard-list', label: '空态 EmptyState', summary: '为什么空、接下来能做什么。', components: ['EmptyState', 'RetryRow'], dos: ['有筛选时给「清空筛选」'], donts: ['只写「暂无数据」'], sections: [], doc: DOCS['empty-state'], examples: emptyStateExamples }),

  page({ key: 'chat-message', group: '聊天', icon: 'chat', label: '聊天消息', summary: DOCS['chat-message']!.summary, components: ['ChatMessage', 'ChatBubble', 'ChatDeliveryIndicator', 'ChatCollapsibleMessage'], dos: ['分组由应用算，传 first'], donts: ['给历史消息播入场'], sections: [], doc: DOCS['chat-message'], examples: chatMessageExamples }),
  page({ key: 'chat-reply', group: '聊天', icon: 'reply', label: '回复引用', summary: DOCS['chat-reply']!.summary, components: ['ChatReplyReference'], dos: ['摘要用纯文本'], donts: ['原消息不可回看时仍可点'], sections: [], doc: DOCS['chat-reply'], examples: chatReplyExamples }),
  page({ key: 'chat-system-line', group: '聊天', icon: 'info', label: '居中系统行', summary: DOCS['chat-system-line']!.summary, components: ['ChatSystemLine'], dos: ['定位、命中传 highlighted'], donts: ['行里自己叠底色'], sections: [], doc: DOCS['chat-system-line'], examples: chatSystemLineExamples }),
  page({ key: 'chat-timeline', group: '聊天', icon: 'history', label: '消息时间线', summary: DOCS['chat-timeline']!.summary, components: ['ChatDatePill', 'ChatSystemPill', 'ChatUnreadDivider', 'ChatJumpToLatestButton', 'ChatTimelineSkeleton'], dos: ['未读分界在打开时拍快照'], donts: ['读者在看历史时自动滚到底'], sections: [], doc: DOCS['chat-timeline'], examples: chatTimelineExamples }),
  page({ key: 'composer', group: '聊天', icon: 'pencil', label: '消息输入区', summary: DOCS['composer']!.summary, components: ['ComposerFrame'], dos: ['保留草稿并校验发送条件'], donts: ['只靠禁用外观拦住发送'], sections: [], doc: DOCS['composer'], examples: composerExamples }),
]

export const DESKTOP_PAGES = PAGES.filter((page) => !(page.doc?.kind === 'component' && page.doc.device === 'touch'))
