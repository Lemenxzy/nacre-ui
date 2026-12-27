import { Text, View, cleanup, signal } from 'nsh'
import { tipStyle } from './surface'
import type { JSX } from 'nsh'
import { HoverCard, AlertDialog } from 'nsh/base'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER, popupMotion } from './motion'
import { TRANSITION } from './motionTokens'
import { TextHint, TIP_TEXT_STYLE, wrapTipText } from './textHint'
import { TEXT_SIZE, TOUCH } from './textSize'
import { uiText } from '../text'

export type HelpTipProps = { text: string; testID?: string }
/** 多个动作共用一个触发器时，每条说明分别配上自己的快捷键。 */
export type TooltipContent = string | readonly { label: string; shortcut: string }[]

/**
 * 提示的外观（2026-12-02 用户定：照 Panelo 的形状与手感，轻重照 macOS）：浅色是略透明的深灰底白字，深色是中性灰底浅字，
 * 圆角 8，左右 8 上下 4，不加投影（`tooltip` token）。面在 `tipStyle()` 里，`TOOLTIP_CLASS` 一定配它用。
 * 进场 0.96 → 1 + 淡入 150ms 减速、原点在挨着触发器的那一边，退场淡出 100ms；只动透明度与变换（TextHint 的 TOOLTIP_TRANSITION_STYLE）
 */
export const TOOLTIP_CLASS = `max-w-70 px-2 py-1 rounded-md`
export const TOOLTIP_TEXT_CLASS = `${TEXT_SIZE.smallLoose} text-tooltip-foreground`

/** 文字单行的粗估宽：中日韩全角 1em，其余 0.55em（默认 12pt）。截断判断与提示断行共用，不量真实布局 */
export function estimateTextWidth(text: string, fontSize = 12): number {
  let w = 0
  for (const ch of text) w += /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch) ? fontSize : fontSize * 0.55
  return w
}
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'
/** 进场的起点：SCALE_FROM.hint（0.95）+ 透明（popupMotion('hint')），从提示自身中心缩放（origin-center） */
function tooltipStarting(placement: TooltipPlacement = 'bottom'): string {
  return popupMotion('hint', placement).starting
}

/**
 * 纯文字悬停提示，给 `tooltip` 用。NSH 的 `tooltip` 只认元素且按原样画：传字符串时没有气泡，什么都看不见，
 * 所以一律经这里包成 components.md 的 Tooltip 外观；空串 / undefined 不挂提示。
 * `shortcut` 是快捷键（`⌃⌘S`），排在文案右侧、淡一档，照 macOS 菜单与工具栏提示；不要拼进文案里。
 * `gap` 是触发器外侧还画着多少点的装饰（悬停环），提示的间距在默认值上加这么多。
 */
export function textTooltip(
  text: TooltipContent | null | undefined,
  placement: TooltipPlacement = 'bottom',
  shortcut?: string | null,
  gap = 0,
): JSX.Element | undefined {
  if (!text || !text.length) return undefined
  return <TextHint text={text} placement={placement} shortcut={shortcut} gap={gap} />
}

/** 桌面纯图标操作没有可读文字，悬停时显示名称。显式说明与关闭提示的约定两种按钮共用。 */
export function actionTooltip(
  props: { label: string; tooltip?: TooltipContent | null; shortcut?: string | null },
  iconOnly: boolean,
): JSX.Element | undefined {
  if (props.tooltip === null) return undefined
  const fallback = props.shortcut || (iconOnly && !TOUCH) ? props.label : undefined
  return textTooltip(props.tooltip ?? fallback, 'bottom', props.shortcut)
}

/** 全应用同时只开一个 HelpTip：按下打开的那个不会和指针悬停的另一个叠在一起 */
const openTip = signal<symbol | null>(null)

/** 指标说明 ⓘ：指针停留 500ms 或按下都弹出（网页版同样可点），弹在下方，不压标题行；同一时刻只开一个 */
export function HelpTip(props: HelpTipProps) {
  if (TOUCH) return TouchHelpTip(props)
  const id = Symbol('help-tip')
  let keyboardFocus = false
  const open = () => openTip() === id
  const set = (next: boolean) => {
    if (next) openTip.set(id)
    else if (openTip() === id) openTip.set(null)
  }
  cleanup(() => set(false))
  return (
    <HoverCard
      open={open()}
      openDelay={500}
      closeDelay={300}
      placement="bottom"
      offset={6}
      popupClass={`${TOOLTIP_CLASS} ${popupMotion('hint').transition}`}
      popupStyle={tipStyle()}
      popupStartingClass={tooltipStarting('bottom')}
      popupEndingClass="opacity-0"
      onOpenChange={(event) => {
        if (!event.open && event.reason === 'hover' && keyboardFocus) return
        set(event.open)
      }}
      trigger={
        <View
          role="button"
          testID={props.testID}
          accessibilityLabel={props.text}
          accessibilityState={{ expanded: open() }}
          onFocus={() => { keyboardFocus = true; set(true) }}
          onBlur={() => { keyboardFocus = false; set(false) }}
          onPress={() => set(true)}
          hitSlop={4}
          class={`w-4 h-4 rounded-full items-center justify-center ${TRANSITION.color} ${FOCUS_RING} ${POINTER}`}
        >
          <Icon name="info" size={12} color="muted-foreground" />
        </View>
      }
    >
      <Text testID={props.testID ? `${props.testID}-text` : undefined} class={TOOLTIP_TEXT_CLASS} style={TIP_TEXT_STYLE}>
        {wrapTipText(props.text)}
      </Text>
    </HoverCard>
  )
}

/** 触控端：没有悬停，点 ⓘ 弹系统提示框显示说明（iOS 惯例），一个「知道了」关掉 */
function TouchHelpTip(props: HelpTipProps) {
  return (
    <View // ui-detail-allow pressable-pointer: 只在触屏用，没有指针
      role="button"
      testID={props.testID}
      accessibilityLabel={props.text}
      onPress={() => {
        AlertDialog.show({ description: props.text, actions: [{ id: 'ok', label: uiText('ui.common.ok'), role: 'cancel' }] }).catch(() => {})
      }}
      // 可见 20（图标 16），不撑高所在行；点击区由 hitSlop 四周各补 12 到 44
      hitSlop={12}
      class={`w-5 h-5 shrink-0 rounded-full items-center justify-center active:opacity-50 ${FOCUS_RING}`}
    >
      <Icon name="info" size={16} color="muted-foreground" />
    </View>
  )
}
