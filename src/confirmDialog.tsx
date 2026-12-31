import { View, computed, signal, untracked } from 'nsh'
import type { Signal, ViewRef } from 'nsh'
import { AlertDialog } from 'nsh/base'
import { Button } from './Button'
import { ConfirmDetails, confirmErrorText, createConfirmFlow, createConfirmRequest, execute, operationOf, operationRunning, whileAsking } from './confirmFlow'
import type { ConfirmAction, ConfirmAlternative, ConfirmAnswer, ConfirmCheckbox, ConfirmChoices, ConfirmFlow, ConfirmHooks, ConfirmRequest, Operation } from './confirmFlow'
import { Dialog } from './Dialog'
import { ConfirmSurfaceSlot } from './keyboardHolder'
import type { ConfirmSurface } from './keyboardHolder'
import { overlayTarget, perOverlayWindow, useOverlayWindow } from './overlayWindow'
import type { OverlayTarget } from './overlayWindow'
import { TOUCH } from './textSize'
import { uiText } from '../text'

export type ConfirmDialogOptions = ConfirmAction & {
  /** 一句问话（「确定回拨 138 0000 0000？」）或告知的标题 */
  title: string
  /** 补一句后果或原因 */
  description?: string
  /** 确认钮文字，默认「确定」 */
  confirmLabel?: string
  /** 取消钮文字，默认「取消」；给 null 时只有确认钮（告知：「无法切换状态」） */
  cancelLabel?: string | null
  /** 确认是危险操作：确认钮是红色实底，打开时焦点停在取消上，按回车不会误执行；默认 false */
  destructive?: boolean
  /** 卡片的 testID；两个钮是 `${testID}-cancel` / `${testID}-confirm` */
  testID?: string
  /**
   * 显示在哪个窗口（多窗口应用）：默认最近聚焦的窗口；`'main'` 主窗口（被动下线、登录过期这类和触发窗口无关的）；
   * 等完请求才问的流程传 `useOverlayWindow()` 拿到的宿主，那个窗口已关就直接 resolve false
   */
  window?: OverlayTarget
  /** 关闭后焦点还给谁，默认打开前有焦点的控件。从菜单里选了一项才弹的，给菜单的触发钮 */
  returnFocus?: () => ViewRef | undefined
}

type AnyOptions = ConfirmDialogOptions & ConfirmHooks & { alternative?: ConfirmAlternative; checkbox?: ConfirmCheckbox }
type Pending = { id: number; options: AnyOptions; operation: Operation; flow: ConfirmFlow; request: ConfirmRequest }
const dialogs = perOverlayWindow(
  () => ({ pending: signal<Pending | null>(null), open: signal(false), surface: signal<ConfirmSurface | undefined>(undefined) }),
  (state) => untracked(state.pending)?.request.abandon(),
)
let seq = 0

/**
 * 系统确认框：没有等待态，点了就收起。onConfirm 失败时再弹一次，正文换成原因，可以重试或取消；
 * 放不下勾选项，checked 一律是 false。
 * 收起之后请求还在，页面上又看不出来，所以同一个操作没结束前不再弹
 */
async function askSystem(options: AnyOptions, asking: Signal<boolean>): Promise<ConfirmAnswer | null> {
  const operation = operationOf(options)
  if (operationRunning(operation)) return null
  let description = options.description
  for (;;) {
    asking.set(true)
    const result = await AlertDialog.show({
      title: options.title,
      description,
      actions: [
        ...(options.cancelLabel === null ? [] : [{ id: 'cancel', label: options.cancelLabel ?? uiText('ui.common.cancel'), role: 'cancel' as const }]),
        ...(options.alternative ? [{ id: 'alternative', label: options.alternative.label, role: options.alternative.destructive ? ('destructive' as const) : ('default' as const) }] : []),
        { id: 'ok', label: options.confirmLabel ?? uiText('ui.common.ok'), role: options.destructive ? ('destructive' as const) : ('default' as const) },
      ],
      closeOnEscape: true,
    })
    if (result.action === 'alternative') return { action: 'alternative', checked: false }
    if (result.action !== 'ok') return null
    asking.set(false)
    try {
      const executed = !options.onConfirm || (await execute(operation, () => options.onConfirm?.(false)))
      return executed ? { action: 'confirm', checked: false } : null
    } catch (error) {
      description = confirmErrorText(error, options.errorText)
    }
  }
}

/**
 * 应用内的确认框：居中卡片（库 Dialog），确认 resolve true，取消 / Esc / 点遮罩 resolve false。
 * 给没有按钮可挂的确认用：菜单栏、快捷键、软电话浮窗里点的回拨、切页前的未保存提醒。挂在某个按钮上的轻量确认用 ConfirmPopover / confirmNear。
 * 要等接口时给 `onConfirm`：成功才关，失败留在原处显示原因。
 * 给了 `alternative`（第三个按钮）或 `checkbox`（勾选项）时改为 resolve `{ action, checked }`，取消是 null。
 * 多窗口时显示在触发的窗口，各窗口互不影响；窗口关闭时没回答的按取消处理（见 OverlayScope）。
 * 手机上走系统确认框（iOS / Android 的惯例）：没有转圈，失败后再弹一次写明原因，放不下勾选项（checked 一律是 false）
 */
export function confirmDialog(options: ConfirmDialogOptions & ConfirmChoices): Promise<ConfirmAnswer | null>
export function confirmDialog(options: ConfirmDialogOptions): Promise<boolean>
export async function confirmDialog(options: AnyOptions): Promise<ConfirmAnswer | null | boolean> {
  const answer = await whileAsking((asking) => ask(options, asking))
  return options.alternative || options.checkbox ? answer : answer !== null
}

async function ask(options: AnyOptions, asking: Signal<boolean>): Promise<ConfirmAnswer | null> {
  if (TOUCH) return askSystem(options, asking).finally(() => options.giveBack?.())
  const window = overlayTarget(options.window, 'menu')
  if (!window) return null
  const { pending, open, surface } = dialogs(window)
  const current = untracked(pending)
  const operation = operationOf(options, window)
  if (operationRunning(operation, current?.operation)) return null
  current?.request.abandon()
  return new Promise<ConfirmAnswer | null>((resolve) => {
    const id = ++seq
    const flow = createConfirmFlow(() => options.checkbox?.defaultChecked === true, surface)
    const request = createConfirmRequest(options, operation, window, flow, asking, (answer) => {
      if (untracked(pending)?.id === id) open.set(false)
      resolve(answer)
    })
    pending.set({ id, options, operation, flow, request })
    open.set(true)
  })
}

/** confirmDialog 的宿主，每个窗口一份（由 ContextMenuHost 带上）；关闭时保留最后一次的内容，退场播完才卸载 */
export function ConfirmDialogHost() {
  const { pending, open, surface } = dialogs(useOverlayWindow())
  const current = () => pending()?.options
  const flow = () => pending()?.flow
  const busy = () => flow()?.busy() === true
  const id = (part: string) => (current()?.testID ? `${current()?.testID}-${part}` : undefined)
  /** 用户自己收的：取消、Esc、点遮罩、第三个按钮 */
  const dismiss = (answer: (asked: Pending) => ConfirmAnswer | null) => {
    const asked = untracked(pending)
    if (!asked || untracked(asked.flow.busy)) return
    asked.flow.operated()
    asked.request.settle(answer(asked))
  }
  const cancel = () => dismiss(() => null)
  let confirmButton: ViewRef | undefined
  const confirm = async () => {
    const asked = untracked(pending)
    if (!asked) return
    if (!asked.options.onConfirm) return asked.request.settle({ action: 'confirm', checked: untracked(asked.flow.checked) })
    const done = await asked.flow.run(asked.request.confirm, (error) => confirmErrorText(error, asked.options.errorText))
    if (!done && asked.request.ownsKeyboard()) confirmButton?.focus()
  }
  const details = computed(() => current()?.checkbox !== undefined || (flow()?.error() ?? null) !== null)
  const confirmProps = {
    get testID() { return id('confirm') },
    variant: 'primary' as const,
    get tone() { return current()?.destructive ? ('destructive' as const) : undefined },
    viewRef: (node: ViewRef) => { confirmButton = node },
    onPress: () => void confirm(),
    get children() { return current()?.confirmLabel ?? uiText('ui.common.ok') },
  }
  return (
    <ConfirmSurfaceSlot.Provider value={surface}><Dialog
      open={open()}
      onClose={cancel}
      dismissible={!busy()}
      // 关闭时才问：退场播完之前，用户可能已经打开了别的对话框
      returnFocus={() => untracked(() => (pending()?.request.ownsKeyboard() ? current()?.returnFocus?.() : undefined))}
      title={current()?.title ?? ''}
      description={current()?.description}
      role="alertdialog"
      width="sm"
      testID={current()?.testID}
      footer={
        <>
          {/* 第三个按钮放在最左，和取消、确认隔开（macOS 的「不存储」同样） */}
          <If when={current()?.alternative}>
            {(alternative) => (
              <>
                <Button
                  testID={id('alternative')}
                  variant={TOUCH ? 'secondary' : 'outline'}
                  tone={alternative().destructive ? 'destructive' : undefined}
                  disabled={busy()}
                  onPress={() => dismiss((asked) => ({ action: 'alternative', checked: untracked(asked.flow.checked) }))}
                >
                  {alternative().label}
                </Button>
                <View class="flex-1" />
              </>
            )}
          </If>
          <If when={current()?.cancelLabel !== null}>
            <Button testID={id('cancel')} variant={TOUCH ? 'secondary' : 'outline'} autoFocus={current()?.destructive === true} disabled={busy()} onPress={cancel}>
              {current()?.cancelLabel ?? uiText('ui.common.cancel')}
            </Button>
          </If>
          {/* 收到 loading 的按钮会给转圈预留位置：不等接口的确认框不给，按钮宽度不变 */}
          <If when={current()?.onConfirm} else={<Button {...confirmProps} />}>
            <Button {...confirmProps} loading={busy()} />
          </If>
        </>
      }
    >
      {details() ? <ConfirmDetails flow={flow() as ConfirmFlow} checkbox={current()?.checkbox} size="sm" testID={current()?.testID} /> : null}
    </Dialog></ConfirmSurfaceSlot.Provider>
  )
}
