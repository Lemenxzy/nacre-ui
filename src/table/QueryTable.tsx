import { Text, View, announce, cleanup, colorScheme, computed, effect, inputModality, platform, signal, token, untracked } from 'nsh'
import { CellRoom, fitsLines, safeTextWidth } from './cellRoom'
import { createColumnResize } from './columnResize'
import { Button } from '../Button'
import { followRow } from '../followRow'
import { FOCUS_OUTLINE_INSET, IconSwap, POINTER } from '../motion'
import { LOOP_STYLE, TRANSITION } from '../motionTokens'
import { IconButton } from '../IconButton'
import type { JSX, ViewRef } from 'nsh'
import { DataTable } from 'nsh/base'
import type { DataTableColumn, DataTableContextMenu, DataTablePress, DataTableRef, DataTableSelection } from 'nsh/base'
import { EmptyState } from '../EmptyState'
import { HelpTip } from '../HelpTip'
import { CheckBox } from '../Checkbox'
import { ChoiceOnTint } from '../choiceStates'
import { useCovered } from '../menu'
import type { MenuPoint } from '../menu'
import { PressAreaContext, createPressArea } from '../pressArea'
import { Progress } from '../Progress'
import { useOverlayWindow } from '../overlayWindow'
import { Skeleton, delayed } from '../Skeleton'
import { WindowFocusContext, useActive, useWindowKeymap } from '../Activity'
import { joinText, uiText } from '../../text'
import { Pager } from './Pager'
import type { PagerProps } from './Pager'
import { FooterLine } from './FooterLine'
import { LoadMoreBar } from './LoadMoreBar'
import type { LoadMoreProps } from './LoadMoreBar'
import { FOOTER_HEIGHT, FOOTER_ROW } from './FooterStatus'
import { openedMenu, shareKeyboard } from './keyboard'
import type { TableKeyboard } from './keyboard'
import { RowActionsCell, SelectionBar, actionsWidth, splitActions } from './RowActions'
import { hasDangerAction } from '../dangerAction'
import { createRowLinks, keyOf, originOf } from './rowIdentity'
import { rowInUse } from './rowRuns'
import { sameRecord, stepRow } from './rowSteps'
import type { RowStep } from './rowSteps'
import { createTableState } from './state'
import type { QueryTableState } from './state'
import type { ActionsOverflow, RowAction } from './RowActions'
import { drawnWidth, realGlyphs } from '../dropdownFit'
import { textTooltip } from '../HelpTip'
import { ClippedText } from '../ClippedText'
import { drawnWhole, fullText } from '../fullText'
import { TEXT_SIZE, TOUCH } from '../textSize'
import { tabArrival, watchTab } from '../focusGroup'
import { focusedField } from '../focusMemory'
import { keyboardTaken } from '../keyboardHolder'

export type QueryColumn<Row> = {
  /** 列的标识，同一张表里不重；不给 render 时也是取哪个字段来显示 */
  key: string
  /** 表头文字 */
  title: string
  /** 列宽；不给时按 autoFit 量，或用 120 */
  width?: number
  /** 列最窄多少，默认 60 */
  minWidth?: number
  /** 列最宽多少，内容再长就截断 */
  maxWidth?: number
  /** 没给 width 时按内容定宽：量本列最宽的文字与表头，夹在 minWidth / maxWidth 之间；换页后只增不减 */
  autoFit?: boolean
  /** autoFit 量哪段文字：自带 render 的列给格里最长的那一行字；不给取行上与 key 同名的字段 */
  fitText?: (row: Row) => string
  /** autoFit 时文字以外的固定占宽：格里的头像、图标连同它们与文字的间距 */
  fitPadding?: number
  /** autoFit 的列自带 render 时格里文字的字阶；不给按表格自己的（compact 是 small，其余 body） */
  fitSize?: 'small' | 'body'
  /** 超出列宽时最多几行再省略（默认 1）；表格只有一种行高，按最多行的列放到 48（两行）/ 64（三行） */
  lines?: 1 | 2 | 3
  /** 表头标题后的 ⓘ 说明（口径、统计区间） */
  help?: string
  /** 右对齐 + tabular */
  numeric?: boolean
  /** 默认文字的轻重：不给时首个数据列是 500 字重的前景色（这一行的名字），其余列退一档 text-secondary；`muted` 再退一档（时间、编号这类次要列）。自带 render 的列不受影响 */
  emphasis?: 'primary' | 'secondary' | 'muted'
  /** @deprecated 用 emphasis（同样的取值）；两者都给时以 emphasis 为准 */
  tone?: 'primary' | 'secondary' | 'muted'
  /** 能按这一列排序：表头变成按钮，按一下报给 onSortChange */
  sortable?: boolean
  /** 横向滚动时固定在左边（true、'left'）或右边（'right'） */
  fixed?: boolean | 'left' | 'right'
  /** 不可拖动（列设置里也不可隐藏，由调用方处理） */
  locked?: boolean
  /** 自己画格子的内容（标签、头像、两行文字）；不给时显示行上同名字段的文字 */
  render?: (row: Row, index: number) => JSX.Element
}

/** 当前按哪一列、哪个方向排 */
export type QuerySort = { key: string; direction: 'ascending' | 'descending' }

export type QueryTableProps<Row> = {
  /** 列定义，按顺序从左到右 */
  columns: QueryColumn<Row>[]
  /** 这一页的行。换成新数组时勾选清空；只在后面追加时不清 */
  rows: Row[]
  /**
   * 一条记录的标识：后台刷新换了新的行对象时，凭它认出还是同一条，当前行跟着它走，执行中的操作不会被再点一次，开着的确认也接着用。
   * 不给时用行的 id 字段；也没有 id 就按对象认，刷新后就没有当前行了。同一张表会换着放不同种类的记录时，标识里要带上种类，免得两种记录的 id 碰上。
   * 只在这张表还挂着时认得出：表格卸载后重新加载的数据算新的记录
   */
  rowKey?: (row: Row) => string | number
  /** 当前行、勾选、滚动位置（createTableState()）。放在表格外面，切走再回来不丢；不给时表格自己记 */
  state?: QueryTableState
  /** 正在加载。没有行时出骨架；有行时旧结果原样留着，提示写在底栏，没有底栏的写在表头下沿。这段时间点击、勾选、排序都不响应 */
  loading?: boolean
  /**
   * 这次加载的是另一份结果（换了分段、筛选、翻页、排序），旧行不再有看的意义：加载一开始行区就盖上骨架，
   * 新行换完再淡出。不给（或原页重查）时旧结果原样留着，看得见、滚得动
   */
  replacing?: boolean
  /** default 表头 36 / 行 44；compact 32 / 32。`'dense'` 是 compact 的旧名（已弃用，改用 compact），仍可用、效果相同 */
  density?: 'default' | 'compact' | 'dense'
  /**
   * ↑↓ 选行、⏎ 打开什么时候生效：`focus`（默认）只在焦点在表格里时，不抢页面上别的控件的方向键；
   * `page` 整页都归表格（记录页：表格是页面的主体，进页就能 ↑↓）。整页键盘模型第二期接上区域后，`page` 改为「表格所在区域有焦点」
   */
  arrowKeys?: 'focus' | 'page'
  /** 竖向滚动条，默认显示；所在分栏做宽度动画时关掉，免得它跟着表格右缘横扫过去 */
  verticalScrollbar?: boolean
  /** 现在按哪一列排；null 是没排序 */
  sort?: QuerySort | null
  /** 按下可排序的表头时调：没排 → 升序 → 降序 → 没排（null）。取数和换 sort 由调用方做 */
  onSortChange?: (sort: QuerySort | null) => void
  /** 拖动表头换了列的顺序，给出全部列键的新顺序；不给时顺序不保存 */
  onColumnMove?: (order: string[]) => void
  /** 给了就能拖列右缘调宽（拖动中每步回调，松手不重复，双击适应内容也回调）；列宽由调用方存、再经 columns[].width 传回（受控） */
  onColumnResize?: (key: string, width: number) => void
  /** 单击或回车打开一行（⌘ / ⇧ 点多选时只改选择；openOnPress=false 时单击只选中，双击或回车打开）；详情并排开着时换行即换详情 */
  onOpen?: (row: Row, index: number) => void
  /** 为 false 时单击只选中、不打开，双击或回车才打开；默认 true */
  openOnPress?: boolean
  /** 打开详情的那一行：整行淡底常亮，和键盘当前行、勾选分开；非空时 ↑↓ 换行也换详情 */
  opened?: number | null
  /** 「操作」列，固定在最右 */
  rowActions?: (row: Row, index: number) => RowAction[]
  /**
   * 读屏怎么称呼一行（「T001」「林嘉怡」）：每行的操作都带上它，听得出是哪一行的「详情」。
   * 不给时用首个数据列显示的文字；那一列是自绘的、又没给 `fitText`，就用行号
   */
  rowLabel?: (row: Row, index: number) => string
  /** 直接显示几个操作，其余收进「…」；只多出一个时怎么放看 actionsOverflow。默认 3 */
  inlineActions?: number
  /**
   * 只多出一个操作时怎么放：absorb 也直接显示；strict 照样收进「…」。各行操作个数不同、又要行尾一致时用 strict
   * @default 'absorb'
   */
  actionsOverflow?: ActionsOverflow
  /**
   * 行内展开的那一行（受控）与它下方的内容：内容铺满表格可视宽、不随列横向滚动，高度取整到行高的倍数，多出来的平分到上下。
   * 只在 `sizing="content"` 时生效（表内不竖向滚动）；开合由调用方接在行操作或 onOpen 上
   */
  expanded?: number | null
  /** 展开行下面的内容，见 expanded */
  renderExpanded?: (row: Row, index: number) => JSX.Element
  /**
   * 表尾合计行：排在最后一行数据之后，按列键给内容（字符串按列的对齐排成 500 字重；不给的列留空）。
   * 列与表体对齐、随表横向滚动；不可选、不进勾选与行操作，悬停不变色。没有数据时不画
   */
  footer?: (key: string) => JSX.Element | string | undefined
  /** 给了就有勾选列与底部批量条 */
  selection?: { actions: (rows: Row[]) => RowAction[]; canSelect?: (row: Row) => boolean }
  /** 右键一行：这一行先成为当前行，再调它；菜单由调用方用 openContextMenu 开 */
  onRowContextMenu?: (row: Row, index: number, at: MenuPoint) => void
  /** 右键数据列的表头（可排序与否都报；勾选列、操作列不报） */
  onHeaderContextMenu?: (key: string, at: MenuPoint) => void
  /**
   * 表头行最右端的附件，一颗图标钮宽（列设置钮 `ColumnSettingsButton variant="icon"`）：叠在表头右端、不占列宽，横向滚动时不动。
   * 末列的表头给它让出位置，末列是数字时数字一起让，仍和表头右对齐
   */
  headerAccessory?: () => JSX.Element
  /** 分页底栏，属性同 Pager；不给就没有分页 */
  pager?: PagerProps
  /**
   * 滚动追加（不与 pager 同用）：滚到离最后一行 threshold 行以内、或键盘当前行 / 打开的行走到那里时调 onLoadMore；
   * 底栏写「200 / 450」，加载完写「共 450 条」。追加中不进加载态，追加的行接在后面，勾选与当前行不清
   */
  loadMore?: LoadMoreProps
  /** 换了它表格回到第一行、清掉当前行（换了筛选、排序的另一份结果）；不给时跟着 pager.page 走 */
  resetKey?: string | number
  /** 整个换掉空态；一般不用，给 emptyTitle / emptyDescription 就够 */
  empty?: JSX.Element
  /** 本来没有数据时的空态标题（「没有委托订单」），默认「暂无数据」 */
  emptyTitle?: string
  /** 本来没有数据时标题下的一句说明 */
  emptyDescription?: string
  /** 有筛选条件时给：空结果换成「当前筛选无结果」+ 说明 +「清空筛选」按钮，和本来没有数据分开 */
  onClearFilters?: () => void
  /**
   * fill（默认）：撑满父级，行多了表内竖向滚动（查询页）。
   * content：高度跟内容走（表头 + 各行，空表是紧凑的空态，加分页条），嵌在卡片、抽屉里由外层滚动；横向溢出时底部再让出滚动条的高度，
   * 覆盖式滚动条不压最后一行
   */
  sizing?: 'fill' | 'content'
  /** 顶部 1pt 分隔线，默认有（接在筛选栏下面）；放在自带描边的卡片里时关掉 */
  borderTop?: boolean
  /** 收不收全局的 ↑↓⏎（默认收）：页面被保活隐藏、或表格嵌在别的面板里时关掉，免得抢走前台的按键 */
  keyboard?: boolean
  /**
   * 拿到一个「把键盘焦点交给表格」的函数（焦点区域的入口、F6 落点）：没有当前行时落在第一行。
   * 表格没有行（加载中、空、失败）时它返回 false、不动焦点，调用方据此跳过这个区域
   */
  focusRef?: (focus: () => boolean) => void
  /** testID 前缀，默认 record */
  testID?: string
}

export { useCellFit } from './cellRoom'

const SELECT_KEY = '__select'
/**
 * 自绘格的排法写在列的 cellClass 上，格子本身就是收在内边距以内的横排：内容直接放进去，truncate 量得到边界。
 * 不再包一层视图：滚动时可视区里每进来一行、每露出一列都要重建整格（FINDINGS 154），每格少一个视图，滚动的那一帧就少一截。
 * 自绘格默认是竖排、两个方向居中，换成横排后主轴居中要改回靠左。数字列整排靠右（列的 align 只管默认文字）
 */
const CELL_ROW = 'flex-row items-center justify-start'
const CELL_ROW_END = 'flex-row items-center justify-end'
/** 离最后一行还剩几行就追加（DataTable 的默认值） */
const LOAD_MORE_THRESHOLD = 20
/** 换一批行时可视区里每帧最多换几行（见 shownRows）；格子重的表按实测帧间隔往下收 */
const SWAP_ROWS = 4
/** 120Hz 一帧（ADR 0027）：换行那一帧到下一帧的间隔超过它的 1.5 倍，说明这一批行太多、掉了帧 */
const FRAME_MS = 1000 / 120
/** 每帧至少换几行：两行（一屏格子最重的客诉表约 4ms）一定在预算内；再少只是把换行（加载态，点不到）拖长，机器一忙就拖得更久 */
const SWAP_ROWS_MIN = 2
/** 重查超过这么久才写「更新中」：很快回来的不闪一下 */
const UPDATING_DELAY = 300
/** 换批时骨架至少整片显示这么久再淡出（见 skeletonHold） */
const SKELETON_MIN_MS = 150
/** 行到了之后空闲这么久再预挂骨架（见 skeletonPrewarm） */
const SKELETON_PREWARM_MS = 800
const NO_ACTIONS: RowAction[] = []
/** 可视区之外 DataTable 也建了格子的行数（见 shownRows） */
const OVERSCAN_ROWS = 4
/** 进 DataTable 的每行附带的行对象编号字段（不是列）：见 tableData */
const ROW_REVISION = '__row'
const revisions = new WeakMap<object, number>()
let nextRevision = 0
const revisionOf = (row: object): number => {
  let id = revisions.get(row)
  if (id === undefined) revisions.set(row, (id = ++nextRevision))
  return id
}
/** 两个行对象内容一样：键相同，值逐个全等（嵌套对象、数组按 JSON 比） */
const sameContent = (a: object, b: object): boolean => {
  const left = a as Record<string, unknown>
  const right = b as Record<string, unknown>
  const keys = Object.keys(left)
  if (keys.length !== Object.keys(right).length) return false
  for (const key of keys) {
    const x = left[key]
    const y = right[key]
    if (x === y) continue
    if (x === null || y === null || typeof x !== 'object' || typeof y !== 'object' || JSON.stringify(x) !== JSON.stringify(y)) return false
  }
  return true
}
/** content 档空表的表体高：sm 空态的上下边距 + 图标 + 标题；有说明、有「清空筛选」时各加一行；非 dense 画小号插画，比图标高出 EMPTY_ART */
const EMPTY_BODY = 116
const EMPTY_DESCRIPTION = 18
const EMPTY_ACTION = 36
const EMPTY_ART = 75 + 12 - (20 + 8)
/** 覆盖式横向滚动条的高（scrollbar.ts h-[11px]）加 1 */
const SCROLLBAR_GUTTER = 12
/** 表头底：桌面同表体白底，触控保持 surface 灰底 */
const HEADER_BG = TOUCH ? 'bg-surface' : 'bg-background'
const ACTIONS_KEY = '__actions'
/** 表头附件左侧的渐隐宽：横向滚动时从它下面穿过的表头字在这里淡掉 */
const ACCESSORY_FADE = 16
/** 末列给表头附件让出的右内边距：图标钮 24（xs，和可排序的列名一样高）+ 右边距 8 + 渐隐 16，类名是 TAIL_PADDING */
const ACCESSORY_ROOM = 24 + 8 + ACCESSORY_FADE
const TAIL_PADDING = 'pr-12'
/** 还没量到展开内容时先占几行 */
const EXPANDED_ROWS = 3
/** 格子一侧的内边距（px-3） */
const CELL_INSET = 12
const CELL_PADDING = CELL_INSET * 2
const FIT_FONT = { small: 12, body: 13 }
/** 估不准放不放得下时，拿什么判要不要挂全文提示，见 `cellTip` */
const TIP_BY = TOUCH || !realGlyphs() || platform.os === 'web' ? 'measure' : platform.os === 'macos' ? 'layout' : 'none'
/**
 * 量出来的字比格子宽不到这么多，仍算放得下：按内容定宽的列，最长那一句和格子正好一样宽。
 * 网页反过来，要比格子窄出 0.1 才算放得下：浏览器排版时字宽另有零头，量出来刚好放得下的，画出来可能已经是省略号
 */
const FIT_SLACK = platform.os === 'web' ? -0.1 : 0.05
/** 可排序表头的箭头、说明图标各自连同间距的占宽 */
const HEADER_ADORNMENT = 18

/** 首列左边的内边距类：页面边距（--space-panel） */
const LEAD_PADDING = 'pl-(--space-panel)'

/** 这一列格子右边的内边距：给表头附件让位的末列宽一些 */
const endInset = (c: DataTableColumn) => (c.cellClass?.includes(TAIL_PADDING) ? ACCESSORY_ROOM : CELL_INSET)
/** 这一列格子左边的内边距：首列是页面边距 */
const startInset = (c: DataTableColumn) => (c.cellClass?.includes(LEAD_PADDING) ? panelInset() : CELL_INSET)

const clampWidth = (c: { width?: number | null; minWidth?: number | null; maxWidth?: number | null }) =>
  Math.min(c.maxWidth ?? Infinity, Math.max(c.minWidth ?? 0, c.width ?? 120))

/** 页面边距（--space-panel）：首列左边用它 */
const panelInset = () => parseFloat(String(token('space-panel'))) || CELL_INSET

/** 画在最右边的那一列（右固定的最后一列，没有就最后一个滚动列）；是操作列时表头本来就空着，不用让 */
const tailIndexOf = (list: readonly DataTableColumn[]): number => {
  const right = list.map((c) => c.fixed === 'right').lastIndexOf(true)
  const at = right >= 0 ? right : list.map((c) => !c.fixed).lastIndexOf(true)
  return at >= 0 && list[at].key !== ACTIONS_KEY ? at : -1
}

/** 首个数据列（第一个左固定的数据列，没有就第一个数据列；勾选列不算）：内边距由 renderCell 给到格子最外层 */
const leadIndexOf = (list: readonly DataTableColumn[]): number => {
  const fixed = list.findIndex((c) => c.key !== SELECT_KEY && (c.fixed === true || c.fixed === 'left'))
  return fixed >= 0 ? fixed : list.findIndex((c) => c.key !== SELECT_KEY && c.key !== ACTIONS_KEY)
}

/**
 * 固定列的边是一条常驻的 1pt 分隔线（FixedEdge）；内容压在固定列下面时，再叠一条贯穿表头与表体的 10pt 淡阴影（约 6%），滚到头收起。
 * 都叠在表格上，不画进单元格：单元格各画一段会被表头裁掉，滚动时也逐行重绘、显隐不同步
 */
function EdgeShadow(props: { side: 'start' | 'end'; offset: number; shown: boolean; height?: number }) {
  return (
    <View
      class={`absolute top-0 w-2.5 to-transparent ${TRANSITION.fade}`}
      classList={{
        'bottom-0': props.height === undefined,
        'bg-linear-to-r from-foreground/6': props.side === 'start',
        'bg-linear-to-l from-foreground/6': props.side === 'end',
        'opacity-100': props.shown,
        'opacity-0': !props.shown,
      }}
      style={{ pointerEvents: 'none', height: props.height, ...(props.side === 'start' ? { left: props.offset } : { right: props.offset }) }}
    />
  )
}

/**
 * 固定列的分隔线，从表头画到最后一行，左右两侧一样；行占满可视区时画到底，没有行时只有表头那一段。不用 DataTable 的 fixedEdge：
 * 它在每一行和整个固定区各画一层，半透明的线色叠起来比行线深，而且从表头下沿才开始
 */
function FixedEdge(props: { testID: string; side: 'start' | 'end'; offset: number; height?: number }) {
  return (
    <View
      testID={props.testID}
      class="absolute top-0 w-px bg-border"
      classList={{ 'bottom-0': props.height === undefined }}
      style={{ pointerEvents: 'none', height: props.height, ...(props.side === 'start' ? { left: props.offset - 1 } : { right: props.offset - 1 }) }}
    />
  )
}

/** 骨架最多画几行：再多已出可视区，多画只是多挂节点 */
const SKELETON_ROWS = 12
/** 骨架灰条高（h-3） */
const BAR_HEIGHT = 12
/** 还没有列时的示意灰条：宽度依次 56 / 80 / 128 / 64 / 96，间距 32，从页面边距起（真表首列文字的左缘） */
const placeholderBars = () => [56, 80, 128, 64, 96].map((width, i, list) => ({ column: `${i}`, width, left: panelInset() + list.slice(0, i).reduce((sum, w) => sum + w + 32, 0) }))

type SkeletonBar = { key: string; column?: string; left: number; top: number; width: number; height: number }

/**
 * 首屏骨架：和真表同几何（行同高、行线、列同宽同内边距），数据到了只换内容不跳。
 * 列已知时真表头已经在上面，每列在自己的格子里出一条灰条，左缘与表头文字对齐；还没有列时自己画一条表头带和几条示意。
 * 灰条长度照真实内容：数字列短（列宽约 1/3）、靠右；文本列约占内容区 60%。
 * 最后一行下面的线：贴合内容的表格（`lastLine={false}`）不画，和真行一样；撑满的表格正好排到可视区底时也不画，不和卡片底边叠成两条。
 * 挂载要轻：行数只取可视区放得下的（首屏最多 SKELETON_ROWS 行；fill 时按可视高铺满），只画可视宽度以内的列；行线一层、灰条一层，灰条每条一个节点、绝对定位，
 * 整层一个脉动动画（减少动效时不动）
 */
function TableSkeleton(props: { testID: string; header: number | null; row: number; count: number; height: number; width: number; columns: readonly DataTableColumn[]; lastLine: boolean; pulse?: boolean; fill?: boolean }) {
  const barWidth = (column: DataTableColumn) => {
    if (column.key === SELECT_KEY) return 14
    // 操作列：一条短条，示意一两个动作
    if (column.key === ACTIONS_KEY) return Math.max(16, Math.min(32, (column.width ?? 72) - 24))
    const width = column.width ?? 120
    // 数字列：列宽 1/3、最长 48（吃满剩余宽度的数字列不该画出一条长条，真实值多是「7m」「1,284」）
    if (column.align === 'end') return Math.max(16, Math.min(48, Math.round(width / 3)))
    return Math.max(16, Math.min(160, Math.round((width - startInset(column) - endInset(column)) * 0.6)))
  }
  const headerHeight = () => props.header ?? 0
  const rowCount = () => {
    const room = props.height - headerHeight()
    const fits = room > 0 ? Math.ceil(room / props.row) : SKELETON_ROWS
    // 换批的覆盖层（fill）要盖满可视区，不留一截露出旧行；首屏最多 SKELETON_ROWS 行
    return Math.max(1, Math.min(props.fill ? Infinity : SKELETON_ROWS, props.count, fits))
  }
  // 每行各列灰条的横向位置：按真表的固定列结构排——左固定列在最前、滚动列居中、右固定列（操作列）贴右缘；
  // 滚动列的条到右固定区为止（不压进去、不从下面露出来），起点超出可视宽度的列不画。左右内边距和真格子一样（首列左边是页面边距，其余 12），数字列靠右，勾选列居中
  const layout = computed(() => {
    if (!props.columns.length) return { lanes: placeholderBars(), edge: null as number | null }
    const room = props.width > 0 ? props.width : Infinity
    const isLeft = (c: DataTableColumn) => c.fixed === true || c.fixed === 'left'
    const right = props.columns.filter((c) => c.fixed === 'right')
    const ordered = [...props.columns.filter(isLeft), ...props.columns.filter((c) => !isLeft(c) && c.fixed !== 'right')]
    const rightWidth = right.reduce((sum, c) => sum + (c.width ?? 120), 0)
    const limit = room === Infinity ? Infinity : room - rightWidth
    const out: Array<{ column: string; left: number; width: number }> = []
    const place = (column: DataTableColumn, x: number, end: number) => {
      const cell = column.width ?? 120
      const width = barWidth(column)
      const left = column.key === SELECT_KEY ? x + (cell - width) / 2 : column.align === 'end' ? x + cell - endInset(column) - width : x + startInset(column)
      const clipped = Math.min(width, end - CELL_INSET - left)
      if (clipped >= 16 || (column.key === SELECT_KEY && clipped > 0)) out.push({ column: column.key, left, width: clipped })
    }
    let x = 0
    for (const column of ordered) {
      if (x >= limit) break
      place(column, x, limit)
      x += column.width ?? 120
    }
    const start = limit === Infinity ? x : limit
    let rx = start
    for (const column of right) {
      place(column, rx, Infinity)
      rx += column.width ?? 120
    }
    return { lanes: out, edge: right.length ? start : null }
  })
  const lanes = () => layout().lanes
  const lined = (row: number) => row < rowCount() - 1 || (props.lastLine && headerHeight() + (row + 1) * props.row < props.height)
  const bars = computed(() => {
    const out: SkeletonBar[] = []
    if (props.header !== null) out.push({ key: 'header', left: panelInset(), top: (headerHeight() - 10) / 2, width: 96, height: 10 })
    const list = lanes()
    for (let row = 0; row < rowCount(); row++) {
      const top = headerHeight() + row * props.row + (props.row - BAR_HEIGHT) / 2
      list.forEach((lane, i) => out.push({ key: `${row}:${i}`, column: row === 0 ? lane.column : undefined, left: lane.left, top, width: lane.width, height: BAR_HEIGHT }))
    }
    return out
  })
  return (
    <View testID={props.testID} class="flex-1 bg-background overflow-hidden">
      <If when={props.header !== null}>
        <View class={`${HEADER_BG} border-b border-border`} style={{ height: headerHeight() }} />
      </If>
      <Each of={Array.from({ length: rowCount() }, (_, i) => i)} key="index">
        {(row) => <View class="border-b" classList={{ 'border-border': lined(row()), 'border-transparent': !lined(row()) }} style={{ height: props.row }} />}
      </Each>
      {/* 右固定区（操作列）的左缘，同真表固定列的分隔线，停在最后一行 */}
      <If when={layout().edge !== null}>
        <View class="absolute border-l border-border" style={{ left: (layout().edge ?? 0) - 1, top: headerHeight(), height: rowCount() * props.row }} />
      </If>
      <View class="absolute left-0 top-0 right-0 bottom-0" classList={{ 'motion-safe:animate-pulse': props.pulse !== false }} style={{ pointerEvents: 'none', ...LOOP_STYLE }}>
        <Each of={bars()} key={(bar) => bar.key}>
          {(bar) => <Skeleton testID={bar().column === undefined ? undefined : `${props.testID}-bar-${bar().column}`} pulse={false} class="absolute" style={{ left: bar().left, top: bar().top, width: bar().width, height: bar().height }} />}
        </Each>
      </View>
    </View>
  )
}

/**
 * 网页版 QueryTable 的表格部分（DataTable）：分页、行操作、勾选与批量条；另有 ↑↓ 选行、⏎ 打开。
 * 重查与换行期间是加载态（busy）：旧结果原样留着，能滚着看；单击、回车、勾选、全选、行操作、↑↓、表头排序与右键在各自入口判 busy 后不响应
 */
export function QueryTable<Row>(props: QueryTableProps<Row>) {
  const state = props.state ?? createTableState()
  const id = () => props.testID ?? 'record'
  const rows = () => props.rows
  const tableName = () => {
    const count = rows().length
    const dimensions = uiText('ui.table.result_count', [count, props.columns.length])
    const current = state.active()
    return current !== null && current >= 0 && current < count
      ? joinText([dimensions, uiText('ui.table.current_row', [current + 1, count])])
      : dimensions
  }
  /** compact 行；'dense' 是它的弃用旧名 */
  const dense = () => props.density === 'compact' || props.density === 'dense'
  const actionLists = computed(() => (props.rowActions ? rows().map((row, i) => props.rowActions?.(row, i) ?? []) : []))
  // 展开行下面垫空行（内容叠在上面）、合计行排在最后，行位与数据行号不再一一对应：对外一律是数据行号，进出 DataTable 时在这里换算
  const expandedIndex = computed(() => {
    const index = props.expanded ?? -1
    return props.sizing === 'content' && props.renderExpanded !== undefined && index >= 0 && index < rows().length ? index : -1
  })
  const expandedHeight = signal(0)
  const fillerCount = computed(() => (expandedIndex() < 0 ? 0 : expandedHeight() > 0 ? Math.ceil(expandedHeight() / rowHeight()) : EXPANDED_ROWS))
  const hasFooter = () => props.footer !== undefined && rows().length > 0
  const displayCount = () => rows().length + fillerCount() + (hasFooter() ? 1 : 0)
  const displayOf = (row: number) => (expandedIndex() >= 0 && row > expandedIndex() ? row + fillerCount() : row)
  const rowOf = (display: number): number | null => {
    const at = expandedIndex()
    if (at < 0 || display <= at) return display < rows().length ? display : null
    if (display <= at + fillerCount()) return null
    const row = display - fillerCount()
    return row < rows().length ? row : null
  }
  const isFooter = (display: number) => hasFooter() && display === displayCount() - 1
  const fitTexts = computed(() => props.columns.filter((c) => c.autoFit === true && c.width === undefined && c.fitText !== undefined))
  /**
   * 交给 DataTable 的行。换一批行（翻页、筛选回来、重查）时，可视区里的行分几帧换上去：自绘格所在的行一变，DataTable 就把这一格整个重建
   * （FINDINGS 154），一屏十几行 × 十几列一次重建要 20ms 上下；数据回来那一帧不换可视区的行，之后每帧换几行（最多 SWAP_ROWS，
   * 上一批让帧间隔超过 1.5 帧就少换一行、最少 SWAP_ROWS_MIN，见 swapBatch），每帧都在 8.3ms 内（120fps 门槛，ADR 0027 第 10 条）。可视区以外的行没有格子，一次换上。
   * 首屏、空结果、行内展开 / 合计行时一次换上。
   * 换行期间表格处在加载态（busy），点不到（各交互入口判 busy），仍可滚动。给了 replacing 的表这时盖着骨架（见 skeletonOn），新旧混排不露出来；没给的从上往下换，四五帧换完。
   * 内容没变的新行对象（重查回来同样的数据、切回有缓存的分段后又刷新一次）沿用旧行的编号：DataTable 按行哈希判它没变、格子不重建，也不进换行
   */
  const shownRows = signal<readonly Row[]>(untracked(rows))
  /** 显示的行还没换完（分帧换行进行中）。不拿 shownRows 与 rows() 比身份：调用方常在 JSX 里现切数组（`rows={list().slice(0, 4)}`），每读一次都是新数组 */
  const swapping = signal(false)
  /**
   * 换行的几帧里按下的键，换完再走（见 replayKeys）；不记的话，慢的电脑上刚好在这时按的 ↓ 就丢了。
   * `rows`、`at`、`resume` 是换之前的样子：回车要认得出按键的人以为停在哪一条
   */
  let held: { rows: readonly Row[]; at: number | null; resume: number | null; keys: (RowStep | 'open')[] } | null = null
  /** 每帧换几行：按这张表实测的帧间隔收放，记在表上，下一次换行接着用 */
  let swapBatch = SWAP_ROWS
  /** 这张表的标识，给行操作认自己人 */
  const owner = {}
  const linkRows = createRowLinks((row) => props.rowKey?.(row as Row), rowInUse)
  /** 表里此刻的行，已经认过是哪条记录 */
  const linkedRows = signal<readonly Row[]>([])
  cleanup(() => linkedRows.set([]))
  effect(() => {
    const next = rows()
    const before = untracked(linkedRows)
    // 先于换行：新行画出来时已经认得出是哪条记录
    linkRows(next)
    linkedRows.set(next)
    const prev = untracked(shownRows)
    if (next === prev) {
      swapping.set(false)
      return
    }
    // 同一位置上内容一样的新行对象沿用旧行的编号（ROW_REVISION）：行哈希不变，DataTable 不重建这一行的格子
    for (let i = 0; i < next.length && i < prev.length; i++) {
      const row = next[i] as object
      const old = prev[i] as object
      if (row !== old && row && old && typeof row === 'object' && typeof old === 'object' && !revisions.has(row) && sameContent(row, old)) revisions.set(row, revisionOf(old))
    }
    const top = untracked(state.topRow)
    // DataTable 在可视区下方还预建两三行（实测数据回来那一帧重建了 2 行 × 13 格），一起算进分帧的范围
    const end = top + Math.ceil(untracked(viewportHeight) / untracked(rowHeight)) + OVERSCAN_ROWS
    // 数据回来那一帧本身要处理响应、收起加载态（约 7ms），可视区的行从下一帧起再换
    let swapped = top
    // 可视区里的行都没变（调用方每次给新数组、行还是那几个，或内容一样的新行对象；只是后面追加了行）：没有格子要重建，一次换上，也不进加载态
    let same = true
    for (let i = top; i < end && same; i++) same = next[i] === prev[i] || (next[i] !== undefined && prev[i] !== undefined && revisionOf(next[i] as object) === revisionOf(prev[i] as object))
    if (same || prev.length === 0 || next.length === 0 || end - top <= SWAP_ROWS || untracked(expandedIndex) >= 0 || untracked(hasFooter)) {
      shownRows.set(next)
      swapping.set(false)
      return
    }
    // 换到一半又来一批：已经记下的键是对着最早那份按的
    if (!held?.keys.length) held = { rows: before, at: untracked(state.active), resume: resumeAt(), keys: [] }
    swapping.set(true)
    const mix = () => next.map((row, i) => (i < swapped || i >= end ? row : (prev[i] ?? row)))
    shownRows.set(mix())
    // 第一拍的间隔里有数据回来那一帧（处理响应），不拿它量
    let last = -1
    let frame: number | undefined = requestAnimationFrame(function step() {
      const now = performance.now()
      if (last >= 0 && now - last > FRAME_MS * 1.5) swapBatch = Math.max(SWAP_ROWS_MIN, swapBatch - 1)
      else if (last >= 0 && now - last < FRAME_MS * 1.2 && swapBatch < SWAP_ROWS) swapBatch++
      last = now
      swapped += swapBatch
      if (swapped >= end) {
        frame = undefined
        shownRows.set(next)
        swapping.set(false)
        return
      }
      shownRows.set(mix())
      frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  })
  /**
   * 加载态：从发请求（loading）到最后一批行换完。旧结果原样留着，各交互入口（open、press、toggle、全选、行操作、move、排序、右键）判它后不响应；
   * 只有分帧换行（几帧就完）时按的方向键和回车例外，先记下，换完再走
   */
  const busy = computed(() => props.loading === true || swapping())
  /**
   * 该出骨架：只对给了 replacing 的表——换另一份结果的加载还没结束，或正在分帧换行。
   * 行换完之后还在等的刷新（切到有缓存的分段，缓存行先换上、请求还在路上）不算：骨架淡出，缓存行看得见
   */
  const skeletonWanted = computed(() => props.replacing !== undefined && ((props.loading === true && props.replacing === true) || swapping()))
  /**
   * 骨架至少整片显示 SKELETON_MIN_MS 再淡出：命中缓存的分段一点下去行就到了，五六帧换完，骨架只闪一下反而像出错。
   * 只挡视线，不算加载态（busy）：这段时间里交互已照常
   */
  const skeletonHold = signal(false)
  let holdTimer: ReturnType<typeof setTimeout> | undefined
  effect(() => {
    if (!skeletonWanted()) return
    skeletonHold.set(true)
    clearTimeout(holdTimer)
    holdTimer = setTimeout(() => skeletonHold.set(false), SKELETON_MIN_MS)
  })
  cleanup(() => clearTimeout(holdTimer))
  /** 行区盖着骨架。有行可盖时才盖，空表和首屏由 DataTable 的 loadingView 出骨架 */
  const skeletonOn = computed(() => (skeletonWanted() || skeletonHold()) && shownRows().length > 0)
  /**
   * 骨架第一次要用时才挂，之后一直留着、只换透明度：每次盖上都重建一屏灰条，按下那一帧要多 3ms。
   * 会换另一份结果的表（调用方给了 replacing）在行到了、空闲一会儿后先挂好，第一次切换那一帧也不用建
   */
  const skeletonPrewarm = signal(false)
  effect(() => {
    if (props.replacing === undefined || untracked(skeletonPrewarm) || rows().length === 0 || viewportWidth() === 0) return
    const timer = setTimeout(() => skeletonPrewarm.set(true), SKELETON_PREWARM_MS)
    return () => clearTimeout(timer)
  })
  const skeletonMounted = computed<boolean>((previous: boolean | undefined) => previous === true || skeletonOn() || skeletonPrewarm())
  const updatingLate = delayed(busy, UPDATING_DELAY)
  /** 该写「更新中」了：写在底栏左侧；没有底栏、或左侧正放着选择栏时，在表头下沿出一条不定进度线。骨架本身就是加载的样子，盖着骨架时不写 */
  const updating = computed(() => updatingLate() && !skeletonOn())
  const updatingLine = computed(() => updating() && shownRows().length > 0 && ((!props.pager && !props.loadMore) || (!!props.selection && state.selected().length > 0)))
  effect(() => {
    if (updatingLine()) announce(untracked(() => uiText('ui.table.updating')))
  })
  /**
   * 每行的操作按行对象记：操作列跟着显示的行（shownRows）走，换行期间旧行配旧操作；同一行对象拿到同一份数组，格子不重画。
   * 新一批到了、旧行还显示着：旧行沿用上一份的数组，操作格不因换批跟着重算一遍
   */
  const actionsByRow = computed<Map<Row, RowAction[]>>((previous: Map<Row, RowAction[]> | undefined) => {
    const map = new Map<Row, RowAction[]>()
    if (!props.rowActions) return map
    rows().forEach((row, i) => map.set(row, props.rowActions?.(row, i) ?? NO_ACTIONS))
    for (const row of untracked(shownRows)) {
      const kept = map.has(row) ? undefined : previous?.get(row)
      if (kept) map.set(row, kept)
    }
    return map
  })
  // 交给 DataTable 的行对象按原行对象记：滚动追加时已加载的几百行不再逐行复制一遍；量宽的列变了整份重建
  let dataOf = new WeakMap<object, object>()
  let dataFits: unknown = null
  const tableData = computed(() => {
    const list = shownRows() as readonly object[]
    const fits = fitTexts()
    if (fits !== dataFits) {
      dataOf = new WeakMap()
      dataFits = fits
    }
    // 每行带上行对象的编号（ROW_REVISION）：DataTable 按行内各字段的哈希决定自绘格要不要重画，行对象换了（重查回来、嵌套字段变了）编号就变，格子一定重画
    const data: object[] = list.map((row) => {
      let entry = dataOf.get(row)
      if (!entry) {
        entry = { ...row, [ROW_REVISION]: revisionOf(row), ...(fits.length === 0 ? {} : Object.fromEntries(fits.map((c) => [c.key, c.fitText?.(row as Row) ?? '']))) }
        dataOf.set(row, entry)
      }
      return entry
    })
    if (displayCount() === list.length) return data
    const out = data.slice()
    if (expandedIndex() >= 0) out.splice(expandedIndex() + 1, 0, ...Array.from({ length: fillerCount() }, () => ({})))
    if (hasFooter()) out.push({})
    return out
  })
  // 量出来的列宽记在这里再经 width 传回：补满剩余宽度要按真实列宽算；只增不减，翻页不抖
  const fitted = signal<Record<string, number>>({})
  const columnOf = computed(() => new Map(props.columns.map((c) => [c.key, c])))
  const canSelectRow = (row: Row | undefined) => row !== undefined && (props.selection?.canSelect?.(row) ?? true)
  // 按下标判「这一行能不能勾」读的是数据行（rows()）：勾选状态记的是数据行下标；格子里勾选框的禁用态按它显示的行判（见 renderCell）
  const selectable = (index: number) => canSelectRow(rows()[index])
  // 历史最大宽度只用来稳定空页和有余地的宽表。窄表的下限只由当前页的真实按钮决定。
  let widestActions = 0
  const actionSizes = computed(() => {
    const plain: RowAction[][] = []
    const menus: RowAction[][] = []
    for (const actions of actionLists()) {
      const group = splitActions(actions, props.inlineActions, props.actionsOverflow).more.length ? menus : plain
      group.push(actions)
    }
    const measure = (group: RowAction[][]) => actionsWidth(group, props.inlineActions, props.actionsOverflow)
    const required = Math.max(measure(plain), measure(menus))
    widestActions = Math.max(widestActions, required)
    const aligned = plain.length && menus.length ? measure(actionLists()) : required
    return { required, aligned, preferred: Math.max(aligned, widestActions), hasMenu: menus.length > 0 }
  })
  // 多留空位会从最后一个滚动列拿走补宽。先按那一列的实际字号、行数和内边距看正文是否放得下。
  const actionsColumnWidth = (list: DataTableColumn[], room: number) => {
    const { required, aligned, preferred } = actionSizes()
    if (preferred === required || !actionLists().length) return preferred
    const available = room - list.reduce((sum, c) => sum + clampWidth(c), 0)
    const last = list.map((c) => !c.fixed).lastIndexOf(true)
    const tail = list[last]
    const column = tail && columnOf().get(tail.key)
    const fits = (actions: number) => {
      if (available < actions) return false
      if (!column || (column.render && !column.fitText)) return true
      const start = last === leadIndexOf(list) ? panelInset() : CELL_INSET
      const width = Math.min(tail.maxWidth ?? Infinity, clampWidth(tail) + available - actions) - start - CELL_INSET - (column.fitPadding ?? 0)
      const size = FIT_FONT[column.fitSize ?? (dense() ? 'small' : 'body')]
      return rows().every((row) => {
        const value = column.fitText ? column.fitText(row) : (row as Record<string, unknown>)[column.key]
        return fitsLines(String(value ?? ''), width, column.lines ?? 1, (part) => safeTextWidth(part, size))
      })
    }
    if (fits(preferred)) return preferred
    return aligned < preferred && aligned > required && fits(aligned) ? aligned : required
  }
  // 表格可视宽度（不含竖向滚动条之外的东西），用来把列补满；高度定骨架画几行
  const viewportWidth = signal(0)
  const viewportHeight = signal(0)
  const columns = computed(() => {
    const list: DataTableColumn[] = props.columns.map((c) => ({
      key: c.key,
      title: c.title,
      width: c.width ?? (c.autoFit ? fitted()[c.key] : undefined),
      minWidth: c.minWidth ?? 60,
      maxWidth: c.maxWidth,
      autoFit: c.autoFit === true && c.width === undefined,
      fitPadding: c.autoFit ? CELL_PADDING + (c.fitPadding ?? 0) + (c.sortable ? HEADER_ADORNMENT : 0) + (c.help ? HEADER_ADORNMENT : 0) : undefined,
      // 排序按钮随表头内容渲染，原生箭头无法通过 Tab 进入（FINDINGS 87）。
      sortable: false,
      fixed: c.fixed,
      movable: !c.locked && !c.fixed,
      // 没人接 onColumnResize 时不让拖：受控宽度拖了会弹回，看起来像坏了
      resizable: props.onColumnResize !== undefined,
      // 列都不可选：DataTable 的选区只用来收回车、Esc 和 ⌘C（见 selection），方向键由这里接
      selectable: false,
      align: c.numeric ? 'end' : 'start',
      cellClass: `px-3 ${c.numeric ? CELL_ROW_END : CELL_ROW}`,
      headerClass: 'px-3',
    }))
    // 勾选列固定在最左；表头与行内同一结构（44 宽、勾选框居中），上下对齐
    if (props.selection) list.unshift({ key: SELECT_KEY, title: '', width: 44, minWidth: 44, fixed: 'left', movable: false, resizable: false, selectable: false, cellClass: 'px-0', headerClass: 'px-0' })
    const room = viewportWidth()
    // 列头不写「操作」：每行里就是动作本身，泛泛的列名不带信息（NSH Design Guides「Let context carry context」）
    // 给了 rowActions 就常驻操作列：加载中、空结果时表头照样有它，数据回来其余列不左右挪（无行时宽 = 上次最宽或最小 72）
    if (props.rowActions) {
      // 不画列与列之间的竖线（tables-1：表格只有行线）；固定列的边界见 FixedEdge、EdgeShadow
      list.push({ key: ACTIONS_KEY, title: '', width: actionsColumnWidth(list, room), fixed: 'right', movable: false, resizable: false, selectable: false, cellClass: 'px-2', headerClass: 'px-3' })
    }
    // 列加起来不满一屏：差额补给最后一个滚动列，右固定的「操作」列才会贴着右边、行线铺满（DataTable 的右固定列排在其余列之后，不会自己贴边）
    // 按表格实际排出来的宽算（width 夹在 minWidth / maxWidth 之间）：只按 width 算会多算出剩余、把末列补到表格外面
    const total = list.reduce((sum, c) => sum + clampWidth(c), 0)
    const lastScrolling = list.map((c) => !c.fixed).lastIndexOf(true)
    // 从最后一个滚动列往前分，各自不超过 maxWidth；都到顶了还有剩，余下的仍给最后一列（宁可它超宽，不让操作列离开右缘）
    let spare = room - total
    for (let i = lastScrolling; i >= 0 && spare > 0; i--) {
      const column = list[i]
      if (column.fixed) continue
      const base = clampWidth(column)
      const extra = Math.min(spare, Math.max(0, (column.maxWidth ?? Infinity) - base))
      if (extra > 0) list[i] = { ...column, width: base + extra }
      spare -= extra
    }
    if (spare > 0 && lastScrolling >= 0) {
      const last = list[lastScrolling]
      list[lastScrolling] = { ...last, width: clampWidth(last) + spare, maxWidth: undefined }
    }
    // 最后一列的右缘就是表格右缘（不满一屏时它被补宽到贴边）：列分隔线兼拖动线画在那里就成了外框，最后一列不给拖
    const tail = list[list.length - 1]
    if (tail && tail.key !== ACTIONS_KEY && tail.resizable) list[list.length - 1] = { ...tail, resizable: false }
    // 「操作」列前一列的右缘贴着操作列的左描边：拖动线画在它最后 1pt，表头就成了 2pt 粗线而表体只有 1pt，同样不给拖
    const beforeActions = tail?.key === ACTIONS_KEY ? list[list.length - 2] : undefined
    if (beforeActions && !beforeActions.fixed && beforeActions.resizable) list[list.length - 2] = { ...beforeActions, resizable: false }
    // 表头附件压在末列上：末列的表头让出它的宽；末列靠右（数字）时格子一起让，数字仍和表头右对齐
    const tailIndex = props.headerAccessory ? tailIndexOf(list) : -1
    if (tailIndex >= 0) {
      const last = list[tailIndex]
      list[tailIndex] = {
        ...last,
        cellClass: last.align === 'end' ? `pl-3 ${TAIL_PADDING} ${CELL_ROW_END}` : last.cellClass,
        headerClass: `pl-3 ${TAIL_PADDING}`,
        fitPadding: last.fitPadding == null ? last.fitPadding : last.fitPadding + ACCESSORY_ROOM - CELL_INSET,
      }
    }
    const leadIndex = leadIndexOf(list)
    const lead = leadIndex >= 0 ? list[leadIndex] : undefined
    // 首列的左内边距 = 页面边距（--space-panel）：表头、行内的第一列文字与上面的筛选栏、下面的页脚同一条左缘（tables-1：th / td 的 first:ps-5 与页脚 px-5 同值）
    if (lead) {
      const right = (own: string | null | undefined) => (own?.includes(TAIL_PADDING) ? TAIL_PADDING : 'pr-3')
      list[leadIndex] = {
        ...lead,
        cellClass: `${LEAD_PADDING} ${right(lead.cellClass)} ${lead.align === 'end' ? CELL_ROW_END : CELL_ROW}`,
        headerClass: `${LEAD_PADDING} ${right(lead.headerClass)}`,
        fitPadding: lead.fitPadding == null ? lead.fitPadding : lead.fitPadding + Math.max(0, panelInset() - CELL_INSET),
      }
    }
    return list
  })
  /** 第 i 列格子里留给内容的宽，按表格实际排出来的列宽算：没写 width 的是默认宽，按内容定宽的在量出来之前也是 */
  const contentWidth = (i: number): number | undefined => {
    const column = columns()[i]
    if (!column) return undefined
    return clampWidth(column) - (column.key === leadKey() ? panelInset() : CELL_INSET) - endInset(column)
  }
  // 横向滚动时固定列浮起来：左边有列滚出去、右边还有列没露出来时，对应的固定区边缘加阴影（antd / Linear 的固定列做法）
  const visibleColumns = signal<{ start: number; end: number } | null>(null)
  // 范围是表格显示顺序里的列下标：左固定列排最前、右固定列排最后，滚动列夹在中间
  const scrollingSpan = () => {
    const list = columns()
    if (!list.length) return null
    const start = list.filter((c) => c.fixed === true || c.fixed === 'left').length
    const end = list.length - list.filter((c) => c.fixed === 'right').length
    return { first: start, end }
  }
  const shadowStart = computed(() => {
    const range = visibleColumns()
    const span = scrollingSpan()
    return range !== null && span !== null && range.start > span.first
  })
  const shadowEnd = computed(() => {
    const range = visibleColumns()
    const span = scrollingSpan()
    return range !== null && span !== null && range.end < span.end
  })
  // 按列宽与视口比，不看滚动位置：否则滚到中段两侧阴影都灭，横向滚动条的让位高度跟着跳；补宽后的总宽只有超出视口才大于视口
  const overflowX = computed(() => viewportWidth() > 0 && columns().reduce((sum, c) => sum + clampWidth(c), 0) > viewportWidth())
  // 分隔线和阴影的位置：固定列宽度之和；有固定列还没量出宽度时算不出来，先由 DataTable 自己画线
  const fixedWidth = (side: 'start' | 'end'): number | null => {
    const list = columns().filter((c) => (side === 'end' ? c.fixed === 'right' : c.fixed === true || c.fixed === 'left'))
    if (!list.length || list.some((c) => c.width === undefined || c.width === null)) return null
    return list.reduce((sum, c) => sum + (c.width ?? 0), 0)
  }
  /** 有固定列还没量出宽度（autoFit 的头一拍） */
  const unmeasured = () => columns().some((c) => c.fixed && (c.width === undefined || c.width === null))
  /** 一侧分隔线的位置；这一侧没有固定列、或还有没量出宽度的固定列时不画 */
  const edgeAt = (side: 'start' | 'end') => (unmeasured() ? null : fixedWidth(side))
  /** 分隔线和阴影的高：表头加各行。行占满可视区时是 undefined，贴着底画，滚动时不用跟着算 */
  const edgeHeight = () => {
    const height = headerHeight() + (rows().length > 0 ? displayCount() * rowHeight() : 0)
    return rows().length === 0 || height < viewportHeight() ? height : undefined
  }
  const headerFade = () => {
    colorScheme()
    const color = token(TOUCH ? 'surface' : 'background') as string
    return `linear-gradient(90deg, transparent 0px, ${color} ${ACCESSORY_FADE}px)`
  }
  const leadKey = () => {
    const list = columns()
    return list[leadIndexOf(list)]?.key
  }
  /** 自绘列里存的可能是时间戳、编号，不是看到的字，不能拿来念 */
  const rowName = (row: Row, index: number): string => {
    const named = props.rowLabel?.(row, index)
    if (named) return named
    const column = columnOf().get(leadKey() ?? '')
    const shown = column?.fitText ? column.fitText(row) : column?.render ? undefined : (row as Record<string, unknown>)[column?.key ?? '']
    return (typeof shown === 'number' ? String(shown) : typeof shown === 'string' ? shown.trim() : '') || uiText('ui.table.row_n', [index + 1])
  }
  let table: DataTableRef | null = null
  // 首屏加载超过 SKELETON_DELAY 才出骨架；重查保留可读的旧结果。
  const skeletonShown = delayed(() => props.loading === true && rows().length === 0)

  const fitKeys = computed(() => props.columns.filter((c) => c.autoFit === true && c.width === undefined).map((c) => c.key).join('\n'))
  effect(() => {
    const keys = fitKeys()
    if (!keys || tableData().length === 0) return
    // 推到下一拍：这一拍表格还没拿到新一页的行
    const timer = setTimeout(() => {
      for (const key of keys.split('\n')) {
        void table?.fitColumn(key).then(
          (width) => {
            const source = untracked(() => props.columns.find((c) => c.key === key))
            const padding = untracked(columns).find((c) => c.key === key)?.fitPadding ?? 0
            // 表格按自己的字号量；格里的字更大时把文字那一段按字号比例放大
            const scale = source?.fitSize === undefined ? 1 : FIT_FONT[source.fitSize] / FIT_FONT[untracked(dense) ? 'small' : 'body']
            const needed = Math.min(source?.maxWidth ?? Infinity, Math.ceil(padding + Math.max(0, width - padding) * Math.max(1, scale)))
            const widest = Math.max(needed, untracked(fitted)[key] ?? 0)
            fitted.update((map) => (map[key] === widest ? map : { ...map, [key]: widest }))
            // 量完表格把列收回量出的宽：补满剩余宽度的那一份要重新放上去
            const target = untracked(columns).find((c) => c.key === key)?.width ?? widest
            if (target !== width) table?.setColumnWidth(key, target)
          },
          () => {},
        )
      }
    }, 0)
    return () => clearTimeout(timer)
  })

  /** 上一次点过或勾过的行：⇧ 点选从它起；还没有当前行时，方向键也从它接着走 */
  let anchor: number | null = null
  const resetKey = () => props.resetKey ?? props.pager?.page
  let lastKey = untracked(resetKey)
  effect(() => {
    const key = resetKey()
    if (key === lastKey) return
    lastKey = key
    anchor = null
    untracked(() => {
      state.active.set(null)
      state.topRow.set(0)
      // 空结果（0 行）时 scrollToRow(0) 越界，DataTable 会在控制台报 out of range
      if (rows().length > 0) table?.scrollToRow(0, false)
    })
  })
  followRow(rows, () => state.active, (row) => keyOf(row, props.rowKey))
  let lastRows = untracked(rows)
  effect(() => {
    const next = rows()
    const previous = lastRows
    if (next === previous) return
    lastRows = next
    // 滚动追加：原有的行原样在前，新行接在后面，勾选的下标仍指向同样的行
    const appended = previous.length > 0 && next.length > previous.length && previous.every((row, i) => next[i] === row)
    if (appended) return
    anchor = null
    untracked(() => state.selected.set([]))
  })
  /** 追加的入口：加载态（换另一份结果、分帧换行）里不追加，新的一批会接在旧结果后面 */
  const loadMore = () => {
    const more = props.loadMore
    if (!more || !more.hasMore || more.loading || more.failed || untracked(busy)) return
    more.onLoadMore()
  }
  // 键盘当前行、打开详情的行（详情里的「下一条」）走到离末尾 threshold 行以内也追加：DataTable 只看可视区
  effect(() => {
    const more = props.loadMore
    if (!more?.hasMore || more.loading || more.failed || busy()) return
    const count = rows().length
    const at = Math.max(state.active() ?? -1, props.opened ?? -1)
    if (count > 0 && at >= 0 && at >= count - (more.threshold ?? LOAD_MORE_THRESHOLD)) untracked(loadMore)
  })

  const open = (index: number) => {
    // 加载态里不打开：显示的可能还是上一批的行，回车 / 单击打开的会是看不见的新行
    if (untracked(busy)) return
    const row = untracked(rows)[index]
    if (row !== undefined) props.onOpen?.(row, index)
  }
  /** 让一行整行露出来，已经看得见就不滚。DataTable 的 scrollToRow 总把那一行顶到最上面，按一下 ↓ 整张表跟着跳一行 */
  const reveal = (index: number) => {
    const top = untracked(() => displayOf(index)) * untracked(rowHeight)
    void table?.scrollOffset().then(({ x, y }) => {
      const room = untracked(viewportHeight) - untracked(headerHeight)
      const target = Math.min(top, Math.max(y, top + untracked(rowHeight) - room))
      if (target !== y) table?.scrollToOffset({ x, y: target }, false)
    })
  }
  /** 正在分帧换行、不是在等请求：键先记下。等请求时照旧不响应，不知道要等多久 */
  const hold = (key: RowStep | 'open') => {
    if (!held || !untracked(swapping) || untracked(() => props.loading === true)) return false
    held.keys.push(key)
    return true
  }
  /** 把当前行移到 `to` 算出的那一行 */
  const moveTo = (to: RowStep) => {
    if (hold(to) || untracked(busy)) return
    const count = untracked(rows).length
    if (count === 0) return
    const current = untracked(state.active)
    const next = stepRow(to, current, count, resumeAt())
    state.active.set(next)
    reveal(next)
    // 焦点在表头、行里的按钮或自绘格的控件上时按了方向键：焦点跟到表格本体，⏎ 打开的才是移到的这一行
    if (untracked(gridFocus)) table?.focus()
    // 详情开着（与表格并排）时，换行即换详情
    if (untracked(() => (props.opened ?? -1) >= 0) && next !== current) open(next)
  }
  /**
   * 还没有当前行时从哪接着走：正开着详情的那一行，其次是上一次点过、勾过的，都没有是 null。
   * 用鼠标勾选只记下这一行，不把它设成当前行：点别的控件时，不许有一行跟着变底（component-standard 3.11）
   */
  const resumeAt = () => {
    const opened = untracked(() => props.opened ?? -1)
    return opened >= 0 ? opened : anchor
  }
  const move = (delta: number) =>
    moveTo((current, _, resume) => {
      const from = current ?? resume
      return from === null ? 0 : from + delta
    })
  /** 回车打开当前行 */
  const activate = () => {
    if (hold('open')) return
    const index = untracked(state.active)
    if (index !== null) open(index)
  }
  /**
   * 行换完了，把记下的键照次序走一遍。同时在换之前的那份里也走一遍：两边停在同一条，回车才打开，
   * 不然打开的不是按键的人看着的那条。打开一次就停：打开的多半会盖住表格，平时后面的键也到不了它。
   * 焦点已经进了输入框的不补，arrowKeys="page" 也一样，平时那里的键就不归表格
   */
  const replayKeys = () => {
    if (!held) return
    const { rows: before, resume, keys } = held
    let seen = held.at
    held = null
    if (busy() || !listening() || focusedField(window)) return
    for (const key of keys) {
      if (key === 'open') {
        const now = state.active()
        if (now !== null && seen !== null && sameRecord(before, seen, rows(), now, (row) => keyOf(row, props.rowKey))) return open(now)
      } else {
        if (before.length > 0) seen = stepRow(key, seen, before.length, resume)
        moveTo(key)
      }
    }
  }
  /** 一屏几行，给 PageUp / PageDown */
  const pageRows = () => Math.max(1, Math.floor((viewportHeight() - headerHeight()) / rowHeight()))
  const toggle = (index: number) => {
    if (untracked(busy) || !selectable(index)) return
    anchor = index
    state.selected.update((list) => (list.includes(index) ? list.filter((i) => i !== index) : [...list, index]))
  }
  const selectableIndices = () => rows().flatMap((_, i) => (selectable(i) ? [i] : []))
  const allChecked = () => selectableIndices().length > 0 && selectableIndices().every((i) => state.selected().includes(i))
  /** 格子里禁用的勾选框、按钮、行操作登记在这里：按在它们身上只选中这一行，不打开（pressArea.ts） */
  const pressArea = createPressArea()
  const columnDrag = createColumnResize(columns, (key, width) => props.onColumnResize?.(key, width))
  const moreSlot = computed(() => actionSizes().hasMenu && (columnDrag.columns().at(-1)?.width ?? 0) >= actionSizes().aligned)
  /** 固定列里的控件另记一份：横向滚动后，中间列的控件会滑到固定列底下，按在固定列上时不该算它们 */
  const fixedArea = createPressArea()
  const isFixed = (index: number | null | undefined) => index !== null && index !== undefined && !!columns()[index]?.fixed
  const press = (e: DataTablePress) => {
    keyboardTaken(window)
    if (untracked(busy)) return
    const row = untracked(() => rowOf(e.row))
    if (row === null) return
    if (props.selection && (e.platform || e.shift)) {
      if (e.shift) {
        const start = anchor ?? untracked(state.active) ?? row
        const [from, to] = start < row ? [start, row] : [row, start]
        state.selected.set(Array.from({ length: to - from + 1 }, (_, i) => from + i).filter(selectable))
      } else toggle(row)
      state.active.set(row)
      return
    }
    anchor = row
    state.active.set(row)
    // 单击即打开（同 macOS 邮件：详情在表格旁边并排显示，单击一行就看它）；带 ⌘ / ⇧ 的点只改选择，openOnPress=false 时单击只选中、双击打开
    if (!e.platform && !e.shift && (props.openOnPress !== false || e.clicks >= 2)) (untracked(() => isFixed(e.column)) ? fixedArea : pressArea).press(() => open(row))
  }
  // ↑↓ ⏎：arrowKeys="focus" 时只在焦点在表格里时绑；有浮层盖在表格上面（筛选下拉、每页条数、行操作菜单）时解绑，让浮层里的列表收键；关掉后重新绑上。
  // 表格自己就在对话框、气泡里时，那一层不算盖着它。所在页面隐藏（保活）时也解绑，隐藏的表格不跟着当前页面换行
  const focusInside = signal(false)
  const active = useActive()
  const covered = useCovered()
  const windowKeys = useWindowKeymap()
  // 焦点落在哪：gridFocus 是整个 DataTable，headerFocus、rowFocus 记着表头或某一行里拿着焦点的那一格，都没有就是表格本体（一站 Tab，方向键在里面走）。
  // 表头附件（列设置钮）在 DataTable 外面，它的焦点不算进表格：打开列设置，不该有一行跟着变底色
  const gridFocus = signal(false)
  const accessoryFocus = signal(false)
  const headerFocus = signal<string | null>(null)
  const rowFocus = signal<string | null>(null)
  const bodyFocus = computed(() => gridFocus() && headerFocus() === null && rowFocus() === null)
  /** 一格里的控件拿到、失去焦点。带着焦点的格子被移除时 NSH 不发失焦，卸载时自己清掉 */
  const cellFocus = (where: typeof headerFocus, key: () => string, enter?: () => void) => {
    let held: string | null = null
    const leave = () => {
      if (held !== null && untracked(where) === held) where.set(null)
      held = null
    }
    cleanup(leave)
    return {
      enter: () => {
        held = key()
        where.set(held)
        enter?.()
      },
      leave,
    }
  }
  /** 键盘正归表格管：焦点在表格本体或某一行的控件上；arrowKeys="page" 时整页都归它。从表格里打开的菜单收起之前不变 */
  const keyed = computed<boolean>((previous: boolean | undefined) =>
    covered() ? previous === true : (gridFocus() && headerFocus() === null) || (props.arrowKeys === 'page' && props.keyboard !== false && active()),
  )
  /** 键盘这时收不收：没有东西盖着、页面开着、焦点在表格里（arrowKeys="page" 时不看焦点） */
  const listening = computed(() => !covered() && active() && props.keyboard !== false && (props.arrowKeys === 'page' || (focusInside() && !accessoryFocus())))
  effect(() => {
    if (!swapping()) untracked(replayKeys)
  })
  watchTab()
  /**
   * 按 Tab 走进表格本体时没有当前行，就设一行（resumeAt，都没有就是第一行）：焦点指示落在行上，不在内容上叠整块焦点框
   * （component-standard §15 D1 D2；同 WAI-ARIA grid「进入时焦点落在第一格」）。鼠标点进来的不设：点在哪一行由 press 定，点在空白处一行都不亮。
   * 格子里打开的菜单、对话框、确认收起后，焦点回到按钮上，也不设：不能把第一行标成当前行（FINDINGS 208）
   */
  effect(() => {
    if (!bodyFocus() || !tabArrival()) return
    // 推到下一拍：焦点落在行里的按钮上时，先到的是整个表格的进入事件
    const timer = setTimeout(() => {
      if (untracked(bodyFocus) && untracked(state.active) === null && untracked(rows).length > 0) state.active.set(resumeAt() ?? 0)
    }, 0)
    return () => clearTimeout(timer)
  })
  props.focusRef?.(() => {
    if (!table || untracked(rows).length === 0) return false
    // 进表就有当前行（同 Tab 落进来）：直接设上，不等焦点事件的下一拍，紧跟着的 ↓ 从第一行往下走
    if (untracked(state.active) === null) state.active.set(resumeAt() ?? 0)
    table.focus()
    return true
  })
  const windowFocused = WindowFocusContext()
  const window = useOverlayWindow()
  const sharedKeyboard: TableKeyboard = {
    // 确认弹在有焦点的窗口：别的窗口里的表格不碍事，切回去还要接着用键盘
    release: () => {
      if (untracked(windowFocused)) table?.blur()
    },
    takeBack: () => {
      // 这期间点进了输入框就不抢
      if (untracked(active) && !focusedField(window)) table?.focus()
    },
    visible: active,
    shows: (row) => active() && linkedRows().some((other) => originOf(other) === originOf(row)),
  }
  cleanup(shareKeyboard(sharedKeyboard))
  // 有焦点的 DataTable 的 ⌘C 在整个窗口生效，页面隐藏后仍会截走别页的复制（FINDINGS 181）
  effect(() => {
    if (!active() && untracked(gridFocus)) table?.blur()
  })
  effect(() => {
    if (!listening()) return
    return windowKeys.bind(
      {
        up: () => move(-1),
        down: () => move(1),
        enter: activate,
      },
      { when: 'notEditing' },
    )
  })
  // 表格本体拿着焦点时 DataTable 自己也绑了这几个键（没有列可选，按了什么也不做），要抢在它前面。
  // 详情开着时按住不放只走一行：每换一行都要取一次详情
  effect(() => {
    if (!bodyFocus() || !active() || covered()) return
    return windowKeys.bind(
      {
        up: () => move(-1),
        down: () => move(1),
        pageup: () => move(-pageRows()),
        pagedown: () => move(pageRows()),
        home: () => moveTo(() => 0),
        end: () => moveTo((_, count) => count - 1),
      },
      { when: 'notEditing', overFocused: true, repeat: (props.opened ?? -1) < 0 },
    )
  })
  /**
   * 当前行交给 DataTable 的只是一块横跨整行的格选区：它拿着焦点时，⏎ 报 onRowActivate、Esc 先清当前行再交出焦点、⌘C 复制整行，都由它收，
   * 行里的按钮有焦点时不会被抢。不用整行选区：选中一变，那一行的自绘格全部重建，行里正拿着焦点的按钮跟着没了，Tab 走不出表格（FINDINGS 139）。
   * 行底由 rowClasses 画
   */
  const selection = computed((): DataTableSelection | null => {
    const current = state.active()
    if (current === null || current < 0 || current >= rows().length) return null
    const row = displayOf(current)
    const start = { row, column: 0 }
    return { range: { start, end: { row, column: Math.max(0, columns().length - 1) }, active: start } }
  })

  /**
   * 行底，一种含义一种画法（component-standard 3.11）：打开详情的行是 selected-tint，它同时是当前行时也不变；键盘当前行（⏎ 会打开的那一行）是 menu-current，
   * 键盘不在表格上时退成 hover-tint；勾选只看勾选框，不变底。不画竖条之类的装饰（2026-11-27 用户定：竖条是 AI 味）
   */
  const rowClasses = computed(() => {
    const opened = props.opened ?? -1
    const current = state.active() ?? -1
    const classes: string[] = rows().map((_, i) => (i === opened ? 'bg-selected-tint' : i !== current ? '' : keyed() ? 'bg-menu-current' : 'bg-hover-tint'))
    // 已打开的行优先。只检查键盘当前行实际可用的行尾操作，收进「…」的危险项不改行底。
    if (classes[current] === 'bg-menu-current' && props.rowActions && hasDangerAction()) {
      const { shown } = splitActions(actionLists()[current] ?? [], props.inlineActions, props.actionsOverflow)
      if (shown.some((action) => action.destructive === true && !action.disabled)) classes[current] = 'bg-danger-action-current'
    }
    // 垫行在展开内容底下，合计行不随悬停变色：行自己的底排在各状态之后，盖住它们
    if (expandedIndex() >= 0) classes.splice(expandedIndex() + 1, 0, ...Array.from({ length: fillerCount() }, () => 'bg-background'))
    if (hasFooter()) classes.push('bg-surface')
    return classes
  })
  /** 这一行铺着打开着、键盘当前行那一档的底（rowClasses 的前两种）：勾选框的边跟着深一档 */
  const rowTinted = (index: number | null) => index !== null && (index === (props.opened ?? -1) || (index === state.active() && keyed()))
  /** 固定列的格子：里面的控件登记到 fixedArea。收函数：内容要在套上之后才建，先建好的会登记到外面那份 */
  const inFixed = (content: () => JSX.Element) => <PressAreaContext.Provider value={fixedArea}>{content}</PressAreaContext.Provider>
  /** 勾选列的格子（表头与行内同一结构）：44 宽里居中 */
  const selectCell = (content: JSX.Element, focus: { enter: () => void; leave: () => void }) => (
    <View class="flex-1 flex-row items-center justify-center" onFocusIn={focus.enter} onFocusOut={focus.leave}>{content}</View>
  )
  const textClass = () => (dense() ? TEXT_SIZE.small : TEXT_SIZE.body)
  /** 桌面和单元格同一档，手机小一档（ADR 0054）。DataTable 按 headerCell 的字号量列宽，自绘的列名要用同一个 */
  const headerTextClass = () => (TOUCH ? TEXT_SIZE.small : textClass())
  /**
   * 默认画的一格字放不放得下，放不下的悬停看全文（组件标准 6.6）。拿不准的就弹：多弹一条不碍事，漏了就看不到全文。
   * 先按字数往宽里估，估得下就不挂：一屏几百格。估不下的再看是不是真的截断了，按内容定宽的列也一样看，它常比字窄（FINDINGS 477）。
   * - macOS 真窗口看排版结果，它报的就是画出来的字。确认整句都画出来了才不挂。
   * - 网页和无头的排版结果报的都是整句（FINDINGS 474、153），按画它的字号、字重、数字宽度去量。网页把格宽往下取整，照取整后的比；几行的格子折行的地方量不出来，估不下就挂。
   * - 别的系统没有核过，估不下就挂。
   * 字里有制表符的一律挂：它画多宽要看前面的字，估和量都不准
   */
  const cellTip = (text: string, column: number, lines: number, strong: boolean, tabular: boolean) => {
    /** 排版结果确认过整句都画出来了 */
    const whole = signal(false)
    const size = () => FIT_FONT[dense() ? 'small' : 'body']
    const fits = (slack: number, widthOf: (part: string) => number) => {
      const width = contentWidth(column)
      return width === undefined || fitsLines(text, (platform.os === 'web' ? Math.floor(width) : width) + slack, lines, widthOf)
    }
    const surely = computed(() => fits(0, (part) => safeTextWidth(part, size())))
    const drawn = () => (TIP_BY === 'layout' ? whole() : TIP_BY === 'measure' && (platform.os !== 'web' || lines === 1) && fits(FIT_SLACK, (part) => drawnWidth(part, { size: size(), strong, tabular })))
    return {
      tip: () => (!text.includes('\t') && (surely() || drawn()) ? undefined : textTooltip(text)),
      onTextLayout: TIP_BY === 'layout' ? (e: { lines: { text: string }[] }) => whole.set(drawnWhole(e.lines, text)) : undefined,
    }
  }
  const maxLines = () => props.columns.reduce((max, c) => Math.max(max, c.lines ?? 1), 1)
  /**
   * 行高随密度种子（ADR 0015）：单行 = control-h-lg（默认 36）、compact = control-h-md（32）；两行 48、三行 64
   * 加同样的密度偏移。表头同理（桌面 36、触控 40 / compact 32 加偏移）。DataTable 要数字，运行时从 token 读
   */
  const densityShift = () => (Number(token('control-h-lg')) || 36) - 36
  // 默认行高 44：一行一条记录，行间有呼吸；compact 32 给嵌在面板里的小表
  const rowHeight = () => (maxLines() >= 3 ? 64 : maxLines() === 2 ? 48 : dense() ? 32 : 44) + densityShift()
  const headerHeight = () => (dense() ? 32 : TOUCH ? 40 : 36) + densityShift()
  const emptyArt = () => !dense()
  const emptyView = () =>
    props.onClearFilters ? (
      <EmptyState
        testID={`${id()}-empty`}
        size="sm"
        art={emptyArt() ? 'no-results' : undefined}
        icon="search"
        title={uiText('ui.table.empty_filtered')}
        description={uiText('ui.table.empty_filtered_hint')}
        action={
          <Button testID={`${id()}-empty-clear`} size="xs" variant={TOUCH ? 'secondary' : 'outline'} onPress={() => props.onClearFilters?.()}>
            {uiText('ui.filter.clear')}
          </Button>
        }
      />
    ) : (
      <EmptyState testID={`${id()}-empty`} size="sm" art={emptyArt() ? 'no-data' : undefined} icon="clipboard-list" title={props.emptyTitle ?? uiText('ui.common.no_data')} description={props.emptyDescription} />
    )
  const selectionBar = () => !props.pager && !props.loadMore && !!props.selection && state.selected().length > 0
  /** content 档的总高：根节点的顶线 + 表头 + 行（空表是空态）+ 横向滚动条让位 + 分页条 / 批量条 */
  const contentHeight = () => {
    const filtered = !!props.onClearFilters
    const empty = EMPTY_BODY + (emptyArt() ? EMPTY_ART : 0) + (filtered || props.emptyDescription ? EMPTY_DESCRIPTION : 0) + (filtered ? EMPTY_ACTION : 0)
    const body = rows().length > 0 ? displayCount() * rowHeight() : empty
    const gutter = rows().length > 0 && overflowX() ? SCROLLBAR_GUTTER : 0
    const footer = props.pager || props.loadMore || selectionBar() ? FOOTER_HEIGHT : 0
    return (props.borderTop === false ? 0 : 1) + headerHeight() + body + gutter + footer
  }
  const selectedRows = () => state.selected().flatMap((i) => (i in rows() ? [rows()[i] as Row] : []))
  const contextMenu = (e: DataTableContextMenu) => {
    // DataTable 会一直标着右键点过的那一格，直到下一次按下；是哪一行由当前行表示，不要它的标记
    table?.clearMenuTarget()
    if (untracked(busy)) return
    const at = { x: e.x, y: e.y }
    if (e.row === null || e.row === undefined) {
      const key = e.column === null || e.column === undefined ? undefined : untracked(columns)[e.column]?.key
      if (key && untracked(columnOf).has(key)) props.onHeaderContextMenu?.(key, at)
      return
    }
    const index = untracked(() => rowOf(e.row as number))
    const row = index === null ? undefined : untracked(rows)[index]
    if (index === null || row === undefined || !props.onRowContextMenu) return
    state.active.set(index)
    openedMenu(sharedKeyboard, row, at)
    props.onRowContextMenu(row, index, at)
  }

  return (
    <View
      testID={`${id()}-table`} role="group" accessibilityState={{ busy: busy() }}
      class="min-h-0"
      classList={{ 'flex-1': props.sizing !== 'content', 'border-t border-border': props.borderTop !== false }}
      style={props.sizing === 'content' ? { height: contentHeight() } : undefined}
      onFocusIn={() => focusInside.set(true)} onFocusOut={() => focusInside.set(false)}>
      <PressAreaContext.Provider value={pressArea}>
      <View class="relative flex-1 min-h-0"
        // 行按下（onRowPress）不带坐标，这里先记落点；鼠标和手指都会来，总在行按下之前
        onTouchEndCapture={columnDrag.release}
        onTouchCancelCapture={columnDrag.release}
        onTouchStartCapture={(e) => {
          columnDrag.start()
          const point = { x: e.pageX, y: e.pageY }
          pressArea.downAt(point)
          fixedArea.downAt(point)
        }}
        onLayout={(e) => {
          // 所在页面隐藏（保活）时收到的是 0 尺寸，不据此重算列宽与骨架行数
          if (e.bounds.size.width === 0 || e.bounds.size.height === 0) return
          viewportWidth.set(Math.floor(e.bounds.size.width))
          viewportHeight.set(Math.floor(e.bounds.size.height))
        }}
      >
      <DataTable
        testID={`${id()}-data-table`}
        ref={(node) => {
          table = node
          const top = untracked(state.topRow)
          if (top > 0) setTimeout(() => { if (top < untracked(rows).length) node.scrollToRow(top, false) }, 0)
        }}
        class="flex-1"
        accessibilityLabel={tableName()}
        columns={columnDrag.columns()}
        data={tableData()}
        rowHeight={rowHeight()}
        headerHeight={headerHeight()}
        fontSize={dense() ? 12 : 13}
        rowSelectable={false}
        columnSelectable={false}
        cellSelectable
        rowHeader={false}
        selection={selection()}
        onFocusIn={() => gridFocus.set(true)}
        onFocusOut={() => gridFocus.set(false)}
        rowClasses={rowClasses()}
        // 只在没有行时交给 DataTable 的加载态（出骨架）；有行时留着旧结果
        loading={props.loading === true && shownRows().length === 0}
        hasMore={props.loadMore?.hasMore === true && !props.loadMore.loading && !props.loadMore.failed && !busy()}
        loadMoreThreshold={props.loadMore?.threshold ?? LOAD_MORE_THRESHOLD}
        onLoadMore={loadMore}
        verticalScrollbar={props.verticalScrollbar ?? null}
        onRowPress={press}
        // 列都不可选，只有 Esc 会改它：清掉当前行，方向键也从头走
        onSelectionChange={(e) => {
          if (e.selection) return
          anchor = null
          state.active.set(null)
        }}
        onRowActivate={(e) => {
          const row = untracked(() => rowOf(e.row))
          if (row !== null && active() && !covered() && props.keyboard !== false && !hold('open')) open(row)
        }}
        onColumnMove={(e) => props.onColumnMove?.(e.order.filter((key) => key !== SELECT_KEY && key !== ACTIONS_KEY))}
        onColumnResize={(e) => {
          if (e.key === SELECT_KEY || e.key === ACTIONS_KEY) return
          columnDrag.resize(e.key, e.width)
        }}
        onVisibleRowsChange={(e) => state.topRow.set(e.range.start)}
        onVisibleColumnsChange={(e) => visibleColumns.set({ start: e.range.start, end: e.range.end })}
        onContextMenu={contextMenu}
        renderHeaderCell={(cell) => {
          const focus = cellFocus(headerFocus, () => cell.key)
          if (cell.key === SELECT_KEY) {
            const mixed = () => !allChecked() && state.selected().length > 0
            return selectCell(
              <CheckBox
                testID={`${id()}-select-all`}
                accessibilityLabel={uiText('ui.common.select_all')}
                checked={allChecked()}
                mixed={mixed()}
                disabled={selectableIndices().length === 0}
                onChange={(checked) => {
                  if (!untracked(busy)) state.selected.set(checked ? selectableIndices() : [])
                }}
              />,
              focus,
            )
          }
          const column = () => columnOf().get(cell.key)
          const help = column()?.help
          const full = fullText(() => cell.title)
          const direction = () => props.sort?.key === cell.key ? props.sort.direction : undefined
          let sortButton: ViewRef | undefined
          const toggleSort = () => {
            if (untracked(busy)) return
            const current = direction()
            props.onSortChange?.(current === 'descending' ? null : { key: cell.key, direction: current === 'ascending' ? 'descending' : 'ascending' })
            sortButton?.focus()
          }
          // 数字列表头与单元格一样靠右
          return (
            <View class="flex-1 min-w-0 flex-row items-center gap-1" classList={{ 'justify-end': columnOf().get(cell.key)?.numeric === true }} onFocusIn={focus.enter} onFocusOut={focus.leave}>
              <If
                when={column()?.sortable}
                else={
                  <Text class={`shrink truncate ${headerTextClass()} font-medium text-muted-foreground`} onTextLayout={full.onTextLayout} tooltip={full.tip()}>{cell.title}</Text>
                }
              >
                {/* 可排序的列头：标题和箭头是同一个按钮（tables-1：h-7、圆角 7、左右 6、负外边距 6 让文字仍对齐列的左缘），点标题就排序；
                    能排序靠这个箭头认，没排时是 muted-foreground（对底 ≥ 3:1），排着序的那一列标题与箭头都是前景色 */}
                <View
                  role="button"
                  testID={`sort:${cell.key}`}
                  ref={(node) => { sortButton = node }}
                  disabled={!props.onSortChange}
                  accessibilityLabel={uiText(direction() === 'ascending' ? 'ui.table.sort_ascending' : direction() === 'descending' ? 'ui.table.sort_descending' : 'ui.table.sort_none', [cell.title])}
                  tooltip={textTooltip(uiText(direction() === 'ascending' ? 'ui.table.sort_ascending' : direction() === 'descending' ? 'ui.table.sort_descending' : 'ui.table.sort_none', [cell.title]))}
                  onPress={toggleSort}
                  class={`group shrink min-w-0 h-6 -mx-1.5 px-1.5 rounded-sm flex-row items-center gap-1 ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint disabled:opacity-40 ${FOCUS_OUTLINE_INSET} ${POINTER}`}
                >
                  {/* 文字颜色直接换，不过渡：Text 颜色过渡的第一帧要 5–36ms（FINDINGS 142） */}
                  <Text class={`shrink truncate ${headerTextClass()} font-medium`} classList={{ 'text-foreground': !!direction(), 'text-muted-foreground group-hover:text-foreground group-active:text-foreground': !direction() }}>
                    {cell.title}
                  </Text>
                  <IconSwap name={direction() === 'ascending' ? 'chevron-up' : direction() === 'descending' ? 'chevron-down' : 'chevrons-up-down'} size={14} color={direction() ? 'foreground' : 'muted-foreground'} />
                </View>
              </If>
              <If when={help}>{(text) => <HelpTip text={text()} testID={`${id()}-help-${cell.key}`} />}</If>
            </View>
          )
        }}
        renderCell={(cell) => {
          // 格子只在这一行变了（行对象换了，见 tableData 的 ROW_REVISION）、文字或选中态变了时由 DataTable 重调；每次重调就是这一行的一份新内容。
          // 格内不再响应式地读行：再跟着 rows() 换一遍，同一格一次换页要建两遍（120fps 门槛，ADR 0027 第 10 条）
          const at = computed(() => rowOf(cell.row))
          // 读显示中的行（shownRows）：换行期间这一格画的是哪一行，勾选的禁用态、操作就按哪一行
          const row = computed(() => {
            const index = at()
            return index === null ? undefined : (shownRows()[index] as Row | undefined)
          })
          // 焦点落在这一行的勾选框或操作上时，当前行跟过来
          const rowControl = () =>
            cellFocus(rowFocus, () => `${cell.row}:${cell.key}`, () => {
              const index = untracked(at)
              if (index !== null) state.active.set(index)
            })
          if (cell.key === SELECT_KEY) {
            return inFixed(() => selectCell(
              <If when={at() !== null}>
                <ChoiceOnTint.Provider value={() => rowTinted(at())}>
                  <CheckBox
                    testID={`${id()}-select-${at()}`}
                    // 读屏名带行号（「选择第 2 行」）：每行都叫「选择」听不出是哪一行（2026-11-27 组件交互复评）
                    accessibilityLabel={uiText('ui.table.select_row_n', [(at() ?? 0) + 1])}
                    checked={state.selected().includes(at() ?? -1)}
                    disabled={!canSelectRow(row())}
                    onChange={() => {
                      const index = untracked(at)
                      if (index !== null) toggle(index)
                    }}
                  />
                </ChoiceOnTint.Provider>
              </If>,
              rowControl(),
            ))
          }
          if (cell.key === ACTIONS_KEY) {
            // 只在操作格里建：每格都建一份的话，换批时整屏格子都跟着重算一遍操作
            const rowActions = computed(() => {
              const current = row()
              if (current === undefined) return NO_ACTIONS
              return actionsByRow().get(current) ?? props.rowActions?.(current, untracked(at) ?? 0) ?? NO_ACTIONS
            })
            const rowActionName = computed(() => {
              const current = row()
              return current === undefined ? undefined : rowName(current, at() ?? 0)
            })
            const focus = rowControl()
            return inFixed(() => (
              <RowActionsCell
                actions={rowActions()}
                owner={owner}
                row={row()}
                rowLabel={rowActionName()}
                paused={busy}
                onAsk={() => state.active.set(untracked(at))}
                inline={props.inlineActions}
                overflow={props.actionsOverflow}
                moreSlot={moreSlot()}
                onFocusChange={(focused) => (focused ? focus.enter() : focus.leave())}
                home={() => table}
                testID={`${id()}-action-${at() ?? cell.row}`}
              />
            ))
          }
          const column = columnOf().get(cell.key)
          // 列的轻重（ADR 0027：首列 500、其余 foreground/70）：一行里先看到名字，其余列不抢
          const tone = column?.emphasis ?? column?.tone ?? (cell.key === leadKey() ? 'primary' : 'secondary')
          const toneClass = tone === 'primary' ? 'text-foreground font-medium' : tone === 'muted' ? 'text-muted-foreground' : 'text-text-secondary'
          const text = () => {
            const lines = column?.lines ?? 1
            const full = cellTip(cell.text, cell.column, lines, tone === 'primary', column?.numeric === true)
            return lines >= 2 ? (
              <Text class={`w-full min-w-0 ${toneClass} ${textClass()}`} classList={{ 'line-clamp-2': column?.lines === 2, 'line-clamp-3': column?.lines === 3, 'tabular-nums': column?.numeric === true }} tooltip={full.tip()} onTextLayout={full.onTextLayout}>
                {cell.text}
              </Text>
            ) : (
              // 宽度要收在格子内边距以内，truncate 才出省略号；否则文字溢出后被格子硬裁，贴着下一列
              <Text class={`shrink min-w-0 truncate ${toneClass} ${textClass()}`} classList={{ 'tabular-nums': column?.numeric === true }} tooltip={full.tip()} onTextLayout={full.onTextLayout}>
                {cell.text}
              </Text>
            )
          }
          const footerCell = () => {
            const content = props.footer?.(cell.key)
            return typeof content === 'string' ? (
              <ClippedText class={`shrink min-w-0 font-medium text-foreground ${textClass()}`} numeric={column?.numeric === true} text={content} />
            ) : (
              content
            )
          }
          // 只看「是不是合计行」「有没有行」：行对象换了不重跑（DataTable 会整格重调），免得同一格一次换页建两遍
          const footerHere = computed(() => isFooter(cell.row))
          const hasRow = computed(() => row() !== undefined)
          const content = () => {
            if (footerHere()) return footerCell()
            if (!hasRow()) return null
            const current = untracked(row) as Row
            return column?.render ? column.render(current, untracked(at) as number) : text()
          }
          // 格子里留给内容的宽
          // computed：别的列量宽、补满等任何一次重算 columns() 都会通知到这里，宽没变就不往下传，否则格里按它挂的全文提示每次都重建、悬停中的提示被收掉
          const room = computed(() => contentWidth(cell.column))
          // 内容直接放进格子，不再包一层：格子自己是横排、带内边距（列的 cellClass，见 CELL_ROW），滚动时每格少建一个视图
          const body = () => <CellRoom.Provider value={room}>{content}</CellRoom.Provider>
          return column?.fixed ? inFixed(body) : body()
        }}
        empty={props.empty ?? emptyView()}
        loadingView={
          <If when={skeletonShown()} else={<View />}>
            <TableSkeleton
              testID={`${id()}-table-loading`}
              header={props.columns.length > 0 ? null : headerHeight()}
              row={rowHeight()}
              count={props.pager?.pageSize ?? 8}
              height={props.columns.length > 0 ? viewportHeight() - headerHeight() : viewportHeight()}
              width={viewportWidth()}
              columns={props.columns.length > 0 ? columns() : []}
              lastLine={props.sizing !== 'content'}
            />
          </If>
        }
        classes={{
          root: 'bg-background',
          // 贴合内容的卡片表格：分隔线画在行顶，最后一行下面不画线，横向滚动条的让位与卡片底边连成内边距，不像多出一截空表尾
          header: props.sizing === 'content' && rows().length > 0 ? HEADER_BG : `${HEADER_BG} border-b border-border`,
          headerCell: `${headerTextClass()} text-muted-foreground font-medium`,
          // 上下各 1pt 常驻（分隔线一边、另一边透明）：选中只换颜色不换线宽，行高固定时内容区不缩、文字不下移
          row: `${props.sizing === 'content' ? 'border-y border-t-border border-b-transparent' : 'border-y border-t-transparent border-b-border'} ${props.onOpen && props.openOnPress !== false ? POINTER : ''}`,
          // 当前行、打开的行见 rowClasses
          rowHover: 'bg-hover-tint',
          cell: `text-foreground ${textClass()}`,
          // 分隔线由 FixedEdge 画；固定列还没量出宽度时才用它。没有行时它会从表头一直画穿空态，也不用
          fixedEdge: rows().length > 0 && unmeasured() ? 'bg-border' : 'bg-transparent',
          // 列右缘的拖动线平时不画（tables-1：表头没有竖线），悬停 / 拖动才出现 2pt brand-strong（非文本指示 ≥ 3:1，与侧栏拖动条一致）。
          // 接指针的是比线宽的拖动带（group），线自己只有 1pt：用 hover: 只在指针正压在线上时才变色，要用 group-hover（NSH 文档写法）
          resizeHandle: 'w-px bg-transparent group-hover:w-0.5 group-hover:bg-brand-strong group-active:w-0.5 group-active:bg-brand-strong',
          moveIndicator: 'bg-text-tertiary',
        }}
      />
      <Each of={['start', 'end'] as const} key={(side) => side}>
        {(side) => (
          <If when={edgeAt(side())}>
            {(offset) => <FixedEdge testID={`${id()}-edge-${side()}`} side={side()} offset={offset()} height={edgeHeight()} />}
          </If>
        )}
      </Each>
      <If when={rows().length > 0 ? fixedWidth('start') : null}>
        {(offset) => <EdgeShadow side="start" offset={offset()} shown={shadowStart()} height={edgeHeight()} />}
      </If>
      <If when={props.headerAccessory}>
        {(accessory) => (
          // 少 1pt：不盖表头底边的分隔线
          <View
            testID={`${id()}-header-accessory`}
            class="absolute top-0 right-0 flex-row"
            style={{ height: headerHeight() - 1, pointerEvents: 'box-none' }}
            onFocusIn={() => accessoryFocus.set(true)}
            onFocusOut={() => accessoryFocus.set(false)}
          >
            <View class="h-full" style={{ width: ACCESSORY_FADE, backgroundImage: headerFade(), pointerEvents: 'none' }} />
            <View class={`h-full flex-row items-center pr-2 ${HEADER_BG}`}>{accessory()()}</View>
          </View>
        )}
      </If>
      <If when={rows().length > 0 ? fixedWidth('end') : null}>
        {(offset) => <EdgeShadow side="end" offset={offset()} shown={shadowEnd()} height={edgeHeight()} />}
      </If>
      <Each of={expandedIndex() >= 0 ? [rows()[expandedIndex()] as Row] : []} key={(row) => row as object}>
        {(row) => (
          <View
            testID={`${id()}-expanded`}
            // 高度只能是行高的整数倍（DataTable 只有一种行高，FINDINGS 137）：多出来的平分到上下，内容离上下边一样远
            class="absolute left-0 right-0 justify-center bg-surface border-t border-border overflow-hidden"
            style={{ top: headerHeight() + (expandedIndex() + 1) * rowHeight(), height: fillerCount() * rowHeight() }}
          >
            <View onLayout={(e) => expandedHeight.set(Math.ceil(e.bounds.size.height))}>{props.renderExpanded?.(row(), untracked(expandedIndex))}</View>
          </View>
        )}
      </Each>
      {/* 换另一份结果、分帧换行时盖住行区（表头以下）的骨架，与真表同几何（行高、列宽、行线）。盖上不过渡（按下那一帧就是骨架），退出才淡出；
          不接指针，点不到靠各交互入口判 busy。第一次要用时才挂，之后留着、只换透明度（见 skeletonMounted），呼吸只在盖着时跑 */}
      <If when={skeletonMounted() && viewportWidth() > 0}>
        <View
          testID={`${id()}-busy`}
          class="absolute left-0 right-0 bottom-0"
          classList={{ [TRANSITION.fade]: !skeletonOn() }}
          style={{ top: headerHeight(), opacity: skeletonOn() ? 1 : 0, pointerEvents: 'none' }}
        >
          <TableSkeleton
            testID={`${id()}-reloading`}
            header={null}
            row={rowHeight()}
            count={Math.max(1, rows().length, untracked(shownRows).length)}
            height={viewportHeight() - headerHeight()}
            width={viewportWidth()}
            columns={columns()}
            lastLine={props.sizing !== 'content'}
            pulse={skeletonOn()}
            fill
          />
        </View>
      </If>
      {/* 底栏写不下时，重查的提示在表头下沿：2pt，压在表头底边里面，不遮行 */}
      <If when={updatingLine()}>
        <View class="absolute left-0 right-0" style={{ top: headerHeight() - 2, pointerEvents: 'none' }}>
          <Progress testID={`${id()}-updating`} indeterminate value={0} accessibilityLabel={uiText('ui.table.updating')} />
        </View>
      </If>
      </View>
      </PressAreaContext.Provider>
      <If when={selectionBar()}>
        <View class={`${FOOTER_ROW} -mt-px pt-px`}>
          <FooterLine />
          <SelectionBar actions={props.selection?.actions(selectedRows()) ?? []} rows={selectedRows()} count={state.selected().length} onClear={() => state.selected.set([])} home={() => table} />
        </View>
      </If>
      <If when={props.pager ? undefined : props.loadMore}>
        {(more) => (
          <LoadMoreBar
            testID={id()}
            loaded={rows().length}
            hasMore={more().hasMore}
            loading={more().loading}
            failed={more().failed}
            total={more().total}
            count={more().count}
            updatedAt={more().updatedAt}
            updateFailed={more().updateFailed}
            // 只有底栏的「重试」会调它：上一批失败后 DataTable 不会为同样多的行再报一次
            onLoadMore={() => {
              props.loadMore?.onLoadMore()
              if (untracked(inputModality) !== 'keyboard') return
              // 按下后「重试」就收走了：键盘按的交给表格，停在最后一行，新的一批从它后面接着走
              if (untracked(state.active) === null) state.active.set(untracked(rows).length - 1)
              table?.focus()
            }}
            updating={more().updating === true || updating()}
            leading={
              props.selection && state.selected().length > 0 ? (
                <SelectionBar actions={props.selection.actions(selectedRows())} rows={selectedRows()} count={state.selected().length} onClear={() => state.selected.set([])} home={() => table} />
              ) : undefined
            }
          />
        )}
      </If>
      <If when={props.pager}>
        <Pager
          testID={id()}
          page={props.pager?.page ?? 1}
          pageSize={props.pager?.pageSize ?? 20}
          pageSizes={props.pager?.pageSizes}
          total={props.pager?.total}
          hasNext={props.pager?.hasNext}
          variant={props.pager?.variant ?? (props.pager?.compact ? 'minimal' : undefined)}
          updatedAt={props.pager?.updatedAt}
          updateFailed={props.pager?.updateFailed}
          updating={props.pager?.updating === true || updating()}
          onPage={(page) => props.pager?.onPage(page)}
          onPageSize={(size) => props.pager?.onPageSize?.(size)}
          leading={
            props.selection && state.selected().length > 0 ? (
              <SelectionBar actions={props.selection.actions(selectedRows())} rows={selectedRows()} count={state.selected().length} onClear={() => state.selected.set([])} home={() => table} />
            ) : undefined
          }
        />
      </If>
    </View>
  )
}
