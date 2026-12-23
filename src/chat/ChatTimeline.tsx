import { Text, View } from 'nsh'
import type { StyleProp, ViewStyle } from 'nsh'
import { Button } from '../Button'
import { Skeleton } from '../Skeleton'
import { PopLayer, Presence } from '../motion'
import { TEXT_SIZE, TOUCH } from '../textSize'

/**
 * 消息流里的日期分隔（coss ChatDatePill）：文字由应用格式化（「今天」「11-23」）。
 * 桌面是两段短发丝线夹淡字，不铺满整行；手机保持居中小胶囊（IM 惯例）
 */
export function ChatDatePill(props: { label: string; testID?: string; inset?: number }) {
  return (
    <If
      when={!TOUCH}
      else={
        <View testID={props.testID} class="items-center pt-4 pb-0.5">
          <View class="h-6 px-2.5 rounded-full bg-fill-subtle justify-center">
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{props.label}</Text>
          </View>
        </View>
      }
    >
      <View testID={props.testID} class="flex-row items-center justify-center gap-3 pt-5 pb-0.5" style={{ paddingLeft: props.inset ?? 16, paddingRight: props.inset ?? 16 }}>
        <View class="w-10 h-px bg-border/60" />
        <Text class={`${TEXT_SIZE.caption} font-medium text-muted-foreground tabular-nums`}>{props.label}</Text>
        <View class="w-10 h-px bg-border/60" />
      </View>
    </If>
  )
}

/** 转写或消息之间的系统提示，允许多行；外侧的组间距由时间线决定。 */
export function ChatSystemPill(props: { label: string; class?: string; testID?: string }) {
  return (
    <View testID={props.testID} class={`self-center max-w-[85%] rounded-md bg-secondary px-2 py-1 ${props.class ?? ''}`}>
      <Text class={`text-center ${TEXT_SIZE.small} text-muted-foreground`}>{props.label}</Text>
    </View>
  )
}

/** 首条未读上方的居中提示。应用在打开会话时记录位置，读完仍保留。 */
export function ChatUnreadDivider(props: { label: string; testID?: string; inset?: number }) {
  return (
    <View testID={props.testID} class="items-center pt-3 pb-0.5" style={{ paddingLeft: props.inset ?? 16, paddingRight: props.inset ?? 16 }}>
      <Text class={`${TEXT_SIZE.caption} text-center font-medium text-muted-foreground`}>{props.label}</Text>
    </View>
  )
}

export type ChatJumpToLatestButtonProps = {
  visible: boolean
  /** 读屏名与悬停提示，如「回到底部」 */
  label: string
  /** 胶囊文字，如「3 条新消息」；不给时只有箭头 */
  text?: string
  onPress: () => void
  testID?: string
  /** 胶囊文字的 testID */
  labelTestID?: string
  /** 离消息流底边的距离（默认 12）；输入区浮在消息流上时让出它的高度 */
  bottomOffset?: number
}

/**
 * 回到最新（coss ChatJumpToLatestButton）：叠在消息流底部居中的浮动胶囊，出没只淡入淡出（PopLayer）。
 * 放在消息流的 relative 容器里；是否要先加载最新一页由应用在 onPress 里做
 */
export function ChatJumpToLatestButton(props: ChatJumpToLatestButtonProps) {
  return (
    <Presence when={props.visible}>
      {(_, leave) => (
        <View class="absolute left-0 right-0 items-center" style={{ bottom: props.bottomOffset ?? 12, pointerEvents: 'box-none' }}>
          <PopLayer leave={leave} class="items-center">
            <Button
              testID={props.testID}
              labelTestID={props.labelTestID}
              variant="float"
              size="md"
              round
              icon="arrow-down"
              iconColor="muted-foreground"
              accessibilityLabel={props.label}
              tooltip={props.label}
              onPress={() => props.onPress()}
            >
              {props.text}
            </Button>
          </PopLayer>
        </View>
      )}
    </Presence>
  )
}

export type ChatTimelineSkeletonProps = {
  /** 初次加载显示三条交错消息，加载更早记录时只占一行。 */
  variant?: 'initial' | 'earlier'
  /** 给浮动的标题栏或输入框留出间距。 */
  style?: StyleProp<ViewStyle>
  /** 占位区的测试标识。 */
  testID?: string
}

/**
 * 消息流的加载占位；开始和结束加载的时机由调用方决定。
 * 同气泡消息流（ChatMessage）：对方在左、我方在右，两侧都带头像，数据到了不换版式
 */
export function ChatTimelineSkeleton(props: ChatTimelineSkeletonProps) {
  const partID = (part: string) => props.testID ? `${props.testID}-${part}` : undefined
  // 对方一条：头像与消息头像同形（正圆），气泡条在右
  const incoming = (sizeClass: string, part: string) => (
    <View class="flex-row gap-2">
      <Skeleton testID={partID(`${part}-avatar`)} class="w-8 h-8 rounded-full" />
      <Skeleton testID={partID(part)} class={`rounded-xl ${sizeClass}`} />
    </View>
  )
  return (
    <If when={props.variant === 'earlier'} else={
      <View testID={props.testID} class="flex-1 px-(--space-section) py-(--space-panel) gap-6 justify-end" style={props.style}>
        {incoming('w-55 h-10', 'first')}
        <View class="flex-row justify-end gap-2">
          <Skeleton testID={partID('outgoing')} class="w-70 h-14 rounded-xl shrink min-w-0" />
          <Skeleton testID={partID('outgoing-avatar')} class="w-8 h-8 rounded-full shrink-0" />
        </View>
        {incoming('w-40 h-10', 'last')}
      </View>
    }>
      <View testID={props.testID} class="px-(--space-section) py-2" style={props.style}>
        {incoming('w-45 h-8', 'first')}
      </View>
    </If>
  )
}
