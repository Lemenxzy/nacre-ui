import { Text, View, cleanup, colorScheme, computed, effect, signal, token, untracked } from 'nsh'
import { CellRoom } from './cellRoom'
import { Button } from '../Button'
import { FOCUS_RING, POINTER } from '../motion'
import { DURATION, LOOP_STYLE, TRANSITION } from '../motionTokens'
import { FloatSurface } from '../FloatSurface'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import type { JSX, ViewRef } from 'nsh'
import { DataTable } from 'nsh/base'
import type { DataTableColumn, DataTableContextMenu, DataTablePress, DataTableRef } from 'nsh/base'
import { EmptyState } from '../EmptyState'
import { HelpTip } from '../HelpTip'
import { CheckBox } from '../Checkbox'
import { popupOpen } from '../menu'
import { PopupOwner } from '../popupOwner'
import { PressAreaContext, createPressArea } from '../pressArea'
import type { MenuPoint } from '../menu'
import { useOverlayWindow } from '../overlayWindow'
import { Skeleton, delayed } from '../Skeleton'
import { WindowFocusContext, useActive, useWindowKeymap } from '../Activity'
import { joinText, uiText } from '../../text'
import { Pager } from './Pager'
import type { PagerProps } from './Pager'
import { LoadMoreBar } from './LoadMoreBar'
import type { LoadMoreProps } from './LoadMoreBar'
import { FOOTER_HEIGHT, FOOTER_ROW } from './FooterStatus'
import { openedMenu, shareKeyboard } from './keyboard'
import type { TableKeyboard } from './keyboard'
import { RowActionsCell, SelectionBar, actionsWidth } from './RowActions'
import { createRowLinks, originOf } from './rowIdentity'
import { rowInUse } from './rowRuns'
import { createTableState } from './state'
import type { QueryTableState } from './state'
import type { ActionsOverflow, RowAction } from './RowActions'
import { estimateTextWidth, textTooltip } from '../HelpTip'
import { TEXT_SIZE, TOUCH } from '../textSize'
import { focusedField } from '../focusMemory'
import { keyboardTaken } from '../keyboardHolder'

export type QueryColumn<Row> = {
  key: string
  title: string
  width?: number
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
  sortable?: boolean
  fixed?: boolean | 'left' | 'right'
  /** 不可拖动（列设置里也不可隐藏，由调用方处理） */
  locked?: boolean
  render?: (row: Row, index: number) => JSX.Element
}

export type QuerySort = { key: string; direction: 'ascending' | 'descending' }

export type QueryTableProps<Row> = {
  columns: QueryColumn<Row>[]
  rows: Row[]
  /**
   * 一条记录的标识：后台刷新换了新的行对象时，凭它认出还是同一条，执行中的操作不会被再点一次，开着的确认也接着用。
   * 不给时用行的 id 字段；也没有 id 就按对象认。同一张表会换着放不同种类的记录时，标识里要带上种类，免得两种记录的 id 碰上。
   * 只在这张表还挂着时认得出：表格卸载后重新加载的数据算新的记录
   */
  rowKey?: (row: Row) => string | number
  state?: QueryTableState
  loading?: boolean
  /**
   * 这次加载的是另一份结果（换了分段、筛选、翻页、排序），旧行不再有看的意义：加载一开始行区就盖上骨架，
   * 新行换完再淡出。不给（或原页重查）时加载态是半透明淡化，旧结果照样看得见、滚得动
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
  sort?: QuerySort | null
  onSortChange?: (sort: QuerySort | null) => void
  onColumnMove?: (order: string[]) => void
  /** 给了就能拖列右缘调宽（拖动中每步回调）；列宽由调用方存、再经 columns[].width 传回（受控） */
  onColumnResize?: (key: string, width: number) => void
  /** 单击或回车打开一行（⌘ / ⇧ 点多选时只改选择；openOnPress=false 时单击只选中，双击或回车打开）；详情并排开着时换行即换详情 */
  onOpen?: (row: Row, index: number) => void
  /** 为 false 时单击只选中、不打开，双击或回车才打开；默认 true */
  openOnPress?: boolean
  /** 打开详情的那一行：整行 selection 底常亮（同 macOS 邮件里打开着的那封，与键盘当前行、勾选区分）；非空时 ↑↓ 换行也换详情 */
  opened?: number | null
  /** 「操作」列，固定在最右 */
  rowActions?: (row: Row, index: number) => RowAction[]
  /** 直接显示几个操作，其余收进「…」；只多出一个时怎么放看 actionsOverflow。默认 3 */
  inlineActions?: number
  /**
   * 只多出一个操作时怎么放：absorb 也直接显示；strict 照样收进「…」。各行操作个数不同、又要行尾一致时用 strict
   * @default 'absorb'
   */
  actionsOverflow?: ActionsOverflow
  /**
   * 行内展开的那一行（受控）与它下方的内容：内容铺满表格可视宽、不随列横向滚动，高度按内容取整到行高的倍数。
   * 只在 `sizing="content"` 时生效（表内不竖向滚动）；开合由调用方接在行操作或 onOpen 上
   */
  expanded?: number | null
  renderExpanded?: (row: Row, index: number) => JSX.Element
  /**
   * 表尾合计行：排在最后一行数据之后，按列键给内容（字符串按列的对齐排成 500 字重；不给的列留空）。
   * 列与表体对齐、随表横向滚动；不可选、不进勾选与行操作，悬停不变色。没有数据时不画
   */
  footer?: (key: string) => JSX.Element | string | undefined
  /** 给了就有勾选列与底部批量条 */
  selection?: { actions: (rows: Row[]) => RowAction[]; canSelect?: (row: Row) => boolean }
  onRowContextMenu?: (row: Row, index: number, at: MenuPoint) => void
  /** 右键数据列的表头（可排序与否都报；勾选列、操作列不报） */
  onHeaderContextMenu?: (key: string, at: MenuPoint) => void
  /**
   * 表头行最右端的附件（列设置钮 `ColumnSettingsButton iconOnly`）：叠在表头右端、不占列宽，横向滚动时不动；
   * 底色同表头，左侧短渐隐盖住最后一列表头文字的末尾，渐隐那一段不接指针。表体每一行不受影响
   */
  headerAccessory?: () => JSX.Element
  pager?: PagerProps
  /**
   * 滚动追加（不与 pager 同用）：滚到离最后一行 threshold 行以内、或键盘当前行 / 打开的行走到那里时调 onLoadMore；
   * 底栏写「200 / 450」，加载完写「共 450 条」。追加中不进加载态（不淡化），追加的行接在后面，勾选与当前行不清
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
/** 加载态里请求超过这么久才出转圈；之前只有淡化（见 busy） */
const BUSY_SPINNER_DELAY = 300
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
/** content 档空表的表体高：sm 空态的上下边距 + 图标 + 标题；有说明、有「清空筛选」时各加一行；桌面非 dense 画小号插画，比图标高出 EMPTY_ART */
const EMPTY_BODY = 116
const EMPTY_DESCRIPTION = 18
const EMPTY_ACTION = 36
const EMPTY_ART = 75 + 12 - (20 + 8)
/** 覆盖式横向滚动条的高（scrollbar.ts h-[11px]）加 1 */
const SCROLLBAR_GUTTER = 12
/** 表头底：桌面同表体白底，触控保持 surface 灰底 */
const HEADER_BG = TOUCH ? 'bg-surface' : 'bg-background'
const UPDATING_HEIGHT = 26
const ACTIONS_KEY = '__actions'
/** 表头附件左侧的渐隐宽，盖住最后一列表头文字的末尾 */
const ACCESSORY_FADE = 16
/** 还没量到展开内容时先占几行 */
const EXPANDED_ROWS = 3
/** 格子左右内边距之和（px-3） */
const CELL_PADDING = 24
const FIT_FONT = { small: 12, body: 13 }
/** 可排序表头的箭头、说明图标各自连同间距的占宽 */
const HEADER_ADORNMENT = 18

const clampWidth = (c: { width?: number | null; minWidth?: number | null; maxWidth?: number | null }) =>
  Math.min(c.maxWidth ?? Infinity, Math.max(c.minWidth ?? 0, c.width ?? 120))

/** 首个数据列（第一个左固定的数据列，没有就第一个数据列；勾选列不算）：内边距由 renderCell 给到格子最外层 */
const leadIndexOf = (list: readonly DataTableColumn[]): number => {
  const fixed = list.findIndex((c) => c.key !== SELECT_KEY && (c.fixed === true || c.fixed === 'left'))
  return fixed >= 0 ? fixed : list.findIndex((c) => c.key !== SELECT_KEY && c.key !== ACTIONS_KEY)
}

/**
 * 固定列的边：1pt 分隔线常驻（左侧画在 fixedEdge，右侧是「操作」列的左描边）。内容压在固定列下面时，
 * 在表格上叠一条贯穿表头与表体的 10pt 淡阴影（约 6%），显隐 200ms 淡入淡出、滚到头收起。
 * 叠在表格上而不是画进单元格：单元格各画一段会被表头裁掉，滚动时也逐行重绘、显隐不同步
 */
function EdgeShadow(props: { side: 'start' | 'end'; offset: number; shown: boolean }) {
  return (
    <View
      class="absolute top-0 bottom-0 w-2.5 to-transparent transition-opacity duration-200 ease-ui"
      classList={{
        'bg-linear-to-r from-foreground/6': props.side === 'start',
        'bg-linear-to-l from-foreground/6': props.side === 'end',
        'opacity-100': props.shown,
        'opacity-0': !props.shown,
      }}
      style={{ pointerEvents: 'none', ...(props.side === 'start' ? { left: props.offset } : { right: props.offset }) }}
    />
  )
}

/**
 * 左固定区右缘在表头里的那 1pt：表体的线由 DataTable 的 fixedEdge 画在固定列宽的最后 1pt，但它从表头下沿开始，表头缺一段。
 * 同样叠在表格上补齐（与表体同 x），不写进列的 headerClass：给勾选列表头加 border-r 后，留言记录的勾选用例在无头里约 2/3 次按不中 record-select-1（原因未查明）
 */
function HeaderEdge(props: { left: number; height: number }) {
  return <View class="absolute top-0 w-px bg-border" style={{ pointerEvents: 'none', left: props.left, height: props.height }} />
}

/** 骨架最多画几行：再多已出可视区，多画只是多挂节点 */
const SKELETON_ROWS = 12
/** 骨架灰条高（h-3） */
const BAR_HEIGHT = 12
/** 还没有列时的示意灰条：宽度依次 56 / 80 / 128 / 64 / 96，间距 32，从 12 起 */
const PLACEHOLDER_BARS = [56, 80, 128, 64, 96].map((width, i, list) => ({ width, left: 12 + list.slice(0, i).reduce((sum, w) => sum + w + 32, 0) }))

type SkeletonBar = { key: string; left: number; top: number; width: number; height: number }

/**
 * 首屏骨架：和真表同几何（行同高、行线、列同宽同内边距），数据到了只换内容不跳。
 * 列已知时真表头已经在上面，每列在自己的格子里出一条灰条，左缘与表头文字对齐；还没有列时自己画一条表头带和几条示意。
 * 灰条长度照真实内容：数字列短（列宽约 1/3）、靠右；文本列约占内容区 60%。
 * 挂载要轻：行数只取可视区放得下的（首屏最多 SKELETON_ROWS 行；fill 时按可视高铺满），只画可视宽度以内的列；行线一层、灰条一层，灰条每条一个节点、绝对定位，
 * 整层一个脉动动画（减少动效时不动）
 */
function TableSkeleton(props: { testID: string; header: number | null; row: number; count: number; height: number; width: number; columns: readonly DataTableColumn[]; pulse?: boolean; fill?: boolean }) {
  const barWidth = (column: DataTableColumn) => {
    if (column.key === SELECT_KEY) return 14
    // 操作列：一条短条，示意一两个动作
    if (column.key === ACTIONS_KEY) return Math.max(16, Math.min(32, (column.width ?? 72) - 24))
    const width = column.width ?? 120
    // 数字列：列宽 1/3、最长 48（吃满剩余宽度的数字列不该画出一条长条，真实值多是「7m」「1,284」）
    if (column.align === 'end') return Math.max(16, Math.min(48, Math.round(width / 3)))
    return Math.max(16, Math.min(160, Math.round((width - 24) * 0.6)))
  }
  const headerHeight = () => props.header ?? 0
  const rowCount = () => {
    const room = props.height - headerHeight()
    const fits = room > 0 ? Math.ceil(room / props.row) : SKELETON_ROWS
    // 换批的覆盖层（fill）要盖满可视区，不留一截露出旧行；首屏最多 SKELETON_ROWS 行
    return Math.max(1, Math.min(props.fill ? Infinity : SKELETON_ROWS, props.count, fits))
  }
  // 每行各列灰条的横向位置：按真表的固定列结构排——左固定列在最前、滚动列居中、右固定列（操作列）贴右缘；
  // 滚动列的条到右固定区为止（不压进去、不从下面露出来），起点超出可视宽度的列不画。格子左右各 12 内边距，数字列靠右，勾选列居中
  const layout = computed(() => {
    if (!props.columns.length) return { lanes: PLACEHOLDER_BARS, edge: null as number | null }
    const room = props.width > 0 ? props.width : Infinity
    const isLeft = (c: DataTableColumn) => c.fixed === true || c.fixed === 'left'
    const right = props.columns.filter((c) => c.fixed === 'right')
    const ordered = [...props.columns.filter(isLeft), ...props.columns.filter((c) => !isLeft(c) && c.fixed !== 'right')]
    const rightWidth = right.reduce((sum, c) => sum + (c.width ?? 120), 0)
    const limit = room === Infinity ? Infinity : room - rightWidth
    const out: Array<{ left: number; width: number }> = []
    const place = (column: DataTableColumn, x: number, end: number) => {
      const cell = column.width ?? 120
      const width = barWidth(column)
      const left = column.key === SELECT_KEY ? x + (cell - width) / 2 : column.align === 'end' ? x + cell - 12 - width : x + 12
      const clipped = Math.min(width, end - 12 - left)
      if (clipped >= 16 || (column.key === SELECT_KEY && clipped > 0)) out.push({ left, width: clipped })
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
  const bars = computed(() => {
    const out: SkeletonBar[] = []
    if (props.header !== null) out.push({ key: 'header', left: 12, top: (headerHeight() - 10) / 2, width: 96, height: 10 })
    const list = lanes()
    for (let row = 0; row < rowCount(); row++) {
      const top = headerHeight() + row * props.row + (props.row - BAR_HEIGHT) / 2
      list.forEach((lane, i) => out.push({ key: `${row}:${i}`, left: lane.left, top, width: lane.width, height: BAR_HEIGHT }))
    }
    return out
  })
  return (
    <View testID={props.testID} class="flex-1 bg-background overflow-hidden">
      <If when={props.header !== null}>
        <View class={`${HEADER_BG} border-b border-border`} style={{ height: headerHeight() }} />
      </If>
      <Each of={Array.from({ length: rowCount() }, (_, i) => i)} key="index">
        {() => <View class="border-b border-border" style={{ height: props.row }} />}
      </Each>
      {/* 右固定区（操作列）的左缘，同真表固定列的分隔线 */}
      <If when={layout().edge !== null}>
        <View class="absolute top-0 bottom-0 border-l border-border" style={{ left: (layout().edge ?? 0) - 1, top: headerHeight() }} />
      </If>
      <View class="absolute left-0 top-0 right-0 bottom-0" classList={{ 'motion-safe:animate-pulse': props.pulse !== false }} style={{ pointerEvents: 'none', ...LOOP_STYLE }}>
        <Each of={bars()} key={(bar) => bar.key}>
          {(bar) => <Skeleton pulse={false} class="absolute" style={{ left: bar().left, top: bar().top, width: bar().width, height: bar().height }} />}
        </Each>
      </View>
    </View>
  )
}

/**
 * 表格部分（DataTable），同网页版：分页、行操作、勾选与批量条；另有 ↑↓ 选行、⏎ 打开。
 * 重查与换行期间是加载态（busy）：行区淡化，旧结果仍能滚着看、拖滚动条；单击、回车、勾选、全选、行操作、↑↓、表头排序与右键在各自入口判 busy 后不响应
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
   * 换行期间表格处在加载态（busy），行区盖着一层：给了 replacing 的表是骨架（见 skeletonVeil），没给的是半透明淡化；分帧换行的新旧混排不露出来，换完淡出；点不到（各交互入口判 busy），仍可滚动。
   * 内容没变的新行对象（重查回来同样的数据、切回有缓存的分段后又刷新一次）沿用旧行的编号：DataTable 按行哈希判它没变、格子不重建，也不进换行
   */
  const shownRows = signal<readonly Row[]>(untracked(rows))
  /** 显示的行还没换完（分帧换行进行中）。不拿 shownRows 与 rows() 比身份：调用方常在 JSX 里现切数组（`rows={list().slice(0, 4)}`），每读一次都是新数组 */
  const swapping = signal(false)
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
   * 加载态：从发请求（loading）到最后一批行换完。行区淡化，各交互入口（open、press、toggle、全选、行操作、move、排序、右键）判它后不响应；
   * 淡化层不接指针，滚轮与滚动条照常。淡化随 busy 全程：进入不过渡（立刻变淡；渐入会与分帧换行叠在同几帧里，实测每帧多 2–3ms 布局），
   * 退出用 TRANSITION.fade 渐隐（换完之后，不与换行抢帧）。给了 replacing 的表在换另一份结果、分帧换行时这一层是骨架（见 skeletonVeil）。「数据更新中」小胶囊晚 BUSY_SPINNER_DELAY 才淡入，快的请求只淡一下、不出指示；
   * 胶囊出着时分页条与表下的更新提示不再重复这句
   */
  const busy = computed(() => props.loading === true || swapping())
  const spinnerShown = delayed(busy, BUSY_SPINNER_DELAY)
  /**
   * 该出骨架：只对给了 replacing 的表——换另一份结果的加载还没结束，或正在分帧换行。
   * 行换完之后还在等的刷新（切到有缓存的分段，缓存行先换上、请求还在路上）不算：退回半透明淡化，缓存行看得见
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
  /** 有行可盖时才盖（空表、首屏走骨架） */
  const covering = computed(() => (busy() || skeletonHold()) && shownRows().length > 0)
  /**
   * 行区那一层是骨架（true）还是半透明淡化（false）。盖着时跟着 skeletonWanted / skeletonHold 走：骨架的事完了、还在等刷新就退回淡化；
   * 不盖了先停在最后的值，整层淡出（TRANSITION.fade）的那段里不换样子，淡完再悄悄归零：下一次原页重查从 0 起，骨架不会在淡化上面再淡出一遍
   */
  const skeletonVeil = signal(false)
  /** 骨架层这一下要不要渐隐：只在同一次盖着的过程里从骨架退回淡化时（缓存行换完、刷新还在路上）；新盖上那一下一律不过渡 */
  const skeletonFading = signal(false)
  let wasCovering = false
  let restTimer: ReturnType<typeof setTimeout> | undefined
  effect(() => {
    const on = skeletonWanted() || skeletonHold()
    if (covering()) {
      clearTimeout(restTimer)
      skeletonFading.set(wasCovering && untracked(skeletonVeil) && !on)
      skeletonVeil.set(on)
      wasCovering = true
      return
    }
    if (!wasCovering) return
    wasCovering = false
    restTimer = setTimeout(() => {
      skeletonFading.set(false)
      skeletonVeil.set(false)
    }, DURATION.fast)
  })
  cleanup(() => clearTimeout(restTimer))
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
  const skeletonMounted = computed<boolean>((previous: boolean | undefined) => previous === true || skeletonVeil() || skeletonPrewarm())
  /** 「数据更新中」小胶囊出着：分页条、表下的更新提示此时不再写这句。骨架本身就是加载的提示：盖着骨架时不出胶囊，免得两套提示 */
  const pillShown = computed(() => covering() && spinnerShown() && !skeletonVeil())
  const skeletonCovering = () => covering() && skeletonVeil()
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
  // 操作列宽按当页各行的动作算；只增不减，翻页不抖（同网页版）
  let widestActions = 0
  const actionsColumnWidth = () => {
    widestActions = Math.max(widestActions, actionsWidth(actionLists(), props.inlineActions, props.actionsOverflow))
    return widestActions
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
      align: c.numeric ? 'end' : 'start',
      cellClass: `px-3 ${c.numeric ? CELL_ROW_END : CELL_ROW}`,
      headerClass: 'px-3',
    }))
    // 勾选列固定在最左；表头与行内同一结构（44 宽、勾选框居中），上下对齐
    if (props.selection) list.unshift({ key: SELECT_KEY, title: '', width: 44, minWidth: 44, fixed: 'left', movable: false, resizable: false, cellClass: 'px-0', headerClass: 'px-0' })
    // 列头不写「操作」：每行里就是动作本身，泛泛的列名不带信息（NSH Design Guides「Let context carry context」）
    // 给了 rowActions 就常驻操作列：加载中、空结果时表头照样有它，数据回来其余列不左右挪（无行时宽 = 上次最宽或最小 72）
    if (props.rowActions) {
      // 不画列与列之间的竖线（tables-1：表格只有行线）；固定列滚动时的边界由 fixedEdge 的阴影交代
      const divider = ''
      list.push({ key: ACTIONS_KEY, title: '', width: actionsColumnWidth(), fixed: 'right', movable: false, resizable: false, cellClass: `px-2${divider}`, headerClass: `px-3${divider}` })
    }
    // 列加起来不满一屏：差额补给最后一个滚动列，右固定的「操作」列才会贴着右边、行线铺满（DataTable 的右固定列排在其余列之后，不会自己贴边）
    const room = viewportWidth()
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
    const leadIndex = leadIndexOf(list)
    const lead = leadIndex >= 0 ? list[leadIndex] : undefined
    // 首列的左内边距 = 页面边距（--space-panel）：表头、行内的第一列文字与上面的筛选栏、下面的页脚同一条左缘（tables-1：th / td 的 first:ps-5 与页脚 px-5 同值）
    if (lead) {
      const inset = Math.max(0, (parseFloat(String(token('space-panel'))) || 12) - 12)
      list[leadIndex] = { ...lead, cellClass: `pl-(--space-panel) pr-3 ${lead.align === 'end' ? CELL_ROW_END : CELL_ROW}`, headerClass: 'pl-(--space-panel) pr-3', fitPadding: lead.fitPadding == null ? lead.fitPadding : lead.fitPadding + inset }
    }
    return list
  })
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
  // 阴影竖条的位置：固定列宽度之和，紧贴分隔线（左侧 fixedEdge 画在固定区最后 1pt 上）；有固定列没给宽度时不画，只留分隔线
  const fixedWidth = (side: 'start' | 'end'): number | null => {
    const list = columns().filter((c) => (side === 'end' ? c.fixed === 'right' : c.fixed === true || c.fixed === 'left'))
    if (!list.length || list.some((c) => c.width === undefined || c.width === null)) return null
    return list.reduce((sum, c) => sum + (c.width ?? 0), 0)
  }
  // 表头补线的 x：与表体 fixedEdge 同位（固定列宽之和 − 1）。最后一个左固定列可拖宽时表头右缘已有拖动线，不再叠
  const headerEdgeLeft = (): number | null => {
    const list = columns().filter((c) => c.fixed === true || c.fixed === 'left')
    const width = fixedWidth('start')
    if (width === null || list[list.length - 1]?.resizable) return null
    return width - 1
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

  const resetKey = () => props.resetKey ?? props.pager?.page
  let lastKey = untracked(resetKey)
  effect(() => {
    const key = resetKey()
    if (key === lastKey) return
    lastKey = key
    untracked(() => {
      state.active.set(null)
      state.topRow.set(0)
      // 空结果（0 行）时 scrollToRow(0) 越界，DataTable 会在控制台报 out of range
      if (rows().length > 0) table?.scrollToRow(0, false)
    })
  })
  let lastRows = untracked(rows)
  effect(() => {
    const next = rows()
    const previous = lastRows
    if (next === previous) return
    lastRows = next
    // 滚动追加：原有的行原样在前，新行接在后面，勾选的下标仍指向同样的行
    const appended = previous.length > 0 && next.length > previous.length && previous.every((row, i) => next[i] === row)
    if (!appended) untracked(() => state.selected.set([]))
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
  const move = (delta: number) => {
    if (untracked(busy)) return
    const count = untracked(rows).length
    if (!count) return
    const current = untracked(state.active)
    const next = current === null ? 0 : Math.max(0, Math.min(count - 1, current + delta))
    state.active.set(next)
    table?.scrollToRow(untracked(() => displayOf(next)), false)
    // 详情开着（与表格并排）时，换行即换详情
    if (untracked(() => (props.opened ?? -1) >= 0) && next !== current) open(next)
  }
  const toggle = (index: number) => {
    if (untracked(busy) || !selectable(index)) return
    state.selected.update((list) => (list.includes(index) ? list.filter((i) => i !== index) : [...list, index]))
  }
  const selectableIndices = () => rows().flatMap((_, i) => (selectable(i) ? [i] : []))
  const allChecked = () => selectableIndices().length > 0 && selectableIndices().every((i) => state.selected().includes(i))
  /** 格子里置灰的勾选框、按钮、行操作登记在这里：按在它们身上只选中这一行，不打开（pressArea.ts） */
  const pressArea = createPressArea()
  /** 固定列里的控件另记一份：横向滚动后，中间列的控件会滑到固定列底下，按在固定列上时不该算它们 */
  const fixedArea = createPressArea()
  const isFixed = (index: number | null | undefined) => index !== null && index !== undefined && !!columns()[index]?.fixed
  const press = (e: DataTablePress) => {
    keyboardTaken(window)
    if (untracked(busy)) return
    const row = untracked(() => rowOf(e.row))
    if (row === null) return
    if (props.selection && (e.platform || e.shift)) {
      const anchor = untracked(state.active) ?? row
      if (e.shift) {
        const [from, to] = anchor < row ? [anchor, row] : [row, anchor]
        state.selected.set(Array.from({ length: to - from + 1 }, (_, i) => from + i).filter(selectable))
      } else toggle(row)
      state.active.set(row)
      return
    }
    state.active.set(row)
    // 单击即打开（同 macOS 邮件：详情在表格旁边并排显示，单击一行就看它）；带 ⌘ / ⇧ 的点只改选择，openOnPress=false 时单击只选中、双击打开
    if (!e.platform && !e.shift && (props.openOnPress !== false || e.clicks >= 2)) (untracked(() => isFixed(e.column)) ? fixedArea : pressArea).press(() => open(row))
  }
  // 表格自己的方向键落到垫行、合计行上：顺着方向落到相邻的数据行
  const selectDisplay = (display: number | null) => {
    if (display === null) return state.active.set(null)
    const row = untracked(() => rowOf(display))
    if (row !== null) return state.active.set(row)
    const current = untracked(state.active)
    const at = untracked(expandedIndex)
    const last = untracked(rows).length - 1
    const target = untracked(() => isFooter(display)) ? last : current === at ? Math.min(last, at + 1) : at
    state.active.set(target)
    table?.select({ row: untracked(() => displayOf(target)) })
  }

  // ↑↓ ⏎：arrowKeys="focus" 时只在焦点在表格里时绑；库里有浮层开着（筛选下拉、每页条数、行操作菜单）时解绑，让浮层里的列表收键；关掉后重新绑上。
  // 所在页面隐藏（保活）时也解绑，隐藏的表格不跟着当前页面换行
  const focusInside = signal(false)
  const gridFocus = signal(false)
  const active = useActive()
  const windowKeys = useWindowKeymap()
  /**
   * 焦点进表格时没有当前行（Tab / Shift+Tab 落进来），就把第一行设成当前行：焦点指示落在行上（淡品牌底），不在内容上叠整块焦点框
   * （component-standard §15 D1 D2；同 WAI-ARIA grid「进入时焦点落在第一格」）。推到下一拍再看：指针按下进来时，DataTable 在按下那一刻
   * 已经选了被按的行，这时当前行不再为空，不会先闪第一行。
   * 焦点落在行里的控件上、或在格子里打开的菜单上（含刚收起、焦点回到触发器）时不设：控件自己有焦点环；
   * 设了会重建第一行的格子，刚打开的菜单、刚拿回焦点的触发器跟着没了（FINDINGS 208）
   */
  const enterWithoutRow = () => {
    if (controlFocused || ownPopups > 0) return
    setTimeout(() => {
      if (untracked(gridFocus) && ownPopups === 0 && untracked(state.active) === null && untracked(rows).length > 0) state.active.set(0)
    }, 0)
  }
  /** 从这张表格的格子里打开的浮层还开着几个。表格外面的不算：它自己放在对话框、气泡里时，Tab 进来照常要有当前行 */
  let ownPopups = 0
  const holdOwnPopup = () => {
    ownPopups += 1
    // 收起后焦点要过几毫秒才回到触发器，晚于 setTimeout 0，留两帧
    return () => requestAnimationFrame(() => requestAnimationFrame(() => { ownPopups -= 1 }))
  }
  /** 这一次焦点落在行里的控件上。控件先于表格收到，只在这一拍里有效 */
  let controlFocused = false
  const focusControl = () => {
    controlFocused = true
    setTimeout(() => { controlFocused = false }, 0)
  }
  props.focusRef?.(() => {
    if (!table || untracked(rows).length === 0) return false
    // 进表就有当前行（同 Tab 落进来）：直接设上，不等 onFocusIn 的下一拍，紧跟着的 ↓ 从第一行往下走
    if (untracked(state.active) === null) state.active.set(0)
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
      if (untracked(active) && !focusedField()) table?.focus()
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
    if (!gridFocus() || !active() || popupOpen()) return
    // 行模式的 Tab 交回系统遍历；方向键仍用于表格导航（FINDINGS 92）。
    const leave = () => table?.blur()
    return windowKeys.bind({ tab: leave, 'shift+tab': leave }, { when: 'notEditing', overFocused: true, passThrough: true })
  })
  effect(() => {
    if (popupOpen() || !active() || props.keyboard === false) return
    if (props.arrowKeys !== 'page' && !focusInside()) return
    return windowKeys.bind(
      {
        up: () => move(-1),
        down: () => move(1),
        enter: () => {
          const index = untracked(state.active)
          if (index !== null) open(index)
        },
      },
      { when: 'notEditing' },
    )
  })

  /**
   * 行底：打开详情的行与勾选的行都是中性 selected-tint（ADR 0028：选中不带品牌色）；键盘当前行（DataTable 的 selection）与右键指向的行（rowActive）由 classes 给 selected-tint。
   * 不画竖条之类的装饰（2026-11-27 用户定：竖条是 AI 味），打开着的行靠整行底色认
   */
  const rowClasses = computed(() => {
    const picked = new Set(state.selected())
    const opened = props.opened ?? -1
    const classes: string[] = rows().map((_, i) => (i === opened || picked.has(i) ? 'bg-selected-tint' : ''))
    // 垫行在展开内容底下，合计行不随悬停、选中变色：行自己的底排在各状态之后，盖住它们
    if (expandedIndex() >= 0) classes.splice(expandedIndex() + 1, 0, ...Array.from({ length: fillerCount() }, () => 'bg-background'))
    if (hasFooter()) classes.push('bg-surface')
    return classes
  })
  /** 固定列的格子：里面的控件登记到 fixedArea。收函数：内容要在套上之后才建，先建好的会登记到外面那份 */
  const inFixed = (content: () => JSX.Element) => <PressAreaContext.Provider value={fixedArea}>{content}</PressAreaContext.Provider>
  /** 勾选列的格子（表头与行内同一结构）：44 宽里居中 */
  const selectCell = (content: JSX.Element) => <View class="flex-1 flex-row items-center justify-center">{content}</View>
  const textClass = () => (dense() ? TEXT_SIZE.small : TEXT_SIZE.body)
  /**
   * 全文提示只挂在放不下的文字上（会被截断 / 夹行的那些；component-standard §6）：按列宽减格子内边距 24 粗估。
   * NSH 量不到 Text 是否真被截断，estimateTextWidth 偏窄，留 15% 余量宁可多挂；列没给宽度时照旧挂
   */
  const cellTip = (text: string, column: number, lines: number) => {
    const width = columns()[column]?.width
    if (width != null && estimateTextWidth(text, dense() ? 12 : 13) * 1.15 <= (width - 24) * lines) return undefined
    return textTooltip(text)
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
  const emptyArt = () => !dense() && !TOUCH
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
          <Button testID={`${id()}-empty-clear`} size="xs" variant="secondary" onPress={() => props.onClearFilters?.()}>
            {uiText('ui.filter.clear')}
          </Button>
        }
      />
    ) : (
      <EmptyState testID={`${id()}-empty`} size="sm" art={emptyArt() ? 'no-data' : undefined} icon="clipboard-list" title={props.emptyTitle ?? uiText('ui.common.no_data')} description={props.emptyDescription} />
    )
  const selectionBar = () => !props.pager && !props.loadMore && !!props.selection && state.selected().length > 0
  const updatingLine = () => props.loading === true && !props.pager && !props.loadMore && !covering()
  /** content 档的总高：根节点的顶线 + 表头 + 行（空表是空态）+ 横向滚动条让位 + 更新提示 + 分页条 / 批量条 */
  const contentHeight = () => {
    const filtered = !!props.onClearFilters
    const empty = EMPTY_BODY + (emptyArt() ? EMPTY_ART : 0) + (filtered || props.emptyDescription ? EMPTY_DESCRIPTION : 0) + (filtered ? EMPTY_ACTION : 0)
    const body = rows().length > 0 ? displayCount() * rowHeight() : empty
    const gutter = rows().length > 0 && overflowX() ? SCROLLBAR_GUTTER : 0
    const footer = props.pager || props.loadMore || selectionBar() ? FOOTER_HEIGHT : 0
    return (props.borderTop === false ? 0 : 1) + headerHeight() + body + gutter + (updatingLine() ? UPDATING_HEIGHT : 0) + footer
  }
  const selectedRows = () => state.selected().flatMap((i) => (i in rows() ? [rows()[i] as Row] : []))
  const contextMenu = (e: DataTableContextMenu) => {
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
    table?.clearMenuTarget()
  }

  return (
    <View
      testID={`${id()}-table`} role="group" accessibilityState={{ busy: busy() }}
      class="min-h-0"
      classList={{ 'flex-1': props.sizing !== 'content', 'border-t border-border': props.borderTop !== false }}
      style={props.sizing === 'content' ? { height: contentHeight() } : undefined}
      onFocusIn={() => focusInside.set(true)} onFocusOut={() => focusInside.set(false)}>
      {/* 格子里开的浮层记在 ownPopups 上 */}
      <PopupOwner.Provider value={holdOwnPopup}>
        <PressAreaContext.Provider value={pressArea}>
        <View class="relative flex-1 min-h-0"
          // 行按下（onRowPress）不带坐标，这里先记落点；鼠标和手指都会来，总在行按下之前
          onTouchStartCapture={(e) => {
            const point = { x: e.pageX, y: e.pageY }
            pressArea.downAt(point)
            fixedArea.downAt(point)
          }}
          onFocusIn={() => {
            gridFocus.set(true)
            enterWithoutRow()
          }}
          onFocusOut={() => gridFocus.set(false)}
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
          columns={columns()}
          data={tableData()}
          rowHeight={rowHeight()}
          headerHeight={headerHeight()}
          fontSize={dense() ? 12 : 13}
          columnSelectable={false}
          selectOnModifierPress={!props.selection}
          selection={state.active() === null ? null : { row: displayOf(state.active() as number) }}
          rowClasses={rowClasses()}
          // 只在没有行时交给 DataTable 的加载态（出骨架）；有行时留着旧结果，由行区自己的淡化层表达加载
          loading={props.loading === true && shownRows().length === 0}
          hasMore={props.loadMore?.hasMore === true && !props.loadMore.loading && !props.loadMore.failed && !busy()}
          loadMoreThreshold={props.loadMore?.threshold ?? LOAD_MORE_THRESHOLD}
          onLoadMore={loadMore}
          verticalScrollbar={props.verticalScrollbar ?? null}
          onRowPress={press}
          onSelectionChange={(e) => selectDisplay(e.selection?.row ?? null)}
          onRowActivate={(e) => {
            const row = untracked(() => rowOf(e.row))
            if (row !== null && active() && !popupOpen() && props.keyboard !== false) open(row)
          }}
          onColumnMove={(e) => props.onColumnMove?.(e.order.filter((key) => key !== SELECT_KEY && key !== ACTIONS_KEY))}
          onColumnResize={(e) => {
            if (e.key !== SELECT_KEY && e.key !== ACTIONS_KEY) props.onColumnResize?.(e.key, e.width)
          }}
          onVisibleRowsChange={(e) => state.topRow.set(e.range.start)}
          onVisibleColumnsChange={(e) => visibleColumns.set({ start: e.range.start, end: e.range.end })}
          onContextMenu={contextMenu}
          renderHeaderCell={(cell) => {
            if (cell.key === SELECT_KEY) {
              const mixed = () => !allChecked() && state.selected().length > 0
              return selectCell(
                <CheckBox
                  testID={`${id()}-select-all`}
                  label={uiText('ui.common.select_all')}
                  checked={allChecked()}
                  mixed={mixed()}
                  disabled={selectableIndices().length === 0}
                  onChange={(checked) => {
                    if (!untracked(busy)) state.selected.set(checked ? selectableIndices() : [])
                  }}
                />,
              )
            }
            const column = () => columnOf().get(cell.key)
            const help = column()?.help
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
              <View class="flex-1 min-w-0 flex-row items-center gap-1" classList={{ 'justify-end': columnOf().get(cell.key)?.numeric === true }}>
                <If
                  when={column()?.sortable}
                  else={
                    <Text class={`shrink truncate ${TEXT_SIZE.small} font-medium text-muted-foreground`}>{cell.title}</Text>
                  }
                >
                  {/* 可排序的列头：标题和箭头是同一个按钮（tables-1：h-7、圆角 7、左右 6、负外边距 6 让文字仍对齐列的左缘），点标题就排序；
                      未排序时箭头退到一半，排着序的那一列标题与箭头都是前景色 */}
                  <View
                    role="button"
                    testID={`sort:${cell.key}`}
                    ref={(node) => { sortButton = node }}
                    disabled={!props.onSortChange}
                    accessibilityLabel={uiText(direction() === 'ascending' ? 'ui.table.sort_ascending' : direction() === 'descending' ? 'ui.table.sort_descending' : 'ui.table.sort_none', [cell.title])}
                    tooltip={textTooltip(uiText(direction() === 'ascending' ? 'ui.table.sort_ascending' : direction() === 'descending' ? 'ui.table.sort_descending' : 'ui.table.sort_none', [cell.title]))}
                    onPress={toggleSort}
                    class={`group shrink min-w-0 h-6 -mx-1.5 px-1.5 rounded-sm flex-row items-center gap-1 ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint disabled:opacity-40 ${FOCUS_RING} ${POINTER}`}
                  >
                    {/* 文字颜色直接换，不过渡：Text 颜色过渡的第一帧要 5–36ms（FINDINGS 142） */}
                    <Text class={`shrink truncate ${TEXT_SIZE.small} font-medium`} classList={{ 'text-foreground': !!direction(), 'text-muted-foreground group-hover:text-foreground': !direction() }}>
                      {cell.title}
                    </Text>
                    <View classList={{ 'opacity-50 group-hover:opacity-100': !direction() }}>
                      <Icon name={direction() === 'ascending' ? 'chevron-up' : direction() === 'descending' ? 'chevron-down' : 'chevrons-up-down'} size={14} color={direction() ? 'foreground' : 'muted-foreground'} />
                    </View>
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
            if (cell.key === SELECT_KEY) {
              return inFixed(() => selectCell(
                <If when={at() !== null}>
                  <CheckBox
                    testID={`${id()}-select-${at()}`}
                    // 读屏名带行号（「选择第 2 行」）：每行都叫「选择」听不出是哪一行（2026-11-27 组件交互复评）
                    label={uiText('ui.table.select_row_n', [(at() ?? 0) + 1])}
                    checked={state.selected().includes(at() ?? -1)}
                    disabled={!canSelectRow(row())}
                    onChange={() => {
                      const index = untracked(at)
                      if (index === null) return
                      toggle(index)
                      state.active.set(index)
                    }}
                  />
                </If>,
              ))
            }
            if (cell.key === ACTIONS_KEY) {
              // 只在操作格里建：每格都建一份的话，换批时整屏格子都跟着重算一遍操作
              const rowActions = computed(() => {
                const current = row()
                if (current === undefined) return NO_ACTIONS
                return actionsByRow().get(current) ?? props.rowActions?.(current, untracked(at) ?? 0) ?? NO_ACTIONS
              })
              return inFixed(() => (
                <RowActionsCell actions={rowActions()} owner={owner} row={row()} paused={busy} onAsk={() => state.active.set(untracked(at))} onFocusIn={focusControl} inline={props.inlineActions} overflow={props.actionsOverflow} testID={`${id()}-action-${at() ?? cell.row}`} />
              ))
            }
            const column = columnOf().get(cell.key)
            // 列的轻重（ADR 0027：首列 500、其余 foreground/70）：一行里先看到名字，其余列不抢
            const tone = column?.emphasis ?? column?.tone ?? (cell.key === leadKey() ? 'primary' : 'secondary')
            const toneClass = tone === 'primary' ? 'text-foreground font-medium' : tone === 'muted' ? 'text-muted-foreground' : 'text-text-secondary'
            const text = () =>
              (column?.lines ?? 1) >= 2 ? (
                <Text class={`w-full min-w-0 ${toneClass} ${textClass()}`} classList={{ 'line-clamp-2': column?.lines === 2, 'line-clamp-3': column?.lines === 3, 'tabular-nums': column?.numeric === true }} tooltip={cellTip(cell.text, cell.column, column?.lines ?? 1)}>
                  {cell.text}
                </Text>
              ) : (
                // 宽度要收在格子内边距以内，truncate 才出省略号；否则文字溢出后被格子硬裁，贴着下一列
                <Text class={`shrink min-w-0 truncate ${toneClass} ${textClass()}`} classList={{ 'tabular-nums': column?.numeric === true }} tooltip={cellTip(cell.text, cell.column, 1)}>
                  {cell.text}
                </Text>
              )
            const footerCell = () => {
              const content = props.footer?.(cell.key)
              return typeof content === 'string' ? (
                <Text class={`shrink min-w-0 truncate font-medium text-foreground ${textClass()}`} classList={{ 'tabular-nums': column?.numeric === true }}>
                  {content}
                </Text>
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
            // 格子里留给内容的宽：首列左边是页面边距、右边 12，其余列左右各 12（cellClass px-3）
            // computed：别的列量宽、补满等任何一次重算 columns() 都会通知到这里，宽没变就不往下传，否则格里按它挂的全文提示每次都重建、悬停中的提示被收掉
            const room = computed(() => {
              const width = columns()[cell.column]?.width
              if (width == null) return undefined
              return width - (cell.key === leadKey() ? (parseFloat(String(token('space-panel'))) || 12) + 12 : CELL_PADDING)
            })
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
              />
            </If>
          }
          classes={{
            root: 'bg-background',
            // 贴合内容的卡片表格：分隔线画在行顶，最后一行下面不画线，横向滚动条的让位与卡片底边连成内边距，不像多出一截空表尾
            header: props.sizing === 'content' && rows().length > 0 ? HEADER_BG : `${HEADER_BG} border-b border-border`,
            headerCell: `${TOUCH ? TEXT_SIZE.small : textClass()} text-muted-foreground font-medium`,
            // 上下各 1pt 常驻（分隔线一边、另一边透明）：选中只换颜色不换线宽，行高固定时内容区不缩、文字不下移
            row: `${props.sizing === 'content' ? 'border-y border-t-border border-b-transparent' : 'border-y border-t-transparent border-b-border'} ${props.onOpen && props.openOnPress !== false ? POINTER : ''}`,
            rowHover: 'bg-hover-tint',
            // 键盘当前行（回车将打开的行）：只换淡品牌底，不画上下描边——复合控件的当前项只用底色（component-standard §15 D1 D2），
            // 同 macOS 表格：有焦点时当前行是强调色淡底，焦点离开后退成中性灰（selected-tint），仍看得出停在哪一行。批量勾选仍用勾选框，已打开详情是整行 selection 底。
            rowSelected: gridFocus() ? 'bg-selection' : 'bg-selected-tint',
            rowActive: 'bg-selected-tint',
            cell: `text-foreground ${textClass()}`,
            // 没有行时固定列的分隔线会从表头一直画穿空态，空表不画
            fixedEdge: rows().length === 0 ? 'bg-transparent' : 'bg-border',
            // 列右缘的拖动线平时不画（tables-1：表头没有竖线），悬停 / 拖动才出现 2pt brand-strong（非文本指示 ≥ 3:1，与侧栏拖动条一致）。
            // 接指针的是比线宽的拖动带（group），线自己只有 1pt：用 hover: 只在指针正压在线上时才变色，要用 group-hover（NSH 文档写法）
            resizeHandle: 'w-px bg-transparent group-hover:w-0.5 group-hover:bg-brand-strong group-active:w-0.5 group-active:bg-brand-strong',
            moveIndicator: 'bg-text-tertiary',
          }}
        />
        <If when={rows().length > 0 ? fixedWidth('start') : null}>
          {(offset) => <EdgeShadow side="start" offset={offset()} shown={shadowStart()} />}
        </If>
        <If when={headerEdgeLeft()}>{(left) => <HeaderEdge left={left()} height={headerHeight()} />}</If>
        <If when={props.headerAccessory}>
          {(accessory) => (
            // 少 1pt：不盖表头底边的分隔线
            <View testID={`${id()}-header-accessory`} class="absolute top-0 right-0 flex-row" style={{ height: headerHeight() - 1, pointerEvents: 'box-none' }}>
              <View class="h-full" style={{ width: ACCESSORY_FADE, backgroundImage: headerFade(), pointerEvents: 'none' }} />
              <View class={`h-full flex-row items-center pr-2 ${HEADER_BG}`}>{accessory()()}</View>
            </View>
          )}
        </If>
        <If when={rows().length > 0 ? fixedWidth('end') : null}>
          {(offset) => <EdgeShadow side="end" offset={offset()} shown={shadowEnd()} />}
        </If>
        <Each of={expandedIndex() >= 0 ? [rows()[expandedIndex()] as Row] : []} key={(row) => row as object}>
          {(row) => (
            <View
              testID={`${id()}-expanded`}
              class="absolute left-0 right-0 bg-surface border-t border-border overflow-hidden"
              style={{ top: headerHeight() + (expandedIndex() + 1) * rowHeight(), height: fillerCount() * rowHeight() }}
            >
              <View onLayout={(e) => expandedHeight.set(Math.ceil(e.bounds.size.height))}>{props.renderExpanded?.(row(), untracked(expandedIndex))}</View>
            </View>
          )}
        </Each>
        {/* 加载态：叠在行区（表头以下）的一层，常驻、只换透明度：原页重查是半透明淡化，换另一份结果、分帧换行时是骨架（skeletonVeil）。不接指针，旧结果照样滚、拖滚动条，点不到靠各交互入口判 busy */}
        <View
          testID={`${id()}-busy`}
          class="absolute left-0 right-0 bottom-0 items-center"
          classList={{ [TRANSITION.fade]: !covering(), 'bg-background/60': !skeletonVeil() }}
          style={{ top: headerHeight(), opacity: covering() ? 1 : 0, pointerEvents: 'none' }}
        >
          {/* 骨架与真表同几何（行高、列宽、行线），铺满可视区；第一次要用时才挂，之后留着、只换透明度（见 skeletonMounted）。呼吸只在盖着时跑 */}
          <If when={skeletonMounted() && viewportWidth() > 0}>
            {/* 盖上不过渡（按下那一帧就是骨架）；同一次盖着里退回淡化时渐隐（见 skeletonFading） */}
            <View testID={`${id()}-skeleton`} class="absolute left-0 right-0 top-0 bottom-0" classList={{ [TRANSITION.fade]: skeletonFading() }} style={{ opacity: skeletonVeil() ? 1 : 0 }}>
              <TableSkeleton
                testID={`${id()}-reloading`}
                header={null}
                row={rowHeight()}
                count={Math.max(1, rows().length, untracked(shownRows).length)}
                height={viewportHeight() - headerHeight()}
                width={viewportWidth()}
                columns={columns()}
                pulse={covering() && skeletonVeil()}
                fill
              />
            </View>
          </If>
          {/* 指示是一枚浮起的小胶囊（FloatSurface），不直接画在行字上。转圈图标只在胶囊出着时挂（不常驻转），占位的 14pt 常在，淡出时胶囊不变宽 */}
          <FloatSurface class={`mt-6 flex-row items-center gap-2 h-8 px-3 ${TRANSITION.fade}`} style={{ opacity: pillShown() ? 1 : 0 }}>
            <View class="w-3.5 h-3.5">
              <If when={pillShown()}>
                <Icon name="loader" size={14} color="muted-foreground" />
              </If>
            </View>
            <Text testID={`${id()}-updating`} accessibilityElementsHidden={!pillShown()} accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-muted-foreground`}>
              {uiText('ui.table.updating')}
            </Text>
          </FloatSurface>
        </View>
        </View>
        </PressAreaContext.Provider>
      </PopupOwner.Provider>
      <If when={updatingLine()}>
        <Text accessibilityLiveRegion="polite" class={`h-6.5 px-3 py-1 ${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.table.updating')}</Text>
      </If>
      <If when={selectionBar()}>
        <View class={FOOTER_ROW}>
          <SelectionBar actions={props.selection?.actions(selectedRows()) ?? []} rows={selectedRows()} count={state.selected().length} onClear={() => state.selected.set([])} />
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
            updatedAt={more().updatedAt}
            updateFailed={more().updateFailed}
            // 只有底栏的「重试」会调它：上一批失败后 DataTable 不会为同样多的行再报一次
            onLoadMore={() => props.loadMore?.onLoadMore()}
            updating={(more().updating === true || props.loading === true) && !pillShown() && !skeletonCovering()}
            leading={
              props.selection && state.selected().length > 0 ? (
                <SelectionBar actions={props.selection.actions(selectedRows())} rows={selectedRows()} count={state.selected().length} onClear={() => state.selected.set([])} />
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
          variant={props.pager?.variant}
          compact={props.pager?.compact}
          updatedAt={props.pager?.updatedAt}
          updateFailed={props.pager?.updateFailed}
          updating={(props.pager?.updating === true || props.loading === true) && !pillShown() && !skeletonCovering()}
          onPage={(page) => props.pager?.onPage(page)}
          onPageSize={(size) => props.pager?.onPageSize?.(size)}
          leading={
            props.selection && state.selected().length > 0 ? (
              <SelectionBar actions={props.selection.actions(selectedRows())} rows={selectedRows()} count={state.selected().length} onClear={() => state.selected.set([])} />
            ) : undefined
          }
        />
      </If>
    </View>
  )
}
