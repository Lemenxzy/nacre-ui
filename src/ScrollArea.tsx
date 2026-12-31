import { Scroll, View, inputModality, signal, untracked } from 'nsh'
import type { JSX, ScrollEvent, ScrollProps, ScrollRef, StyleProp, ViewStyle } from 'nsh'
import { useScrollbar } from './scrollbar'
import { ViewportContext, createViewport } from './viewport'

export type ScrollAreaProps = {
  /** 还能往哪一侧滚，那一侧的边缘淡出 24pt（coss ScrollArea 的 scrollFade）：用在弹层、对话框、定高列表里，提示「下面还有」；整页滚动不用 */
  fade?: boolean
  /** 横向滚动，内容默认排成一行 */
  horizontal?: boolean
  /** false 隐藏覆盖式滚动条，仍可滚动。 */
  scrollbar?: boolean
  /** 读取原生滚动句柄，供定位、恢复位置或回到最新。 */
  scrollRef?: (node: ScrollRef) => void
  /** 两次滚动事件之间的最短毫秒数。 */
  scrollEventThrottle?: number
  /** 手机软键盘显示时如何处理内容上的轻点；handled 允许按钮等控件响应第一次轻点。 */
  keyboardShouldPersistTaps?: ScrollProps['keyboardShouldPersistTaps']
  /** 滚动区自己的布局类；默认随内容，定高列表里给 `flex-1` */
  class?: string
  /** 按条件加的类 */
  classList?: ScrollProps['classList']
  /** 按数据算的尺寸、位置 */
  style?: StyleProp<ViewStyle>
  /** 内容容器的 class（横向滚动时默认 flex-row） */
  contentClass?: string
  /**
   * 滚动区本身进 Tab 序列：里面只有文字、没有可聚焦的控件时打开，键盘才能进来滚动（WCAG 2.1.1）；
   * 里面有按钮、输入框时不用开，焦点进到控件上自然会滚到可见。开了要给 accessibilityLabel。
   * 焦点环画在滚动区外面一层，class、style 也落在那一层；它的圆角默认 8，外面有描边的框时用 class 给「框的圆角 − 1」
   */
  focusable?: boolean
  /** 读屏名（focusable 时必填）：「客户备注」 */
  accessibilityLabel?: string
  /** 测试用的标识 */
  testID?: string
  /** 滚动视口完成布局时报告其位置与尺寸。 */
  onLayout?: ScrollProps['onLayout']
  /** 滚动时回调，带当前偏移、内容和视口的尺寸 */
  onScroll?: (e: ScrollEvent) => void
  /** 跟着滚动位置走的动画值，原生同一帧更新：排序列表接 `createRowReorder` 的 `scrollValue` */
  scrollValue?: ScrollProps['scrollValue']
  /** 要滚动的内容 */
  children?: JSX.Element
}

const FADE = 24
// scale-allow: 渐隐遮罩的透明度，不是主题颜色
const CLEAR = 'rgba(0,0,0,0)'
const SOLID = '#000000' // scale-allow: 遮罩不透明端

/**
 * 滚动区：库的覆盖式滚动条 + 可选的边缘渐隐。NSH 的 Scroll 不报内容尺寸变化，视口与内容各自量（onLayout），
 * 滚动位置取 onScroll；内容不溢出时不加遮罩，滚到头的一侧不淡出。
 */
export function ScrollArea(props: ScrollAreaProps) {
  // fade 的值可变。只要调用方传了这个属性，保留同一个内容容器与子树。
  const measureFade = 'fade' in props
  // focusable 同理：传了就一直用带外框的那种结构，值变了只换能不能停、画不画环
  const framed = 'focusable' in props
  const scrollbar = useScrollbar()
  const clip = createViewport()
  const viewport = signal(0)
  const content = signal(0)
  const offset = signal(0)
  const along = (size: { width: number; height: number }) => (props.horizontal ? size.width : size.height)
  const mask = () => {
    if (!props.fade) return undefined
    const v = viewport()
    const c = content()
    if (v <= 0 || c <= v + 1) return undefined
    const start = offset() > 1
    const end = offset() + v < c - 1
    if (!start && !end) return undefined
    const edge = Math.min(50, (FADE / v) * 100)
    const dir = props.horizontal ? 'to right' : 'to bottom'
    const head = start ? `${CLEAR} 0%, ${SOLID} ${edge}%` : `${SOLID} 0%`
    const tail = end ? `${SOLID} ${100 - edge}%, ${CLEAR} 100%` : `${SOLID} 100%`
    return `linear-gradient(${dir}, ${head}, ${tail})`
  }
  // 环不能画在滚动区自己身上：渐隐遮罩会把它一起淡掉。画在外层就用不了 focus-visible:，聚焦那一刻是不是键盘自己记
  const ringed = signal(false)
  const area = () => (
    <Scroll
      testID={props.testID}
      horizontal={props.horizontal}
      smoothWheel
      ref={(node) => {
        clip.view = node
        props.scrollRef?.(node)
      }}
      scrollbar={props.scrollbar === false ? false : scrollbar}
      scrollEventThrottle={props.scrollEventThrottle ?? (measureFade || props.onScroll ? 16 : undefined)}
      keyboardShouldPersistTaps={props.keyboardShouldPersistTaps}
      contentClass={measureFade ? undefined : props.contentClass ?? (props.horizontal ? 'flex-row' : undefined)}
      focusable={props.focusable}
      onFocus={framed ? () => ringed.set(untracked(inputModality) === 'keyboard') : undefined}
      onBlur={framed ? () => ringed.set(false) : undefined}
      accessibilityLabel={props.accessibilityLabel}
      class={framed ? 'grow shrink min-h-0' : props.class}
      classList={framed ? undefined : props.classList}
      style={[framed ? undefined : props.style, props.fade ? { maskImage: mask() } : undefined]}
      onLayout={measureFade ? (e) => {
        viewport.set(along(e.bounds.size))
        props.onLayout?.(e)
      } : props.onLayout}
      scrollValue={props.scrollValue}
      onScroll={measureFade ? (e) => {
        offset.set(props.horizontal ? e.offset.x : e.offset.y)
        content.set(along(e.contentSize))
        viewport.set(along(e.size))
        props.onScroll?.(e)
      } : props.onScroll}
    >
      <ViewportContext.Provider value={clip}>
        <If when={measureFade} else={props.children}>
          <View class={props.contentClass ?? (props.horizontal ? 'flex-row' : undefined)} onLayout={(e) => content.set(along(e.bounds.size))}>
            {props.children}
          </View>
        </If>
      </ViewportContext.Provider>
    </Scroll>
  )
  return (
    <If when={framed} else={area()}>
      <View
        class={`rounded-md outline-ring -outline-offset-[1.5px] ${ringed() && props.focusable ? 'outline-[1.5px]' : ''} ${props.class ?? ''}`}
        classList={props.classList}
        style={props.style}
      >
        {area()}
      </View>
    </If>
  )
}
