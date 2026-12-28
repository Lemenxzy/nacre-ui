import { View } from 'nsh'
import { Badge, BadgeOnSelected } from './Badge'
import { useSurfaceFill } from './cardSurface'
import { TRANSITION } from './motionTokens'
import { noticeDot } from './noticeDot'
import { badgeLength, shownBadge } from './tabFit'
import { joinText } from '../text'

/** 页签上的提示：这一页有事要看或要处理时给，处理完就不给。Tabs（下划线、胶囊、图标）、DockTabs、DockIconTab 共用 */
export type TabBadge = {
  /** 提示的是什么，写短句（「等你确认」「3 条未读」）：读屏跟在页签名后面念，图标页签的悬停提示里也有，收进「更多」时写在菜单行尾 */
  label: string
  /** 给了就显示数字，0 和负数不显示；不给是一个点。只有图标的页签总是一个点，数字写在 label 里 */
  count?: number
}

type Badged = { label: string; badge?: TabBadge }

/** 页签的读屏名：名称后面接提示 */
export const tabName = (name: string, badge: TabBadge | undefined): string => joinText([name, shownBadge(badge)?.label])

/** 文字页签的读屏名；计数和提示都没有时不给，读屏直接念页签上的字 */
export const spokenTab = (item: Badged & { count?: string }): string | undefined =>
  item.count === undefined && !shownBadge(item.badge) ? undefined : tabName(item.count === undefined ? item.label : `${item.label} ${item.count}`, item.badge)

/** 「更多」的读屏名：收起来的页签里有提示的，一项项念出来 */
export const moreName = (name: string, hidden: readonly Badged[]): string => joinText([name, ...hidden.filter((item) => shownBadge(item.badge)).map((item) => tabName(item.label, item.badge))])

/**
 * 图标右上角 6pt 的点，位置、颜色和外面那一圈底都和 IconButton 的 `dot` 一样；放在图标的外框里，页签挪到哪跟到哪。
 * 一圈是页签自己的底（组件标准 5.6）：所在的面，再叠上悬停、按下、选中铺的那一层。外面的页签带 `group`
 */
export function IconTabBadge(props: { badge?: TabBadge; selected: boolean; testID?: string }) {
  const ground = useSurfaceFill()
  return (
    <If when={shownBadge(props.badge)}>
      <View class="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full overflow-hidden" style={ground()}>
        <View testID={props.testID ? `${props.testID}-ring` : undefined} class={`absolute inset-0 ${TRANSITION.color}`} classList={{ 'bg-selected-tint': props.selected, 'group-hover:bg-hover-tint group-active:bg-selected-tint': !props.selected }} />
      </View>
      <View testID={props.testID} class={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full ${noticeDot(props.selected)}`} />
    </If>
  )
}

/** 文字页签名称后面的数字或点。`onWidth` 报出它的字数和量到的宽；`filled` 是页签正铺着选中底，数字和点要跟着加深 */
export function TextTabBadge(props: { badge?: TabBadge; filled?: boolean; testID?: string; onWidth?: (length: number, width: number) => void }) {
  return (
    <If when={shownBadge(props.badge)}>
      {(badge) => (
        <View class="shrink-0" onLayout={props.onWidth ? (e) => props.onWidth?.(badgeLength(badge()), e.bounds.size.width) : undefined}>
          <BadgeOnSelected.Provider value={() => props.filled === true}>
            <Badge testID={props.testID} variant={badge().count === undefined ? 'dot' : undefined} count={badge().count} />
          </BadgeOnSelected.Provider>
        </View>
      )}
    </If>
  )
}
