import { Overlay, Text, View, cleanup, createMotion, effect, untracked, windowSize } from 'nsh'
import { FLOAT_CLASS, floatStyle } from './surface'
import type { Accessor } from 'nsh'
import { fullText } from './fullText'
import { Button } from './Button'
import { StatusIcon } from './StatusIcon'
import { IconButton } from './IconButton'
import { lastRegionEntry } from './FocusRegion'
import { MOTION, animateLayout, playOn } from './motion'
import { uiText } from '../text'
import { dismiss, pauseToast, removeToast, resumeToast, toastItems } from './toastStore'
import type { ToastItem } from './toastStore'
import { mountOverlaySlot, useOverlayWindow } from './overlayWindow'
import type { OverlayWindow } from './overlayWindow'
import { TEXT_SIZE, TOUCH } from './textSize'
import { claimToastLayer, toastLayerOpen } from './toastLayer'
import { ToastLayer as TouchToastLayer, TouchToastHost } from './touch/Toast'

/** 窗口够宽才让带按钮的提示加宽：再窄会盖住页面右上角的按钮和面板 */
const ROOMY_WINDOW = 1440

/**
 * 一条提示：从上弹入（dropIn），关闭时上移淡出（dropOut），移出列表时下面的几条用布局动画补位；
 * 鼠标停在上面或键盘焦点在里面时暂停计时，离开后按剩余时间继续；错误与带动作的默认停 10 秒（所有提示都能悬停暂停：卡片本身接收指针，卡片之外的透明区域穿透）。
 * 错误、警告与带动作的提示带一个关闭键可以手动收走。用户要求减少动态效果时不位移，只淡入淡出 80ms。
 */
function ToastCard(props: { item: Accessor<ToastItem>; returnFocus: ReturnFocus }) {
  const motion = createMotion({ enter: firstTime(untracked(props.item).id) ? MOTION.dropIn : undefined })
  // 换一层画时这张卡片直接卸载，收不到指针离开和失焦，暂停要在这里解除
  cleanup(() => {
    const { id } = untracked(props.item)
    resumeToast(id, 'hover')
    resumeToast(id, 'focus')
  })
  let inside = false
  let exiting = false
  // 键盘按的「重试」、关闭：焦点在这张卡片里，开始退场就交出去
  const goBack = () => {
    const home = props.returnFocus?.()
    if (home) home.focus()
    else lastRegionEntry()?.()
  }
  effect(() => {
    const item = props.item()
    if (!item.leaving || exiting) return
    exiting = true
    if (inside) setTimeout(goBack, 0)
    const remove = () => {
      animateLayout()
      removeToast(item.id)
    }
    playOn(motion, MOTION.dropOut).then(remove, remove)
  })
  const item = props.item
  const urgent = () => item().tone === 'destructive' || item().tone === 'warning'
  const closable = () => item().tone === 'destructive' || item().tone === 'warning' || item().action !== undefined
  const full = fullText(() => item().description)
  const roomy = () => !!item().action && windowSize().width >= ROOMY_WINDOW
  const actionButton = () => (
    <If when={item().action}>
      {(action) => (
        <Button testID="toast-action" size="xs"
          onPress={() => {
            // 正在退场的不再执行：连按两下只重试一次
            if (item().leaving) return
            // 先收起再执行：重试又失败时同一条提示要重新弹出来，不能并进这张正在关的卡片
            dismiss(item().id)
            action().onPress()
          }}>
          {action().label}
        </Button>
      )}
    </If>
  )
  return (
    <View
      testID="toast"
      // 只有错误、警告立即打断读屏（同 Alert：只有 destructive 立即宣读）；其余礼貌播报，不抢正在读的内容
      role={urgent() ? 'alert' : undefined}
      accessibilityLiveRegion={urgent() ? 'assertive' : 'polite'}
      onMouseEnter={() => pauseToast(item().id, 'hover')}
      onMouseLeave={() => resumeToast(item().id, 'hover')}
      // 键盘 Tab 到「重试」/ 关闭钮时同样暂停，不在用户正要按的时候收走（WCAG 2.2.1）
      onFocusIn={() => { inside = true; pauseToast(item().id, 'focus') }}
      onFocusOut={() => { inside = false; resumeToast(item().id, 'focus') }}
      class={`gap-2 px-3 py-2.5 flex-row items-start ${FLOAT_CLASS}`}
      classList={{ 'w-89': !roomy(), 'min-w-89 max-w-120': roomy() }}
      style={{ ...floatStyle(), ...motion.style, pointerEvents: item().leaving ? 'none' : undefined }}
    >
      {/* 图标、动作、关闭钮各占一个首行高（20）的格子、在里面居中：有没有第二行说明，都和首行字对着中线 */}
      <View class="h-5 justify-center">
        <StatusIcon tone={item().tone} size={16} />
      </View>
      <View class="flex-1 min-w-0 gap-0.5">
        <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>{item().message}</Text>
        <If when={item().description}>
          {(text) => (
            <Text testID="toast-description" class={`${TEXT_SIZE.small} text-muted-foreground line-clamp-3`} tooltip={full.tip()} onTextLayout={full.onTextLayout}>
              {text()}
            </Text>
          )}
        </If>
      </View>
      <If when={item().action}>
        <View class="h-5 justify-center">{actionButton()}</View>
      </If>
      <If when={closable()}>
        <View class="h-5 justify-center -mr-1">
          <IconButton testID="toast-close" icon="close" size="xs" label={uiText('ui.toast.close', { message: item().message })} tooltip={uiText('ui.common.close')} onPress={() => dismiss(item().id)} />
        </View>
      </If>
    </View>
  )
}

/** 已经进过场的提示：打开、关闭对话框时提示换一层画，不再从上面滑一次 */
const entered = new Set<number>()
const firstTime = (id: number): boolean => {
  for (const old of entered) if (!toastItems().some((item) => item.id === old)) entered.delete(old)
  if (entered.has(id)) return false
  entered.add(id)
  return true
}

/** 后挂的 Overlay 在上：只在有提示时挂，提示就在同一层里别的浮层之上 */
function ToastStack(props: { window: OverlayWindow; returnFocus: ReturnFocus }) {
  const items = () => toastItems().filter((item) => item.window === props.window)
  return (
    <If when={items().length > 0}>
      <Overlay class="left-0 right-0 items-center gap-2" style={{ top: 61, pointerEvents: 'box-none' }}>
        <Each of={items()} key={(item) => item.id}>
          {(item) => <ToastCard item={item} returnFocus={props.returnFocus} />}
        </Each>
      </Overlay>
    </If>
  )
}

type ReturnFocus = (() => { focus(): void } | undefined) | undefined

export type ToastHostProps = {
  /** 用键盘按了提示里的「重试」或关闭以后，焦点交给谁。不给时回到刚才所在的 `FocusRegion`；两样都没有，下一次 Tab 从窗口开头走起 */
  returnFocus?: () => { focus(): void } | undefined
}

/**
 * 顶部居中的提示栈（标题行 48 下方 13，layout.md §7），挂在应用根上（多窗口应用在每个窗口的 OverlayScope 里各挂一次，只画本窗口的）；新的一条从上滑入，往下堆。提示卡片接收指针（悬停暂停、可点），卡片之间与两侧的空白穿透。
 * 手机端换成 TouchToastHost（状态栏下的常驻失败横幅与轻提示胶囊）。
 * 开着对话框、查看器这类模态层时让位，由层里的 `ToastLayer` 画。
 */
export function ToastHost(props: ToastHostProps) {
  if (TOUCH) return TouchToastHost()
  const window = useOverlayWindow()
  cleanup(mountOverlaySlot(window, 'toast'))
  return (
    <If when={!toastLayerOpen(window)}>
      <ToastStack window={window} returnFocus={props.returnFocus} />
    </If>
  )
}

export type ToastLayerProps = {
  /** 这一层开着吗。关闭动画期间就要给 false，提示马上交还下面那层 */
  open: boolean
  /** 用键盘按了提示里的「重试」或关闭以后，焦点交给这一层里的谁：对话框的卡片、关闭钮 */
  returnFocus?: () => { focus(): void } | undefined
}

/**
 * 自己用模态层（`nsh/base` 的 `Dialog`、`Sheet`）搭浮层时，在内容里放一个。模态层盖在根视图的一切之上，根上的提示会被它的遮罩压住，
 * 点提示其实点在遮罩上。几层叠着时只有最上面那层画。库里的对话框、查看器、手机弹层已经放好了。
 */
export function ToastLayer(props: ToastLayerProps) {
  if (TOUCH) return TouchToastLayer(props)
  const window = useOverlayWindow()
  const mine = claimToastLayer(() => props.open)
  return (
    <If when={mine()}>
      <ToastStack window={window} returnFocus={props.returnFocus} />
    </If>
  )
}
