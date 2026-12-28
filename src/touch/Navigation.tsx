import { Text, View, createMotion, effect, safeArea, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { touchPressOverlay, touchTextStyle } from './page'
import { Badge } from '../Badge'
import { Icon } from '../Icon'
import type { IconName } from '../Icon'
import { FOCUS_RING_INSET, springTo } from '../motion'
import { TRANSITION } from '../motionTokens'
import { FLOAT_RING_CLASS, glassControlStyle, glassLensStyle } from '../surface'
import { usePressBlock } from '../pressArea'

export type TouchActionProps = {
  label: string
  onPress: () => void
  testID?: string
  disabled?: boolean
  expanded?: boolean
  /** 外层（48 点击区）在父级里的布局，如撑满所在行（`flex-1 min-w-0`）；不改底色与按下态 */
  class?: string
  /** 内层（按下底包住的图形）的排法，给了就替换默认的 `px-1 items-center justify-center`：头像加两行字的标题区写 `self-stretch flex-row items-center gap-2 px-1` */
  contentClass?: string
  children: JSX.Element
}

/**
 * 工具栏和输入区共用的触控操作：点击区 48pt，按下底与焦点环只包住图形（内层 36 高的圆角块），不铺满点击区——
 * 反馈的大小跟看得见的东西走，命中区再大也是看不见的（component-standard §15 D4，同 iOS 导航栏按钮）。
 */
export function TouchAction(props: TouchActionProps) {
  const block = usePressBlock(() => props.disabled === true)
  return (
    <View ref={block} role="button" testID={props.testID} accessibilityLabel={props.label}
      accessibilityState={{ disabled: !!props.disabled, ...(props.expanded === undefined ? {} : { expanded: props.expanded }) }}
      disabled={props.disabled} onPress={props.onPress}
      class={`group min-w-12 min-h-12 items-center justify-center disabled:opacity-40 ${props.class ?? ''}`}>
      <View classList={{ 'group-active:bg-touch-press': touchPressOverlay(), 'group-active:bg-highlight': !touchPressOverlay() }}
        class={`max-w-full min-w-9 min-h-9 rounded-full ${TRANSITION.state} group-focus-visible:ring-[1.5px] group-focus-visible:ring-ring ${props.contentClass ?? 'px-1 items-center justify-center'}`}>
        {props.children}
      </View>
    </View>
  )
}

export type TouchNavigationAction = {
  label: string
  onPress: () => void
  testID?: string
  disabled?: boolean
  primary?: boolean
  back?: boolean
}

function NavigationAction(props: { action?: TouchNavigationAction; onWidth: (width: number) => void }) {
  return (
    <View class="max-w-[32%] shrink-0" onLayout={(e) => props.onWidth(e.bounds.size.width)}>
      <If when={props.action}>
        {(action) => (
          <TouchAction label={action().label} onPress={() => action().onPress()} disabled={action().disabled} testID={action().testID}>
            <If when={action().back} else={
              <Text class="max-w-full px-2 truncate text-m-body" classList={{
                'font-semibold text-brand-text': !!action().primary,
                'text-foreground': !action().primary,
              }}>{action().label}</Text>
            }>
              <Icon name="chevron-left" size={22} color="brand-text" />
            </If>
          </TouchAction>
        )}
      </If>
    </View>
  )
}

export function TouchNavigationBar(props: { title: string; left?: TouchNavigationAction; right?: TouchNavigationAction; testID?: string }) {
  const left = signal(0)
  const right = signal(0)
  const inset = () => 12 + Math.max(left(), right())
  return (
    // iOS UINavigationBar 的 44 高（Ionic iOS、Konsta iOS 同值）；两侧操作仍是 48 的点击区，上下各溢出 2 不影响排版
    <View testID={props.testID} class="relative h-11 px-1 flex-row items-center justify-between">
      <NavigationAction action={props.left} onWidth={(width) => left.set(width)} />
      <View class="absolute top-0 bottom-0 justify-center" style={{ left: inset(), right: inset(), pointerEvents: 'none' }}>
        <Text role="header" accessibilityLabel={props.title} style={touchTextStyle('navigation')} class="truncate text-center text-m-title font-semibold text-foreground">{props.title}</Text>
      </View>
      <NavigationAction action={props.right} onWidth={(width) => right.set(width)} />
    </View>
  )
}

export type TouchTab<V extends string> = {
  value: V
  label: string
  icon: IconName
  count?: number
  testID?: string
  badgeTestID?: string
}

// 悬浮胶囊：每格 54 高、四周内缩 4，外高 62；离屏幕底边让开 Home 指示条，没有安全区的机型留 12
const TAB_BAR_HEIGHT = 62
const tabBarBottom = () => Math.max(safeArea().bottom - 6, 12)

/** 浮在内容上的底部导航让出的高度：滚动内容的底部留白（`contentInset.bottom`）用它，最后一行才不会压在胶囊下面 */
export function touchTabBarInset(): number {
  return tabBarBottom() + TAB_BAR_HEIGHT + 8
}

// 每格宽 88、高 54，胶囊内缩 4：选中块的位置 = 4 + 下标 × 88
const TAB_WIDTH = 88
/** 滑动途中选中块放大到这一档再落回，像 iOS 26 tab 栏被拎起的那块玻璃 */
const LENS_LIFT = 1.1

/**
 * 一级目的地：悬浮在内容上的玻璃胶囊（iOS 26 Liquid Glass，更早的系统退回 regular 材质的背景模糊）。
 * 选中格是单独一层玻璃透镜（`glassLensStyle`），切换时弹簧滑到目标格、途中轻微放大再落回；首次直接落位。
 * 自己绝对定位在父容器底部居中，父容器要铺满内容区；内容从胶囊底下滚过去，滚动区用 `touchTabBarInset()` 留底。未读角标归导航条。
 */
export function TouchTabBar<V extends string>(props: {
  value: V
  tabs: readonly TouchTab<V>[]
  onChange: (value: V) => void
  testID?: string
}) {
  const lens = createMotion({})
  const indexOf = () => Math.max(0, props.tabs.findIndex((tab) => tab.value === props.value))
  let placed = false
  effect(() => {
    const x = indexOf() * TAB_WIDTH
    untracked(() => {
      if (!placed) {
        lens.translateX.set(x)
        placed = true
        return
      }
      springTo(lens.translateX, x)
      springTo(lens.scale, LENS_LIFT, 'crispFast')
      setTimeout(() => springTo(lens.scale, 1), 120)
    })
  })
  return (
    <View class="absolute left-0 right-0 items-center" style={{ bottom: tabBarBottom(), pointerEvents: 'box-none' }}>
      <View testID={props.testID} role="tablist" ios={{ backdropMaterial: 'regular' }}
        class={`flex-row p-1 rounded-full ${FLOAT_RING_CLASS}`}
        style={glassControlStyle()}>
        <View testID={props.testID ? `${props.testID}-lens` : undefined} class="absolute top-1 left-1 h-13.5 rounded-full"
          style={{ width: TAB_WIDTH, pointerEvents: 'none', ...glassLensStyle(), ...lens.style }} />
        <Each of={props.tabs} key={(item) => item.value}>
          {(item) => {
            const selected = () => item().value === props.value
            return (
              <View role="tab" testID={item().testID} accessibilityLabel={item().label}
                accessibilityState={{ selected: selected() }} onPress={() => props.onChange(item().value)}
                class={`w-22 h-13.5 rounded-full items-center justify-center gap-0.5 ${FOCUS_RING_INSET} ${TRANSITION.state}`}
                classList={{ 'active:bg-touch-press': !selected() && touchPressOverlay(), 'active:bg-foreground/[0.05]': !selected() && !touchPressOverlay() }}>
                <View class="relative">
                  <Icon name={item().icon} size={24} color={selected() ? 'brand-text' : 'foreground'} />
                  <If when={item().count !== undefined}>
                    <View class="absolute -top-1 left-4"><Badge testID={item().badgeTestID} count={item().count ?? 0} /></View>
                  </If>
                </View>
                {/* 文字颜色直接换，不过渡：Text 颜色过渡的第一帧要 5–36ms（FINDINGS 142） */}
                <Text class={`text-m-caption truncate`} classList={{ 'font-medium text-brand-text': selected(), 'text-foreground': !selected() }}>{item().label}</Text>
              </View>
            )
          }}
        </Each>
      </View>
    </View>
  )
}

/**
 * tab 栏旁的单独操作（iOS 26 tab 栏右侧那颗搜索圆钮，`UITab` 的 search 角色）：62 见方的玻璃圆，和 TouchTabBar 同一条底线、同高，靠右放。
 * iOS 用系统 tab 栏时也用它补这颗圆钮（系统 tab 栏的搜索角色 NSH 还没给，FINDINGS 登记）。自己绝对定位在父容器底部，父容器要铺满内容区
 */
export function TouchTabBarAction(props: {
  icon: IconName
  label: string
  onPress: () => void
  testID?: string
  /** 离屏幕底边的距离；默认与 TouchTabBar 同一底线。旁边是系统 tab 栏时传它的底边距（两者底线不同） */
  bottom?: number
}) {
  return (
    <View class="absolute right-4" style={{ bottom: props.bottom ?? tabBarBottom() }}>
      <View ios={{ backdropMaterial: 'regular' }} class={`rounded-full ${FLOAT_RING_CLASS}`} style={glassControlStyle()}>
        <View role="button" testID={props.testID} accessibilityLabel={props.label} onPress={props.onPress}
          class={`w-15.5 h-15.5 rounded-full items-center justify-center ${FOCUS_RING_INSET} ${TRANSITION.state}`}
          classList={{ 'active:bg-touch-press': touchPressOverlay(), 'active:bg-foreground/[0.05]': !touchPressOverlay() }}>
          <Icon name={props.icon} size={24} color="foreground" />
        </View>
      </View>
    </View>
  )
}
