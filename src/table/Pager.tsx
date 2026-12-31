import { Text, View, effect, signal, untracked } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { formatCount } from '../format'
import { textTooltip } from '../HelpTip'
import { Digits } from '../Digits'
import { IconButton } from '../IconButton'
import { joinText, uiText } from '../../text'
import { SelectMenu } from '../SelectMenu'
import { SelectTrigger } from '../SelectTrigger'
import { FooterLine } from './FooterLine'
import { TEXT_SIZE } from '../textSize'
import { present, slot } from '../slot'
import { FOOTER_CONTROL, FOOTER_ROW, FooterStatus, updatedText } from './FooterStatus'
import type { UpdateState } from './FooterStatus'

export type PagerProps = UpdateState & {
  /** 现在是第几页，从 1 数 */
  page: number
  /** 每页几条 */
  pageSize: number
  /** 每页条数能换成哪几档；至少两档、又给了 onPageSize 时才出每页条数的下拉 */
  pageSizes?: readonly number[]
  /** 总条数；不知道时不给，用 hasNext 推有没有下一页 */
  total?: number
  /** 还有没有下一页，不知道总数时给 */
  hasNext?: boolean
  /** 按上一页、下一页时调，给出要去的页 */
  onPage: (page: number) => void
  /** 换每页条数时调；要不要回到第一页由调用方定 */
  onPageSize?: (size: number) => void
  /**
   * default 完整形态：每页条数、范围与总数、上一页「N / M」下一页，窄于 600 时自动折成 minimal；
   * minimal 不论宽窄只留上一页 / 页码 / 下一页（右栏这类窄处）
   * @default 'default'
   */
  variant?: 'default' | 'minimal'
  /**
   * 已弃用，改用 `variant="minimal"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。
   * @deprecated 用 `variant="minimal"`
   */
  compact?: boolean
  /** 底栏左侧（勾选后的批量条）；不给时左侧是更新状态，数据新鲜时空着 */
  leading?: JSX.Element
  /** 默认 `record`；底栏是 `${testID}-pager`，上一页、下一页是 `${testID}-prev`、`${testID}-next`，每页条数是 `${testID}-page-size` */
  testID?: string
}

/** 窄于它（表格与详情并排时的列表栏）自动换成 minimal 形态：只留上一页 / 第 N 页 / 下一页 */
const COMPACT_BELOW = 600

/** 分页的表格底栏，一行注脚（桌面 28 高）：左侧选择栏或更新状态，右侧每页条数、「1–20 / 120」、上一页「N / M」下一页；只有一页时写「共 N 条」，不出翻页 */
export function Pager(props: PagerProps) {
  const id = () => props.testID ?? 'record'
  // 左侧选择栏替掉更新状态：判断与渲染用同一份（slot.ts）
  const leading = slot(() => props.leading)
  const width = signal(0)
  // variant 优先，没给时兼容已弃用的 compact
  const minimal = () => (props.variant ?? (props.compact ? 'minimal' : 'default')) === 'minimal' || (width() > 0 && width() < COMPACT_BELOW)
  const known = () => props.total !== undefined
  const totalPages = () => (known() ? Math.max(1, Math.ceil((props.total ?? 0) / props.pageSize)) : props.page + (props.hasNext ? 1 : 0))
  const rangeText = () => `${(props.page - 1) * props.pageSize + 1}–${Math.min(props.total ?? 0, props.page * props.pageSize)} /`
  const totalText = () => (totalPages() > 1 ? formatCount(props.total ?? 0) : uiText('ui.table.total_items', { value: formatCount(props.total ?? 0) }))
  const updated = () => updatedText(props.updatedAt)
  const pageText = () => (known() ? `${props.page} / ${totalPages()}` : uiText('ui.table.page_index', [props.page]))
  // 每页条数右边整段（范围 + 翻页）的宽取到整点：数字的字宽带小数，不取整时每页条数落在半点上，而原生浮层落在整点，
  // 2× 屏上触发器与浮层的左沿差一个物理像素（FINDINGS 152）。文字一变先放开、按新宽重新取整
  const trailingWidth = signal(0)
  effect(() => {
    rangeText()
    totalText()
    pageText()
    untracked(() => trailingWidth.set(0))
  })
  let previous: ViewRef | undefined
  let next: ViewRef | undefined
  const follow = signal<number | null>(null)
  const step = (page: number) => {
    follow.set(page === 1 || page === totalPages() ? page : null)
    props.onPage(page)
  }
  // 翻到首页 / 末页时，按下的那颗钮变成禁用：把焦点交给另一颗，键盘不丢位置
  effect(() => {
    const target = follow()
    if (target === null || target !== props.page) return
    follow.set(null)
    if (target !== 1 && target !== totalPages()) return
    const destination = target === 1 ? next : previous
    destination?.focus()
  })
  return (
    // 上移 1pt 压住表格底边：最后一行贴底时它的下边线与这条顶线落在同一像素，不叠成 2pt 粗线
    <View testID={`${id()}-pager`} class={`${FOOTER_ROW} -mt-px pt-px gap-3`} onLayout={(e) => width.set(e.bounds.size.width)}>
      <FooterLine />
      <View class="flex-1 min-w-0 flex-row items-center">
        <If when={present(leading())} else={<FooterStatus testID={id()} updatedAt={props.updatedAt} updating={props.updating} updateFailed={props.updateFailed} />}>
          {leading() as JSX.Element}
        </If>
      </View>
      {/* 页脚：每页条数是无底的文字触发器，后面是「1–20 / 120」的范围，最右是上一页、「1 / 6」、下一页；不排页码钮 */}
      <If when={!minimal() && props.onPageSize && (props.pageSizes?.length ?? 0) > 1}>
        <SelectMenu
          testID={`${id()}-page-size-select`}
          accessibilityLabel={uiText('ui.table.page_size_label')}
          options={(props.pageSizes ?? []).map((size) => ({ value: String(size), label: uiText('ui.table.page_size', [size]) }))}
          value={String(props.pageSize)}
          placement="top"
          minWidth={120}
          searchable={false}
          onChange={(value) => props.onPageSize?.(Number(value))}
          trigger={<SelectTrigger testID={`${id()}-page-size`} variant="ghost" size={FOOTER_CONTROL} value={uiText('ui.table.page_size', [props.pageSize])} />}
        />
      </If>
      {/* 每页条数右边整段（范围 + 翻页）的宽取到整点：数字的字宽带小数（多位数的「123 / 4567」），不取整时每页条数落在半点上 */}
      <If when={(!minimal() && known() && (props.total ?? 0) > 0) || totalPages() > 1}>
        <View
          testID={`${id()}-trailing`}
          class="shrink-0 flex-row items-center justify-end gap-3"
          style={{ minWidth: trailingWidth() || undefined }}
          onLayout={(e) => {
            const whole = Math.ceil(e.bounds.size.width)
            if (whole !== untracked(trailingWidth)) trailingWidth.set(whole)
          }}
        >
          <If when={!minimal() && known() && (props.total ?? 0) > 0}>
            <View class="shrink-0 flex-row items-center gap-1">
              <If when={totalPages() > 1}>
                <Text testID={`${id()}-range`} class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
                  {rangeText()}
                </Text>
              </If>
              <Text testID={`${id()}-total`} accessibilityLabel={joinText([uiText('ui.table.total_items', { value: formatCount(props.total ?? 0) }), updated()])} tooltip={textTooltip(updated(), 'top')} class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
                {totalText()}
              </Text>
            </View>
          </If>
          <If when={totalPages() > 1}>
            <View
              testID={`${id()}-pagination`}
              role="navigation"
              accessibilityLabel={uiText('ui.table.pager')}
              class="flex-row items-center gap-0.5"
            >
              <IconButton testID={`${id()}-prev`} size={FOOTER_CONTROL} viewRef={(node) => { previous = node }} icon="chevron-left" label={uiText('ui.table.previous_page')} disabled={props.page <= 1} onPress={() => step(props.page - 1)} />
              {/* 不知道总数（只有「还有下一页」）时没有分母，写「第 N 页」。翻页时只滚页码变了的那几位 */}
              <View class="min-w-10 px-1 items-center">
                <Digits
                  testID={`${id()}-page`}
                  value={pageText()}
                  accessibilityLabel={uiText('ui.table.page_index', [props.page])}
                  accessibilityHint={minimal() ? updated() : undefined}
                  tooltip={minimal() ? textTooltip(updated(), 'top') : undefined}
                  accessibilityLiveRegion="polite"
                  textClass={`${TEXT_SIZE.small} text-muted-foreground`}
                />
              </View>
              <IconButton testID={`${id()}-next`} size={FOOTER_CONTROL} viewRef={(node) => { next = node }} icon="chevron-right" label={uiText('ui.table.next_page')} disabled={props.page >= totalPages()} onPress={() => step(props.page + 1)} />
            </View>
          </If>
        </View>
      </If>
    </View>
  )
}
