import { Text, View, cleanup, signal } from 'nsh'
import { tipStyle } from './surface'
import type { JSX } from 'nsh'
import { HoverCard, Tooltip, AlertDialog } from 'nsh/base'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER, popupMotion } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { uiText } from '../text'

export type HelpTipProps = { text: string; testID?: string }
/** 多个动作共用一个触发器时，每条说明分别配上自己的快捷键。 */
export type TooltipContent = string | readonly { label: string; shortcut: string }[]

/**
 * 提示的外观（2026-12-02 用户定：照 Panelo 的形状与手感，轻重照 macOS）：浅色是略透明的深灰底白字，深色是中性灰底浅字，
 * 圆角 8，左右 8 上下 4，不加投影（`tooltip` token）。面在 `tipStyle()` 里，`TOOLTIP_CLASS` 一定配它用。
 * 进场 0.96 → 1 + 淡入 150ms 减速、原点在挨着触发器的那一边，退场淡出 100ms；只动透明度与变换（TOOLTIP_TRANSITION_STYLE）
 */
export const TOOLTIP_CLASS = `max-w-70 px-2 py-1 rounded-md`
/** 提示只过渡透明度与变换（类名的 transition 含阴影与颜色，写不了属性列表，FINDINGS 70） */
const TOOLTIP_TRANSITION_STYLE = { transitionProperty: 'opacity, transform' } as const
export const TOOLTIP_TEXT_CLASS = `${TEXT_SIZE.smallLoose} text-tooltip-foreground`

/** 文字一行能放的宽（气泡最宽 280 − 左右内边距 16） */
const TIP_LINE = 264
/** 文字单行的粗估宽：中日韩全角 1em，其余 0.55em（默认 12pt）。截断判断与提示断行共用，不量真实布局 */
export function estimateTextWidth(text: string, fontSize = 12): number {
  let w = 0
  for (const ch of text) w += /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch) ? fontSize : fontSize * 0.55
  return w
}
/** 提示文字按当前端的字号估宽：桌面 12、触屏 14（TOOLTIP_TEXT_CLASS 走 TEXT_SIZE.smallLoose） */
const TIP_FONT = TOUCH ? 14 : 12
const estimateWidth = (text: string) => estimateTextWidth(text, TIP_FONT)
/** 提示挂在截断的文字上时（`<Text class="truncate" tooltip=…>`），提示里的字会继承单行截断：写回「行数不限」 */
const TIP_TEXT_STYLE = { numberOfLines: 0, textOverflow: 'clip' as const }

/**
 * 长文字自己折成多行（用 \n）：NSH 的提示气泡按单行量高，文字不会自动折行，限宽、定宽、numberOfLines 都只是裁掉
 * （评分系列 B 第四轮实测，FINDINGS 64）。按 264 的行宽粗估断行，已有的 \n 保留；用户数据在提示里能看全（component-standard.md §6）
 */
function wrapTipText(text: string): string {
  return wrapToWidth(text, TIP_LINE)
}

function wrapToWidth(text: string, width: number): string {
  return text
    .split('\n')
    .map((line) => {
      const total = estimateWidth(line)
      if (total <= width) return line
      // 均衡断行（CSS text-balance）：先算要几行，再按平均行宽断，不让最后一行只剩一两个字
      const lines = Math.ceil(total / width)
      const target = Math.min(width, total / lines + 6)
      const out: string[] = []
      let cur = ''
      let w = 0
      for (const ch of line) {
        const cw = estimateWidth(ch)
        // 到了平均行宽就断（最后一行吃剩下的）；任何一行都不超过气泡行宽，超了照断，免得被裁
        if (cur && ((w + cw > target && out.length < lines - 1) || w + cw > width)) {
          out.push(cur)
          cur = ''
          w = 0
        }
        cur += ch
        w += cw
      }
      if (cur) out.push(cur)
      return out.join('\n')
    })
    .join('\n')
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

function TextHint(props: { text: TooltipContent; placement: TooltipPlacement; shortcut?: string | null; gap: number }) {
  const line = (label: string, key: string) => (
    <View class="flex-row items-center justify-between gap-2">
      <Text class={TOOLTIP_TEXT_CLASS} style={TIP_TEXT_STYLE}>{wrapToWidth(label, Math.max(12, TIP_LINE - 8 - estimateWidth(key)))}</Text>
      <Text class={`shrink-0 ${TEXT_SIZE.smallLoose} text-tooltip-foreground opacity-60 tabular-nums`}>{key}</Text>
    </View>
  )
  // 照 NSH 官方的 Tooltip（elements/tooltip）：开合全交给原生——指针停 500ms 出现，出现过一个之后 300ms 内移到下一个触发器立即出现
  // （一排图标逐个读过去），离开、按下收起，不接 Esc（同 AppKit 的 toolTip，Esc 留给输入框和浮层），键盘聚焦立即出现；提示从不接指针（关着、开着都不挡下面的单元格，FINDINGS 93）。
  // 原来受控 open + JS 定时器自己管延迟与「新的顶掉旧的」、delay 0（照 Panelo）、开着时可移入，每次悬停都要走一遍 JS（2026-12-02 对照官方改回）
  return (
    <Tooltip placement={props.placement} offset={(props.placement === 'left' || props.placement === 'right' ? 8 : 4) + props.gap} class={`${TOOLTIP_CLASS} ${popupMotion('hint', props.placement).transition}`}
      style={{ ...tipStyle(), ...TOOLTIP_TRANSITION_STYLE, pointerEvents: 'none' }}
      // 进出场：0.95 + 透明 ↔ 1，150ms，标准缓动，原点在挨着触发器的那一边
      startingClass={popupMotion('hint', props.placement).starting}
      endingClass={popupMotion('hint').ending}
    >
      {typeof props.text !== 'string' ? <View>{props.text.map(({ label, shortcut: key }) => line(label, key))}</View>
        : props.shortcut ? line(props.text, props.shortcut)
        : <Text class={TOOLTIP_TEXT_CLASS} style={TIP_TEXT_STYLE}>{wrapTipText(props.text)}</Text>}
    </Tooltip>
  )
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
