import { signal, untracked } from 'nsh'
import type { Accessor, Signal, ViewRef } from 'nsh'
import { Alert } from './Alert'
import { CheckRow } from './Choice'
import type { ConfirmSurface } from './keyboardHolder'
import { rootWindow } from './overlayWindow'
import type { OverlayWindow } from './overlayWindow'
import { toast } from './toastStore'
import { uiText } from '../text'

/** 第三个按钮，点了立即收起，不等接口（保存、不保存、取消里的「不保存」） */
export type ConfirmAlternative = {
  label: string
  /** 红字，默认 false */
  destructive?: boolean
}

/** 正文下面的勾选项（「同时移出黑名单」），等待接口时不可改 */
export type ConfirmCheckbox = {
  label: string
  /** 打开时是否勾着，默认 false */
  defaultChecked?: boolean
}

/** 给了 alternative 或 checkbox 的确认的回答；取消是 null */
export type ConfirmAnswer = { action: 'confirm' | 'alternative'; checked: boolean }

/** 确认动作的公共选项：confirmDialog、confirmAt、confirmNear 共用 */
export type ConfirmAction = {
  /**
   * 点确认后执行的动作。返回 Promise 时确认钮转圈，这期间取消、Esc、点外面都不生效；
   * 完成才收起，抛错留在原处显示原因，可以重试或取消。参数是勾选项的状态，没有勾选项时是 false。
   * 没结束之前再问同一个操作，不弹确认，直接按取消返回，中间换成过别的确认也一样。怎么算同一个见 `key`
   */
  onConfirm?: (checked: boolean) => unknown
  /**
   * 这个操作的标识，整个应用里不重复（如 `rule:${id}:delete`）。相同就是同一个操作，不管在哪个窗口、弹在哪、怎么问。
   * 不给时，同一个窗口里标题、说明都相同才算同一个；confirmNear 还要贴着同一个按钮，confirmAt 还要在同一点。
   * 几条记录用同一句话问（「删除这一条？」）时要给，或把名字写进标题：否则一条还没删完，另一条会被当成它，点了没反应
   */
  key?: string
  /** 把 onConfirm 抛的错换成给用户看的原因；不给时显示「没有完成，请重试」 */
  errorText?: (error: unknown) => string
}

/** 至少带第三个按钮或勾选项之一：这时返回 `ConfirmAnswer | null`，不是布尔值 */
export type ConfirmChoices =
  | { alternative: ConfirmAlternative; checkbox?: ConfirmCheckbox }
  | { alternative?: ConfirmAlternative; checkbox: ConfirmCheckbox }

/** 失败的原因；errorText 自己抛错或返回空时用默认的一句，不让确认框卡在等待里 */
export function confirmErrorText(error: unknown, custom?: (error: unknown) => string): string {
  try {
    return custom?.(error) || uiText('ui.confirm.failed')
  } catch {
    return uiText('ui.confirm.failed')
  }
}

/** 一次确认的界面状态：在等接口、上次失败的原因、勾选项 */
export type ConfirmFlow = {
  busy: Accessor<boolean>
  error: Accessor<string | null>
  checked: Accessor<boolean>
  setChecked(checked: boolean): void
  /** 执行动作，成功返回 true；在等的时候再调不会重复执行。给了 errorText 才记下失败的原因 */
  run(action: (checked: boolean) => unknown, errorText: ((error: unknown) => string) | undefined): Promise<boolean>
  /** 承载它的气泡或对话框，由界面接上；宿主重新挂载后换成新的 */
  surface: Signal<ConfirmSurface | undefined>
  /**
   * 收起或失败时，键盘还该不该由这次确认安排（还给按钮、还给表格、放到确认钮上重试）。
   * 点了确认以后，用户去了别处（别的输入框、按钮、表格，后开的对话框或菜单）就不该：接口回来得再晚，也不能把键盘从那边抢走
   */
  ownsKeyboard(): boolean
  /** 点了取消、第三个按钮，按了 Esc：是用户自己收的，照常归还，除非它上面又开了别的浮层 */
  operated(): void
  reset(): void
}

export function createConfirmFlow(defaultChecked: () => boolean, surface: ConfirmFlow['surface'] = signal<ConfirmSurface | undefined>(undefined)): ConfirmFlow {
  const busy = signal(false)
  const error = signal<string | null>(null)
  const checked = signal(untracked(defaultChecked))
  /** 点过确认之后，是在等结果，还是用户自己收了。没点过就收起的（undefined）照常归还 */
  let since: 'confirmed' | 'operated' | undefined
  return {
    surface,
    busy,
    error,
    checked,
    setChecked: (next) => checked.set(next),
    async run(action, errorText) {
      if (untracked(busy)) return false
      busy.set(true)
      since = 'confirmed'
      untracked(surface)?.claim()
      try {
        await action(untracked(checked))
        return true
      } catch (reason) {
        if (errorText) error.set(confirmErrorText(reason, errorText))
        return false
      } finally {
        busy.set(false)
      }
    },
    ownsKeyboard: () => since === undefined || untracked(() => (since === 'confirmed' ? surface()?.holds() : surface()?.onTop())) !== false,
    operated() {
      if (since) since = 'operated'
    },
    reset() {
      since = undefined
      error.set(null)
      checked.set(untracked(defaultChecked))
    },
  }
}

/** 库内用，行操作传给 confirmDialog、confirmAt、confirmNear */
export type ConfirmHooks = {
  /** 收起时把键盘还给右键的那张表。键盘已经归了别处就不调（见 `ownsKeyboard`） */
  giveBack?: () => void
  /** 被另一个确认换掉，或窗口关了：接口可能还没返回，但问的那个框已经不在了 */
  onAbandon?: () => void
  /** 见 `RowOperation` */
  rowAction?: RowOperation
}

/**
 * 行操作问的是哪一个：操作的 key，和它此刻在不在执行（按记录记着，rowRuns）。知道是哪几条记录时只看 `running`：
 * 几条记录、几个操作常在同一处用同一句话问，按问话和位置认会把另一条、另一个操作当成它，点了没反应。
 * 菜单没说是哪条记录时没有 `running`，只能拿正显示着的那个确认比：操作、问话、位置都相同才算同一个
 */
export type RowOperation = { key: string; running?: () => boolean }

/** 问的是哪个操作。`place` 是弹在哪：贴着的按钮、窗口里的一点，居中的对话框没有 */
export type Operation = {
  title: string
  description?: string
  key?: string
  window?: OverlayWindow
  place?: (() => ViewRef | undefined) | { x: number; y: number }
  rowAction?: RowOperation
}

/**
 * 正在执行的 onConfirm。从点确认记到它结束，和界面无关：确认框被别的确认换掉、所在的窗口关了，请求都还在，这时再执行就是提交第二次。
 * 手机上没有等待的界面，也靠它
 */
const executing = new Set<Operation>()

const samePlace = (a: Operation['place'], b: Operation['place']): boolean => {
  if (typeof a === 'function' && typeof b === 'function') return untracked(a) === untracked(b)
  if (typeof a === 'object' && typeof b === 'object') return a.x === b.x && a.y === b.y
  return a === b
}
const sameOperation = (a: Operation, b: Operation): boolean => {
  if (a.rowAction?.key !== b.rowAction?.key) return false
  if (a.key !== undefined || b.key !== undefined) return a.key === b.key
  return a.title === b.title && a.description === b.description && a.window === b.window && samePlace(a.place, b.place)
}

/** 同一个操作正在执行：再问就按取消返回，不弹确认。`shown` 是此刻显示着的那个确认 */
export function operationRunning(operation: Operation, shown?: Operation): boolean {
  const { rowAction } = operation
  if (rowAction?.running) return untracked(rowAction.running)
  return [...executing].some((other) => (!rowAction || other === shown) && sameOperation(other, operation))
}

/**
 * 点了确认：执行并登记到结束。问的时候没在执行、点的时候已经从另一处执行起来了，就不再执行，返回 false。
 * 行操作自己在 onConfirm 里再查一次：已经在执行就等那一次的结果（RowActions 的 perform）
 */
export async function execute(operation: Operation, action: () => unknown): Promise<boolean> {
  if (!operation.rowAction && operationRunning(operation)) return false
  executing.add(operation)
  try {
    await action()
    return true
  } finally {
    executing.delete(operation)
  }
}

export const operationOf = (options: ConfirmAction & ConfirmHooks & Pick<Operation, 'title' | 'description'>, window?: OverlayWindow, place?: Operation['place']): Operation => ({
  title: options.title,
  description: options.description,
  key: options.key,
  window: window && rootWindow(window),
  place,
  rowAction: options.rowAction,
})

/** 最近问出口的一次确认：还在等人回答是 true */
let latest: Accessor<boolean> | undefined

/** 问一次确认。`asking` 从问出口到有了回答都是 true，中间在执行 onConfirm 时是 false */
export async function whileAsking<T>(ask: (asking: Signal<boolean>) => Promise<T>): Promise<T> {
  const asking = signal(true)
  latest = asking
  try {
    return await ask(asking)
  } finally {
    asking.set(false)
  }
}

/** 执行 `action`；它一上来就问了一句的，把「还在等人回答」一起交回。先等过别的再问的认不出来，照样算在执行 */
export function spotAsking<T>(action: () => T): { result: T; asking?: Accessor<boolean> } {
  const before = latest
  const result = action()
  return { result, asking: latest === before ? undefined : latest }
}

export type ConfirmRequest = {
  /** 取消或点了第三个按钮；在等接口时不生效 */
  settle(answer: ConfirmAnswer | null): void
  /** 宿主要换成另一个确认，或窗口关了：没在等接口就按取消处理；在等就等它的结果，失败时改用提示说明原因 */
  abandon(): void
  /** 点了确认；onConfirm 抛的错原样抛出，由界面留在原处显示 */
  confirm(checked: boolean): Promise<void>
  /** 同 `ConfirmFlow.ownsKeyboard`，另外被换掉、窗口关了之后也是 false */
  ownsKeyboard(): boolean
}

/** `window` 是弹出确认的窗口：换成别的确认之后才失败，提示也出在这个窗口。`asking` 见 `whileAsking` */
export function createConfirmRequest(options: ConfirmAction & ConfirmHooks, operation: Operation, window: OverlayWindow, flow: ConfirmFlow, asking: Signal<boolean>, resolve: (answer: ConfirmAnswer | null) => void): ConfirmRequest {
  let settled = false
  let running = false
  let abandoned = false
  const ownsKeyboard = () => !abandoned && flow.ownsKeyboard()
  const finish = (answer: ConfirmAnswer | null) => {
    if (settled) return
    settled = true
    resolve(answer)
    if (ownsKeyboard()) options.giveBack?.()
  }
  return {
    settle(answer) {
      if (!running) finish(answer)
    },
    abandon() {
      if (settled) return
      abandoned = true
      options.onAbandon?.()
      if (!running) finish(null)
    },
    async confirm(checked) {
      if (settled || running) return
      running = true
      asking.set(false)
      try {
        const executed = !options.onConfirm || (await execute(operation, () => options.onConfirm?.(checked)))
        finish(executed ? { action: 'confirm', checked } : null)
      } catch (error) {
        if (!abandoned) throw error
        toast.show({ tone: 'destructive', message: confirmErrorText(error, options.errorText), window })
        finish(null)
      } finally {
        running = false
        // 失败了还留着：又在等人决定重试还是取消
        if (!settled) asking.set(true)
      }
    },
    ownsKeyboard,
  }
}

/** 正文下面的勾选项与失败原因；重试期间原因照样留着，高度不跳，有没有在跑看确认钮的转圈 */
export function ConfirmDetails(props: { flow: ConfirmFlow; checkbox?: ConfirmCheckbox; size: 'xs' | 'sm'; testID?: string }) {
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  return (
    <>
      <If when={props.checkbox}>
        {(checkbox) => (
          <CheckRow testID={id('check')} label={checkbox().label} checked={props.flow.checked()} disabled={props.flow.busy()} onChange={props.flow.setChecked} />
        )}
      </If>
      <If when={props.flow.error()}>
        {(reason) => <Alert testID={id('error')} tone="destructive" size={props.size}>{reason()}</Alert>}
      </If>
    </>
  )
}
