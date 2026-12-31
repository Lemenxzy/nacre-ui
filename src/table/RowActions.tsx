import { Text, View, cleanup, effect, signal, untracked } from 'nsh'
import type { ViewRef } from 'nsh'
import { useActive } from '../Activity'
import { Button } from '../Button'
import type { ConfirmCheckbox } from '../confirmFlow'
import { confirmDialog } from '../confirmDialog'
import { confirmAtWhile, confirmNear } from '../ConfirmPopover'
import { passFocus } from '../focusMemory'
import type { Focusable } from '../focusMemory'
import { IconButton } from '../IconButton'
import { DropdownMenu } from '../DropdownMenu'
import type { MenuEntry, MenuPoint } from '../menu'
import { useOverlayWindow } from '../overlayWindow'
import type { OverlayWindow } from '../overlayWindow'
import { joinText, uiText } from '../../text'
import { TEXT_SIZE, TOUCH } from '../textSize'
import { FOOTER_CONTROL } from './FooterStatus'
import { menuSource, releaseTables } from './keyboard'
import { originOf } from './rowIdentity'
import { PARTLY_RUNNING, actionAsking, actionBusy, actionRunning, asked, askingFor, track, triggerOf, underway } from './rowRuns'
import type { Asking } from './rowRuns'

/** 执行前先问一句。点确认后执行 run：等它返回，成功才收起，抛错留在原处写明原因，可以重试或取消 */
export type RowActionConfirm = {
  /** 用哪种确认：popover 是贴着按钮的气泡，用在单条、影响小的；dialog 是居中对话框，用在影响大或不可恢复的。默认 popover；手机一律是系统确认框 */
  variant?: 'popover' | 'dialog'
  /** @deprecated 用 `variant`；两个都给时以 `variant` 为准 */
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
  /** 按钮和菜单项上的字 */
  label: string
  /** 现在不能做 */
  disabled?: boolean
  /** 置灰的原因，只在 disabled 时显示：直接显示的按钮和批量栏按钮悬停看到，「更多」和右键菜单里写在名称下面；都会读给读屏 */
  disabledReason?: string
  /** 危险操作（删除、作废），用危险色 */
  destructive?: boolean
  /** 给了就先确认；确认钮红不红跟着 destructive */
  confirm?: RowActionConfirm
  /**
   * 返回 Promise 时，结束前按钮上转圈、再点不会重复执行；给了 confirm 时确认框也等它。参数是确认框里勾选项的状态，没有勾选项时是 undefined。
   * 一进来就自己弹 confirmDialog / confirmAt / confirmNear 的，还没人回答时不算执行：按钮保持按下、不转圈，确认后才转
   */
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
  const parts = lists.map((actions) => splitActions(actions, inline, overflow))
  // 有一行带「…」，没带的行也留它的位置（moreSlot），都按带的算
  const anyMore = parts.some(({ more }) => more.length > 0)
  const widest = parts.reduce((max, { shown }) => {
    const buttons = shown.reduce((sum, a) => sum + textWidth(a.label) + 16, 0) + Math.max(0, shown.length - 1) * 4
    return Math.max(max, buttons + (anyMore ? 32 : 0))
  }, 0)
  return Math.max(72, widest + 24)
}

/** 确认气泡弹在哪：贴着一个按钮，或窗口里的一点（右键的位置） */
type Place = { anchor?: () => ViewRef | undefined; align?: 'start' | 'end'; at?: MenuPoint; window?: OverlayWindow; onAbandon?: () => void; owner?: unknown }

/** 对几条记录执行一个操作：禁用、或其中有一条正在执行时不跑；要确认的先问，等确认框收起才结束 */
async function perform(rows: readonly unknown[], action: RowAction, place: Place): Promise<void> {
  if (action.disabled === true || untracked(() => actionBusy(rows, action.key))) return
  const confirm = action.confirm
  if (!confirm) {
    // 失败由 run 自己提示；这里接住，不留没人处理的 Promise
    await Promise.resolve(track(rows, action, undefined, place.owner)).catch(() => {})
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
  if (TOUCH || (confirm.variant ?? confirm.weight) === 'dialog' || (!place.anchor && !place.at)) await confirmDialog(options)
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

/** 画着的行操作按钮：格子换了一份（展开别的行、后台刷新），焦点从旧按钮交到同一行的同一颗上 */
type Spot = { owner: unknown; row: () => unknown; key: () => string; node: () => ViewRef | undefined }
const spots = new Set<Spot>()

/** 焦点进到哪一格的操作里几次了：交出去以后看它变没变，就知道接住没有 */
let arrivals = 0

/** 一格里的按钮带着焦点被拆掉时交给谁：同一行的同一颗。表格重排要几帧，新格子排好了才接得住，每帧给一次；一直没有接住，交给表格 */
function rowHeir(owner: () => unknown, home: () => Focusable | null | undefined) {
  /** 焦点进来那一刻是哪条记录：拆的时候行号可能已经是别人的了 */
  let row: unknown
  let of: unknown
  let seeking = false
  const seek = (key: string) => {
    if (seeking) return
    seeking = true
    const before = arrivals
    let left = 5
    const give = () => {
      seeking = arrivals === before && left > 0
      if (arrivals !== before) return
      // 挑最后画的那一颗：旧格子可能还没拆完
      const next = [...spots].reverse().find((spot) => spot.owner === of && untracked(spot.key) === key && originOf(untracked(spot.row)) === row)
      if (next) untracked(next.node)?.focus()
      if (left-- > 0) requestAnimationFrame(give)
      else home()?.focus()
    }
    give()
  }
  return {
    enter: (current: unknown) => {
      arrivals++
      row = originOf(current)
      of = untracked(owner)
    },
    of: (key: string): Focusable => ({ focus: () => seek(key) }),
  }
}

/** 一个触发钮：确认开着时按钮保持按下；表格暂停时（加载中）点了不执行也不弹。`rows` 是对哪几条执行，不给就是 `row` 这一条；`starts` 是这颗按钮能执行哪几个操作，不给就是 `key` 这一个 */
function useActionRunner(props: { owner: () => unknown; row: () => unknown; rows?: () => readonly unknown[]; key: () => string; starts?: () => readonly RowAction[]; align?: 'start' | 'end'; paused?: () => boolean; onAsk?: () => void }) {
  const window = useOverlayWindow()
  const active = useActive()
  const node = signal<ViewRef | undefined>(undefined)
  const asking = () => askingFor(props.owner(), props.row(), props.key())
  const targets = () => props.rows?.() ?? [props.row()]
  const keys = () => props.starts?.().map((action) => action.key) ?? [props.key()]
  const spot: Spot = { owner: untracked(props.owner), row: props.row, key: props.key, node }
  spots.add(spot)
  cleanup(() => spots.delete(spot))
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
    asking: () => asking() !== undefined || keys().some((key) => actionAsking(props.owner(), targets(), key)),
    ref: (ref: ViewRef) => node.set(ref),
    async run(action: RowAction) {
      if (untracked(() => props.paused?.() === true)) return
      const row = untracked(props.row)
      const rows = untracked(targets)
      // 执行中的按钮照样收得到按下（只报忙，不禁用），确认气泡也不能再弹一次
      if (untracked(() => actionBusy(rows, action.key))) return
      if (!action.confirm) return perform(rows, action, { owner: untracked(props.owner) })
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

/** 几行都有的操作，读屏名前面带上是哪一行（「T001 详情」），不然只听到一串「详情」 */
const ofRow = (row: string | undefined, label: string) => (row ? `${row} ${label}` : label)

/** 行内操作：xs ghost 按钮，主色字，悬停出淡底和边（ADR 0131）；危险操作红字，反应同一套。不加下划线、不用手形：「详情」「编辑」是应用内的命令，链接样式只给外部资源（NSH Design Guides「Button means application action; Link means external resource」） */
function ActionButton(props: { action: RowAction; owner: unknown; row: unknown; rowLabel?: string; paused?: () => boolean; onAsk?: () => void; heir: () => Focusable; testID: string }) {
  const runner = useActionRunner({ owner: () => props.owner, row: () => props.row, key: () => props.action.key, paused: () => props.paused?.() === true, onAsk: () => props.onAsk?.() })
  return (
    <Button
      testID={props.testID}
      viewRef={runner.ref}
      returnFocus={() => props.heir()}
      pressed={runner.asking()}
      accessibilityLabel={ofRow(props.rowLabel, spokenLabel(props.action))}
      tooltip={reasonOf(props.action)}
      size="xs"
      variant="ghost"
      ink="brand"
      tone={props.action.destructive === true ? 'destructive' : undefined}
      disabled={props.action.disabled === true}
      // 确认气泡开着时由它转圈，这里只保持按下
      loading={actionRunning([props.row], props.action.key) && !runner.asking()}
      onPress={() => void runner.run(props.action)}
    >
      {props.action.label}
    </Button>
  )
}

/** 一行的操作：内联按钮 + 「…」收起其余 */
export function RowActionsCell(props: {
  /** 这一行能做的操作，按顺序排 */
  actions: RowAction[]
  /** 直接显示几个，默认 3；其余收进「…」 */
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
  /** 这一行没有「…」时也留出它的位置：同一列里别的行有「…」时给 true，各行按钮的左缘才对得齐 */
  moreSlot?: boolean
  /** 这一行的名字（「T001」）：每个操作的读屏名前面带上它，听得出是哪一行的「详情」 */
  rowLabel?: string
  /** 键盘焦点进到这一格（true）或离开（false）时调；QueryTable 用它让当前行跟着走 */
  onFocusChange?: (focused: boolean) => void
  /** @deprecated 用 `onFocusChange` */
  onFocusIn?: () => void
  /** 这一格带着键盘焦点被拆掉、又没有换上同一行的新按钮时，焦点交给它：表格 */
  home?: () => { focus(): void } | null | undefined
  /** 每颗按钮的标识是 `${testID}-${操作的 key}`，「…」是 `${testID}-more` */
  testID: string
}) {
  const own = {}
  const row = () => props.row ?? own
  const owner = () => props.owner ?? own
  const parts = () => splitActions(props.actions, props.inline, props.overflow)
  const heir = rowHeir(owner, () => props.home?.())
  const more = useActionRunner({ owner, row, key: () => MORE, starts: () => parts().more, paused: () => props.paused?.() === true, onAsk: () => props.onAsk?.() })
  return (
    <View class="flex-1 min-w-0 flex-row items-center justify-end gap-1" onFocusIn={() => { heir.enter(untracked(row)); if (props.onFocusChange) props.onFocusChange(true); else props.onFocusIn?.() }} onFocusOut={() => props.onFocusChange?.(false)}>
      <Each of={parts().shown} key={(a) => a.key}>
        {(action) => <ActionButton action={action()} owner={owner()} row={row()} rowLabel={props.rowLabel} paused={props.paused} onAsk={props.onAsk} heir={() => heir.of(action().key)} testID={`${props.testID}-${action().key}`} />}
      </Each>
      {/* 靠右排：「…」落在同一条右缘上。这一行没有「…」而别的行有时留出它的位置，各行按钮的左缘仍对齐 */}
      <If when={parts().more.length > 0} else={<If when={props.moreSlot}><View class="w-6 shrink-0" /></If>}>
        <DropdownMenu
          items={() => menuEntries(parts().more, [row()], (action) => void more.run(action))}
          trigger={(open) => <IconButton icon="more" size="xs" viewRef={more.ref} returnFocus={() => heir.of(MORE)} label={ofRow(props.rowLabel, uiText('ui.common.more'))} tooltip={open() || more.asking() ? null : uiText('ui.common.more')} pressed={open() || more.asking()} expanded={open()} testID={`${props.testID}-more`} />}
        />
      </If>
    </View>
  )
}

/** 勾选了行才出现：已选几项、对它们的操作、取消；放在表格底栏左侧，与计数、分页同一行同高 */
export function SelectionBar(props: {
  /** 对选中的行一起做的操作 */
  actions: RowAction[]
  /** 选中了几行 */
  count: number
  /** 按「取消」时调，清空选中 */
  onClear: () => void
  /** 勾选的是哪几条，和行操作的 `row` 是同一种值：其中有一条正在执行同一个 key 的操作时，按钮上转圈、再点不会重复执行。不给时只按这一条批量栏自己记，栏收起再出现就不记得了 */
  rows?: readonly unknown[]
  /** 默认 `record-batch`；每颗按钮是 `${testID}-${操作的 key}`，取消是 `${testID}-clear` */
  testID?: string
  /** 栏收起那一刻键盘焦点还在里面，交给它：表格 */
  home?: () => Focusable | null | undefined
}) {
  const id = () => props.testID ?? 'record-batch'
  const own = {}
  const rows = () => props.rows ?? [own]
  const pass = passFocus(() => props.home?.())
  function BatchButton(p: { action: RowAction }) {
    // 批量按钮在左边，气泡左缘对齐、往右展开
    const runner = useActionRunner({ owner: () => own, row: () => own, rows, key: () => p.action.key, align: 'start' })
    return (
      <Button testID={`${id()}-${p.action.key}`} size={FOOTER_CONTROL} variant="ghost" tone={p.action.destructive === true ? 'destructive' : undefined} class="shrink min-w-0" accessibilityLabel={reasonOf(p.action) && spokenLabel(p.action)} tooltip={reasonOf(p.action)} viewRef={runner.ref} pressed={runner.asking()} disabled={p.action.disabled === true} loading={actionRunning(rows(), p.action.key) && !runner.asking()} onPress={() => void runner.run(p.action)}>
        {p.action.label}
      </Button>
    )
  }
  return (
    <View testID={`${id()}-bar`} class="flex-1 min-w-0 flex-row items-center gap-1" {...pass}>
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
