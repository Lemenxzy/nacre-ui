import { Text, View, effect, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { fullText } from './fullText'
import { Collapsible } from 'nsh/base'
import { DisclosureRow } from './Disclosure'
import { Icon } from './Icon'
import { Chevron, SPRING } from './motion'
import { TEXT_SIZE } from './textSize'
import { present, slot } from './slot'
import { SeparatedText, SeparatorDot, isTextParts } from './SeparatorDot'
import { joinText, type PartedText } from '../text'

/** 主行的一段纯文字；要单独定位的一段（热线）带 testID */
export type RecordPart = string | number | { text: string; testID?: string } | null | undefined | false

const partText = (part: RecordPart): string => (part === null || part === undefined || part === false ? '' : typeof part === 'object' ? part.text : String(part))

/** 片段滤掉空值，按当前语言的逗号类标点连成一句（读屏名、悬停提示这类画不了圆点的地方，同 joinText）；界面上的一行用 SeparatedText */
export const joinRecordParts = (parts: readonly RecordPart[]): string => joinText(parts.map(partText))

const isParts = (value: unknown): value is readonly RecordPart[] =>
  Array.isArray(value) && value.every((part) => part === null || part === undefined || part === false || typeof part === 'string' || typeof part === 'number' || (typeof part === 'object' && typeof (part as { text?: unknown }).text === 'string'))

export type RecordDisclosureProps = {
  /** 现在是不是展开着；由调用方存 */
  expanded: boolean
  /** 按下头部：展开或收起 */
  onPress?: () => void
  /**
   * 旧名，改用 `onPress`；两个都给时以 onPress 为准。
   * @deprecated 用 `onPress`
   */
  onToggle?: () => void
  /** 主行：片段数组按前景色常规字重的小字排、用分隔圆点隔开（时间、类型、渠道），空片段滤掉，每段各自截断；要可复制的单号这类自定义内容时传节点 */
  title: readonly RecordPart[] | JSX.Element
  /** 行尾状态（`Tag variant="dot"`），在箭头左边，不收缩 */
  status?: JSX.Element
  /** 主行下的元信息（时长、客服）：文字或分段数组按 caption 说明色单行截断，各段用分隔圆点连起来；节点原样放 */
  meta?: PartedText | JSX.Element
  /** 摘要（小记、诉求）：字符串用次级色（比主行浅、比元信息深）单行截断，节点原样放 */
  summary?: string | JSX.Element
  /** 展开后的内容等数据中：保持收起，行尾箭头换成加载图标，读屏报忙；到了再一次展开到位 */
  loading?: boolean
  /**
   * 旧名，改用 `loading`；两个都给时以 loading 为准。
   * @deprecated 用 `loading`
   */
  pending?: boolean
  /** 展开内容：第一次展开才挂载，收起后留着（播放器、滚动位置不丢） */
  children?: JSX.Element
  /** 头部的读屏名；不给时读行内文字 */
  accessibilityLabel?: string
  /** 测试用的标识 */
  testID?: string
  /** 头部（展开按钮）的 testID */
  toggleTestID?: string
  /** 加载图标的 testID */
  pendingTestID?: string
  /** 拿到根节点，用来滚动到这一条 */
  viewRef?: (node: ViewRef) => void
  /** 根节点的布局类 */
  class?: string
  /** 按条件加的布局类 */
  classList?: Record<string, boolean | null | undefined>
}

/**
 * 记录列表里可展开的一条（通话、留言、会话、工单）：不套卡，条与条之间一条发丝线。
 * 头部整行一个展开按钮：主行 + 行尾状态 lane + 箭头，下面可选元信息行与摘要行；内容按 `SPRING.glide` 裁切展开。
 */
export function RecordDisclosure(props: RecordDisclosureProps) {
  const title = slot(() => props.title)
  const titleParts = () => (title() as readonly RecordPart[]).filter((part) => partText(part) !== '')
  const status = slot(() => props.status)
  const meta = slot(() => props.meta)
  const summary = slot(() => props.summary)
  const fullSummary = fullText(() => { const text = summary(); return typeof text === 'string' ? text : undefined })
  const waiting = () => (props.loading ?? props.pending) === true
  const open = () => props.expanded && !waiting()
  const loading = () => props.expanded && waiting()
  const mounted = signal(false)
  effect(() => {
    if (open()) mounted.set(true)
  })
  return (
    <View
      ref={(node) => props.viewRef?.(node)}
      testID={props.testID}
      class={`py-1 border-b border-border last:border-b-0 ${props.class ?? ''}`}
      classList={props.classList}
    >
      <Collapsible
        open={open()}
        reveal
        revealSpring={SPRING.glide}
        content={
          <If when={mounted()}>
            <View class="pt-1 pb-1.5">{props.children}</View>
          </If>
        }
      >
        <DisclosureRow testID={props.toggleTestID} accessibilityLabel={props.accessibilityLabel} class="-mx-2 px-2 py-1.5" expanded={open()} loading={loading()} onPress={() => (props.onPress ?? props.onToggle)?.()}>
          <View class="flex-row items-center gap-2">
            <View class="flex-1 min-w-0 flex-row items-center overflow-hidden">
              <If when={isParts(title())} else={title() as JSX.Element}>
                <Each of={titleParts()} key={(part, i) => `${i}-${partText(part)}`}>
                  {(part, i) => {
                    const full = fullText(() => partText(part()))
                    return <>
                      {/* 各段是独立的 Text（各自截断、可带 testID），圆点用 rowGap 形态：自带同字号的 Text，行盒同高、位置与行内一致 */}
                      <If when={i() > 0}>
                        <SeparatorDot textSize="small" rowGap={0} />
                      </If>
                      {/* 放不下时只截最后一段（渠道、标题这类长文字），前面的时间、类型保持完整：各段一起等比收，手机上就成了「12-09…」「Inbo…」（2026-12-16 用户）。
                          前面几段不收缩（哪怕收 1pt 也会出省略号）；前几段本身就超宽的极端情况由外层裁掉 */}
                      <View testID={typeof part() === 'object' ? (part() as { testID?: string }).testID : undefined} class="min-w-0" style={{ flexShrink: i() === titleParts().length - 1 ? 1 : 0 }}>
                        <Text class={`truncate ${TEXT_SIZE.small} text-foreground tabular-nums`} tooltip={full.tip()} onTextLayout={full.onTextLayout}>{partText(part())}</Text>
                      </View>
                    </>
                  }}
                </Each>
              </If>
            </View>
            <If when={present(status())}>
              <View class="shrink-0 flex-row items-center gap-1.5">{status() as JSX.Element}</View>
            </If>
            <View class="shrink-0 w-3 items-center">
              <If when={loading()} else={<Chevron expanded={props.expanded} />}>
                <View testID={props.pendingTestID}>
                  <Icon name="loader" size={12} color="muted-foreground" />
                </View>
              </If>
            </View>
          </View>
          <If when={present(meta())}>
            <If when={typeof meta() === 'string' || isTextParts(meta())} else={<View class="flex-row items-center gap-1.5 min-w-0">{meta() as JSX.Element}</View>}>
              <SeparatedText class={`truncate ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`} parts={meta() as PartedText} />
            </If>
          </If>
          <If when={present(summary())}>
            <If when={typeof summary() === 'string'} else={summary() as JSX.Element}>
              <Text class={`${TEXT_SIZE.small} text-text-secondary line-clamp-1`} tooltip={fullSummary.tip()} onTextLayout={fullSummary.onTextLayout}>{summary() as string}</Text>
            </If>
          </If>
        </DisclosureRow>
      </Collapsible>
    </View>
  )
}
