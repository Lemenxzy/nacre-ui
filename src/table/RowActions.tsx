import { Text, View, signal, untracked } from 'nsh'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { DropdownMenu } from '../DropdownMenu'
import type { MenuEntry } from '../menu'
import { uiText } from '../../text'
import { TEXT_SIZE } from '../textSize'

export type RowAction = {
  key: string
  label: string
  disabled?: boolean
  destructive?: boolean
  /** 返回 Promise 时按钮在它结束前不可再点 */
  run: () => void | Promise<unknown>
}

/** 只比直接显示的个数多出 1 个时：absorb 也直接显示；strict 照样收进「…」，个数不随行变 */
export type ActionsOverflow = 'absorb' | 'strict'

/**
 * 内联几个、其余收进「…」：给了内联个数按它切，没给是 3 个。只多出 1 个时全部内联——
 * 「…」里只有一项的菜单多点一下却没省地方（「详情」+「…」→「会话」，2026-12-07 用户审查）；strict 时上限就是上限
 */
export function splitActions(actions: readonly RowAction[], inline?: number, overflow: ActionsOverflow = 'absorb'): { shown: RowAction[]; more: RowAction[] } {
  const limit = inline ?? 3
  if (actions.length <= (overflow === 'strict' ? limit : limit + 1)) return { shown: [...actions], more: [] }
  return { shown: actions.slice(0, limit), more: actions.slice(limit) }
}

const textWidth = (text: string) => [...text].reduce((sum, ch) => sum + (ch.charCodeAt(0) > 255 ? 12 : 7), 0)

/** 「操作」列宽：本页各行内联按钮最宽的那一行，加「…」与左右留白 */
export function actionsWidth(lists: readonly RowAction[][], inline?: number, overflow?: ActionsOverflow): number {
  const widest = lists.reduce((max, actions) => {
    const { shown, more } = splitActions(actions, inline, overflow)
    const buttons = shown.reduce((sum, a) => sum + textWidth(a.label) + 16, 0) + Math.max(0, shown.length - 1) * 4
    return Math.max(max, buttons + (more.length ? 32 : 0))
  }, 0)
  return Math.max(72, widest + 24)
}

/**
 * 执行中的操作，按「行 + 操作 key」记：同一行的同一个操作不论是内联按钮、收进「…」的菜单项，还是菜单关了再打开，
 * 都读这一份，Promise 结束前一律不可再点。行用对象身份区分：表格的格子按位置复用（FINDINGS 136），翻页后同一个格子换了行，
 * 按格子记会把上一页的「执行中」带到新行上
 */
const running = signal<ReadonlyMap<unknown, ReadonlySet<string>>>(new Map())

function mark(row: unknown, key: string, on: boolean) {
  running.update((all) => {
    const next = new Map(all)
    const keys = new Set(next.get(row))
    if (on) keys.add(key)
    else keys.delete(key)
    if (keys.size > 0) next.set(row, keys)
    else next.delete(row)
    return next
  })
}

/** 这一行的这个操作是否在执行（返回的 Promise 还没结束） */
const actionBusy = (row: unknown, key: string): boolean => running().get(row)?.has(key) === true

/** 执行一个操作：禁用或执行中时不跑；返回 Promise 时记为执行中，结束（成功或失败）后放开 */
function runAction(row: unknown, action: RowAction): void {
  if (action.disabled === true || untracked(() => actionBusy(row, action.key))) return
  const result = action.run()
  if (result instanceof Promise) {
    mark(row, action.key, true)
    result.finally(() => mark(row, action.key, false)).catch(() => {})
  }
}

/** 「…」菜单的项；给了 `row` 时与内联按钮共用执行中状态（执行中的项禁用），每次打开菜单重新取值 */
export const actionMenu = (actions: readonly RowAction[], row?: unknown): MenuEntry[] =>
  actions.map((a) => ({
    label: a.label,
    disabled: a.disabled === true || (row !== undefined && actionBusy(row, a.key)),
    destructive: a.destructive === true,
    onSelect: () => (row === undefined ? void a.run() : runAction(row, a)),
  }))

/** 行内操作：xs ghost 按钮（前景色文字、悬停出底色）。不用链接样式：「详情」「编辑」是应用内的命令，链接样式只给外部资源（NSH Design Guides「Button means application action; Link means external resource」，ADR 0040）；危险操作浅红底红字 */
function ActionButton(props: { action: RowAction; row: unknown; testID: string }) {
  return (
    <Button
      testID={props.testID}
      accessibilityLabel={props.action.label}
      size="xs"
      variant={props.action.destructive === true ? 'destructive' : 'ghost'}
      disabled={props.action.disabled === true || actionBusy(props.row, props.action.key)}
      onPress={() => runAction(props.row, props.action)}
    >
      {props.action.label}
    </Button>
  )
}

/** 一行的操作：内联按钮 + 「…」收起其余 */
export function RowActionsCell(props: {
  actions: RowAction[]
  inline?: number
  /**
   * 只多出一个操作时怎么放：absorb 也直接显示；strict 照样收进「…」，各行直接显示的个数一致
   * @default 'absorb'
   */
  overflow?: ActionsOverflow
  /** 这些操作属于哪一行（行数据对象）：执行中状态按它记。表格格子按位置复用，给了它翻页后不会把上一行的执行中带过来；不给时按这个格子记 */
  row?: unknown
  testID: string
}) {
  const own = {}
  const row = () => props.row ?? own
  const parts = () => splitActions(props.actions, props.inline, props.overflow)
  return (
    <View class="flex-1 min-w-0 flex-row items-center gap-1">
      <Each of={parts().shown} key={(a) => a.key}>
        {(action) => <ActionButton action={action()} row={row()} testID={`${props.testID}-${action().key}`} />}
      </Each>
      <If when={parts().more.length > 0}>
        <DropdownMenu
          items={() => actionMenu(parts().more, row())}
          trigger={(open) => <IconButton icon="more" size="xs" label={uiText('ui.common.more')} tooltip={open() ? null : undefined} pressed={open()} expanded={open()} testID={`${props.testID}-more`} />}
        />
      </If>
    </View>
  )
}

/** 勾选了行才出现：批量操作、N 个被选中、取消；放在表格底栏左侧，与分页同一行 */
export function SelectionBar(props: { actions: RowAction[]; count: number; onClear: () => void; testID?: string }) {
  const id = () => props.testID ?? 'record-batch'
  // 批量操作同样遵守 RowAction 的约定：Promise 结束前不可再点
  const own = {}
  return (
    <View testID={`${id()}-bar`} class="flex-1 min-w-0 flex-row items-center gap-2">
      <Text accessibilityLiveRegion="polite" testID={`${id()}-count`} class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
        {uiText('ui.table.selected_count', { value: props.count })}
      </Text>
      <Each of={props.actions} key={(a) => a.key}>
        {(action) => (
          <Button testID={`${id()}-${action().key}`} size="sm" disabled={action().disabled === true || actionBusy(own, action().key)} onPress={() => runAction(own, action())}>
            {action().label}
          </Button>
        )}
      </Each>
      <Button testID={`${id()}-clear`} size="sm" variant="plain" onPress={props.onClear}>
        {uiText('ui.common.cancel')}
      </Button>
    </View>
  )
}
