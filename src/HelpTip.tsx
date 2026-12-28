import type { JSX } from 'nsh'
import { IconTip } from './iconTip'
import { TextHint } from './textHint'
import { TEXT_SIZE, TOUCH } from './textSize'

export type HelpTipProps = {
  /** 说明文字，也是读屏名 */
  text: string
  /** 布局类（外边距），不改颜色和尺寸 */
  class?: string
  /** 测试用的标识 */
  testID?: string
}
/** 多个动作共用一个触发器时，每条说明分别配上自己的快捷键。 */
export type TooltipContent = string | readonly { label: string; shortcut: string }[]

/**
 * 提示的外观（2026-12-02 用户定，轻重照 macOS）：浅色是略透明的深灰底白字，深色是中性灰底浅字，
 * 圆角 8，左右 8 上下 4，不加投影（`tooltip` token）。面在 `tipStyle()` 里，`TOOLTIP_CLASS` 一定配它用。
 * 进出都是 0.95 ↔ 1 + 淡入淡出，进 150ms、退 100ms（popupMotion('hint')）；只动透明度与变换（TextHint 的 TOOLTIP_TRANSITION_STYLE）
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

/**
 * 桌面操作按钮的提示：名字在画面上看不到（纯图标）或看不全（出了省略号）时给名字，快捷键跟在后面；
 * 名字已经写在按钮上就不再说一遍。显式说明与关闭提示的约定两种按钮共用。
 */
export function actionTooltip(
  props: { label: string; tooltip?: TooltipContent | null; shortcut?: string | null },
  unseen: boolean,
): JSX.Element | undefined {
  if (props.tooltip === null) return undefined
  const fallback = unseen && !TOUCH ? props.label : undefined
  return textTooltip(props.tooltip ?? fallback, 'bottom', props.shortcut)
}

/** 指标说明 ⓘ：指针停留 500ms 或按下都弹出（网页版同样可点），弹在下方，不压标题行；同一时刻只开一个。手机点一下弹系统提示框 */
export function HelpTip(props: HelpTipProps) {
  return <IconTip text={props.text} testID={props.testID} class={props.class} icon="info-small" size={14} color="muted-foreground" />
}
