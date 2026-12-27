import { Text, View, createMotion, effect, reduceMotion, signal, untracked } from 'nsh'
import type { Accessor } from 'nsh'
import { BAR_FILL, BarTargetList } from './BarTarget'
import { controlHeight } from './controlMetrics'
import { DRAW_IN, chartGap } from './chartKit'
import { textTooltip } from './HelpTip'
import { FOCUS_RING } from './motion'
import { DURATION, EASE, TRANSITION } from './motionTokens'
import { TEXT_SIZE } from './textSize'

export type BarTone = keyof typeof BAR_FILL

export type BarListItem = {
  /** 稳定的键：换数据时同一行的条从原长度过渡到新长度 */
  key: string
  label: string
  /** 占整体的比例，0–1；超界裁到底轨内 */
  ratio: number
  /** 写在条末端的数值（「61.5%」） */
  value: string
  /** 行尾一列（人数、变化），右对齐 */
  trailing?: string
  /** 条的颜色：brand 只给要强调的那一档，同方向次一级用 soft，其余 neutral；不好的档用 warning / destructive */
  tone?: BarTone
  /** 任意颜色，优先于 tone */
  color?: string
  testID?: string
}

export type BarTarget = {
  /** 「目标」：写在线上方的牌子、图例和读屏里 */
  label: string
  /** 线画在哪，0–1，和 items 的 ratio 同一把尺 */
  ratio: number
  /** 目标值怎么写：「85%」 */
  value: string
  /** 应当在线以上（满意度，默认）还是以下（等待时长） */
  goal?: 'above' | 'below'
}

export type BarListProps = {
  items: readonly BarListItem[]
  /** 名称列的宽（pt），默认 96；名称放不下截断，悬停看全名 */
  labelWidth?: number
  /** 指向的行变了（移出为 null） */
  onActiveChange?: (index: number | null) => void
  /** 点一行，或聚焦后按回车；给了它每行就是一个按钮 */
  onOpen?: (key: string) => void
  /**
   * 目标线：一条竖虚线贯穿全部行，牌子在上方。没达标的行条换警示色、数值前加记号，默认色是品牌色；
   * 数值单独一列、右对齐，items 换了顺序时整行滑到新位置
   */
  target?: BarTarget
  class?: string
  testID?: string
}

/** 给「100%」留足文字和右侧空白，左边到条末端的距离另按主题计算。 */
const VALUE_ROOM = 38
const GROW = { duration: DURATION.layoutBudget, easing: [...EASE.soft] as [number, number, number, number] }

function Row(props: {
  item: Accessor<BarListItem>
  labelWidth: Accessor<number>
  dimmed: Accessor<boolean>
  onEnter: () => void
  onOpen: Accessor<((key: string) => void) | undefined>
}) {
  // 条是满宽的块往左平移、数值跟着条的末端走：只动变换，原生插值、不触发布局（同 ColumnChart）
  const bar = createMotion({ initial: { translateX: -10000 } })
  const value = createMotion({ initial: { opacity: 0 } })
  // 尾列可选，同一组里每行留给图形的空间可能不同。
  const trackWidth = signal(0)
  let placed = 0
  effect(() => {
    const full = trackWidth()
    if (full <= 0) return
    const gap = Math.min(chartGap(), Math.max(0, full - VALUE_ROOM - 4))
    const width = Math.max(0, full - VALUE_ROOM - gap)
    const ratio = Number.isFinite(props.item().ratio) ? Math.min(1, Math.max(0, props.item().ratio)) : 0
    // 有量就至少露出 4pt，免得 1 个和 0 个看起来一样
    const shown = ratio > 0 ? Math.min(width, Math.max(ratio * width, 4)) : 0
    untracked(() => {
      const first = placed === 0
      const resized = !first && placed !== full
      placed = full
      value.opacity.set(1)
      if (reduceMotion() || resized) {
        bar.translateX.set(shown - full)
        value.translateX.set(shown + gap)
        return
      }
      // 第一次出现从 0 长出来（同 ColumnChart），数值跟着条的末端走
      if (first) {
        bar.translateX.set(-full)
        value.translateX.set(gap)
      }
      const timing = first ? DRAW_IN : GROW
      void bar.translateX.timing(shown - full, timing)
      void value.translateX.timing(shown + gap, timing)
    })
  })
  const accessibility = () => [props.item().label, props.item().value, props.item().trailing].filter(Boolean).join(' ')
  return (
    <View
      testID={props.item().testID}
      accessible
      role={props.onOpen() ? 'button' : 'text'}
      focusable={props.onOpen() !== undefined}
      onPress={props.onOpen() ? () => props.onOpen()!(props.item().key) : undefined}
      accessibilityLabel={accessibility()}
      class={`flex-row items-center ${TRANSITION.fade} ${props.onOpen() ? `rounded-(--r-detail-sm) ${FOCUS_RING}` : ''}`}
      style={{ gap: chartGap() + 6 }}
      classList={{ 'opacity-45': props.dimmed(), 'opacity-100': !props.dimmed() }}
      onMouseEnter={props.onEnter}
    >
      <Text class={`shrink-0 truncate ${TEXT_SIZE.small} text-text-secondary`} style={{ width: props.labelWidth() }} tooltip={textTooltip(props.item().label)}>
        {props.item().label}
      </Text>
      <View class="flex-1 min-w-0 relative" style={{ height: controlHeight('sm', 28) }}>
        <View
          class="absolute inset-0 rounded-(--r-detail-md) overflow-hidden bg-chart-track"
          onLayout={(e) => trackWidth.set(e.bounds.size.width)}
        >
          <View class={`absolute inset-0 rounded-(--r-detail-md) ${TRANSITION.color} ${props.item().color ? '' : BAR_FILL[props.item().tone ?? 'neutral']}`} style={{ ...bar.style, backgroundColor: props.item().color }} />
        </View>
        <View class="absolute inset-y-0 left-0 justify-center" style={{ ...value.style, pointerEvents: 'none' }}>
          <Text class={`${TEXT_SIZE.small} font-semibold tabular-nums text-foreground`}>{props.item().value}</Text>
        </View>
      </View>
      <If when={props.item().trailing !== undefined}>
        <Text class={`shrink-0 min-w-6 text-right ${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>{props.item().trailing ?? ''}</Text>
      </If>
    </View>
  )
}

/**
 * 横条列表（Panelo dashboard-pages-16 的 Delivery）：每行名称、淡色底轨上的条、条末端的数值、行尾一列。
 * 默认只读：每行是一个读屏元素（「满意 30.8% 4」），不进键盘焦点；给了 onOpen 才能点。指向某一行时其余行变淡。
 * 数值总写在条外（前景色）：条里写字在各皮肤的品牌色上对比度保证不了。换数据时条原生过渡，减少动态效果时直接落位
 */
export function BarList(props: BarListProps) {
  const active = signal<number | null>(null)
  const setActive = (index: number | null) => {
    if (untracked(active) === index) return
    active.set(index)
    props.onActiveChange?.(index)
  }
  // 换数据后行数变少：指着的行没了就取消指向，不会剩下整列都淡着
  effect(() => {
    const count = props.items.length
    const i = untracked(active)
    if (i !== null && i >= count) untracked(() => setActive(null))
  })
  const rows = () => (
    <View testID={props.testID} style={{ gap: chartGap() + 6 }} class={props.class} onMouseLeave={() => setActive(null)}>
      <Each of={props.items} key={(item) => item.key}>
        {(item, index) => (
          <Row
            item={item}
            labelWidth={() => props.labelWidth ?? 96}
            dimmed={() => active() !== null && active() !== index()}
            onEnter={() => setActive(index())}
            onOpen={() => props.onOpen}
          />
        )}
      </Each>
    </View>
  )
  return (
    <If when={props.target} else={rows()}>
      {(target) => <BarTargetList {...props} target={target()} active={active()} onEnter={setActive} />}
    </If>
  )
}
