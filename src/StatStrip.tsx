import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { fullText } from './fullText'
import { textTooltip } from './HelpTip'
import { Icon } from './Icon'
import { Divider } from './Divider'
import { useLoadedFade } from './loadedFade'
import { Skeleton } from './Skeleton'
import { joinText, uiText } from '../text'
import { themedGap, tileRadius } from './controlMetrics'
import { TILE_CLASS, tileStyle } from './surface'
import { TEXT_SIZE, TOUCH } from './textSize'
import { touchCardPadding } from './touch/page'
import { FOCUS_OUTLINE, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { present, slot } from './slot'
import { usePressBlock } from './pressArea'

export type StatFigure = {
  /** 标签，单行，放不下截断，悬停看全文 */
  label: string
  /** 已格式化的值；加载中不给，画同样高的骨架 */
  value?: string
  /** 值后面淡一档的注（「共 28」「86.3%」） */
  note?: string
  /** 口径说明：悬停标签时显示 */
  help?: string
  /** 值是空占位（`EMPTY_VALUE`）：淡一档、常规字重，读屏念「暂无数据」。0 是真数，不要给 */
  muted?: boolean
  /** 和前一项之间画一条竖线：把同一条里不同口径的两组数分开 */
  separated?: boolean
  /**
   * 给了这一格就是按钮（只对 `tile` 生效）：去处理这个数（看板「手上的事」点「待办会话」打开待办列表）。
   * 标签后面带一个箭头，不悬停也看得出能点；悬停淡底、按下深一档，淡底向外让出 8，数字不挪位
   */
  onPress?: () => void
  /** 现在点不了（只对给了 onPress 的格子生效）：40%，没有悬停和按下 */
  disabled?: boolean
  /** 这一格的测试标识 */
  testID?: string
}

export type StatStripProps = {
  /** 一行里的几个数，同一口径；标签不要重复 */
  items: readonly StatFigure[]
  /**
   * `tile`：一张卡里小标签在上、20 号数字在下，自成一段。
   * `inline`：不套卡、一行「标签 值」，跟在页面标题下面当一句补充
   * @default 'tile'
   */
  variant?: 'tile' | 'inline'
  /**
   * 只对 `inline` 生效。`sm`：13 号，行高按小号控件留足，跟在页面标题下当一行补充。
   * `xs`：12 号、行高随字，放进卡片标题行这类已有行高的位置（看板「今日」卡的「首次上线 08:12」）。
   * `body`、`small` 是旧写法，等于 `sm`、`xs`
   * @default 'sm'
   */
  size?: 'xs' | 'sm' | 'body' | 'small'
  /** 只对 `tile` 生效：各格平分整行（一行横跨整页、格子少时不全挤在左边，看板「手上的事」） */
  fill?: boolean
  /** 行尾（右对齐）：一个要处理的数或一个动作 */
  trailing?: JSX.Element
  /** 整条的读屏名（「今天」） */
  accessibilityLabel?: string
  /** 根节点的布局类（宽度、外边距、flex） */
  class?: string
  /** 根节点的测试标识 */
  testID?: string
}

/** 一格的读屏名：「标签 值，注」。空占位念「暂无数据」，不念两个减号 */
function spokenFigure(item: StatFigure): string {
  const value = item.muted ? uiText('ui.common.no_data') : item.value ?? ''
  return joinText([`${item.label} ${value}`.trim(), item.note])
}

/**
 * 行内一项：淡色标签 + 正文色的值。两段同字号、按中线对齐：中文标签与西文数字走不同字体，
 * 按基线对齐会因两种字体的度量差出几像素（繁体下明显，2026-12-03 用户截图）
 */
function InlineFigure(props: { item: StatFigure; small: boolean }) {
  const fade = useLoadedFade(() => props.item.value === undefined)
  const text = () => (props.small ? TEXT_SIZE.small : TEXT_SIZE.body)
  const label = fullText(() => props.item.label)
  return (
    <View testID={props.item.testID} accessible role="text" accessibilityLabel={spokenFigure(props.item)} class="shrink min-w-0 flex-row items-center gap-(--control-gap-sm)">
      <Text class={`shrink min-w-0 truncate ${text()} text-muted-foreground`} tooltip={textTooltip(props.item.help) ?? label.tip()} onTextLayout={label.onTextLayout}>
        {props.item.label}
      </Text>
      <If when={props.item.value !== undefined} else={<Skeleton class="shrink-0 h-3 w-10 self-center" />}>
        <Text style={fade} class={`shrink-0 ${text()} tabular-nums`} classList={{ 'text-foreground font-medium': props.item.muted !== true, 'text-text-tertiary font-normal': props.item.muted === true }}>
          {props.item.value ?? ''}
        </Text>
      </If>
      <If when={props.item.note}>
        <Text class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{props.item.note ?? ''}</Text>
      </If>
    </View>
  )
}

function Figure(props: { item: StatFigure; fill?: boolean }) {
  const fade = useLoadedFade(() => props.item.value === undefined)
  const pressable = () => props.item.onPress !== undefined
  const disabled = () => pressable() && props.item.disabled === true
  const block = usePressBlock(disabled)
  const label = fullText(() => props.item.label)
  const value = fullText(() => props.item.value)
  return (
    <View
      ref={block}
      testID={props.item.testID}
      accessible
      role={pressable() ? 'button' : 'text'}
      accessibilityLabel={spokenFigure(props.item)}
      accessibilityState={{ disabled: disabled() }}
      disabled={disabled()}
      onPress={pressable() ? () => props.item.onPress?.() : undefined}
      class="shrink min-w-0"
      classList={{
        'flex-1': props.fill === true,
        [`-m-2 p-2 rounded-(--r-detail-lg) ${TRANSITION.color} ${POINTER} ${FOCUS_OUTLINE}`]: pressable(),
        'hover:bg-hover-tint active:bg-selected-tint': pressable() && !disabled(),
        'opacity-40': disabled(),
      }}
      style={{ gap: themedGap(4, 2) }}
    >
      <View class="flex-row items-center gap-0.5 min-w-0">
        <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.caption} font-medium text-muted-foreground`} tooltip={textTooltip(props.item.help) ?? label.tip()} onTextLayout={label.onTextLayout}>
          {props.item.label}
        </Text>
        <If when={pressable()}>
          <Icon name="chevron-right" size={12} color="muted-foreground" />
        </If>
      </View>
      <View class="flex-row items-baseline gap-(--control-gap-sm) min-w-0">
        <If when={props.item.value !== undefined} else={<Skeleton testID={props.item.testID ? `${props.item.testID}-skeleton` : undefined} class={TOUCH ? 'h-6.5 w-14' : 'h-7 w-14'} />}>
          <Text
            style={fade}
            class={`shrink min-w-0 truncate ${TEXT_SIZE.heading} tracking-tight tabular-nums`}
            classList={{
              'text-foreground font-semibold': props.item.muted !== true,
              'font-normal': props.item.muted === true,
              // 能点的格子悬停、按下时底会变深，空值用深一档的灰才看得清
              'text-text-tertiary': props.item.muted === true && !pressable(),
              'text-muted-foreground': props.item.muted === true && pressable(),
            }}
            tooltip={value.tip()}
            onTextLayout={value.onTextLayout}
          >
            {props.item.value ?? ''}
          </Text>
        </If>
        <If when={props.item.note}>
          <Text class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{props.item.note ?? ''}</Text>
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
  const small = () => props.size === 'xs' || props.size === 'small'
  const trailing = slot(() => props.trailing)
  return (
    <View
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      class={`flex-row flex-wrap ${props.class ?? ''}`}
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
              <Divider vertical />
            </If>
            <If when={inline()} else={<Figure item={item()} fill={props.fill} />}>
              <InlineFigure item={item()} small={small()} />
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
