import { Tab, Tabs as TabList } from 'nsh/base'
import { Text, View, computed, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { Badge, BadgeOnSelected } from './Badge'
import { DropdownMenu } from './DropdownMenu'
import { controlHeight } from './controlMetrics'
import { Icon } from './Icon'
import { FOCUS_OUTLINE_INSET, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { uiText } from '../text'
import { IconRail } from './RailTabs'
import { DocumentTabs } from './DocumentTabs'
import type { DocumentTabsProps } from './DocumentTabs'
import type { IconRailProps } from './RailTabs'
import { TouchTabs } from './touch/Tabs'
import { present, slot } from './slot'
import { usePressBlock } from './pressArea'
import { TextTabBadge, moreName, spokenTab } from './tabBadge'
import type { TabBadge } from './tabBadge'
import { MORE_DOT, fitTabs, shownBadge } from './tabFit'
import type { BadgeWidths, MeasuredTab } from './tabFit'

/** 下划线、胶囊页签的一项 */
export type TabItem<T extends string> = {
  /** 这一项的值，同一组里不重复 */
  value: T
  /** 看得见的名字，两到四个字 */
  label: string
  /** 跟在名字后的计数，等宽数字、次要色，写「有多少」；读屏名里也带上 */
  count?: string
  /** 点不了：整项 40%，方向键跳过它 */
  disabled?: boolean
  /** 有事要看或要处理：名字后面亮一个点或主题色的数字。收进「更多」时「更多」后面亮一个点，菜单里那一行的行尾写着提示的是什么 */
  badge?: TabBadge
}

export type TabPanelProps = {
  /** 是不是当前页。切走时只藏起内容，输入、分页这些状态都留着 */
  selected?: boolean
  /** @deprecated 用 `selected` */
  active?: boolean
  /** 读屏名，写对应页签的名字 */
  accessibilityLabel: string
  /** 这一页根节点的标识 */
  testID?: string
  /** 只放布局：撑满（`flex-1 min-h-0`）、内边距 */
  class?: string
  /** 这一页的内容，只挂载一次 */
  children: JSX.Element
}

/** Tabs 或 Segmented tabs 对应的内容页。子树只挂载一次，隐藏页退出布局和读屏树。 */
export function TabPanel(props: TabPanelProps) {
  const selected = () => props.selected ?? props.active ?? false
  return (
    <View
      role="tabpanel"
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityElementsHidden={!selected()}
      class={props.class}
      classList={{ hidden: !selected() }}
    >
      {props.children}
    </View>
  )
}

export type UnderlineTabsProps<T extends string> = {
  /**
   * 页签外观。underline 是通栏下划线，切一块区域的大分区；pill 是胶囊文字页签（选中淡底加正文色、没有分隔线、项高 24），
   * 切内容区首行的二级视图；rail 显示图标，支持收起当前面板；document 是能分别关闭的文档。pill 忽略 size，手机上仍是下划线
   * @default 'underline'
   */
  variant?: 'underline' | 'pill'
  /** 各项，按显示顺序。下划线、胶囊项可带计数、可禁用；rail 项要给 icon 和 shortLabel */
  items: readonly TabItem<T>[]
  /** 当前项（受控）；rail 可以传 null，表示面板都收起 */
  value: T
  /** 选中另一项时传它的值；可收起的 rail 再按当前项时传 null */
  onChange: (value: T) => void
  /**
   * 桌面 sm 栏高 40、项高 28，md 栏高 44、项高 32。页签文字都是 body，「更多」随尺寸取 small / body。pill 不看它。
   * rail 的两档：md 每格 52 × 46、图标加短名；sm 28 见方只有图标，全称在悬停提示与读屏名里
   * @default variant="rail" 时 'md'；其他 variant 'sm'
   */
  size?: 'sm' | 'md'
  /**
   * underline 的栏高：control 随 size；pane 与 PaneHeader 同高 48，作一栏的栏头，和相邻栏的栏头底边连成一线（项高仍随 size）。pill 不看它
   * @default 'control'
   */
  bar?: 'control' | 'pane'
  /** 整组的读屏名（「客户资料分区」） */
  accessibilityLabel?: string
  /** 页签组的标识；整条栏是 `${testID}-bar`，每项 `${testID}-${value}`，「更多」是 `${testID}-more` */
  testID?: string
  /** 栏尾的操作（这一块的刷新这类），排在「更多」之后、不参与溢出计算 */
  trailing?: JSX.Element
  /** 只放布局：左右内边距、外边距。underline 的底线总是撑满根节点 */
  class?: string
}

export type TabsProps<T extends string> = UnderlineTabsProps<T> | IconRailProps<T> & { variant: 'rail' } | DocumentTabsProps<T>

/**
 * 下划线页签（GitHub Primer UnderlineNav）：切一块区域里的几个大分区。当前项前景色 + 2pt 主题色指示条（`selection-indicator`，非文本指示 ≥ 3:1，
 * 盖在 1pt 底线上，切换时由 nsh/base Tabs 原生滑过去），其余次要色；悬停整颗铺 hover-tint，按下 selected-tint，字重不变。放不下的项收进末尾「更多 ⌄」菜单，
 * 当前项落在溢出里时换到可见的最后一位；不横向滚动。variant="pill" 去掉底线和指示条：选中项 selected-tint 淡底加正文色，项高 24、小字，悬停、按下、溢出、键盘与读屏同上。
 * 整组一个 Tab 停点，← → 在可见项间走并直接切过去，Home / End 到首尾
 */
function UnderlineTabs<T extends string>(props: UnderlineTabsProps<T>) {
  // 手机：横向滚动、3pt 品牌色指示条（touch/Tabs.tsx）
  if (TOUCH) return TouchTabs(props)
  const pill = props.variant === 'pill'
  const trailing = slot(() => props.trailing)
  const size = () => props.size ?? 'sm'
  const widths = signal<ReadonlyMap<T, MeasuredTab>>(new Map())
  const badges = signal<BadgeWidths>(new Map())
  const room = signal(0)
  /** 「更多」的宽，不含点 */
  const moreWidth = signal(64)
  const measure = (item: TabItem<T>, full: number) => {
    if (full > 0) widths.update((map) => new Map(map).set(item.value, { full, badge: item.badge }))
  }
  const measureBadge = (length: number, width: number) => {
    if (width > 0 && untracked(badges).get(length) !== width) badges.update((map) => new Map(map).set(length, width))
  }
  const visible = computed(() => new Set(fitTabs(props.items, props.value, widths(), { room: room(), more: moreWidth(), badges: badges() })))
  const shown = () => props.items.filter((i) => visible().has(i.value))
  const hidden = () => props.items.filter((i) => !visible().has(i.value))
  const moreDot = () => hidden().some((item) => shownBadge(item.badge))
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  return (
    <View
      testID={props.testID ? `${props.testID}-bar` : undefined}
      class={`flex-row items-center ${props.class ?? ''}`}
      classList={{ 'h-12': !pill && props.bar === 'pane' }}
      style={pill || props.bar === 'pane' ? undefined : { height: controlHeight(size()) + 12 }}
    >
      {/* 底线单画一层、垫在下面：指示条压着它，两条线不叠成一条粗的。页签、「更多」、栏尾操作各让出 1，字和旁边栏头的标题同高 */}
      <If when={!pill}>
        <View class="absolute inset-x-0 bottom-0 h-px bg-border" style={{ pointerEvents: 'none' }} />
      </If>
      <View class="flex-1 min-w-0 h-full flex-row items-center" onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
        <View class="flex-1 min-w-0 h-full flex-row items-center overflow-hidden">
          <TabList orientation="horizontal" testID={props.testID} accessibilityLabel={props.accessibilityLabel} class={`h-full flex-row items-center gap-1 ${pill ? '' : 'pb-px'}`} /* 指示条用主题色 selection-indicator（2026-12-04 定，取代中性前景色） */ indicatorClass={pill ? 'hidden' : 'bottom-0 h-0.5 mx-2 rounded-full bg-selection-indicator'}>
            <Each of={shown()} key={(item) => item.value}>
              {(item) => {
                const selected = () => props.value === item().value
                const block = usePressBlock(() => item().disabled === true)
                return (
                  <Tab
                    ref={block}
                    testID={id(item().value)}
                    selected={selected()}
                    disabled={item().disabled}
                    accessibilityLabel={spokenTab(item())}
                    onPress={() => {
                      if (!selected()) props.onChange(item().value)
                    }}
                    onLayout={(e) => measure(item(), e.bounds.size.width)}
                    class={`group shrink-0 flex-row items-center gap-1.5 px-2 disabled:opacity-40 ${TRANSITION.color} ${FOCUS_OUTLINE_INSET} ${POINTER}`}
                    classList={{
                      'rounded-(--r-control-sm)': !pill, 'rounded-(--r-control-xs)': pill,
                      'h-(--control-h-xs)': pill, 'h-(--control-h-sm)': !pill && size() === 'sm', 'h-(--control-h-md)': !pill && size() === 'md',
                      'bg-selected-tint': pill && selected(), 'hover:bg-hover-tint active:bg-selected-tint': !selected(),
                    }}
                  >
                    <Text
                      class={`${pill ? TEXT_SIZE.small : TEXT_SIZE.body} font-medium`}
                      classList={{ 'text-foreground': selected(), 'text-muted-foreground': !selected(), 'group-hover:text-foreground group-active:text-foreground': !selected() && !item().disabled }}
                    >
                      {item().label}
                    </Text>
                    <If when={item().count}>{(count) => <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>{count()}</Text>}</If>
                    <TextTabBadge badge={item().badge} filled={pill && selected()} testID={id(`${item().value}-badge`)} onWidth={measureBadge} />
                  </Tab>
                )
              }}
            </Each>
          </TabList>
        </View>
        <If when={hidden().length > 0}>
          <View class="shrink-0 pl-1" classList={{ 'pb-px': !pill }} onLayout={(e) => moreWidth.set(Math.ceil(e.bounds.size.width) - (untracked(moreDot) ? MORE_DOT : 0))}>
            <DropdownMenu
              align="end"
              items={() => hidden().map((item) => ({ label: item.label, detail: shownBadge(item.badge)?.label, disabled: item.disabled, onSelect: () => props.onChange(item.value) }))}
              trigger={(open) => (
                <View
                  role="button"
                  testID={id('more')}
                  accessibilityLabel={moreName(uiText('ui.tabs.more'), hidden())}
                  accessibilityState={{ expanded: open() }}
                  class={`group flex-row items-center gap-1 px-2 ${TRANSITION.color} active:bg-selected-tint ${FOCUS_OUTLINE_INSET} ${POINTER}`}
                  classList={{ 'rounded-(--r-control-sm)': !pill, 'rounded-(--r-control-xs)': pill, 'h-(--control-h-xs)': pill, 'h-(--control-h-sm)': !pill && size() === 'sm', 'h-(--control-h-md)': !pill && size() === 'md', 'bg-selected-tint': open(), 'hover:bg-hover-tint': !open() }}
                >
                  <Text class="font-medium text-muted-foreground group-hover:text-foreground group-active:text-foreground" classList={{ [TEXT_SIZE.small]: pill || size() === 'sm', [TEXT_SIZE.body]: !pill && size() === 'md' }}>
                    {uiText('ui.tabs.more')}
                  </Text>
                  <If when={moreDot()}><BadgeOnSelected.Provider value={open}><Badge variant="dot" testID={id('more-badge')} /></BadgeOnSelected.Provider></If>
                  <Icon name="chevron-down" size={12} color="muted-foreground" />
                </View>
              )}
            />
          </View>
        </If>
      </View>
      <If when={present(trailing())}>
        <View class="shrink-0 pl-2 flex-row items-center gap-2" classList={{ 'pb-px': !pill }}>{trailing() as JSX.Element}</View>
      </If>
    </View>
  )
}

/** 默认使用下划线页签。pill 用于二级视图，rail 用于检查器，document 用于可分别关闭的桌面文档 */
export function Tabs<T extends string>(props: UnderlineTabsProps<T>): JSX.Element
export function Tabs<T extends string>(props: IconRailProps<T> & { variant: 'rail' }): JSX.Element
export function Tabs<T extends string>(props: DocumentTabsProps<T>): JSX.Element
export function Tabs<T extends string>(props: TabsProps<T>): JSX.Element
export function Tabs<T extends string>(props: TabsProps<T>) {
  return (
    <If when={props.variant === 'document'} else={
      <If when={props.variant === 'rail'} else={UnderlineTabs(props as UnderlineTabsProps<T>)}>
        {IconRail(props as IconRailProps<T>)}
      </If>
    }>
      {DocumentTabs(props as DocumentTabsProps<T>)}
    </If>
  )
}
