import { View, createMotion, effect, untracked } from 'nsh'
import { Icon } from '../Icon'
import type { IconRender } from '../Icon'
import { IconButton } from '../IconButton'
import { SelectMenu } from '../SelectMenu'
import { SelectTrigger } from '../SelectTrigger'
import { colonOf } from '../colon'
import { IconSwap, springTo } from '../motion'
import { uiText } from '../../text'
import type { QuerySort } from './QueryTable'

/** SortMenu 里的一列：key 同 QueryColumn 的 key，title 是选项文字 */
export type SortMenuColumn = { key: string; title: string }

export type SortMenuProps = {
  /** 能排序的列（QueryColumn 里 sortable 的那些），按表头顺序 */
  columns: readonly SortMenuColumn[]
  /** 当前排序；null 是接口的默认顺序。与表头点击排序是同一份状态 */
  sort: QuerySort | null
  /**
   * default「排序：字段」写出当前字段，放在工具行里；icon 只有图标，放在侧栏这类窄处，悬停提示和读屏读出当前字段。
   * 图标和表头的一样：没排是上下双箭头，排了是当前方向的单箭头
   * @default 'default'
   */
  variant?: 'default' | 'icon'
  /**
   * 已弃用，改用 `variant="icon"`；两个都给时以 variant 为准。
   * @deprecated 用 `variant="icon"`
   */
  compact?: boolean
  /** 换字段、换方向时调；选「默认」给 null。新选一列默认降序 */
  onChange: (sort: QuerySort | null) => void
  /** 默认 `table-sort`；触发器是 `${testID}-trigger`，方向钮是 `${testID}-direction` */
  testID?: string
}

/** 选项里「默认」的值：不和任何列 key 撞 */
const DEFAULT = ':default'

/**
 * 工具行的「排序：字段」（ADR 0036）：不点开就读得出现在按什么排。
 * 左边是选字段的 SelectMenu（ghost 触发器，「排序：」是 muted 前缀；守下拉对齐铁规：浮层左沿贴触发器，选项从菜单左边排、与前缀同一竖线）；
 * 选了列时右边出一个方向钮，箭头朝下是降序、朝上是升序，按一下翻转（箭头转 180°）。
 * 新选一列默认降序（记录页的列多是时间、数量，先看最新、最多的）；选「默认」回到接口的顺序。
 */
export function SortMenu(props: SortMenuProps) {
  const testID = () => props.testID ?? 'table-sort'
  const options = () => [{ value: DEFAULT, label: uiText('ui.table.sort_default') }, ...props.columns.map((c) => ({ value: c.key, label: c.title }))]
  const current = () => (props.sort && props.columns.some((c) => c.key === props.sort?.key) ? props.sort : null)
  const label = () => (current() ? (props.columns.find((c) => c.key === current()?.key)?.title ?? '') : uiText('ui.table.sort_default'))
  const prefix = () => `${uiText('ui.table.sort')}${colonOf(uiText('ui.table.sort'))}`
  const ascending = () => current()?.direction === 'ascending'
  const icon = () => (props.variant ?? (props.compact ? 'icon' : 'default')) === 'icon'
  // 排过序只换图标：灰底是「正打开着」，不拿来表示排过序
  const sortIcon: IconRender = (state) => (
    <IconSwap name={current() ? (ascending() ? 'chevron-up' : 'chevron-down') : 'chevrons-up-down'} size={state.size} color={current() ? 'foreground' : state.color} />
  )
  // 方向箭头：降序朝下、升序朝上，翻转时转 180°（只动 transform）
  const arrow = createMotion({ initial: { rotate: untracked(ascending) ? 180 : 0 } })
  effect(() => {
    const to = ascending() ? 180 : 0
    untracked(() => springTo(arrow.rotate, to, 'glide'))
  })
  const arrowIcon: IconRender = (state) => (
    <View style={arrow.style}>
      <Icon name="arrow-down" size={state.size} color={state.color} />
    </View>
  )
  return (
    <View class="shrink-0 flex-row items-center gap-0.5">
      <SelectMenu
        testID={testID()}
        accessibilityLabel={uiText('ui.table.sort_by')}
        options={options()}
        value={current()?.key ?? DEFAULT}
        onChange={(value) => {
          if (value === DEFAULT) props.onChange(null)
          else props.onChange({ key: value, direction: untracked(current)?.key === value ? (untracked(current)?.direction ?? 'descending') : 'descending' })
        }}
        trigger={(open) =>
          icon() ? (
            <IconButton icon={sortIcon} label={`${prefix()}${label()}`} tooltip={open() ? null : undefined} testID={`${testID()}-trigger`} pressed={open()} expanded={open()} />
          ) : (
            <SelectTrigger variant="ghost" prefix={prefix()} value={label()} valueTestID={`${testID()}-value`} testID={`${testID()}-trigger`} />
          )
        }
      />
      <If when={current()}>
        <IconButton
          icon={arrowIcon}
          testID={`${testID()}-direction`}
          label={ascending() ? uiText('ui.table.sort_asc') : uiText('ui.table.sort_desc')}
          onPress={() => {
            const sort = untracked(current)
            if (sort) props.onChange({ key: sort.key, direction: sort.direction === 'ascending' ? 'descending' : 'ascending' })
          }}
        />
      </If>
    </View>
  )
}
