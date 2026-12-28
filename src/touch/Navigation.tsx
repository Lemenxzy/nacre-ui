import { Text, View, safeArea, signal, untracked, windowSize } from 'nsh'
import type { JSX } from 'nsh'
import { joinText, uiText } from '../../text'
import { touchTextStyle } from './page'
import { Badge, BadgeOnSelected } from '../Badge'
import { Icon } from '../Icon'
import type { IconName } from '../Icon'
import { FOCUS_HOST, FOCUS_OUTLINE_INSET, FOCUS_OUTLINE_PART } from '../motion'
import { createLens } from './lens'
import { TRANSITION } from '../motionTokens'
import { FLOAT_RING_CLASS, glassControlStyle, glassLensStyle } from '../surface'
import { usePressBlock } from '../pressArea'

export type TouchActionProps = {
  /** 读屏名，必须给；图形里已经有文字时写同一句 */
  accessibilityLabel?: string
  /** @deprecated 用 `accessibilityLabel`：这个名字看不见，只给读屏 */
  label?: string
  /** 点按时调用 */
  onPress: () => void
  /** 点击区根节点的 testID */
  testID?: string
  /** 不可点：图形变淡到 40%，读屏报禁用 */
  disabled?: boolean
  /** 它打开的面板开着没有，报给读屏；不控制展开的不给 */
  expanded?: boolean
  /** 外层（48 点击区）在父级里的布局，如撑满所在行（`flex-1 min-w-0`）；不改底色与按下态 */
  class?: string
  /** 内层（按下底包住的图形）的排法，给了就替换默认的 `px-1 items-center justify-center`：头像加两行字的标题区写 `self-stretch flex-row items-center gap-2 px-1` */
  contentClass?: string
  /** 图标、文字或头像 */
  children: JSX.Element
}

/**
 * 工具栏和输入区共用的触控操作：点击区 48pt，按下底与焦点环只包住图形（内层 36 高的圆角块），不铺满点击区——
 * 反馈的大小跟看得见的东西走，命中区再大也是看不见的（component-standard §15 D4，同 iOS 导航栏按钮）。
 */
export function TouchAction(props: TouchActionProps) {
  const block = usePressBlock(() => props.disabled === true)
  return (
    <View ref={block} role="button" testID={props.testID} accessibilityLabel={props.accessibilityLabel ?? props.label}
      accessibilityState={{ disabled: !!props.disabled, ...(props.expanded === undefined ? {} : { expanded: props.expanded }) }}
      disabled={props.disabled} onPress={props.onPress}
      class={`group ${FOCUS_HOST} min-w-12 min-h-12 items-center justify-center disabled:opacity-40 ${props.class ?? ''}`}>
      <View class={`max-w-full min-w-9 min-h-9 rounded-full group-active:bg-touch-press ${TRANSITION.state} ${FOCUS_OUTLINE_PART} ${props.contentClass ?? 'px-1 items-center justify-center'}`}>
        {props.children}
      </View>
    </View>
  )
}

export type TouchNavigationAction = {
  /** 按钮上的字；`back` 时只画箭头，这里是它的读屏名 */
  label: string
  /** 点按时调用 */
  onPress: () => void
  /** 按钮的 testID */
  testID?: string
  /** 不可点（内容没改、必填没填时的「完成」） */
  disabled?: boolean
  /** 这一屏的主操作（「完成」「保存」）：品牌色、600 字重。一屏最多一个 */
  primary?: boolean
  /** 返回：画向左的箭头，不画字，放在 `left` */
  back?: boolean
}

function NavigationAction(props: { action?: TouchNavigationAction; onWidth: (width: number) => void }) {
  return (
    <View class="max-w-[32%] shrink-0" onLayout={(e) => props.onWidth(e.bounds.size.width)}>
      <If when={props.action}>
        {(action) => (
          <TouchAction accessibilityLabel={action().label} onPress={() => action().onPress()} disabled={action().disabled} testID={action().testID}>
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

export type TouchNavigationBarProps = {
  /** 当前页的标题，居中；两侧操作占去的宽度按宽的那边两头一起让，放不下就截断 */
  title: string
  /** 左侧操作，一般是返回 */
  left?: TouchNavigationAction
  /** 右侧操作（「完成」「更多」） */
  right?: TouchNavigationAction
  /** 根节点的布局类（外边距），不改高和底色 */
  class?: string
  /** 根节点的 testID */
  testID?: string
}

/** 手机页面顶部的标题栏：44 高，标题居中，左右各一个操作 */
export function TouchNavigationBar(props: TouchNavigationBarProps) {
  const left = signal(0)
  const right = signal(0)
  const inset = () => 12 + Math.max(left(), right())
  return (
    // iOS UINavigationBar 的 44 高（Ionic iOS、Konsta iOS 同值）；两侧操作仍是 48 的点击区，上下各溢出 2 不影响排版
    <View testID={props.testID} class={`relative h-11 px-1 flex-row items-center justify-between ${props.class ?? ''}`}>
      <NavigationAction action={props.left} onWidth={(width) => left.set(width)} />
      <View class="absolute top-0 bottom-0 justify-center" style={{ left: inset(), right: inset(), pointerEvents: 'none' }}>
        <Text role="header" accessibilityLabel={props.title} style={touchTextStyle('navigation')} class="truncate text-center text-m-title font-semibold text-foreground">{props.title}</Text>
      </View>
      <NavigationAction action={props.right} onWidth={(width) => right.set(width)} />
    </View>
  )
}

export type TouchTab<V extends string> = {
  /** 这个目的地的值，选中时传给 `onChange` */
  value: V
  /** 图标下的短名，放不下就截断 */
  label: string
  /** 24 的图标 */
  icon: IconName
  /** 未读数：图标右上角画角标，读屏名带上「3 条未读」；0 不画 */
  count?: number
  /** 不可点：变淡，读屏报禁用 */
  disabled?: boolean
  /** 这一格的 testID */
  testID?: string
  /** 角标的 testID */
  badgeTestID?: string
}

// 悬浮胶囊：每格 54 高、四周内缩 4，外高 62；离屏幕底边让开 Home 指示条，没有安全区的机型留 12
const TAB_BAR_HEIGHT = 62
const tabBarBottom = () => Math.max(safeArea().bottom - 6, 12)

/** 浮在内容上的底部导航让出的高度：滚动内容的底部留白（`contentInset.bottom`）用它，最后一行才不会压在胶囊下面 */
export function touchTabBarInset(): number {
  return tabBarBottom() + TAB_BAR_HEIGHT + 8
}

/** 每格的宽：放得下时 88，放不下一起收窄。选中块的位置 = 4 + 下标 × 格宽 */
const TAB_WIDTH = 88
/** 胶囊和圆钮离屏幕两侧、两者之间的距离 */
const SIDE = 16
const GAP = 8
/** 胶囊四周内缩 4，加上 1pt 的边 */
const CAPSULE_EDGE = 5

export type TouchTabBarButton = {
  /** 24 的图标 */
  icon: IconName
  /** 读屏名：圆钮只有图标 */
  label: string
  /** 点按时调用 */
  onPress: () => void
  /** 不可点：变淡，读屏报禁用 */
  disabled?: boolean
  /** 圆钮的 testID */
  testID?: string
}

/** 62 见方的玻璃圆钮 */
function RoundButton(props: { button: TouchTabBarButton }) {
  return (
    <View ios={{ backdropMaterial: 'regular' }} class={`rounded-full ${FLOAT_RING_CLASS}`} style={glassControlStyle()}>
      <View role="button" testID={props.button.testID} accessibilityLabel={props.button.label} disabled={props.button.disabled}
        accessibilityState={{ disabled: !!props.button.disabled }} onPress={() => props.button.onPress()}
        class={`w-15.5 h-15.5 rounded-full items-center justify-center active:bg-touch-press disabled:opacity-40 ${FOCUS_OUTLINE_INSET} ${TRANSITION.state}`}>
        <Icon name={props.button.icon} size={24} color="foreground" />
      </View>
    </View>
  )
}

export type TouchTabBarProps<V extends string> = {
  /** 当前目的地（受控） */
  value: V
  /** 目的地，从左到右排，2–5 个 */
  tabs: readonly TouchTab<V>[]
  /** 点按一格时调用，点当前这格也会来（回到顶部由应用决定） */
  onChange: (value: V) => void
  /** 右侧单独的一颗圆钮（搜索）。有它时胶囊靠左，两边各占各的位置；格子放不下就收窄 */
  action?: TouchTabBarButton
  /** 外层的布局类，不改颜色和圆角 */
  class?: string
  /** 胶囊的 testID；选中块是 `${testID}-lens` */
  testID?: string
}

/**
 * 一级目的地：悬浮在内容上的玻璃胶囊（iOS 26 Liquid Glass，更早的系统退回 regular 材质的背景模糊）。
 * 选中格是单独一层玻璃透镜（`glassLensStyle`），切换时滑到目标格（`createLens`）；首次直接落位。
 * 自己绝对定位在父容器底部居中，父容器要铺满内容区；内容从胶囊底下滚过去，滚动区用 `touchTabBarInset()` 留底。未读角标归导航条。
 */
export function TouchTabBar<V extends string>(props: TouchTabBarProps<V>) {
  const width = signal(untracked(windowSize).width)
  const cell = () => {
    const beside = props.action ? TAB_BAR_HEIGHT + 2 + GAP : 0
    const room = width() - SIDE * 2 - CAPSULE_EDGE * 2 - beside
    return Math.min(TAB_WIDTH, Math.floor(room / Math.max(1, props.tabs.length)))
  }
  const lens = createLens(() => Math.max(0, props.tabs.findIndex((tab) => tab.value === props.value)), cell)
  const name = (tab: TouchTab<V>) => (tab.count ? joinText([tab.label, uiText('ui.touch_tab.unread', { count: tab.count })]) : tab.label)
  return (
    <View class={`absolute left-0 right-0 px-4 flex-row ${props.class ?? ''}`} classList={{ 'justify-center': !props.action, 'justify-between': !!props.action }}
      style={{ bottom: tabBarBottom(), pointerEvents: 'box-none' }} onLayout={(e) => width.set(e.bounds.size.width)}>
      <View testID={props.testID} role="tablist" ios={{ backdropMaterial: 'regular' }}
        class={`flex-row p-1 rounded-full ${FLOAT_RING_CLASS}`}
        style={glassControlStyle()}>
        <View testID={props.testID ? `${props.testID}-lens` : undefined} class="absolute top-1 left-1 h-13.5 rounded-full"
          style={{ width: cell(), pointerEvents: 'none', ...glassLensStyle(), ...lens.style }} />
        <Each of={props.tabs} key={(item) => item.value}>
          {(item) => {
            const selected = () => item().value === props.value
            return (
              <View role="tab" testID={item().testID} accessibilityLabel={name(item())} disabled={item().disabled}
                accessibilityState={{ selected: selected(), disabled: !!item().disabled }} onPress={() => props.onChange(item().value)}
                class={`h-13.5 px-1 rounded-full items-center justify-center gap-0.5 active:bg-touch-press disabled:opacity-40 ${FOCUS_OUTLINE_INSET} ${TRANSITION.state}`}
                style={{ width: cell() }}>
                <View class="relative">
                  {/* 选中底垫深了一档，主题色用配它的那一档（brand-text-selected） */}
                  <Icon name={item().icon} size={24} color={selected() ? 'brand-text-selected' : 'foreground'} />
                  <If when={item().count !== undefined}>
                    <BadgeOnSelected.Provider value={selected}>
                      <View class="absolute -top-1 left-4"><Badge testID={item().badgeTestID} count={item().count ?? 0} /></View>
                    </BadgeOnSelected.Provider>
                  </If>
                </View>
                {/* 选没选中都是 500，切换时字宽不变。文字颜色直接换，不过渡：Text 颜色过渡的第一帧要 5–36ms（FINDINGS 142） */}
                <Text class="max-w-full text-m-caption font-medium truncate" classList={{ 'text-brand-text-selected': selected(), 'text-foreground': !selected() }}>{item().label}</Text>
              </View>
            )
          }}
        </Each>
      </View>
      <If when={props.action}>{(action) => <RoundButton button={action()} />}</If>
    </View>
  )
}

export type TouchTabBarActionProps = TouchTabBarButton & {
  /** 离屏幕底边的距离；默认与 TouchTabBar 同一底线。旁边是系统 tab 栏时传它的底边距（两者底线不同） */
  bottom?: number
  /** 外层的布局类，不改颜色和圆角 */
  class?: string
}

/**
 * 单独一颗玻璃圆钮（iOS 26 tab 栏右侧那颗搜索圆钮，`UITab` 的 search 角色），靠右放。旁边是 `TouchTabBar` 时不用它，给 `TouchTabBar` 的 `action`，两边才知道彼此占了多宽。
 * iOS 用系统 tab 栏时用它补这颗圆钮（系统 tab 栏的搜索角色 NSH 还没给，FINDINGS 登记）。自己绝对定位在父容器底部，父容器要铺满内容区
 */
export function TouchTabBarAction(props: TouchTabBarActionProps) {
  return (
    <View class={`absolute right-4 ${props.class ?? ''}`} style={{ bottom: props.bottom ?? tabBarBottom() }}>
      <RoundButton button={props} />
    </View>
  )
}
