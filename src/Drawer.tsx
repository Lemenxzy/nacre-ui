import { Overlay, Text, View, createAnimatedValue, createMotion, effect, reduceMotion, signal, untracked } from 'nsh'
import type { JSX, MotionSpec, Point, ViewRef } from 'nsh'
import { IconButton } from './IconButton'
import { PaneHeader } from './PaneHeader'
import type { PaneHeaderCopy } from './PaneHeader'
import { popupOpen } from './menu'
import { springMotion } from './motion'
import type { Leave } from './motion'
import { overlayStyle } from './surface'
import type { PartedText } from '../text'
import { EscapeClose } from './Activity'
import { SurfaceToneContext } from './cardSurface'

export const DRAWER_MIN = 480
const PAGE_MIN = 360

/** 滑入滑出：右移 32 + 淡入淡出；减弱动态效果时只淡 */
export function drawerSlide(reduced: boolean, dir: 'in' | 'out'): MotionSpec {
  if (reduced) return { keyframes: { opacity: dir === 'in' ? [0, 1] : [1, 0] }, duration: dir === 'in' ? 150 : 100, easing: dir === 'in' ? 'easeOut' : 'easeIn' }
  return dir === 'in'
    ? springMotion({ opacity: [0, 1], translateX: [32, 0] }, 'glide')
    : springMotion({ opacity: [1, 0], translateX: [0, 32] }, 'crispFast')
}

export type DrawerProps = {
  /** 想要的宽度；放不下时先压到 `room - pageMin`，最小 `minWidth`，任何时候不超过 `room` */
  width: number
  /** 所在区域的宽度（调用方量好传进来）；0 表示还没量到 */
  room?: number
  onWidthChange?: (width: number) => void
  minWidth?: number
  /** 左侧至少给页面留的宽度 */
  pageMin?: number
  handleAccessibilityLabel?: string
  leave?: Leave
  surfaceRef?: (node: ViewRef) => void
  /**
   * 要收起：Esc（`cancel`）或在抽屉外按下（`pressOutside`，带落点的窗口坐标，调用方可再按区域筛）。
   * 落在抽屉上的按下不报；库里有对话框、浮层开着时 Esc 与按下都不报（这一下只关它）。
   * 不给就不监听：同一窗口叠着几块时只给当前那块
   */
  onDismiss?: (reason: 'cancel' | 'pressOutside', at?: Point) => void
  testID?: string
  children?: JSX.Element
}

async function hits(ref: ViewRef | undefined, p: Point): Promise<boolean> {
  const m = await ref?.measure()
  if (!m) return false
  const { x, y } = m.pagePosition
  return p.x >= x && p.x <= x + m.bounds.size.width && p.y >= y && p.y <= y + m.bounds.size.height
}

// 只占右侧自己那一块，不铺满宽的透明层：满宽层（含 pointerEvents box-none 的 ResizablePanelGroup）会挡住页面点击
export function Drawer(props: DrawerProps) {
  const min = () => props.minWidth ?? DRAWER_MIN
  const size = () => {
    const room = props.room ?? 0
    if (room <= 0) return Math.max(min(), props.width)
    return Math.min(room, Math.max(min(), Math.min(props.width, room - (props.pageMin ?? PAGE_MIN))))
  }
  const motion = createMotion({ enter: drawerSlide(untracked(reduceMotion), 'in') })
  effect(() => {
    const leave = props.leave
    if (!leave?.leaving()) return
    untracked(() => motion.play(drawerSlide(reduceMotion(), 'out')).then(leave.done, leave.done))
  })
  const dx = createAnimatedValue(0)
  const dragging = signal(false)
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  let surface: ViewRef | undefined
  const outside = async (at: Point) => {
    if (untracked(popupOpen)) return
    if (await hits(surface, at)) return
    props.onDismiss?.('pressOutside', at)
  }
  return (
    <View testID={props.testID} class="absolute top-0 bottom-0 right-0" style={{ width: size(), ...motion.style }}>
      <If when={props.onDismiss !== undefined}>
        <Overlay class="w-0 h-0" onCancel={() => props.onDismiss?.('cancel')} onPressOutside={(e) => void outside(e.pagePosition)} />
      </If>
      {/* 上右下贴合所在区域、不另起圆角（容器的圆角会裁出来），只靠左缘发丝线与 overlay 投影和页面分层 */}
      <View
        ref={(node) => {
          surface = node
          props.surfaceRef?.(node)
        }}
        class="flex-1 overflow-hidden bg-popover border-l border-foreground/10" style={overlayStyle()}>
        <EscapeClose.Provider value={props.onDismiss === undefined ? undefined : () => props.onDismiss?.('cancel')}>
          <SurfaceToneContext.Provider value="popover">{props.children}</SurfaceToneContext.Provider>
        </EscapeClose.Provider>
      </View>
      <If when={dragging()}>
        <View class="absolute top-0 bottom-0 left-0 w-0.5 bg-brand" style={{ transform: [{ translateX: dx }] }} />
      </If>
      {/* 拖动中只移动参考线，松手再定宽：NSH 的 pan 只把位移推给动画值，宽度不是动画通道 */}
      <View
        testID={id('grip')}
        class="absolute top-0 bottom-0 -left-1 w-2"
        // 拖动改宽：左右调整光标（同侧栏、右栏的拖动条，component-standard §15 D10）
        style={{ cursor: 'col-resize' }}
        accessibilityLabel={props.handleAccessibilityLabel}
        pan={{ x: dx }}
        onPanStart={() => dragging.set(true)}
        onPanEnd={(e) => {
          dragging.set(false)
          dx.set(0)
          if (e.cancelled) return
          const room = props.room ?? 0
          const max = room > 0 ? Math.max(min(), room - (props.pageMin ?? PAGE_MIN)) : Infinity
          props.onWidthChange?.(Math.round(Math.max(min(), Math.min(max, size() - e.translation.x))))
        }}
      />
    </View>
  )
}

export type DrawerStepper = { prevLabel: string; nextLabel: string; onPrev?: () => void; onNext?: () => void }

export type DrawerHeaderProps = {
  /** 标题；几段时传数组（「会话详情」「#9002」「昵称」），段间画分隔圆点。返回上一层的标签、窗口标题这类纯文字处用 joinText 连 */
  title: PartedText
  /** 标题后一段次要信息（客户抽屉身份区滚出视野后的账户号），muted、等宽数字，空间不够先截断它；几段时传数组 */
  detail?: PartedText
  /** 标题可复制（同 PaneHeader copy）：悬停露出复制图标，点标题复制编号 */
  copy?: PaneHeaderCopy
  /** 第 2 层及以上是「返回 上一层」，第 1 层可以是跨页的「返回 来源页」 */
  back?: { label: string; onPress: () => void }
  actions?: JSX.Element
  stepper?: DrawerStepper
  closeLabel: string
  onClose: () => void
  /** 前缀：生成 `-return`、`-title`、`-prev`、`-next`、`-close` */
  testID?: string
}

export function DrawerHeader(props: DrawerHeaderProps) {
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  return (
    <PaneHeader
      size="panel"
      title={props.title}
      detail={props.detail}
      copy={props.copy}
      back={props.back}
      testID={props.testID}
      close={{ label: `${props.closeLabel} (Esc)`, onPress: () => props.onClose() }}
      actions={
        <>
          {props.actions}
          <If when={props.stepper}>
            {(s) => (
              <>
                <IconButton icon="chevron-up" label={`${s().prevLabel} (⌥↑)`} testID={id('prev')} disabled={!s().onPrev} onPress={() => s().onPrev?.()} />
                <IconButton icon="chevron-down" label={`${s().nextLabel} (⌥↓)`} testID={id('next')} disabled={!s().onNext} onPress={() => s().onNext?.()} />
              </>
            )}
          </If>
        </>
      }
    />
  )
}
