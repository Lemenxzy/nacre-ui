import { Tab, Tabs as TabList } from 'nsh/base'
import { Text, View, computed, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { Badge } from './Badge'
import { DropdownMenu } from './DropdownMenu'
import { controlHeight } from './controlMetrics'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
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

/** count：跟在名称后的计数，等宽数字、次要色，写「有多少」。badge：有事要看或要处理，名称后面亮一个点或主题色的数字，收进「更多」时「更多」后面亮一个点，菜单里那一行的行尾写着提示的是什么 */
export type TabItem<T extends string> = { value: T; label: string; count?: string; disabled?: boolean; badge?: TabBadge }

export type TabPanelProps = {
  /** 是否为当前页。切走时隐藏内容，保留输入、分页等局部状态。 */
  active: boolean
  /** 对应页签的名称 */
  accessibilityLabel: string
  testID?: string
  class?: string
  children: JSX.Element
}

/** Tabs 或 Segmented tabs 对应的内容页。子树只挂载一次，隐藏页退出布局和读屏树。 */
export function TabPanel(props: TabPanelProps) {
  return (
    <View
      role="tabpanel"
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityElementsHidden={!props.active}
      class={props.class}
      classList={{ hidden: !props.active }}
    >
      {props.children}
    </View>
  )
}

export type UnderlineTabsProps<T extends string> = {
  /** 页签外观。underline 是通栏下划线，切一块区域的大分区；pill 是胶囊文字页签（选中淡底 + 正文色 + 500 字重、无分隔线、项高 24），
   * 切内容区首行的二级视图；rail 显示图标，支持收起当前面板。pill 忽略 size，手机上仍是下划线。
   * @default 'underline'
   */
  variant?: 'underline' | 'pill'
  /** 下划线项可带计数、禁用态；rail 项需提供 icon 和 shortLabel。 */
  items: readonly TabItem<T>[]
  /** 当前项（受控）；rail 可传 null，表示所有面板均收起。 */
  value: T
  /** 选中另一项时传它的值；可收起的 rail 再按当前项时传 null。 */
  onChange: (value: T) => void
  /** 桌面 sm 栏高 40、项高 28（默认），md 栏高 44、项高 32。页签文字均为 body，「更多」随尺寸取 small / body。pill 不看它。
   * rail 另有两档：default（默认）每格 52 × 46、图标 + 短名；sm 28 见方只图标，全称在悬停提示与读屏名里。
   * @default variant="rail" 时 'default'；其他 variant 'sm'
   */
  size?: 'sm' | 'md'
  /** underline 的栏高：control 随 size；pane 与 PaneHeader 同高 48，作一栏的栏头，和相邻栏的栏头底边连成一线（项高仍随 size）。pill 不看它。
   * @default 'control'
   */
  bar?: 'control' | 'pane'
  /** 整组的读屏名（「客户资料分区」） */
  accessibilityLabel?: string
  testID?: string
  /** 栏尾的操作（这一块的刷新这类），排在「更多」之后、不参与溢出计算 */
  trailing?: JSX.Element
  /** 根节点的布局逃生口（左右内边距、外边距）；underline 的底部分隔线总是撑满根节点 */
  class?: string
}

export type TabsProps<T extends string> = UnderlineTabsProps<T> | IconRailProps<T> & { variant: 'rail' } | DocumentTabsProps<T>

/**
 * 下划线页签（GitHub Primer UnderlineNav）：切一块区域里的几个大分区。当前项前景色 + 底部 2pt 主题色指示条（`selection-indicator`，同列表当前行的竖条）（非文本指示 ≥ 3:1，
 * 切换时由 nsh/base Tabs 原生滑过去），其余次要色；悬停 hover-tint 底，字重不变。放不下的项收进末尾「更多 ⌄」菜单，
 * 当前项落在溢出里时换到可见的最后一位；不横向滚动。variant="pill" 去掉分隔线和指示条：选中项 selected-tint 淡底 + 正文色 + 500 字重，其余次要色、悬停 hover-tint 淡底（比选中浅），项高 24、小字，溢出、键盘与读屏同上。整组一个 Tab 停点，← → 在可见项间走并直接切过去，Home / End 到首尾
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
      classList={{ 'border-b border-border': !pill, 'h-12': !pill && props.bar === 'pane' }}
      style={pill || props.bar === 'pane' ? undefined : { height: controlHeight(size()) + 12 }}
    >
      <View class="flex-1 min-w-0 h-full flex-row items-center" onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
        <View class="flex-1 min-w-0 h-full flex-row items-center overflow-hidden">
          <TabList orientation="horizontal" testID={props.testID} accessibilityLabel={props.accessibilityLabel} class="h-full flex-row items-center gap-1" /* 指示条用主题色 selection-indicator：与列表当前行左侧竖条同一个 token，整个应用的「当前项」一种主题色标记（2026-12-04 定，取代中性前景色） */ indicatorClass={pill ? 'hidden' : 'bottom-0 h-0.5 mx-2 rounded-full bg-selection-indicator'}>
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
                    class={`group shrink-0 flex-row items-center gap-1.5 px-2 disabled:opacity-40 ${TRANSITION.color} ${FOCUS_RING} ${POINTER}`}
                    classList={{
                      'rounded-(--r-control-sm)': !pill, 'rounded-(--r-control-xs)': pill,
                      'h-(--control-h-xs)': pill, 'h-(--control-h-sm)': !pill && size() === 'sm', 'h-(--control-h-md)': !pill && size() === 'md',
                      'bg-selected-tint': pill && selected(), 'hover:bg-hover-tint active:bg-selected-tint': pill && !selected(),
                    }}
                  >
                    <Text
                      class={pill ? TEXT_SIZE.small : `${TEXT_SIZE.body} font-medium`}
                      classList={{ 'font-medium': pill && selected(), 'text-foreground': selected(), 'text-muted-foreground group-hover:text-foreground group-active:text-foreground': !selected() }}
                    >
                      {item().label}
                    </Text>
                    <If when={item().count}>{(count) => <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>{count()}</Text>}</If>
                    <TextTabBadge badge={item().badge} testID={id(`${item().value}-badge`)} onWidth={measureBadge} />
                  </Tab>
                )
              }}
            </Each>
          </TabList>
        </View>
        <If when={hidden().length > 0}>
          <View class="shrink-0 pl-1" onLayout={(e) => moreWidth.set(Math.ceil(e.bounds.size.width) - (untracked(moreDot) ? MORE_DOT : 0))}>
            <DropdownMenu
              align="end"
              items={() => hidden().map((item) => ({ label: item.label, detail: shownBadge(item.badge)?.label, disabled: item.disabled, onSelect: () => props.onChange(item.value) }))}
              trigger={(open) => (
                <View
                  role="button"
                  testID={id('more')}
                  accessibilityLabel={moreName(uiText('ui.tabs.more'), hidden())}
                  accessibilityState={{ expanded: open() }}
                  class={`group flex-row items-center gap-1 px-2 ${TRANSITION.color} active:bg-selected-tint ${FOCUS_RING} ${POINTER}`}
                  classList={{ 'rounded-(--r-control-sm)': !pill, 'rounded-(--r-control-xs)': pill, 'h-(--control-h-xs)': pill, 'h-(--control-h-sm)': !pill && size() === 'sm', 'h-(--control-h-md)': !pill && size() === 'md', 'bg-selected-tint': open(), 'hover:bg-hover-tint': !open() }}
                >
                  <Text class="font-medium text-muted-foreground group-hover:text-foreground" classList={{ [TEXT_SIZE.small]: pill || size() === 'sm', [TEXT_SIZE.body]: !pill && size() === 'md' }}>
                    {uiText('ui.tabs.more')}
                  </Text>
                  <If when={moreDot()}><Badge dot testID={id('more-badge')} /></If>
                  <Icon name="chevron-down" size={12} color="muted-foreground" />
                </View>
              )}
            />
          </View>
        </If>
      </View>
      <If when={present(trailing())}>
        <View class="shrink-0 pl-2 flex-row items-center gap-2">{trailing() as JSX.Element}</View>
      </If>
    </View>
  )
}

/** 默认使用下划线页签。pill 用于二级视图，rail 用于检查器，document 用于可分别关闭的桌面文档。 */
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
