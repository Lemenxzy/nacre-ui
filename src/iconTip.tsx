import { Text, View, cleanup, effect, signal, untracked } from 'nsh'
import { AlertDialog, HoverCard } from 'nsh/base'
import { TOOLTIP_CLASS, TOOLTIP_TEXT_CLASS } from './HelpTip'
import { Icon } from './Icon'
import type { ColorToken, IconName } from './Icon'
import { FOCUS_OUTLINE, POINTER, popupMotion } from './motion'
import { TRANSITION } from './motionTokens'
import { tipStyle } from './surface'
import { TIP_TEXT_STYLE, wrapTipText } from './textHint'
import { TOUCH } from './textSize'
import { uiText } from '../text'

type IconTipProps = {
  text: string
  icon: IconName
  /** 桌面的图标尺寸，外框都是 16。手机固定图标 16、外框 20 */
  size: number
  color: ColorToken
  testID?: string
  /** 弹在图标哪一侧，默认下方，不压标题行。指标卡的提醒图标用上方：键盘走到卡片时说明自己弹出，放下面会盖住那个数 */
  placement?: 'top' | 'bottom'
  /**
   * 图标在整张可按的卡片里：说明已经在卡片的读屏名里，图标自己不停 Tab、不再念一遍，点它就是点卡片。
   * 卡片用键盘拿到焦点时返回 true，说明跟着打开
   */
  host?: () => boolean
  /** 图标外框的布局类，不改颜色 */
  class?: string
}

/** 全应用同时只开一个：按下打开的那个不会和指针悬停的另一个叠在一起 */
const openTip = signal<symbol | null>(null)

/** 图标 + 一句说明（HelpTip 的 ⓘ、指标卡的提醒图标）：指针停留 500ms、按下、键盘焦点到了都弹出；同一时刻只开一个 */
export function IconTip(props: IconTipProps) {
  if (TOUCH) return TouchIconTip(props)
  const id = Symbol('icon-tip')
  const inCard = untracked(() => props.host !== undefined)
  let keyboardFocus = false
  const open = () => openTip() === id
  const placement = () => props.placement ?? 'bottom'
  const set = (next: boolean) => {
    if (next) openTip.set(id)
    else if (untracked(openTip) === id) openTip.set(null)
  }
  const focus = (next: boolean) => {
    keyboardFocus = next
    set(next)
  }
  if (inCard) {
    effect(() => {
      const next = props.host!()
      if (next !== keyboardFocus) untracked(() => focus(next))
    })
  }
  cleanup(() => set(false))
  const box = () => `w-4 h-4 shrink-0 rounded-full items-center justify-center ${props.class ?? ''}`
  return (
    <HoverCard
      open={open()}
      openDelay={500}
      closeDelay={300}
      placement={placement()}
      offset={4}
      popupClass={`${TOOLTIP_CLASS} ${popupMotion('hint', placement()).transition}`}
      popupStyle={tipStyle()}
      popupStartingClass={popupMotion('hint', placement()).starting}
      popupEndingClass={popupMotion('hint', placement()).ending}
      onOpenChange={(event) => {
        if (!event.open && event.reason === 'hover' && keyboardFocus) return
        set(event.open)
      }}
      trigger={
        inCard ? (
          <View testID={props.testID} accessibilityElementsHidden class={box()}>
            <Icon name={props.icon} size={props.size} color={props.color} />
          </View>
        ) : (
          <View
            role="button"
            testID={props.testID}
            accessibilityLabel={props.text}
            accessibilityState={{ expanded: open() }}
            onFocus={() => focus(true)}
            onBlur={() => focus(false)}
            onPress={() => set(true)}
            hitSlop={4}
            class={`${box()} ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint ${FOCUS_OUTLINE} ${POINTER}`}
          >
            <Icon name={props.icon} size={props.size} color={props.color} />
          </View>
        )
      }
    >
      <Text testID={props.testID ? `${props.testID}-text` : undefined} class={TOOLTIP_TEXT_CLASS} style={TIP_TEXT_STYLE}>
        {wrapTipText(props.text)}
      </Text>
    </HoverCard>
  )
}

/** 触控端：没有悬停，点图标弹系统提示框显示说明（iOS 惯例），一个「知道了」关掉 */
function TouchIconTip(props: IconTipProps) {
  const inCard = untracked(() => props.host !== undefined)
  return (
    <View // ui-detail-allow pressable-pointer: 只在触屏用，没有指针
      role={inCard ? undefined : 'button'}
      testID={props.testID}
      accessibilityLabel={inCard ? undefined : props.text}
      accessibilityElementsHidden={inCard || undefined}
      importantForAccessibility={inCard ? 'no-hide-descendants' : undefined}
      onPress={() => {
        AlertDialog.show({ description: props.text, actions: [{ id: 'ok', label: uiText('ui.common.ok'), role: 'cancel' }] }).catch(() => {})
      }}
      // 可见 20（图标 16），不撑高所在行；点击区由 hitSlop 四周各补 12 到 44
      hitSlop={12}
      class={`w-5 h-5 shrink-0 rounded-full items-center justify-center ${TRANSITION.color} active:bg-selected-tint ${FOCUS_OUTLINE} ${props.class ?? ''}`}
    >
      <Icon name={props.icon} size={16} color={props.color} />
    </View>
  )
}
