import { Text, View, effect, signal, untracked } from 'nsh'
import type { ViewRef } from 'nsh'
import { useActive } from '../Activity'
import { Button } from '../Button'
import type { ConfirmCheckbox } from '../confirmFlow'
import { confirmDialog } from '../confirmDialog'
import { confirmAtWhile, confirmNear } from '../ConfirmPopover'
import { IconButton } from '../IconButton'
import { DropdownMenu } from '../DropdownMenu'
import type { MenuEntry, MenuPoint } from '../menu'
import { useOverlayWindow } from '../overlayWindow'
import type { OverlayWindow } from '../overlayWindow'
import { joinText, uiText } from '../../text'
import { TEXT_SIZE, TOUCH } from '../textSize'
import { FOOTER_CONTROL } from './FooterStatus'
import { menuSource, releaseTables } from './keyboard'
import { PARTLY_RUNNING, actionBusy, asked, askingFor, track, triggerOf, underway } from './rowRuns'
import type { Asking } from './rowRuns'

/** 执行前先问一句。点确认后执行 run：等它返回，成功才收起，抛错留在原处写明原因，可以重试或取消 */
export type RowActionConfirm = {
  /** 轻重：popover 是贴着按钮的气泡，用在单条、影响小的；dialog 是居中对话框，用在影响大或不可恢复的。默认 popover；手机一律是系统确认框 */
  weight?: 'popover' | 'dialog'
  /** 一句问话（「删除这条快捷语？」） */
  title: string
  /** 补一句后果 */
  description?: string
  /** 确认钮文字，默认是操作自己的名字 */
  confirmLabel?: string
  /** 取消钮文字，默认「取消」 */
  cancelLabel?: string
  /** 正文下面的勾选项，结果经 run 的参数交回 */
  checkbox?: ConfirmCheckbox
  /** 把 run 抛的错换成给用户看的原因；不给时显示「没有完成，请重试」 */
  errorText?: (error: unknown) => string
  /** 气泡或对话框的 testID，默认 row-confirm */
  testID?: string
}

export type RowAction = {
  /** 操作的标识。同一条记录上 key 相同就是同一个操作：行尾按钮、右键菜单、批量操作里有一处在执行，别处也不可再点 */
  key: string
  label: string
  disabled?: boolean
  /** 置灰的原因，只在 disabled 时显示：直接显示的按钮和批量栏按钮悬停看到，「更多」和右键菜单里写在名称下面；都会读给读屏 */
  disabledReason?: string
  destructive?: boolean
  /** 给了就先确认；确认钮红不红跟着 destructive */
  confirm?: RowActionConfirm
  /** 返回 Promise 时按钮在它结束前不可再点；给了 confirm 时确认框也等它。参数是确认框里勾选项的状态，没有勾选项时是 undefined */
  run: (checked?: boolean) => void | Promise<unknown>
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

/** 确认气泡弹在哪：贴着一个按钮，或窗口里的一点（右键的位置） */
type Place = { anchor?: () => ViewRef | undefined; align?: 'start' | 'end'; at?: MenuPoint; window?: OverlayWindow; onAbandon?: () => void }

/** 对几条记录执行一个操作：禁用、或其中有一条正在执行时不跑；要确认的先问，等确认框收起才结束 */
async function perform(rows: readonly unknown[], action: RowAction, place: Place): Promise<void> {
  if (action.disabled === true || untracked(() => actionBusy(rows, action.key))) return
  const confirm = action.confirm
  if (!confirm) {
    // 失败由 run 自己提示；这里接住，不留没人处理的 Promise
    await Promise.resolve(track(rows, action)).catch(() => {})
    return
  }
  // 右键弹的确认没有按钮可以跟着、也没有按钮可还焦点：跟着弹出菜单的那张表，收起后键盘还给它
  const source = place.anchor ? undefined : menuSource(rows[0], place.at)
  const options = {
    testID: confirm.testID ?? 'row-confirm',
    title: confirm.title,
    description: confirm.description,
    confirmLabel: confirm.confirmLabel ?? action.label,
    cancelLabel: confirm.cancelLabel,
    destructive: action.destructive === true,
    // 问的时候没在跑，点确认时可能已经从别处跑起来了（另一个窗口、右键菜单）：等那一次的结果，不再执行一遍
    onConfirm: (checked: boolean) => untracked(() => underway(rows, action.key)) ?? track(rows, action, confirm.checkbox ? checked : undefined),
    errorText: (error: unknown) => (error === PARTLY_RUNNING ? uiText('ui.table.partly_running') : (confirm.errorText?.(error) ?? '')),
    returnFocus: place.anchor,
    giveBack: source?.takeBack,
    onAbandon: place.onAbandon,
    rowAction: { key: action.key, running: rows.length > 0 ? () => actionBusy(rows, action.key) : undefined },
    window: place.window,
    ...(confirm.checkbox ? { checkbox: confirm.checkbox } : {}),
  }
  releaseTables()
  if (TOUCH || confirm.weight === 'dialog' || (!place.anchor && !place.at)) await confirmDialog(options)
  else if (place.at) await confirmAtWhile(place.at, options, source?.shows)
  else await confirmNear(place.anchor, options, place.align)
}

/** 要告诉用户的置灰原因。正在执行而不可点时不算，那不是 disabled 说的事 */
const reasonOf = (action: RowAction): string | undefined => (action.disabled === true ? action.disabledReason : undefined)
/** 按钮的读屏名：名称后面接置灰的原因，和菜单行读的一样。禁用的按钮 Tab 停不上去，读屏逐项浏览时读得到 */
const spokenLabel = (action: RowAction): string => joinText([action.label, reasonOf(action)])

const menuEntries = (actions: readonly RowAction[], rows: readonly unknown[], select: (action: RowAction) => void): MenuEntry[] =>
  actions.map((a) => ({
    label: a.label,
    disabled: a.disabled === true || actionBusy(rows, a.key),
    disabledReason: reasonOf(a),
    destructive: a.destructive === true,
    onSelect: () => select(a),
  }))

/**
 * 右键菜单的项，和行尾的操作是同一份；给了 `row` 时与行尾共用执行中状态（执行中的项禁用），每次打开菜单重新取值。
 * 把指针位置传给 `at`：要确认的操作，气泡就弹在右键的地方；不传时改用居中对话框。
 * 不给 `row` 分不出是哪条记录：一条还没执行完，在同一处对另一条做同一个操作、问话也相同，会被当成重复的，点了没反应
 */
export function actionMenu(actions: readonly RowAction[], row?: unknown, at?: MenuPoint): MenuEntry[] {
  const rows = row === undefined ? [] : [row]
  return menuEntries(actions, rows, (action) => void perform(rows, action, { at }))
}

/** 「…」钮的键，菜单里的操作共用它；带空字符，不会和操作自己的 key 重名 */
const MORE = '\0more'

/** 一个触发钮：确认开着时按钮保持按下；表格暂停时（加载中）点了不执行也不弹。`rows` 是对哪几条执行，不给就是 `row` 这一条 */
function useActionRunner(props: { owner: () => unknown; row: () => unknown; rows?: () => readonly unknown[]; key: () => string; align?: 'start' | 'end'; paused?: () => boolean; onAsk?: () => void }) {
  const window = useOverlayWindow()
  const active = useActive()
  const node = signal<ViewRef | undefined>(undefined)
  const asking = () => askingFor(props.owner(), props.row(), props.key())
  effect(() => {
    const entry = asking()
    const mine = node()
    // 所在页面切走了（保活）：按钮看不见，不算触发钮，还没确认的气泡跟着收起
    if (!entry || !mine || !active()) return
    untracked(() => {
      if (!entry.nodes().includes(mine)) entry.nodes.set([...entry.nodes(), mine])
    })
    return () => untracked(() => {
      // 问完了就不再摘：对话框播完退场才还焦点，那时还要用
      if (asked().includes(entry)) entry.nodes.set(entry.nodes().filter((other) => other !== mine))
    })
  })
  return {
    asking: () => asking() !== undefined,
    ref: (ref: ViewRef) => node.set(ref),
    async run(action: RowAction) {
      if (untracked(() => props.paused?.() === true)) return
      const row = untracked(props.row)
      const rows = untracked(() => props.rows?.() ?? [row])
      if (!action.confirm) return perform(rows, action, {})
      const origin = untracked(node)
      const entry: Asking = { owner: untracked(props.owner), row, key: untracked(props.key), origin, nodes: signal<readonly ViewRef[]>(origin ? [origin] : []) }
      asked.set([...untracked(asked), entry])
      props.onAsk?.()
      const forget = () => asked.set(untracked(asked).filter((other) => other !== entry))
      // 确认被换掉后按钮就用不上了：不等接口返回，先松开它；在不在执行另外记着（rowRuns 的 runs）
      const onAbandon = () => {
        entry.origin = undefined
        entry.nodes.set([])
        forget()
      }
      try {
        await perform(rows, action, { anchor: () => triggerOf(entry), align: props.align, window, onAbandon })
      } finally {
        forget()
      }
    },
  }
}

/** 行内操作：xs ghost 按钮（前景色文字、悬停出底色）。不用链接样式：「详情」「编辑」是应用内的命令，链接样式只给外部资源（NSH Design Guides「Button means application action; Link means external resource」，ADR 0040）；危险操作浅红底红字 */
function ActionButton(props: { action: RowAction; owner: unknown; row: unknown; paused?: () => boolean; onAsk?: () => void; testID: string }) {
  const runner = useActionRunner({ owner: () => props.owner, row: () => props.row, key: () => props.action.key, paused: () => props.paused?.() === true, onAsk: () => props.onAsk?.() })
  return (
    <Button
      testID={props.testID}
      viewRef={runner.ref}
      pressed={runner.asking()}
      accessibilityLabel={spokenLabel(props.action)}
      tooltip={reasonOf(props.action)}
      size="xs"
      variant={props.action.destructive === true ? 'destructive' : 'ghost'}
      disabled={props.action.disabled === true || actionBusy([props.row], props.action.key)}
      onPress={() => void runner.run(props.action)}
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
  /**
   * 这些操作属于哪一行（行数据对象）：执行中状态按它记。表格格子按位置复用，给了它翻页后不会把上一行的执行中带过来；不给时按这个格子记。
   * 不在 QueryTable 里用、数据又会在后台刷新成新对象时，给一个整个应用里不重复的字符串（如 `members:${id}`），刷新后仍认得出是同一条
   */
  row?: unknown
  /**
   * 同一张表的格子传同一个对象：格子重建后，开着的确认接到新按钮上。不给时确认只认这一个格子，格子没了就收起
   */
  owner?: object
  /** 返回 true 时点了不执行、也不弹确认（列表正在加载，行马上要换）；已经弹出的确认不受影响 */
  paused?: () => boolean
  /** 要弹确认时先调：表格把这一行设成当前行，看得出问的是哪一行 */
  onAsk?: () => void
  /** 焦点落到这里的按钮上时调：表格据此知道焦点在行里的控件上，不把第一行设成当前行 */
  onFocusIn?: () => void
  testID: string
}) {
  const own = {}
  const row = () => props.row ?? own
  const owner = () => props.owner ?? own
  const more = useActionRunner({ owner, row, key: () => MORE, paused: () => props.paused?.() === true, onAsk: () => props.onAsk?.() })
  const parts = () => splitActions(props.actions, props.inline, props.overflow)
  return (
    <View class="flex-1 min-w-0 flex-row items-center gap-1" onFocusIn={() => props.onFocusIn?.()}>
      <Each of={parts().shown} key={(a) => a.key}>
        {(action) => <ActionButton action={action()} owner={owner()} row={row()} paused={props.paused} onAsk={props.onAsk} testID={`${props.testID}-${action().key}`} />}
      </Each>
      <If when={parts().more.length > 0}>
        <DropdownMenu
          items={() => menuEntries(parts().more, [row()], (action) => void more.run(action))}
          trigger={(open) => <IconButton icon="more" size="xs" viewRef={more.ref} label={uiText('ui.common.more')} tooltip={open() || more.asking() ? null : undefined} pressed={open() || more.asking()} expanded={open()} testID={`${props.testID}-more`} />}
        />
      </If>
    </View>
  )
}

/** 勾选了行才出现：已选几项、对它们的操作、取消；放在表格底栏左侧，与计数、分页同一行同高 */
export function SelectionBar(props: {
  actions: RowAction[]
  count: number
  onClear: () => void
  /** 勾选的是哪几条，和行操作的 `row` 是同一种值：其中有一条正在执行同一个 key 的操作时，按钮不可点。不给时只按这一条批量栏自己记，栏收起再出现就不记得了 */
  rows?: readonly unknown[]
  testID?: string
}) {
  const id = () => props.testID ?? 'record-batch'
  const own = {}
  const rows = () => props.rows ?? [own]
  function BatchButton(p: { action: RowAction }) {
    // 批量按钮在左边，气泡左缘对齐、往右展开
    const runner = useActionRunner({ owner: () => own, row: () => own, rows, key: () => p.action.key, align: 'start' })
    return (
      <Button testID={`${id()}-${p.action.key}`} size={FOOTER_CONTROL} variant="ghost" class="shrink min-w-0" accessibilityLabel={reasonOf(p.action) && spokenLabel(p.action)} tooltip={reasonOf(p.action)} viewRef={runner.ref} pressed={runner.asking()} disabled={p.action.disabled === true || actionBusy(rows(), p.action.key)} onPress={() => void runner.run(p.action)}>
        {p.action.label}
      </Button>
    )
  }
  return (
    <View testID={`${id()}-bar`} class="flex-1 min-w-0 flex-row items-center gap-1">
      <Text accessibilityLiveRegion="polite" testID={`${id()}-count`} class={`shrink-0 mr-1 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
        {uiText('ui.table.selected_count', { value: props.count })}
      </Text>
      <Each of={props.actions} key={(a) => a.key}>
        {(action) => <BatchButton action={action()} />}
      </Each>
      <Button testID={`${id()}-clear`} size={FOOTER_CONTROL} variant="subtle" class="shrink-0" onPress={props.onClear}>
        {uiText('ui.common.cancel')}
      </Button>
    </View>
  )
}
