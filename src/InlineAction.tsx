import { Text, View, context, inputModality, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { FOCUS_OUTLINE, FOCUS_OUTLINE_INVERSE, LINK_POINTER, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TOUCH } from './textSize'
import { textTooltip } from './HelpTip'
import { LinkStop } from './linkStop'
import { usePressBlock } from './pressArea'
import { buttonFocus } from './focusMemory'

/** 在 `LinkedText` 里的链接为真：自己停不到 Tab，要另放一个停靠点 */
const InParagraph = context(false)

export type InlineLinkProps = {
  /** 显示的文字；可短于完整地址 */
  label: string
  /** 完整目的地，由调用方打开；独立链接以此命名，macOS 段内链接读可见文字 */
  href: string
  /** 按下时调用，参数是 `href`；在这里打开浏览器或应用里的页面 */
  onOpen: (href: string) => void
  /**
   * 字色。brand 是品牌链接色；次要资料用 neutral。都带下划线，悬停时字色换成正文色
   * （`'inverse'` 是旧写法，已弃用，改用 `surface="inverse"`，效果一样）
   * @default 'brand'
   */
  tone?: 'brand' | 'neutral' | 'inverse'
  /**
   * 放在哪种底上。`inverse` 是主色底（`bg-primary`）：字用 `primary-foreground`，悬停时下划线加粗，按下时底色深一档
   * @default 'default'
   */
  surface?: 'default' | 'inverse'
  /** 字号和布局类；颜色用 `tone`、`surface` 选 */
  class?: string
  /** 测试用的标识 */
  testID?: string
}

const LINK = {
  brand: 'text-brand-text hover:text-foreground active:text-muted-foreground',
  // 平时比正文浅一档，悬停才换得到正文色；基础主题深色这两档几乎一样，所以下划线也加粗
  neutral: 'text-text-secondary hover:text-foreground hover:decoration-2 active:text-muted-foreground',
  // 反色底上字已经是最亮的一档，再换色就不到 4.5:1：悬停加粗下划线，按下在字底下铺深一档的主色
  inverse: 'text-primary-foreground hover:decoration-2 active:bg-primary-pressed',
}

/** 键盘选中段落里的一个链接：文字片段上画不出焦点环，改成整段实底 */
const CHOSEN = { default: 'bg-primary text-primary-foreground', inverse: 'bg-primary-foreground text-primary' }

/** 直接返回文本跨度，长链接可以在同一段正文内折行。写在段落里时，段落用 `LinkedText`，键盘才停得到。 */
export function InlineLink(props: InlineLinkProps) {
  const look = () => (props.surface === 'inverse' || props.tone === 'inverse' ? 'inverse' : props.tone === 'neutral' ? 'neutral' : 'brand')
  const inParagraph = InParagraph()
  const focused = signal(false)
  const chosen = () => focused() && inputModality() === 'keyboard'
  const open = () => props.onOpen(props.href)
  return (
    <Text
      role="link"
      // 单独成行的链接自己停得到；段落里的片段 macOS 真窗停不到，由后面的停靠点代停
      focusable={!inParagraph}
      testID={props.testID}
      onPress={open}
      class={`underline ${LINK_POINTER} ${TRANSITION.color} ${chosen() ? CHOSEN[look() === 'inverse' ? 'inverse' : 'default'] : LINK[look()]} ${look() === 'inverse' ? FOCUS_OUTLINE_INVERSE : FOCUS_OUTLINE} ${props.class ?? ''}`}
    >
      {props.label}
      {inParagraph && !TOUCH ? <LinkStop label={props.label} onPress={open} onFocus={(on) => focused.set(on)} /> : null}
    </Text>
  )
}

export type LinkedTextProps = {
  /** 段落的内容：文字和 `InlineLink` 混着写 */
  children?: JSX.Element
  /** 段落的字号、颜色和布局类 */
  class?: string
  /** 测试用的标识 */
  testID?: string
}

/** 里面有 `InlineLink` 的一段话。每个链接停一次 Tab，选中的铺主色底，回车打开 */
export function LinkedText(props: LinkedTextProps) {
  return (
    <InParagraph.Provider value={true}>
      <Text testID={props.testID} class={props.class}>
        {props.children}
      </Text>
    </InParagraph.Provider>
  )
}

export type InlineActionProps = {
  /** 读屏名。不给就读里面的字；给的话要包含看得见的字，同一组里不要重名 */
  accessibilityLabel?: string
  /**
   * 旧写法，效果一样
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /** 悬停时的说明；键盘走到时，macOS 上不出，别的平台也出 */
  tooltip?: string
  /**
   * 字色，悬停加下划线，按下换一档。neutral 是正文色，quiet 是次要色，brand 是品牌链接色。
   * 里面的文字不要再写颜色类：自己写了颜色的字，按下时不会跟着变
   * @default 'neutral'
   */
  tone?: 'neutral' | 'quiet' | 'brand'
  /** 默认左右各 6pt 点击区、向外挂出（文字与上下文字对齐）；整块自己排版时关闭 */
  padded?: boolean
  /** 不能用：整体淡到 40%，按下没有反应；原因写在旁边 */
  disabled?: boolean
  /** 按下时调用 */
  onPress?: () => void
  /** 布局类；里面有图标时用它排成一行 */
  class?: string
  /** 测试用的标识 */
  testID?: string
  /** 拿到这个按钮的节点，用来把焦点交给它 */
  viewRef?: (node: ViewRef) => void
  /** 按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点 */
  returnFocus?: () => { focus(): void } | undefined
  /** 可按的内容：文字，可以带图标 */
  children?: JSX.Element
}

const ACTION = {
  neutral: 'text-foreground active:text-muted-foreground',
  quiet: 'text-muted-foreground active:text-foreground',
  brand: 'text-brand-text active:text-foreground',
}

/** 一行小字高 16，上下各补 4 才够 24 的点击区；手机端本身就有 44 */
const HIT_SLOP = { top: 4, bottom: 4 }

/** 行内动作保留调用处的字号与排版。它没有底：悬停加下划线，按下换字色，不铺灰底、不缩放。 */
export function InlineAction(props: InlineActionProps) {
  const off = () => props.disabled === true
  const block = usePressBlock(off)
  const focus = buttonFocus(off, () => props.returnFocus)
  return (
    <View
      role="button"
      testID={props.testID}
      ref={(node) => {
        block(node)
        focus.ref(node)
        props.viewRef?.(node)
      }}
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      accessibilityState={{ disabled: focus.disabled() }}
      accessibilityValue={focus.spoken()}
      // 按完自己变灰的，焦点走开之前先不设（同 Button）
      disabled={focus.disabled()}
      onFocus={focus.onFocus}
      onBlur={focus.onBlur}
      tooltip={textTooltip(props.tooltip)}
      onPress={() => {
        if (!props.disabled) props.onPress?.()
      }}
      hitSlop={TOUCH ? undefined : HIT_SLOP}
      // 默认的 6pt 左右内边距用负外边距挂出去，文字留在原位、和上下的文字与内容边对齐，点击区和焦点环照旧宽一点。
      // 桌面原来不挂，文字比同一列的其他文字缩进 6（2026-12-16 用户：文档里「已创建工单」「不可用」比上下多缩一截）
      class={`${TOUCH ? 'min-h-11 min-w-11 justify-center' : ''} rounded-sm ${props.padded === false ? '' : 'px-1.5 -mx-1.5'} ${TRANSITION.color} ${ACTION[props.tone ?? 'neutral']} hover:underline disabled:opacity-40 ${FOCUS_OUTLINE} ${props.class ?? ''} ${POINTER}`}
      classList={{ 'opacity-40': focus.held() }}
    >
      {props.children}
    </View>
  )
}
