import { Text, View, computed, effect, signal, untracked } from 'nsh'
import type { MouseEvent, ScrollRef } from 'nsh'
import { CHART_DIM, CHART_HIT, chartFillClass, chartGap, smallTextWidth } from './chartKit'
import type { ChartLegendProps } from './ChartLegend'
import type { ChartPick } from './chartPick'
import { fullText } from './fullText'
import { FOCUS_OUTLINE_INSET } from './motion'
import { TRANSITION } from './motionTokens'
import { createRowStops } from './rowStops'
import { ScrollArea } from './ScrollArea'
import { TEXT_SIZE } from './textSize'

/** 能指向或点击时一行的高：够点，也够放一行字 */
export const LEGEND_ROW = Math.max(28, CHART_HIT)

/**
 * 图例的行，「哪一项亮着」的账由外面给。环形图旁边的清单和环共用一份：各记各的、互相转告，
 * 清单撤销时报回外面自己的那一项，环会当成选中了它，之后就把外面自己选的清掉
 */
export function LegendRows(props: Omit<ChartLegendProps, 'onActiveChange'> & { pick: ChartPick; /** 能指向 */ pointable: boolean }) {
  const items = computed(() => props.items)
  const pick = props.pick
  const live = () => props.pointable || props.onOpen !== undefined
  const lit = (key: string) => props.active === key
  const dimmed = (key: string) => props.active != null && props.active !== key && items().some((item) => item.key === props.active)
  // 在图上指到清单里看不见的一行时滚过去；指针就在清单上时不动它
  let list: ScrollRef | undefined
  let over = false
  let offset = 0
  const height = signal(0)
  effect(() => {
    const i = items().findIndex((item) => item.key === props.active)
    untracked(() => {
      if (i < 0 || over || !list || height() === 0) return
      const y = i * LEGEND_ROW
      const to = y < offset ? y : y + LEGEND_ROW > offset + height() ? y + LEGEND_ROW - height() : null
      if (to !== null) list.scrollTo({ y: to, animated: true })
    })
  })
  // 两列数字各按最长的一个定宽，位数不一样时上下行也对得齐
  const widest = (least: number, texts: (string | undefined)[]) => Math.max(least, Math.ceil(Math.max(0, ...texts.map((text) => (text ? smallTextWidth(text, 500) : 0)))) + 1)
  const valueW = computed(() => widest(44, items().map((item) => item.value)))
  const trailingW = computed(() => widest(40, items().map((item) => item.trailing)))
  /** 指针上次在哪，移开时也记 */
  let last: { x: number; y: number } | undefined
  /** 换数据、滚动时行会挪到不动的指针下面来，也算移入：位置和上次一样就是这种，不是用户指的 */
  const move = (e: MouseEvent, key: string) => {
    const still = last?.x === e.pagePosition.x && last.y === e.pagePosition.y
    last = e.pagePosition
    if (still) pick.settle(key)
    else pick.point(key)
  }
  const leave = (e: MouseEvent) => {
    over = false
    last = e.pagePosition
    pick.point(null)
  }
  /** 焦点停在哪一行 */
  let focused: string | null = null
  const stops = createRowStops({ order: () => items().map((item) => item.key), at: () => props.active })
  const rows = () => (
    <View testID={props.testID} style={{ gap: live() ? 0 : chartGap() + 4 }} onMouseEnter={() => (over = true)} onMouseLeave={leave}>
      <Each of={items()} key={(item) => item.key}>
        {(item) => {
          const full = fullText(() => item().label)
          const key = untracked(item).key
          const stop = stops.row(key, {
            onFocus: () => {
              focused = key
              pick.focus(key)
            },
            onBlur: () => {
              if (focused === key) focused = null
              pick.blur(key)
            },
          })
          return (
          <View
            ref={stop.ref}
            testID={item().testID}
            class={live() ? `flex-row items-center px-1.5 -mx-1.5 rounded-(--r-detail-sm) ${TRANSITION.color} ${FOCUS_OUTLINE_INSET}` : 'flex-row items-center'}
            // 能指向时，指着哪行由「亮着的是哪一项」说；只能点时自己铺悬停的底
            classList={{ 'bg-hover-tint': live() && lit(item().key), 'hover:bg-hover-tint active:bg-selected-tint': props.onOpen !== undefined }}
            style={{ gap: chartGap() + 2, height: live() ? LEGEND_ROW : undefined }}
            accessible
            role={props.onOpen ? 'button' : undefined}
            focusable={props.onOpen !== undefined && stops.focusable(key)}
            accessibilityLabel={[item().label, item().value, item().trailing].filter(Boolean).join(' ')}
            onMouseEnter={props.pointable ? (e) => move(e, item().key) : undefined}
            onMouseMove={props.pointable ? (e) => move(e, item().key) : undefined}
            onFocus={props.onOpen ? stop.onFocus : undefined}
            // 一直听着：正有焦点时 onOpen 撤掉，失焦要靠它收掉这一行
            onBlur={stop.onBlur}
            onPress={props.onOpen ? (e) => {
              // 选中时外面可能马上撤掉 onOpen、撤掉或者挪走这一行：先取好开哪一行、用哪个开
              const open = props.onOpen
              // 亮着的可能是别的行（行刚挪到指针下面、外面刚改选过、焦点停着时鼠标又指了别的）：跟着换成打开的这一行。
              // 在有焦点的行上按回车算键盘选的，指过别的行再移开会回到它
              if (props.pointable) {
                if (e.clickCount === 0 && focused === key) pick.step(key)
                else pick.press(key, e.clickCount > 0)
              }
              open?.(key)
            } : undefined}
          >
            <View
              testID={item().testID && `${item().testID}-dot`}
              class={`shrink-0 w-2 h-2 rounded-full ${TRANSITION.fade} ${item().color ? '' : chartFillClass(item())}`}
              style={{ backgroundColor: item().color, opacity: dimmed(item().key) ? CHART_DIM : 1 }}
            />
            <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-foreground`} tooltip={full.tip()} onTextLayout={full.onTextLayout}>{item().label}</Text>
            <If when={item().value}>
              <Text class={`shrink-0 ${TEXT_SIZE.small} font-medium text-foreground tabular-nums text-right`} style={{ width: valueW() }}>{item().value ?? ''}</Text>
            </If>
            <If when={item().trailing}>
              <Text class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums text-right`} style={{ width: trailingW() }}>{item().trailing ?? ''}</Text>
            </If>
          </View>
          )
        }}
      </Each>
    </View>
  )
  return (
    <If when={props.class} else={rows()}>
      {() => (
        <ScrollArea fade class={props.class} scrollRef={(node) => (list = node)} onLayout={(e) => height.set(e.bounds.size.height)} onScroll={(e) => (offset = e.offset.y)}>
          <View class="px-1.5 justify-center" style={{ minHeight: height() }}>{rows()}</View>
        </ScrollArea>
      )}
    </If>
  )
}
