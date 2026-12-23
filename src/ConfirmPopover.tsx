import { Overlay, Text, View, signal, untracked } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button } from './Button'
import { IconButton } from './IconButton'
import type { IconButtonProps } from './IconButton'
import { Popover } from './Popover'
import type { PopoverPlacement, PopoverTriggerState } from './Popover'
import { overlayTarget, perOverlayWindow, useOverlayWindow } from './overlayWindow'
import type { OverlayTarget } from './overlayWindow'
import { TEXT_SIZE } from './textSize'
import { uiText } from '../text'

const CONFIRM_WIDTH = 240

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
  /** 点确认：返回 Promise 时确认钮转圈，完成后收起；抛错也收起（错误由调用方提示） */
  onConfirm: () => unknown
  /** 开合变化：触发器在悬停才显现的行操作里时，调用方据此在开着时保持显现（ListRow revealActions） */
  onOpenChange?: (open: boolean) => void
  /** 落在触发器哪一侧，默认下；放不下换到对面 */
  placement?: PopoverPlacement
  /** 沿那一侧怎么对齐，默认 end（行尾的删除钮，气泡往行内展开） */
  align?: 'start' | 'center' | 'end'
  /** 面的 testID；两个钮是 `${testID}-cancel` / `${testID}-confirm` */
  testID?: string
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
  const openState = signal(untracked(() => props.defaultOpen === true))
  const open = {
    get: () => openState(),
    set: (next: boolean) => {
      if (untracked(openState) === next) return
      openState.set(next)
      props.onOpenChange?.(next)
    },
  }
  const busy = signal(false)
  let cancel: ViewRef | undefined
  const confirm = async () => {
    busy.set(true)
    try {
      await props.onConfirm()
    } catch {
      // 错误由调用方提示，这里只负责收起
    } finally {
      busy.set(false)
      open.set(false)
    }
  }
  return (
    <Popover
      open={open.get()}
      onOpenChange={(next) => {
        if (busy()) return
        if (next && props.skip?.()) {
          Promise.resolve(props.onConfirm()).catch(() => {})
          return
        }
        open.set(next)
      }}
      placement={props.placement ?? 'bottom'}
      align={props.align ?? 'end'}
      width={CONFIRM_WIDTH}
      testID={props.testID}
      accessibilityLabel={props.title}
      onOpen={() => cancel?.focus()}
      trigger={(state) => typeof props.trigger === 'function' ? props.trigger(state) : (
        <IconButton
          icon={props.trigger.icon}
          label={props.trigger.label}
          size={props.trigger.size}
          disabled={props.trigger.disabled}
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
          <Text class={`${TEXT_SIZE.body} font-medium text-popover-foreground`}>{props.title}</Text>
          <If when={props.description}>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.description}</Text>
          </If>
        </View>
        <View class="flex-row justify-end gap-2">
          <Button
            size="sm"
            variant="ghost"
            testID={props.testID ? `${props.testID}-cancel` : undefined}
            viewRef={(node) => (cancel = node)}
            disabled={busy()}
            onPress={() => open.set(false)}
          >
            {props.cancelLabel ?? uiText('ui.common.cancel')}
          </Button>
          <Button
            size="sm"
            variant={props.destructive === false ? 'primary' : 'destructive'}
            testID={props.testID ? `${props.testID}-confirm` : undefined}
            loading={busy()}
            onPress={() => {
              confirm().catch(() => {})
            }}
          >
            {props.confirmLabel ?? uiText('ui.common.delete')}
          </Button>
        </View>
      </View>
    </Popover>
  )
}

export type ConfirmAtOptions = Omit<ConfirmPopoverProps, 'trigger' | 'onConfirm' | 'onOpenChange' | 'defaultOpen' | 'placement' | 'align'> & {
  /** 坐标属于哪个窗口（多窗口应用）：默认最近聚焦的窗口，取值同 `confirmDialog` 的 `window` */
  window?: OverlayTarget
}
type PendingConfirm = { id: number; at: { x: number; y: number }; options: ConfirmAtOptions; settle: (ok: boolean) => void }
const confirms = perOverlayWindow(
  () => signal<PendingConfirm | null>(null),
  (pending) => untracked(pending)?.settle(false),
)
let confirmSeq = 0

/**
 * 在窗口里的一点弹气泡确认，确认 resolve true、取消 / Esc / 点外面 resolve false。
 * 给没有按钮可挂的入口用：右键菜单里选了「删除」，气泡就在右键的位置弹出（ContextMenuHost 一并挂着它的宿主）
 */
export function confirmAt(at: { x: number; y: number }, options: ConfirmAtOptions): Promise<boolean> {
  const window = overlayTarget(options.window, 'menu')
  if (!window) return Promise.resolve(false)
  const pendingConfirm = confirms(window)
  untracked(pendingConfirm)?.settle(false)
  return new Promise<boolean>((resolve) => {
    const id = ++confirmSeq
    let settled = false
    pendingConfirm.set({
      id,
      at,
      options,
      settle: (ok) => {
        if (settled) return
        settled = true
        if (untracked(pendingConfirm)?.id === id) pendingConfirm.set(null)
        resolve(ok)
      },
    })
  })
}

/**
 * 在某个按钮下方弹气泡确认（confirmAt 的按钮版）：菜单项触发的确认（「…」菜单里的删除），气泡挂在菜单的触发钮下，
 * align end（默认）右缘对齐按钮、往左展开，start 左缘对齐。量不到按钮（已卸载）时 resolve false
 */
export async function confirmNear(anchor: ViewRef | undefined, options: ConfirmAtOptions, align: 'start' | 'end' = 'end'): Promise<boolean> {
  // 量按钮要等一拍，窗口在等之前定下来
  const window = overlayTarget(options.window, 'menu')
  if (!window) return false
  const box = await anchor?.measure().catch(() => undefined)
  if (!box) return false
  const x = align === 'end' ? box.pagePosition.x + box.bounds.size.width - CONFIRM_WIDTH : box.pagePosition.x
  return confirmAt({ x, y: box.pagePosition.y + box.bounds.size.height + 4 }, { ...options, window })
}

/** confirmAt 的宿主：锚在给的点上，每个窗口一份（由 ContextMenuHost 带上） */
export function ConfirmAtHost() {
  const pendingConfirm = confirms(useOverlayWindow())
  return (
    <Each of={pendingConfirm() ? [pendingConfirm() as PendingConfirm] : []} key={(p) => p.id}>
      {(p) => (
        <Overlay style={{ left: p().at.x, top: p().at.y, width: 1, height: 1, pointerEvents: 'box-none' }}>
          <ConfirmPopover
            {...p().options}
            defaultOpen
            placement="bottom"
            align="start"
            onConfirm={() => p().settle(true)}
            onOpenChange={(open) => {
              if (!open) p().settle(false)
            }}
            trigger={() => <View class="w-px h-px" focusable={false} />}
          />
        </Overlay>
      )}
    </Each>
  )
}
