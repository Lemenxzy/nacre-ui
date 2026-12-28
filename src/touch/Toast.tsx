import { Overlay, Text, View, createMotion, effect, safeArea } from 'nsh'
import type { Accessor } from 'nsh'
import { FLOAT_CLASS, glassControlStyle } from '../surface'
import { Button } from '../Button'
import { StatusIcon } from '../StatusIcon'
import { IconButton } from '../IconButton'
import { MOTION, animateLayout, playOn } from '../motion'
import { uiText } from '../../text'
import { dismiss, removeToast, toastItems } from '../toastStore'
import type { ToastItem } from '../toastStore'
import { TEXT_SIZE } from '../textSize'
import { claimToastLayer, toastLayerOpen } from '../toastLayer'
import { mainOverlayWindow } from '../overlayWindow'

/** 进场 dropIn、leaving 后播 dropOut 再移出列表（与桌面同一套动效） */
function useExit(item: Accessor<ToastItem>) {
  const motion = createMotion({ enter: MOTION.dropIn })
  let exiting = false
  effect(() => {
    const current = item()
    if (!current.leaving || exiting) return
    exiting = true
    const remove = () => {
      animateLayout()
      removeToast(current.id)
    }
    playOn(motion, MOTION.dropOut).then(remove, remove)
  })
  return motion
}

/**
 * 失败横幅：占满宽（两侧 16），不计时，关闭键 44pt 好点；图标、首行字、关闭键同一条中线。
 * 说明最多 6 行：手机不能悬停看全文，比桌面多放 3 行。动作（复制详情、重试）排在文字下方，窄屏也不挤掉文字、点按区够 44。
 * 坐席看过、处理完自己关；同 key 的新失败替换它，不往下叠。
 */
function StickyBanner(props: { item: Accessor<ToastItem> }) {
  const item = props.item
  const motion = useExit(item)
  return (
    <View
      testID="toast"
      role="alert"
      class={`self-stretch flex-row gap-2 pl-3.5 pr-1 py-1 ${FLOAT_CLASS.replace('rounded-xl', 'rounded-3xl')}`}
      classList={{ 'items-center': !item().description && !item().action, 'items-start': !!item().description || !!item().action }}
      style={{ ...glassControlStyle(), ...motion.style, pointerEvents: item().leaving ? 'none' : undefined }}
    >
      <View testID="toast-icon" class="h-11 justify-center">
        <StatusIcon tone={item().tone} size={20} />
      </View>
      <View class="flex-1 min-w-0 gap-0.5 py-2.5">
        <Text testID="toast-message" class={`${TEXT_SIZE.body} text-popover-foreground`}>{item().message}</Text>
        <If when={item().description}>
          {(text) => (
            <Text testID="toast-description" class={`${TEXT_SIZE.small} text-muted-foreground line-clamp-6`}>
              {text()}
            </Text>
          )}
        </If>
        <If when={item().action}>
          {(action) => (
            <View class="pt-1.5 flex-row">
              <Button
                testID="toast-action"
                variant="secondary"
                size="sm"
                onPress={() => {
                  // 先收起再执行：重试又失败时同一条提示要重新弹出来，不能并进这张正在关的卡片
                  dismiss(item().id)
                  action().onPress()
                }}
              >
                {action().label}
              </Button>
            </View>
          )}
        </If>
      </View>
      <View class="h-11 justify-center">
        <IconButton testID="toast-close" icon="close" size="md" label={uiText('ui.toast.close', { message: item().message })} onPress={() => dismiss(item().id)} />
      </View>
    </View>
  )
}

/**
 * 轻提示胶囊：居中、按内容宽，图标加一行字，2 秒后自己收走，点一下提前收起。
 * 只给界面上看不出结果的提示用（复制、等待对方确认），所以不配动作和关闭键。
 */
function NoticePill(props: { item: Accessor<ToastItem> }) {
  const item = props.item
  const motion = useExit(item)
  return (
    <View
      testID="toast"
      role="alert"
      onPress={() => dismiss(item().id)}
      class={`max-w-full flex-row items-center gap-2 h-10 px-4 ${FLOAT_CLASS}`}
      style={{ ...glassControlStyle(), ...motion.style, borderRadius: 20, pointerEvents: item().leaving ? 'none' : undefined }}
    >
      <StatusIcon tone={item().tone} size={16} />
      <Text class={`shrink truncate ${TEXT_SIZE.body} text-popover-foreground`}>{item().message}</Text>
    </View>
  )
}

function ToastStack() {
  return (
    <If when={toastItems().length > 0}>
      {/* 落在 44 的导航栏下方（+ 6 的间隙）：常驻的警告 / 错误横幅不盖住返回和标题栏操作 */}
      <Overlay class="left-4 right-4 items-center gap-2" style={{ top: safeArea().top + 50, pointerEvents: 'box-none' }}>
        <Each of={toastItems()} key={(item) => item.id}>
          {(item) => (
            <If when={item().sticky} else={<NoticePill item={item} />}>
              <StickyBanner item={item} />
            </If>
          )}
        </Each>
      </Overlay>
    </If>
  )
}

/**
 * 放进每个底部弹层（nsh/base 的 Sheet）的内容里，open 传弹层自己的开关：Sheet 盖在根视图的一切之上，根上的提示会被它挡住，
 * 弹层里的操作失败（转接、保存）坐席就看不到。弹层开着时提示改由最上面那层画，关了交还根上。
 */
export function ToastLayer(props: { open: boolean }) {
  const mine = claimToastLayer(() => props.open)
  return (
    <If when={mine()}>
      <ToastStack />
    </If>
  )
}

/**
 * 手机端的提示栈：贴在状态栏下方，失败是常驻横幅，其余是居中胶囊；有弹层开着时让给弹层里的 ToastLayer。
 * 哪些不弹、哪些常驻在 toastStore 里定（手机不弹 success，essential 除外；destructive / warning 不计时），这里只管画。
 */
export function TouchToastHost() {
  return (
    <If when={!toastLayerOpen(mainOverlayWindow)}>
      <ToastStack />
    </If>
  )
}
