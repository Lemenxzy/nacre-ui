import { Text, View, batch, cleanup, computed, createAnimatedValue, effect, platform, reduceMotion, signal, untracked } from 'nsh'
import type { PanEvent, ViewRef } from 'nsh'
import { Tab, Tabs } from 'nsh/base'
import { useActive, useWindowKeymap } from './Activity'
import { DropdownMenu } from './DropdownMenu'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { IconButton } from './IconButton'
import { textTooltip } from './HelpTip'
import { FOCUS_HOST, FOCUS_OUTLINE_PART_INSET, POINTER, SPRING } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE } from './textSize'
import { uiText } from '../text'

/** 文档页签的一颗 */
export type DocumentTabItem<T extends string> = {
  /** 这一颗的值，同一组里不重复 */
  value: T
  /** 看得见的名字，放不下时省略 */
  label: string
  /** 名字前的图标，14 */
  icon?: IconName
  /** 名字后的短后缀（编号），不省略 */
  suffix?: string
  /** 完整的名字，用在悬停提示和读屏名里；不给用 `label` */
  description?: string
  /** 关闭钮的读屏名（「关闭 回访记录」）。第一颗不给就是固定的首页，不能关、不能拖 */
  closeLabel?: string
}

export type DocumentTabsProps<T extends string> = {
  /** 文档页签 */
  variant: 'document'
  /** 各颗文档，按显示顺序。固定首页排第一，不给 closeLabel */
  items: readonly DocumentTabItem<T>[]
  /** 当前文档（受控） */
  value: T
  /** 换到另一颗时传它的值 */
  onChange: (value: T) => void
  /** 点了关闭。只报告是哪一颗，由调用方决定关不关、接着看哪一颗 */
  onClose: (value: T) => void
  /** 给了就能左右拖动。松手时报告含首页和溢出项的完整顺序，不改变选中项 */
  onReorder?: (values: T[]) => void
  /** 整组的读屏名（「打开的文档」） */
  accessibilityLabel: string
  /** 页签组的标识；整条栏是 `${testID}-bar`，每颗 `${testID}-${value}`，关闭钮 `${testID}-${value}-close`，「更多」是 `${testID}-more` */
  testID?: string
  /** 只放布局：外边距 */
  class?: string
}

const MIN_WIDTH = 136
const MAX_WIDTH = 192
const MORE_WIDTH = 36
const ICON_WIDTH = 40

/**
 * 文档页签按传入顺序排列，窄窗保留首页和当前文档。页签与关闭按钮并列，关闭后台文档不会触发选中。
 * 没选中的悬停铺 hover-tint、按下 selected-tint；两颗之间画一条短分隔线，挨着当前页的那条不画
 */
export function DocumentTabs<T extends string>(props: DocumentTabsProps<T>) {
  const room = signal(0)
  const homeWidth = signal(0)
  const windowStart = signal(0)
  const id = (key: string) => props.testID ? `${props.testID}-${key}` : undefined
  const compact = () => room() < 520 && !!props.items[0]?.icon
  const layout = computed(() => {
    const items = props.items
    const home = items[0] && !items[0].closeLabel ? items[0] : undefined
    const pages = home ? items.slice(1) : items
    // 首页按翻译后的实际宽度占位，只有纯图标模式定宽。
    const fixed = home ? compact() ? ICON_WIDTH : homeWidth() : 0
    const space = Math.max(0, room() - fixed)
    const overflow = pages.length * MIN_WIDTH > space
    const available = overflow ? Math.max(0, space - MORE_WIDTH) : space
    const count = overflow ? Math.max(1, Math.floor(available / MIN_WIDTH)) : pages.length
    // 从末尾往前拖当前页时保留这组可见文档，避免松手后整栏跳到前面。
    const selected = pages.findIndex((p) => p.value === props.value)
    const lastStart = Math.min(selected, pages.length - count)
    const start = Math.max(0, selected - count + 1, Math.min(windowStart(), lastStart))
    const end = start + count
    const shown = pages.slice(start, end)
    const hidden = [...pages.slice(0, start), ...pages.slice(end)]
    const width = Math.min(MAX_WIDTH, Math.floor(available / Math.max(shown.length, 1)))
    return { visible: home ? [home, ...shown] : shown, hidden, width, home: home?.value, start, shown }
  })
  const travel = createAnimatedValue(0)
  const moving = signal<{ value: T; initial?: ReturnType<typeof layout> } | null>(null)
  const dragging = () => !!moving()?.initial
  const movable = (value: T) => !!props.onReorder && value !== layout().home && props.items.length > (layout().home === undefined ? 1 : 2)
  const canDrag = (value: T) => movable(value) && layout().shown.length > 1
  const move = (value: T, shift: number) => {
    if (!shift || !movable(value)) return
    const ids = props.items.map((item) => item.value)
    const index = ids.indexOf(value)
    const target = index + shift
    if (index < 0 || target < 0 || target >= ids.length || ids[target] === layout().home) return
    ids.splice(index, 1)
    ids.splice(target, 0, value)
    windowStart.set(layout().start)
    props.onReorder?.(ids)
  }
  const activePage = useActive()
  const keys = useWindowKeymap()
  const end = (value: T, e: PanEvent) => {
    const initial = moving()?.initial
    if (!initial || moving()?.value !== value) return
    const { shown, width, start } = layout()
    const from = shown.findIndex((item) => item.value === value)
    if (!canDrag(value) || from < 0 || !width || width !== initial.width || start !== initial.start
      || shown.length !== initial.shown.length || shown.some((item, i) => item.value !== initial.shown[i].value)) {
      moving.set(null)
      travel.set(0)
      return
    }
    const dx = Math.max(-from * width, Math.min(e.translation.x, (shown.length - 1 - from) * width))
    const shift = e.cancelled ? 0 : Math.sign(dx) * Math.round(Math.abs(dx) / width)
    batch(() => {
      move(value, shift)
      // 新布局已经移动了整格，只吸附剩下的距离。
      const remaining = dx - shift * width
      if (!remaining || reduceMotion()) {
        moving.set(null)
        travel.set(0)
        return
      }
      const settling = { value }
      moving.set(settling)
      travel.set(remaining)
      // 只继承朝落点的速度，快速甩动也不会越过相邻标签。
      const direction = -Math.sign(remaining)
      const limit = Math.abs(remaining) * Math.sqrt(SPRING.crispFast.stiffness)
      const velocity = direction * Math.min(limit, Math.max(0, direction * e.velocity.x))
      const done = () => { if (moving() === settling) moving.set(null) }
      travel.spring(0, { ...SPRING.crispFast, velocity }).then(done, done)
    })
  }
  // 手势直接驱动原生位移。沿途的标签在跨越中线时让位，折返时按原路径复位。
  const movingIndex = computed(() => layout().shown.findIndex((item) => item.value === moving()?.value))
  const translation = (visibleIndex: number) => {
    const { shown, width } = layout()
    const from = movingIndex()
    const index = visibleIndex - (layout().home === undefined ? 0 : 1)
    if (from < 0 || index < 0 || !width || shown.length < 2) return 0
    if (index === from) {
      const bounds = [-from * width, (shown.length - 1 - from) * width]
      return travel.interpolate({ inputRange: bounds, outputRange: bounds })
    }
    const distance = index - from
    const middle = distance - Math.sign(distance) / 2
    return travel.interpolate({
      inputRange: [(middle - 0.25) * width, (middle + 0.25) * width],
      outputRange: distance > 0 ? [0, -width] : [width, 0],
    })
  }
  // 关掉一颗以后焦点交给接替它的当前页
  const stops = new Map<T, ViewRef>()
  return (
    <View class={`shrink-0 h-10 bg-muted px-2 pt-1.5 ${props.class ?? ''}`} testID={id('bar')}>
      <View class="absolute bottom-0 inset-x-0 h-px bg-border" />
      <View class="flex-1 min-w-0 flex-row items-center overflow-hidden" onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
        <Tabs testID={props.testID} orientation="horizontal" accessibilityLabel={props.accessibilityLabel}
          class="flex-1 min-w-0 h-full flex-row" indicatorClass="hidden">
          <Each of={layout().visible} key={(item) => item.value}>
            {(item, index) => {
              let tab: ViewRef | undefined
              const value = untracked(item).value
              cleanup(() => stops.delete(value))
              const focused = signal(false)
              const active = () => props.value === item().value
              // 右边那颗是当前页时，它的左缘已经把两颗分开了
              const beforeActive = () => layout().visible[index() + 1]?.value === props.value
              const home = () => layout().home === item().value
              const lifted = computed(() => moving()?.value === item().value)
              const title = () => item().description ?? item().label
              effect(() => {
                if (!focused() || !active() || !activePage() || !movable(item().value) || dragging()) return
                return keys.bind({
                  'ctrl+shift+left': () => move(item().value, -1),
                  'ctrl+shift+right': () => move(item().value, 1),
                }, { when: 'notEditing', forFocus: true })
              })
              return (
                <View class={`group/tab shrink-0 flex-row items-center h-full rounded-t-lg ${lifted() ? '' : TRANSITION.color}`}
                  classList={{ 'bg-background': active() || lifted() }}
                  onLayout={(e) => {
                    if (home() && !compact()) homeWidth.set(Math.ceil(e.bounds.size.width))
                  }}
                  style={home() ? compact() ? { width: ICON_WIDTH } : { maxWidth: MAX_WIDTH } : {
                    width: layout().width, zIndex: lifted() ? 1 : 0, transform: [{ translateX: translation(index()) }],
                  }}>
                  <View class="min-w-0 h-full flex-row" classList={{ 'flex-1': !home() || compact(), 'shrink': home() && !compact() }}
                    pan={canDrag(item().value) ? { x: travel } : undefined}
                    onPanStart={() => moving.set({ value: item().value, initial: layout() })}
                    onPanEnd={(e) => end(item().value, e)}>
                    <Tab testID={id(item().value)} selected={active()} accessibilityLabel={title()}
                      accessibilityDescription={movable(item().value) ? uiText('ui.tabs.reorder') : undefined}
                      style={{ cursor: canDrag(item().value) ? lifted() && dragging() ? 'grabbing' : 'grab' : undefined }}
                      ref={(node) => {
                        tab = node
                        stops.set(value, node)
                      }}
                      onFocusIn={() => focused.set(true)}
                      onFocusOut={() => focused.set(false)}
                      tooltip={textTooltip(title())} onPress={() => {
                        if (platform.desktop) tab?.focus()
                        if (!active()) props.onChange(item().value)
                      }}
                      class={`${FOCUS_HOST} min-w-0 h-full flex-row items-center gap-1.5 ${POINTER}`}
                      classList={{ 'flex-1 justify-center': home() && compact(), 'shrink px-3': home() && !compact(), 'flex-1 pl-3 pr-1': !home() }}>
                      {/* 按下的底和焦点环包住整枚页签：关闭钮（24 + 右边距 4）在拿焦点的这一段外面 */}
                      <View class={`absolute left-0 top-0 bottom-0 rounded-t-lg ${TRANSITION.color} ${FOCUS_OUTLINE_PART_INSET}`} classList={{ 'group-hover/tab:bg-hover-tint group-active/focus:bg-selected-tint': !active() && !lifted() }} style={{ right: item().closeLabel ? -28 : 0, pointerEvents: 'none' }} />
                      <If when={item().icon}>{(icon) => <Icon name={icon()} size={14} color={active() ? 'foreground' : 'muted-foreground'} />}</If>
                      <If when={!home() || !compact()}>
                        <Text class={`truncate shrink min-w-0 font-medium ${TEXT_SIZE.body}`}
                          classList={{ 'text-foreground': active(), 'text-muted-foreground group-hover/tab:text-foreground group-active/focus:text-foreground': !active() }}>{item().label}</Text>
                      </If>
                      <If when={item().suffix}>
                        <Text class={`shrink-0 tabular-nums text-muted-foreground ${TEXT_SIZE.caption}`} classList={{ 'group-hover/tab:text-text-secondary group-active/focus:text-text-secondary': !active() }}>{item().suffix}</Text>
                      </If>
                    </Tab>
                  </View>
                  <If when={item().closeLabel}>
                    {(label) => <IconButton size="xs" class="mr-1" icon="close" label={label()} testID={id(`${item().value}-close`)}
                      focusable={active()} returnFocus={() => stops.get(untracked(() => props.value))} onPress={() => props.onClose(item().value)} />}
                  </If>
                  <If when={!active() && !beforeActive()}>
                    <View class="absolute right-0 h-4 w-px bg-border" style={{ pointerEvents: 'none' }} />
                  </If>
                </View>
              )
            }}
          </Each>
        </Tabs>
        <If when={layout().hidden.length}>
          <DropdownMenu align="end"
            items={() => layout().hidden.map((item) => ({ label: item.description ?? item.label, onSelect: () => props.onChange(item.value) }))}
            trigger={(open) => <IconButton icon="chevron-down" testID={id('more')} expanded={open()} label={uiText('ui.tabs.more')} />} />
        </If>
      </View>
    </View>
  )
}
