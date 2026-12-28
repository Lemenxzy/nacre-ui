import { Text, View } from 'nsh'
import { TEXT_SIZE, TOUCH } from './textSize'
import type { JSX } from 'nsh'
import { Icon } from './Icon'
import type { IconName, IconRender } from './Icon'
import { passFocus } from './focusMemory'
import { present, slot } from './slot'
import { fullText } from './fullText'

export type CallPanelHeaderProps = {
  /** 表头的标题：来电状态，或拨号用的热线 */
  title: string
  /** 标题下面一行小字：外显号码 */
  subtitle?: string
  /** 行尾的小字：来电打的是哪条热线。最多占表头的六成，长了自己省略 */
  meta?: string
  /** 标题前的图标，14，成功色。给图标名；应用自己的 SVG 传函数，按收到的大小和颜色画 */
  icon?: IconName | IconRender
  /** 行尾的操作（关闭、收起）。给了表头就从 40 加高到 48 */
  actions?: JSX.Element
  /** 用键盘按了表头里的操作、面板跟着收起时，焦点交给谁：打开面板的那颗按钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起 */
  returnFocus?: () => { focus(): void } | undefined
  /** 表头根节点的标识 */
  testID?: string
  /** 小字那一行的标识 */
  subtitleTestID?: string
  /** 只放布局：外边距、伸缩 */
  class?: string
}

/** 来电或拨号面板的表头：沿用浮层表面，用分隔线区分内容。桌面定高 48（有操作）/ 40；手机字阶更大，两行字放不进，改成至少这个高、按内容撑高并上下各留 6。 */
export function CallPanelHeader(props: CallPanelHeaderProps) {
  const actions = slot(() => props.actions)
  const title = fullText(() => props.title)
  const subtitle = fullText(() => props.subtitle)
  const meta = fullText(() => props.meta)
  const pass = passFocus(() => props.returnFocus?.())
  const glyph = { size: 14, color: 'success-text' as const }
  return (
    <View {...pass} testID={props.testID} class={`flex-row items-center gap-2 border-b border-border ${present(actions()) ? 'pl-4 pr-2' : 'px-4'} ${TOUCH ? (present(actions()) ? 'min-h-12 py-1.5' : 'min-h-10 py-1.5') : present(actions()) ? 'h-12' : 'h-10'} ${props.class ?? ''}`}>
      <If when={typeof props.icon === 'string' ? props.icon : undefined}>{(name) => <Icon name={name()} size={glyph.size} color={glyph.color} />}</If>
      <If when={typeof props.icon === 'function' ? props.icon : undefined}>{(render) => <>{render()(glyph)}</>}</If>
      <View class="grow shrink basis-auto min-w-0">
        <Text class={`truncate ${TEXT_SIZE.body} font-semibold text-popover-foreground`} tooltip={title.tip()} onTextLayout={title.onTextLayout}>{props.title}</Text>
        <If when={props.subtitle}>{(text) => <Text testID={props.subtitleTestID} class={`truncate ${TEXT_SIZE.caption} tabular-nums text-muted-foreground`} tooltip={subtitle.tip()} onTextLayout={subtitle.onTextLayout}>{text()}</Text>}</If>
      </View>
      <If when={props.meta}>{(text) => <Text class={`shrink-[1000] min-w-0 max-w-3/5 truncate ${TEXT_SIZE.small} text-muted-foreground`} tooltip={meta.tip()} onTextLayout={meta.onTextLayout}>{text()}</Text>}</If>
      {actions() as JSX.Element}
    </View>
  )
}
