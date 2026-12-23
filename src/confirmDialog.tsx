import { signal, untracked } from 'nsh'
import { AlertDialog } from 'nsh/base'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { overlayTarget, perOverlayWindow, useOverlayWindow } from './overlayWindow'
import type { OverlayTarget } from './overlayWindow'
import { TOUCH } from './textSize'
import { uiText } from '../text'

export type ConfirmDialogOptions = {
  /** 一句问话（「确定回拨 138 0000 0000？」）或告知的标题 */
  title: string
  /** 补一句后果或原因 */
  description?: string
  /** 确认钮文字，默认「确定」 */
  confirmLabel?: string
  /** 取消钮文字，默认「取消」；给 null 时只有确认钮（告知：「无法切换状态」） */
  cancelLabel?: string | null
  /** 确认是危险操作：确认钮用 destructive，默认 false */
  destructive?: boolean
  /** 卡片的 testID；两个钮是 `${testID}-cancel` / `${testID}-confirm` */
  testID?: string
  /**
   * 显示在哪个窗口（多窗口应用）：默认最近聚焦的窗口；`'main'` 主窗口（被动下线、登录过期这类和触发窗口无关的）；
   * 等完请求才问的流程传 `useOverlayWindow()` 拿到的宿主，那个窗口已关就直接 resolve false
   */
  window?: OverlayTarget
}

type Pending = { id: number; options: ConfirmDialogOptions; settle: (ok: boolean) => void }
const dialogs = perOverlayWindow(
  () => ({ pending: signal<Pending | null>(null), open: signal(false) }),
  (state) => untracked(state.pending)?.settle(false),
)
let seq = 0

/**
 * 应用内的确认框：居中卡片（库 Dialog），确认 resolve true，取消 / Esc / 点遮罩 resolve false。
 * 给没有按钮可挂的确认用：菜单栏、快捷键、软电话浮窗里点的回拨、切页前的未保存提醒。挂在某个按钮上的轻量确认用 ConfirmPopover / confirmNear。
 * 多窗口时显示在触发的窗口，各窗口互不影响；窗口关闭时没回答的按取消处理（见 OverlayScope）。
 * 手机上走系统确认框（iOS / Android 的惯例）
 */
export async function confirmDialog(options: ConfirmDialogOptions): Promise<boolean> {
  if (TOUCH) {
    const result = await AlertDialog.show({
      title: options.title,
      description: options.description,
      actions: [
        ...(options.cancelLabel === null ? [] : [{ id: 'cancel', label: options.cancelLabel ?? uiText('ui.common.cancel'), role: 'cancel' as const }]),
        { id: 'ok', label: options.confirmLabel ?? uiText('ui.common.ok'), role: options.destructive ? ('destructive' as const) : ('default' as const) },
      ],
      closeOnEscape: true,
    })
    return result.action === 'ok'
  }
  const window = overlayTarget(options.window, 'menu')
  if (!window) return false
  const { pending, open } = dialogs(window)
  untracked(pending)?.settle(false)
  return new Promise<boolean>((resolve) => {
    const id = ++seq
    let settled = false
    pending.set({
      id,
      options,
      settle: (ok) => {
        if (settled) return
        settled = true
        if (untracked(pending)?.id === id) open.set(false)
        resolve(ok)
      },
    })
    open.set(true)
  })
}

/** confirmDialog 的宿主，每个窗口一份（由 ContextMenuHost 带上）；关闭时保留最后一次的内容，退场播完才卸载 */
export function ConfirmDialogHost() {
  const { pending, open } = dialogs(useOverlayWindow())
  const current = () => pending()?.options
  const settle = (ok: boolean) => untracked(pending)?.settle(ok)
  return (
    <Dialog
      open={open()}
      onClose={() => settle(false)}
      title={current()?.title ?? ''}
      description={current()?.description}
      role="alertdialog"
      width="sm"
      testID={current()?.testID}
      footer={
        <>
          <If when={current()?.cancelLabel !== null}>
            <Button testID={current()?.testID ? `${current()?.testID}-cancel` : undefined} variant="secondary" onPress={() => settle(false)}>
              {current()?.cancelLabel ?? uiText('ui.common.cancel')}
            </Button>
          </If>
          <Button
            testID={current()?.testID ? `${current()?.testID}-confirm` : undefined}
            variant={current()?.destructive ? 'destructive' : 'primary'}
            onPress={() => settle(true)}
          >
            {current()?.confirmLabel ?? uiText('ui.common.ok')}
          </Button>
        </>
      }
    />
  )
}
