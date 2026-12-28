import { Text, View, signal, untracked } from 'nsh'
import { ScrollArea } from '../ScrollArea'
import { FLOAT_CLASS, floatStyle } from '../surface'
import type { Signal, ViewRef } from 'nsh'
import { Popover } from 'nsh/base'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { CheckMark } from '../Checkbox'
import { ClippedText } from '../ClippedText'
import { Icon } from '../Icon'
import { trackPopup } from '../menu'
import { FOCUS_OUTLINE_INSET, popupMotion, POINTER } from '../motion'
import { Segmented } from '../Segmented'
import { uiText } from '../../text'
import { orderColumns } from './columnOrder'
import type { ColumnInfo, ColumnSettings } from './columnOrder'
import { TEXT_SIZE } from '../textSize'

function Row(props: { column: ColumnInfo; checked: boolean; locked: boolean; onToggle: () => void; viewRef?: (node: ViewRef) => void }) {
  return (
    <View
      ref={(node: ViewRef) => props.viewRef?.(node)}
      role="checkbox"
      testID={`column-toggle-${props.column.key}`}
      accessibilityLabel={props.column.title}
      accessibilityState={{ checked: props.checked, disabled: props.locked }}
      disabled={props.locked}
      onPress={props.onToggle}
      // 菜单式的行：高 32、高亮瞬时；贴着滚动区的裁切边，焦点用内描
      class={`group flex-row items-center gap-2 h-(--menu-item-h) px-2 rounded-(--r-menu-item) hover:bg-hover-tint active:bg-selected-tint disabled:opacity-40 ${FOCUS_OUTLINE_INSET} ${POINTER}`}
    >
      <CheckMark checked={props.checked} />
      <ClippedText class={`flex-1 ${TEXT_SIZE.body} text-popover-foreground`} text={props.column.title} />
      <If when={props.locked}>
        <Icon name="lock" size={12} color="muted-foreground" />
      </If>
    </View>
  )
}

export type ColumnSettingsButtonProps = {
  /** 全部列，按表格的默认顺序；列名就是清单里的字 */
  columns: readonly ColumnInfo[]
  /** 各列藏没藏、排在第几，由调用方保存 */
  value: ColumnSettings
  /** 不能藏的列键：清单里带锁，取消不掉 */
  locked?: readonly string[]
  /** 勾选变了就调，给出新的整份设置，即时生效 */
  onChange: (next: ColumnSettings) => void
  /** 按「重置」时调，恢复成什么由调用方定 */
  onReset: () => void
  /**
   * default 图标加「列」字，放在工具行里；icon 只有图标，放在表头右端（QueryTable 的 headerAccessory），悬停提示和读屏名是「列」
   * @default 'default'
   */
  variant?: 'default' | 'icon'
  /**
   * 已弃用，改用 `variant="icon"`；两个都给时以 variant 为准。
   * @deprecated 用 `variant="icon"`
   */
  iconOnly?: boolean
  /** 现在的行高。给了就在脚部上方出「行高」切换（标准、紧凑），存在哪由调用方定。传 Signal 是旧写法，仍可用 */
  density?: TableDensity | Signal<TableDensity>
  /** 切换行高时调，只给 default 或 compact */
  onDensityChange?: (next: TableDensityValue) => void
  /**
   * 已弃用，改用 `onDensityChange`；两个都给时只调 onDensityChange。
   * @deprecated 用 `onDensityChange`
   */
  onDensity?: (next: TableDensityValue) => void
  /** 浮层开没开，由调用方持有时给：别处（表头右键菜单）也能打开同一个浮层，浮层仍锚在这颗按钮上。不给时自己管。传 Signal 是旧写法，仍可用 */
  open?: boolean | Signal<boolean>
  /** 浮层开合时调 */
  onOpenChange?: (open: boolean) => void
}

/** 表格行高：default / compact。`'dense'` 是 compact 的旧名（已弃用，改用 compact），仍可用、效果相同 */
export type TableDensity = TableDensityValue | 'dense'
/** 表格行高的规范值：ColumnSettingsButton 的 onDensityChange 只给出这两个，调用方按它存 */
export type TableDensityValue = 'default' | 'compact'

/** 值本身，或旧写法传进来的 Signal */
const read = <T,>(value: T | Signal<T> | undefined): T | undefined => (typeof value === 'function' ? (value as Signal<T>)() : (value as T | undefined))

/** 浮层离窗口边留 16；超过这个高度列表区内部滚动，标题与脚部不动 */
const EDGE = 16
/** 列清单最高 336（10.5 个 32 高的行，半行露出提示还能滚） */
const LIST_MAX = 336

/** 「表格设置」：勾选显示哪些列，即时生效，锁定列不可取消；顺序在表头上拖；持久化由调用方做。「完成」只收起弹层。三段式：标题固定、列表滚动、脚部固定 */
export function ColumnSettingsButton(props: ColumnSettingsButtonProps) {
  const own = signal(false)
  const open = () => read(props.open) ?? own()
  const setOpen = (next: boolean) => {
    const given = untracked(() => props.open)
    if (typeof given === 'function') given.set(next)
    else own.set(next)
    props.onOpenChange?.(next)
  }
  const icon = () => (props.variant ?? (props.iconOnly ? 'icon' : 'default')) === 'icon'
  trackPopup(open)
  const maxHeight = signal<number | undefined>(undefined)
  /** 各列行的 ref：打开后把焦点放到第一个没锁定的行上，键盘不用在页面里绕一圈才进面板（2026-11-27 组件交互复评） */
  const rowRefs = new Map<string, ViewRef>()
  const focusFirstRow = () => {
    const first = orderColumns(props.columns, props.value).find((column) => !(props.locked ?? []).includes(column.key))
    if (first) rowRefs.get(first.key)?.focus()
  }
  const toggle = (key: string) => {
    const current = props.value[key]
    props.onChange({ ...props.value, [key]: { ...current, hide: !current?.hide } })
  }
  return (
    <Popover
      open={open()}
      onOpenChange={(e) => setOpen(e.open)}
      onPosition={(e) => maxHeight.set(Math.max(160, e.available.height - EDGE))}
      onOpen={focusFirstRow}
      placement="bottom"
      align="end"
      offset={4}
      popupClass={`${FLOAT_CLASS} w-60 ${popupMotion('card').transition}`}
      popupStyle={floatStyle()}
      popupStartingClass={popupMotion('card').starting}
      popupEndingClass={popupMotion('card').ending}
      // 工具栏里带文字的「列」（ADR 0036）：和「筛选」「排序」同一排读得出来；表头右端只有图标，靠悬停提示
      trigger={
        icon() ? (
          // 和表头里可排序的列名同一档（24），一行里不出两种高
          <IconButton icon="columns" size="xs" label={uiText('ui.table.columns_button')} tooltip={open() ? null : undefined} pressed={open()} expanded={open()} testID="column-settings" />
        ) : (
          <Button variant="ghost" size="sm" icon="columns" pressed={open()} expanded={open()} testID="column-settings">
            {uiText('ui.table.columns_button')}
          </Button>
        )
      }
    >
      <View testID="column-settings-panel" style={{ maxHeight: maxHeight() }}>
        <Text class={`px-3 pt-3 pb-2 ${TEXT_SIZE.small} font-medium text-popover-foreground`}>{uiText('ui.table.columns')}</Text>
        <ScrollArea fade testID="column-settings-list" class="shrink min-h-0" style={{ maxHeight: LIST_MAX }}>
          <View class="px-1 pb-1">
            <Each of={orderColumns(props.columns, props.value)} key={(column) => column.key}>
              {(column) => {
                const locked = () => (props.locked ?? []).includes(column().key)
                return <Row column={column()} viewRef={(node) => rowRefs.set(column().key, node)} locked={locked()} checked={locked() || !props.value[column().key]?.hide} onToggle={() => toggle(column().key)} />
              }}
            </Each>
          </View>
        </ScrollArea>
        <If when={read(props.density)}>
          {(density) => (
            <View class="flex-row items-center justify-between gap-2 px-3 py-2 border-t border-border">
              <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.table.density')}</Text>
              <Segmented
                size="sm"
                testID="column-settings-density"
                options={[
                  { value: 'default', label: uiText('ui.table.density_comfortable') },
                  { value: 'compact', label: uiText('ui.table.density_compact') },
                ]}
                value={density() === 'default' ? 'default' : 'compact'}
                onChange={(next) => (props.onDensityChange ?? props.onDensity)?.(next)}
              />
            </View>
          )}
        </If>
        <View class="flex-row justify-end gap-2 px-3 py-2 border-t border-border">
          <Button testID="column-settings-reset" variant="ghost" size="sm" onPress={props.onReset}>
            {uiText('ui.common.reset')}
          </Button>
          <Button testID="column-settings-save" variant="primary" size="sm" onPress={() => setOpen(false)}>
            {/* 改列即时生效，这个钮只是收起面板：叫「完成」不叫「保存」 */}
            {uiText('ui.common.done')}
          </Button>
        </View>
      </View>
    </Popover>
  )
}
