import { View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { HoverCard } from 'nsh/base'
import { popupMotion } from './motion'
import type { PopoverPlacement } from './Popover'
import { FLOAT_CLASS, floatStyle } from './surface'
import { SurfaceToneContext } from './cardSurface'

export type HoverPreviewTrigger = { open: () => boolean; toggle: () => void; close: () => void; ref: (node: ViewRef) => void }

export type HoverPreviewProps = {
  /** 悬停区域；把 ref / toggle 交给独立预览按钮的 viewRef / onPress。按钮主动打开后，移开指针不关闭；预览里的动作跳走时调 close */
  trigger: (state: HoverPreviewTrigger) => JSX.Element
  /**
   * 开在触发区的哪一边
   * @default 'bottom'
   */
  placement?: PopoverPlacement
  /** 预览的读屏名（「客户资料预览」） */
  accessibilityLabel: string
  /** 测试用的标识 */
  testID?: string
  /** 预览的内容，只给看，不放要填的东西 */
  children?: JSX.Element
}

/** 只读预览：悬停 450ms 后打开，也可通过显式按钮打开；焦点留在触发区域。 */
export function HoverPreview(props: HoverPreviewProps) {
  const mode = signal<'closed' | 'hover' | 'explicit'>('closed')
  const open = () => mode() !== 'closed'
  let button: ViewRef | undefined
  const trigger = props.trigger({
    open,
    ref: (node) => { button = node },
    toggle: () => {
      button?.focus()
      mode.set(mode() === 'explicit' ? 'closed' : 'explicit')
    },
    close: () => mode.set('closed'),
  })
  const side = () => props.placement ?? 'bottom'
  const motion = () => popupMotion('card', side())
  return (
    <HoverCard
      trigger={trigger}
      open={open()}
      onOpenChange={(e) => {
        // 触屏点整行不应同时预览和执行主操作；只让显式按钮切换预览。
        if (e.reason === 'triggerPress' || (e.reason === 'hover' && mode() === 'explicit')) return
        mode.set(e.open ? 'hover' : 'closed')
      }}
      // 悬停 450ms 才开（路过不误触），离开 120ms 后关（ADR 0027）
      openDelay={450}
      closeDelay={120}
      placement={side()}
      align="start"
      offset={8}
      popupClass={`${FLOAT_CLASS} ${motion().transition}`}
      popupStyle={floatStyle()}
      popupStartingClass={motion().starting}
      popupEndingClass={motion().ending}
    >
      <SurfaceToneContext.Provider value="popover">
        <View testID={props.testID} accessibilityLabel={props.accessibilityLabel}>{props.children}</View>
      </SurfaceToneContext.Provider>
    </HoverCard>
  )
}
