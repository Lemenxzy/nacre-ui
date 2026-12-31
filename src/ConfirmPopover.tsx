import { Overlay, Text, View, effect, signal, untracked } from 'nsh'
import type { Accessor, JSX, Signal, ViewRef } from 'nsh'
import { WindowFocusContext, useActive, useWindowKeymap } from './Activity'
import { Button } from './Button'
import { ConfirmDetails, confirmErrorText, createConfirmFlow, createConfirmRequest, operationOf, operationRunning, whileAsking } from './confirmFlow'
import type { ConfirmAction, ConfirmAlternative, ConfirmAnswer, ConfirmCheckbox, ConfirmChoices, ConfirmFlow, ConfirmHooks, ConfirmRequest, Operation } from './confirmFlow'
import { IconButton } from './IconButton'
import type { IconButtonProps } from './IconButton'
import { ConfirmSurfaceSlot } from './keyboardHolder'
import { popupsOpened } from './menu'
import { Popover } from './Popover'
import type { PopoverPlacement, PopoverTriggerState } from './Popover'
import { insideBox, pageAt } from './pages'
import { overlayTarget, perOverlayWindow, popupLayer, useOverlayWindow } from './overlayWindow'
import type { OverlayTarget } from './overlayWindow'
import { TEXT_SIZE } from './textSize'
import { uiText } from '../text'

const CONFIRM_WIDTH = 240
/** 多一个按钮要的宽 */
const CONFIRM_WIDTH_WIDE = 280

export type ConfirmPopoverProps = {
  /** 图标触发器传 icon、无障碍名 label；自定义触发器拿到 { open, ref }，同 Popover */
  trigger: Pick<IconButtonProps, 'icon' | 'label' | 'size' | 'disabled' | 'testID'> | ((state: PopoverTriggerState) => JSX.Element)
  /** 一句问话（「确定要删除这条快捷语吗？」） */
  title: string
  /** 补一句后果（「删除后不可恢复」），可省 */
  description?: string
  /** 确认钮文字，默认「删除」 */
  confirmLabel?: string
  /** 取消钮文字，默认「取消」 */
  cancelLabel?: string
  /** 确认是危险操作（默认 true）：确认钮用 destructive */
  destructive?: boolean
  /**
   * 点确认：返回 Promise 时确认钮转圈，这期间取消、Esc、点外面都不生效，完成后收起；参数是勾选项的状态，没有勾选项时是 false。
   * 抛错时，给了 errorText 就留在原处显示原因，没给照样收起（错误由调用方提示）
   */
  onConfirm: (checked: boolean) => unknown
  /** 把 onConfirm 抛的错换成给用户看的原因；给了它，失败就留在原处，可以重试或取消 */
  errorText?: (error: unknown) => string
  /** 第三个按钮（保存、不保存、取消里的「不保存」），点了执行 onPress 并立即收起 */
  alternative?: ConfirmAlternative & { onPress: (checked: boolean) => void }
  /** 正文下面的勾选项，确认时经 onConfirm 的参数交回 */
  checkbox?: ConfirmCheckbox
  /** 开合变化：触发器在悬停才显现的行操作里时，调用方据此在开着时保持显现（ListRow revealActions） */
  onOpenChange?: (open: boolean) => void
  /** 落在触发器哪一侧，默认下；放不下换到对面 */
  placement?: PopoverPlacement
  /** 沿那一侧怎么对齐，默认 end（行尾的删除钮，气泡往行内展开） */
  align?: 'start' | 'center' | 'end'
  /** 面的 testID；两个钮是 `${testID}-cancel` / `${testID}-confirm` */
  testID?: string
  /** 按另一个视图定位，默认贴着触发器 */
  anchor?: ViewRef
  /** 一挂上就打开（confirmAt 用：右键菜单里选了删除，气泡在原处弹出） */
  defaultOpen?: boolean
  /** 这次不用确认（表单还空着、没有别的未保存编辑）：点触发器直接执行 onConfirm，不弹气泡 */
  skip?: () => boolean
}

/**
 * 气泡确认（antd Popconfirm、Linear / Notion 行内删除）：贴在触发它的按钮上，一句问话 + 取消 / 确认两个小钮。
 * 只用于某一行、某一项上的轻量二次确认（删一条快捷语、一个视图）；影响整页或不可逆的大动作仍用对话框。
 * 打开后焦点落在取消钮上（危险操作默认不落在确认上，⏎ 不会误删），Esc、点外面收起，焦点回到触发器
 */
export function ConfirmPopover(props: ConfirmPopoverProps) {
  const flow = createConfirmFlow(() => props.checkbox?.defaultChecked === true)
  return confirmBubble(props, flow, useActive(), flow.ownsKeyboard)
}

/**
 * `flow` 由外面给：宿主重新挂载时气泡重建，等待中、失败的原因都还在。
 * `inFront` 是问它的那个页面还在不在前台，切走了键盘就归新的页面；`holdsKeyboard` 是键盘还在不在这个确认手里。有一个不成立，收起和失败都不动焦点
 */
function confirmBubble(props: ConfirmPopoverProps, flow: ConfirmFlow, inFront: Accessor<boolean>, holdsKeyboard: () => boolean) {
  const ownsKeyboard = () => untracked(inFront) && holdsKeyboard()
  const openState = signal(untracked(() => props.defaultOpen === true))
  const open = {
    get: () => openState(),
    set: (next: boolean) => {
      if (untracked(openState) === next) return
      openState.set(next)
      props.onOpenChange?.(next)
    },
  }
  let cancel: ViewRef | undefined
  let confirmButton: ViewRef | undefined
  let alternativeButton: ViewRef | undefined
  // 切走时焦点可能还在气泡的钮上（失败后停在确认钮上等重试）：气泡还在，不放开的话，在新页面按回车会再提交一次，
  // 停在取消上的会把气泡收掉，失败的原因就看不到了
  effect(() => {
    if (inFront() || !openState()) return
    untracked(() => {
      if (flow.surface()?.holds() === false) return
      confirmButton?.blur()
      alternativeButton?.blur()
      cancel?.blur()
    })
  })
  // 在对话框里时，外层也绑着 Esc，后绑的先收到：开着时这一下只收气泡（等接口时由 Popover 吞掉）。
  // 只有它是最上面一层时才绑：等接口期间又开了对话框，失败后再绑就排到那个对话框前面去了
  const keys = useWindowKeymap()
  const windowFocused = WindowFocusContext()
  effect(() => {
    if (openState() && !flow.busy() && windowFocused() && flow.surface()?.onTop() !== false) {
      return keys.bind('escape', () => open.set(false), { when: 'always' })
    }
  })
  // 推到下一拍：浮层挂载当拍同步 focus 在真窗口里落空（FINDINGS 53）
  const focusCancel = () => {
    setTimeout(() => {
      if (untracked(openState)) cancel?.focus()
    }, 0)
  }
  const confirm = async () => {
    // 收起的途中按钮还在，连按两下回车不能再执行一次（组件标准 3.18）
    if (untracked(flow.busy) || !untracked(openState)) return
    const errorText = props.errorText
    const done = await flow.run((checked) => props.onConfirm(checked), errorText)
    if (done || !errorText) open.set(false)
    else if (ownsKeyboard()) confirmButton?.focus()
  }
  return (
    <ConfirmSurfaceSlot.Provider value={flow.surface}><Popover
      open={open.get()}
      onOpenChange={(next) => {
        if (next && props.skip?.()) {
          // 不弹气泡也走同一个 flow：上一次还没回来时再点不会重复执行
          void flow.run((checked) => props.onConfirm(checked), undefined)
          return
        }
        if (next) flow.reset()
        open.set(next)
      }}
      dismissible={!flow.busy()}
      returnFocus={ownsKeyboard()}
      placement={props.placement ?? 'bottom'}
      align={props.align ?? 'end'}
      anchor={props.anchor}
      width={props.alternative ? CONFIRM_WIDTH_WIDE : CONFIRM_WIDTH}
      testID={props.testID}
      accessibilityLabel={props.title}
      onOpen={focusCancel}
      trigger={(state) => typeof props.trigger === 'function' ? props.trigger(state) : (
        <IconButton
          icon={props.trigger.icon}
          label={props.trigger.label}
          size={props.trigger.size}
          disabled={props.trigger.disabled}
          // 不弹气泡直接执行（skip）时，转圈在触发器上，做完之前点了不再执行
          loading={flow.busy() && !state.open()}
          testID={props.trigger.testID}
          viewRef={state.ref}
          pressed={state.open()}
          expanded={state.open()}
          tooltip={state.open() ? null : undefined}
        />
      )}
    >
      <View class="gap-3">
        <View class="gap-1">
          <Text class={`${TEXT_SIZE.body} font-semibold text-popover-foreground`}>{props.title}</Text>
          <If when={props.description}>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.description}</Text>
          </If>
        </View>
        <ConfirmDetails flow={flow} checkbox={props.checkbox} size="xs" testID={props.testID} />
        <View class="flex-row flex-wrap justify-end gap-2">
          <If when={props.alternative}>
            {(alternative) => (
              <>
                {/* 无底按钮往外挂出自己的内边距，文字和上面的标题左缘对齐；危险的有浅红底，拿底的左缘对齐 */}
                <Button
                  size="sm"
                  variant="ghost"
                  tone={alternative().destructive ? 'destructive' : undefined}
                  class={alternative().destructive ? undefined : '-ml-2.5'}
                  testID={props.testID ? `${props.testID}-alternative` : undefined}
                  viewRef={(node) => (alternativeButton = node)}
                  disabled={flow.busy()}
                  onPress={() => {
                    if (!untracked(openState)) return
                    flow.operated()
                    alternative().onPress(untracked(flow.checked))
                    open.set(false)
                  }}
                >
                  {alternative().label}
                </Button>
                <View class="flex-1" />
              </>
            )}
          </If>
          <Button
            size="sm"
            variant="ghost"
            testID={props.testID ? `${props.testID}-cancel` : undefined}
            viewRef={(node) => (cancel = node)}
            disabled={flow.busy()}
            onPress={() => {
              flow.operated()
              open.set(false)
            }}
          >
            {props.cancelLabel ?? uiText('ui.common.cancel')}
          </Button>
          <Button
            size="sm"
            variant={props.destructive === false ? 'primary' : 'secondary'}
            tone={props.destructive === false ? undefined : 'destructive'}
            testID={props.testID ? `${props.testID}-confirm` : undefined}
            loading={flow.busy()}
            viewRef={(node) => (confirmButton = node)}
            onPress={() => void confirm()}
          >
            {props.confirmLabel ?? uiText('ui.common.delete')}
          </Button>
        </View>
      </View>
    </Popover></ConfirmSurfaceSlot.Provider>
  )
}

export type ConfirmAtOptions = Omit<ConfirmPopoverProps, 'trigger' | 'onConfirm' | 'errorText' | 'alternative' | 'checkbox' | 'onOpenChange' | 'defaultOpen' | 'placement' | 'align' | 'anchor'> &
  ConfirmAction & {
    /** 坐标属于哪个窗口（多窗口应用）：默认最近聚焦的窗口，取值同 `confirmDialog` 的 `window` */
    window?: OverlayTarget
    /** 收起后焦点还给谁（右键的那一行）。点外面收起的不还，等接口时用户去了别处的也不还；不给时 confirmNear 还给按钮，confirmAt 不管焦点 */
    returnFocus?: () => ViewRef | undefined
  }
/** 气泡贴着哪个按钮 */
export type ConfirmAnchor = ViewRef | (() => ViewRef | undefined) | undefined
type AnyOptions = ConfirmAtOptions & ConfirmHooks & { alternative?: ConfirmAlternative; checkbox?: ConfirmCheckbox }
type Box = { x: number; y: number; width: number; height: number }
/** 贴着一个按钮弹时有 anchor：气泡跟着它走，收起后焦点还给它 */
type Anchored = { view: () => ViewRef | undefined; align: 'start' | 'end' }
/** `inFront`：问的时候那个位置所在的页面，还在不在前台。`answered`：有了回答，可以卸了 */
type PendingConfirm = { id: number; box: Box; anchor?: Anchored; shown: () => boolean; inFront: Accessor<boolean>; options: AnyOptions; operation: Operation; flow: ConfirmFlow; request: ConfirmRequest; answered: Accessor<boolean> }
const confirms = perOverlayWindow(
  () => signal<PendingConfirm | null>(null),
  (pending) => untracked(pending)?.request.abandon(),
)
let confirmSeq = 0

/** `shown` 返回 false 时，问的那个东西已经看不见了：还没确认的气泡跟着收起 */
async function ask(box: Box, options: AnyOptions, asking: Signal<boolean>, shown: () => boolean, anchor?: Anchored): Promise<ConfirmAnswer | null | boolean> {
  const window = overlayTarget(options.window, 'menu')
  const cancelled = options.alternative || options.checkbox ? null : false
  if (!window) return cancelled
  const layer = popupLayer(window)
  const pendingConfirm = confirms(layer)
  const current = untracked(pendingConfirm)
  const operation = operationOf(options, window, anchor?.view ?? { x: box.x, y: box.y })
  if (operationRunning(operation, current?.operation)) return cancelled
  current?.request.abandon()
  const inFront = pageAt(layer, { x: box.x + box.width / 2, y: box.y + box.height / 2 })
  const answer = await new Promise<ConfirmAnswer | null>((resolve) => {
    const answered = signal(false)
    const flow = createConfirmFlow(() => options.checkbox?.defaultChecked === true)
    const request = createConfirmRequest(options, operation, window, flow, asking, (result) => {
      // 晚一拍：气泡收起时要先把焦点还回去
      setTimeout(() => answered.set(true), 0)
      resolve(result)
    })
    pendingConfirm.set({ id: ++confirmSeq, box, anchor, shown, inFront, options, operation, flow, request, answered })
  })
  return options.alternative || options.checkbox ? answer : answer !== null
}

/**
 * 在窗口里的一点弹气泡确认，确认 resolve true、取消 / Esc / 点外面 resolve false。
 * 给没有按钮可挂的入口用：右键菜单里选了「删除」，气泡就在右键的位置弹出（ContextMenuHost 一并挂着它的宿主）。
 * 要等接口时给 `onConfirm`：成功才收起，失败留在原处显示原因。给了 `alternative` 或 `checkbox` 时改为 resolve `{ action, checked }`，取消是 null
 */
export function confirmAt(at: { x: number; y: number }, options: ConfirmAtOptions & ConfirmChoices): Promise<ConfirmAnswer | null>
export function confirmAt(at: { x: number; y: number }, options: ConfirmAtOptions): Promise<boolean>
export function confirmAt(at: { x: number; y: number }, options: AnyOptions): Promise<ConfirmAnswer | null | boolean> {
  return confirmAtWhile(at, options)
}

/** confirmAt，但问的那个东西看不见了（`shown` 变成 false）就按取消处理；库内用：右键的那一行被删、所在页面切走 */
export const confirmAtWhile = (at: { x: number; y: number }, options: AnyOptions, shown: () => boolean = () => true) =>
  whileAsking((asking) => ask({ x: at.x, y: at.y, width: 1, height: 1 }, options, asking, shown))

/**
 * 在某个按钮下方弹气泡确认（confirmAt 的按钮版）：菜单项触发的确认（「…」菜单里的删除），气泡挂在菜单的触发钮下，
 * align end（默认）右缘对齐按钮、往左展开，start 左缘对齐。按钮随内容滚动时气泡跟着走，收起后焦点回到按钮；再点一次按钮就收起。
 * 按钮会被重建（表格的格子）时传函数，返回此刻的那一个，气泡换到新按钮上。量不到按钮（已卸载）时按取消处理
 */
export function confirmNear(anchor: ConfirmAnchor, options: ConfirmAtOptions & ConfirmChoices, align?: 'start' | 'end'): Promise<ConfirmAnswer | null>
export function confirmNear(anchor: ConfirmAnchor, options: ConfirmAtOptions, align?: 'start' | 'end'): Promise<boolean>
export function confirmNear(anchor: ConfirmAnchor, options: AnyOptions, align: 'start' | 'end' = 'end'): Promise<ConfirmAnswer | null | boolean> {
  return whileAsking((asking) => askNear(anchor, options, asking, align))
}

async function askNear(anchor: ConfirmAnchor, options: AnyOptions, asking: Signal<boolean>, align: 'start' | 'end'): Promise<ConfirmAnswer | null | boolean> {
  const cancelled = options.alternative || options.checkbox ? null : false
  // 量按钮要等一拍，窗口在等之前定下来
  const window = overlayTarget(options.window, 'menu')
  if (!window) return cancelled
  const view = typeof anchor === 'function' ? anchor : () => anchor
  const box = await untracked(view)?.measure().catch(() => undefined)
  if (!box) return cancelled
  // 气泡开着时再点这个按钮是想收起它：按下已经收起了，松开时的这次点击不再弹。中间开过菜单，就是从菜单里新选的一项，照常问
  const pressed = lastOutside
  lastOutside = undefined
  if (pressed && pressed.view === untracked(view) && pressed.opened === popupsOpened() && Date.now() - pressed.time < TOGGLE_WINDOW && insideBox(pressed.at, box)) return cancelled
  return ask({ ...box.pagePosition, ...box.bounds.size }, { ...options, window }, asking, () => view() !== undefined, { view, align })
}

/** 最近一次点外面收起 confirmNear 气泡的那一下；`opened` 是当时开过的浮层数 */
let lastOutside: { view: ViewRef | undefined; at: { x: number; y: number }; time: number; opened: number } | undefined
/** 按下到松开最长算多久还是同一次点击 */
const TOGGLE_WINDOW = 1000

/** 按钮重建时会空一拍；过了这么久还没有新的，就是真的没了 */
const GONE = 50

/** 一次 confirmAt / confirmNear */
function PendingBubble(props: { pending: PendingConfirm; spot: Accessor<ViewRef | undefined>; onGone: () => void }) {
  const { options, anchor, shown, inFront, flow, request, answered } = props.pending
  /** 宿主自己也可能在保活的页面里（对话框里的那一份） */
  const active = useActive()
  // 贴着的按钮、右键的那一行没了（表格卸载、这一行被删、滚出去、页面切走）：还没确认的跟着收起；在等接口、失败了的留着，结果要看得到
  effect(() => {
    if (shown() || flow.busy() || flow.error() !== null) return
    const timer = setTimeout(() => request.settle(null), GONE)
    return () => clearTimeout(timer)
  })
  // 收完再卸：连按的第二下回车靠正在收的气泡拦着，先卸掉，它就落到刚拿回焦点的按钮上，又打开一个（组件标准 3.18）
  effect(() => {
    if (answered() && !flow.surface()?.closing()) untracked(props.onGone)
  })
  const bubble: ConfirmPopoverProps = {
    ...options,
    defaultOpen: true,
    placement: 'bottom',
    align: anchor?.align ?? 'start',
    get anchor() {
      return anchor?.view() ?? props.spot()
    },
    errorText: (error) => confirmErrorText(error, options.errorText),
    alternative: options.alternative && { ...options.alternative, onPress: (checked) => request.settle({ action: 'alternative', checked }) },
    onConfirm: (checked) => request.confirm(checked),
    onOpenChange: (open) => {
      if (!open) request.settle(null)
    },
    trigger: (state) => {
      effect(() => {
        const back = (options.returnFocus ?? anchor?.view)?.()
        if (back) state.ref(back)
      })
      // 零尺寸：它画在按钮上面，有大小就会把点击接走，等接口时再点这个按钮就没反应
      return <View class="w-0 h-0" focusable={false} />
    },
  }
  return confirmBubble(bubble, flow, () => active() && inFront(), () => request.ownsKeyboard() && untracked(shown))
}

/** confirmAt、confirmNear 的宿主，每个窗口一份（由 ContextMenuHost 带上） */
export function ConfirmAtHost() {
  const pendingConfirm = confirms(useOverlayWindow())
  // 没有宿主的时候有了回答的，不再弹出来
  if (untracked(() => pendingConfirm()?.answered())) pendingConfirm.set(null)
  /** 问的时候量到的位置：右键的那一点，或按钮没了之后气泡留在原处 */
  const spot = signal<ViewRef | undefined>(undefined)
  return (
    <Each of={pendingConfirm() ? [pendingConfirm() as PendingConfirm] : []} key={(p) => p.id}>
      {(p) => (
        <Overlay style={{ left: p().box.x, top: p().box.y, width: p().box.width, height: p().box.height, pointerEvents: 'box-none' }}>
          <View ref={(node) => spot.set(node)} class="absolute inset-0" style={{ pointerEvents: 'none' }} focusable={false} />
          {/* 等接口时点外面不收起，那一下不算「想收起它」；已经在收的也不算 */}
          <If when={p().answered() ? undefined : p().anchor}>
            {(anchored) => <Overlay class="w-0 h-0" onPressOutside={(e) => { lastOutside = untracked(p().flow.busy) ? undefined : { view: untracked(anchored().view), at: e.pagePosition, time: Date.now(), opened: popupsOpened() } }} />}
          </If>
          {/* 挪开 2：等接口时 Popover 会放一个停焦点的占位，不能盖住右键的那一点 */}
          <View class="absolute" style={{ left: -2, top: -2, pointerEvents: 'box-none' }}><PendingBubble pending={untracked(p)} spot={spot} onGone={() => { if (pendingConfirm()?.id === p().id) pendingConfirm.set(null) }} /></View>
        </Overlay>
      )}
    </Each>
  )
}
