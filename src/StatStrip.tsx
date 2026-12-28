import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from './HelpTip'
import { Skeleton } from './Skeleton'
import { uiText } from '../text'
import { themedGap, tileRadius } from './controlMetrics'
import { TILE_CLASS, tileStyle } from './surface'
import { TEXT_SIZE, TOUCH } from './textSize'
import { touchCardPadding } from './touch/page'
import { FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { present, slot } from './slot'

export type StatFigure = {
  label: string
  /** 已格式化的值；加载中不给，显示骨架 */
  value?: string
  /** 值后面淡一档的注（「of 28」「86.3%」） */
  note?: string
  /** 口径说明：悬停标签时显示 */
  help?: string
  /** 值是空占位（--），淡色常规字重 */
  muted?: boolean
  /** 和前一项之间画一条竖线：把同一张横条里不同口径的两组数分开 */
  separated?: boolean
  /**
   * 给了这一格就可点（只对 `tile` 生效）：去处理这个数（看板「手上的事」点「待办会话」打开待办列表）。
   * 整格是按钮：悬停淡底、按下深一档、键盘焦点环；淡底向外让出 8，数字不挪位
   */
  onPress?: () => void
  testID?: string
}

export type StatStripProps = {
  items: readonly StatFigure[]
  /**
   * `tile`（默认）：一张卡里小标签在上、20 号数字在下，自成一段；
   * `inline`：不套卡、一行「标签 值」，跟在页面标题下面当一句补充
   */
  variant?: 'tile' | 'inline'
  /**
   * 只对 `inline` 生效。`body`（默认）：13 号，行高按小号控件留足，跟在页面标题下当一行补充；
   * `small`：12 号、行高随字，放进卡片标题行这类已有行高的位置（看板「今日」卡的「首次上线 08:12」）
   * @default 'body'
   */
  size?: 'body' | 'small'
  /** 只对 `tile` 生效：各格平分整行（一行横跨整页、格子少时不全挤在左边，看板「手上的事」） */
  fill?: boolean
  /** 行尾（右对齐）：一个要处理的数或一个动作 */
  trailing?: JSX.Element
  /** 整条的读屏名（「今天」） */
  accessibilityLabel?: string
  testID?: string
}

/**
 * 行内一项：淡色标签 + 正文色的值。两段同字号、按中线对齐：中文标签与西文数字走不同字体，
 * 按基线对齐会因两种字体的度量差出几像素（繁体下明显，2026-12-03 用户截图）
 */
function InlineFigure(props: { item: StatFigure; size: 'body' | 'small' }) {
  const text = () => (props.size === 'small' ? TEXT_SIZE.small : TEXT_SIZE.body)
  return (
    <View testID={props.item.testID} accessible role="text" accessibilityLabel={`${props.item.label} ${props.item.value ?? ''} ${props.item.note ?? ''}`.trim()} class="flex-row items-center gap-(--control-gap-sm) min-w-0">
      <Text class={`${text()} text-muted-foreground`} tooltip={textTooltip(props.item.help)}>
        {props.item.label}
      </Text>
      <If when={props.item.value !== undefined} else={<Skeleton class="h-3 w-10 self-center" />}>
        <Text class={`${text()} tabular-nums`} classList={{ 'text-foreground font-medium': props.item.muted !== true, 'text-text-tertiary font-normal': props.item.muted === true }} accessibilityLabel={props.item.muted === true ? uiText('ui.common.no_data') : undefined}>
          {props.item.value ?? ''}
        </Text>
      </If>
      <If when={props.item.note}>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{props.item.note ?? ''}</Text>
      </If>
    </View>
  )
}

function Figure(props: { item: StatFigure; fill?: boolean }) {
  const pressable = () => props.item.onPress !== undefined
  return (
    <View
      testID={props.item.testID}
      accessible
      role={pressable() ? 'button' : 'text'}
      accessibilityLabel={`${props.item.label} ${props.item.value ?? ''} ${props.item.note ?? ''}`.trim()}
      onPress={pressable() ? () => props.item.onPress?.() : undefined}
      class="min-w-0"
      classList={{ 'flex-1': props.fill === true, [`-m-2 p-2 rounded-(--r-detail-lg) ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint ${POINTER} ${FOCUS_RING}`]: pressable() }}
      style={{ gap: themedGap(4, 2) }}
    >
      <Text class={`${TEXT_SIZE.caption} font-medium text-muted-foreground`} tooltip={textTooltip(props.item.help)}>
        {props.item.label}
      </Text>
      <View class="flex-row items-baseline gap-(--control-gap-sm)">
        <If when={props.item.value !== undefined} else={<Skeleton class="h-7 w-14" />}>
          <Text class={`${TEXT_SIZE.heading} tracking-tight tabular-nums`} classList={{ 'text-foreground font-semibold': props.item.muted !== true, 'text-text-tertiary font-normal': props.item.muted === true }} accessibilityLabel={props.item.muted === true ? uiText('ui.common.no_data') : undefined}>
            {props.item.value ?? ''}
          </Text>
        </If>
        <If when={props.item.note}>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{props.item.note ?? ''}</Text>
        </If>
      </View>
    </View>
  )
}

/**
 * 统计横条：一张卡里一行数字，小标签在上、20 号数字在下、注淡一档。
 * 放同一口径的几个数（今天的在线时长、小休、挂起）；口径不同的两组用 separated 隔一条竖线；行尾放要处理的那个数或动作。
 * 窄了自动换行。每项是一个读屏元素；给了 onPress 的格子可点（去处理那个数）
 */
export function StatStrip(props: StatStripProps) {
  const inline = () => props.variant === 'inline'
  const small = () => props.size === 'small'
  const trailing = slot(() => props.trailing)
  return (
    <View
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      class="flex-row flex-wrap"
      classList={{
        // 手机用卡片内边距（m-card-inset，默认 16），和同屏其他卡的内容左缘对齐；桌面保持 20 × 16
        [`items-end ${TOUCH ? 'p-4' : 'px-5 py-4'} ${TILE_CLASS}`]: !inline(),
        // 行高按小号控件留足，且整行在这个高度里居中（换行容器默认把行贴顶）：行尾有没有动作（「回复等最久的」），文字都在同一条水平线上
        'items-center content-center': inline(),
        'min-h-(--control-h-sm)': inline() && !small(),
      }}
      style={inline()
        ? { columnGap: themedGap(20), rowGap: themedGap(8) }
        : { ...tileStyle(), ...(TOUCH ? touchCardPadding() : {}), borderRadius: tileRadius(), columnGap: themedGap(32), rowGap: themedGap(16) }}
    >
      <Each of={props.items} key={(item) => item.label}>
        {(item) => (
          <>
            <If when={item().separated}>
              <View class="w-px self-stretch bg-border" />
            </If>
            <If when={inline()} else={<Figure item={item()} fill={props.fill} />}>
              <InlineFigure item={item()} size={small() ? 'small' : 'body'} />
            </If>
          </>
        )}
      </Each>
      <If when={present(trailing())}>
        <View class="ml-auto">{trailing() as JSX.Element}</View>
      </If>
    </View>
  )
}
