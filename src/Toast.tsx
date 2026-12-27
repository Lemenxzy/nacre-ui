import { Overlay, Text, View, cleanup, createMotion, effect, safeArea, windowSize } from 'nsh'
import { FLOAT_CLASS, floatStyle } from './surface'
import type { Accessor } from 'nsh'
import { Button } from './Button'
import { Icon } from './Icon'
import type { ColorToken, IconName } from './Icon'
import { IconButton } from './IconButton'
import { MOTION, animateLayout } from './motion'
import { uiText } from '../text'
import { dismiss, pauseToast, removeToast, resumeToast, toastItems } from './toastStore'
import type { ToastItem, ToastTone } from './toastStore'
import { mountOverlaySlot, useOverlayWindow } from './overlayWindow'
import { TEXT_SIZE, TOUCH } from './textSize'
import { TouchToastHost } from './touch/Toast'

const TONE_ICON: Record<ToastTone, { icon: IconName; color: ColorToken }> = {
  info: { icon: 'info', color: 'muted-foreground' },
  success: { icon: 'check', color: 'success-text' },
  warning: { icon: 'warning', color: 'warning-text' },
  // 错误与警告不共用一个三角：错误是圆圈叉，只看图标也分得开（component-standard.md §4 状态色配形状）
  destructive: { icon: 'circle-x', color: 'destructive-text' },
}

/** 窗口够宽才让带按钮的提示加宽：再窄会盖住页面右上角的按钮和面板 */
const ROOMY_WINDOW = 1440

/**
 * 一条提示：从上弹入（dropIn），关闭时上移淡出（dropOut），移出列表时下面的几条用布局动画补位；
 * 鼠标停在上面或键盘焦点在里面时暂停计时，离开后按剩余时间继续；错误与带动作的默认停 10 秒（所有提示都能悬停暂停：卡片本身接收指针，卡片之外的透明区域穿透）。
 * 错误、警告与带动作的提示带一个关闭键可以手动收走。系统「减少动态效果」时 createMotion 直接落位。
 */
function ToastCard(props: { item: Accessor<ToastItem> }) {
  const motion = createMotion({ enter: MOTION.dropIn })
  let exiting = false
  effect(() => {
    const item = props.item()
    if (!item.leaving || exiting) return
    exiting = true
    const remove = () => {
      animateLayout()
      removeToast(item.id)
    }
    motion.play(MOTION.dropOut).then(remove, remove)
  })
  const item = props.item
  const urgent = () => item().tone === 'destructive' || item().tone === 'warning'
  const closable = () => item().tone === 'destructive' || item().tone === 'warning' || item().action !== undefined
  const roomy = () => !TOUCH && !!item().action && windowSize().width >= ROOMY_WINDOW
  const multiline = () => !!item().description || (TOUCH && !!item().action)
  const actionButton = () => (
    <If when={item().action}>
      {(action) => (
        <Button testID="toast-action" variant={TOUCH ? 'secondary' : 'ghost'} size={TOUCH ? 'sm' : 'xs'}
          onPress={() => {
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
      onFocusIn={() => pauseToast(item().id, 'focus')}
      onFocusOut={() => resumeToast(item().id, 'focus')}
      class={`${TOUCH ? 'w-full max-w-100 gap-2.5 px-3.5 py-3' : 'gap-2 px-3 py-2.5'} flex-row ${FLOAT_CLASS}`}
      classList={{ 'items-center': !multiline(), 'items-start': multiline(), 'w-89': !TOUCH && !roomy(), 'min-w-89 max-w-120': roomy() }}
      style={{ ...floatStyle(), ...motion.style, pointerEvents: item().leaving ? 'none' : 'auto' }}
    >
      <View class={TOUCH ? 'shrink-0 h-6 justify-center' : ''}>
        <Icon name={TONE_ICON[item().tone].icon} size={TOUCH ? 18 : 16} color={TONE_ICON[item().tone].color} />
      </View>
      <View class="flex-1 min-w-0 gap-0.5">
        <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>{item().message}</Text>
        <If when={item().description}>
          {(text) => (
            <Text testID="toast-description" class={`${TEXT_SIZE.small} text-muted-foreground line-clamp-3`}>
              {text()}
            </Text>
          )}
        </If>
        <If when={TOUCH && item().action}>
          <View class="self-start mt-1">{actionButton()}</View>
        </If>
      </View>
      <If when={!TOUCH}>{actionButton()}</If>
      <If when={closable()}>
        <IconButton testID="toast-close" icon="close" size={TOUCH ? 'sm' : 'xs'} label={uiText('ui.common.close')} onPress={() => dismiss(item().id)} class={TOUCH && multiline() ? '-mr-1 -mt-2.5' : '-mr-1'} />
      </If>
    </View>
  )
}

/**
 * 顶部居中的提示栈（标题行 48 下方 13，layout.md §7），挂在应用根上（多窗口应用在每个窗口的 OverlayScope 里各挂一次，只画本窗口的）；新的一条从上滑入，往下堆。提示卡片接收指针（悬停暂停、可点），卡片之间与两侧的空白穿透。
 * 手机端换成 TouchToastHost（状态栏下的常驻失败横幅与轻提示胶囊）。
 * 放进 Overlay 且只在有提示时挂载：后挂的 Overlay 在上，弹窗里的操作失败时提示压在弹窗的遮罩之上，
 * 否则点提示上的按钮其实点在遮罩上，会把弹窗关掉。
 */
export function ToastHost() {
  if (TOUCH) return TouchToastHost()
  const window = useOverlayWindow()
  cleanup(mountOverlaySlot(window, 'toast'))
  const items = () => toastItems().filter((item) => item.window === window)
  return (
    <If when={items().length > 0}>
      <Overlay class="items-center gap-2" style={{
        top: TOUCH ? safeArea().top + 8 : 61,
        left: TOUCH ? safeArea().left + 16 : 0,
        right: TOUCH ? safeArea().right + 16 : 0,
        pointerEvents: 'box-none',
      }}>
        <Each of={items()} key={(item) => item.id}>
          {(item) => <ToastCard item={item} />}
        </Each>
      </Overlay>
    </If>
  )
}
