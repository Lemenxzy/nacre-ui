import { View, cleanup, keymap } from 'nsh'
import type { Bounds, JSX, ScrollEvent, ScrollRef, ViewRef } from 'nsh'
import { FocusRegion } from 'nacre-ui'

export type ReadingNav = {
  paneReady: (node: ViewRef) => void
  onEntryFocus: (focused: boolean) => void
  backToNav: () => void
}

/** 正文的滚动状态：页面把 ref、onScroll、onLayout 接到自己的 Scroll 上，阅读区据此用键盘滚动 */
export type ReadingScroll = {
  ref: (node: ScrollRef) => void
  onScroll: (e: ScrollEvent) => void
  onLayout: (e: { bounds: Bounds }) => void
  keys: () => Record<string, () => void>
}

const LINE = 48

export function readingScroll(): ReadingScroll {
  let node: ScrollRef | undefined
  let y = 0
  let viewport = 0
  let content = Infinity
  const to = (next: number) => {
    y = Math.max(0, Math.min(next, content - viewport))
    node?.scrollTo({ y, animated: true })
  }
  const page = () => Math.max(LINE, viewport - LINE)
  return {
    ref: (ref) => (node = ref),
    onScroll: (e) => { y = e.offset.y; viewport = e.size.height; content = e.contentSize.height },
    onLayout: (e) => { viewport = e.bounds.size.height },
    keys: () => ({
      up: () => to(y - LINE), down: () => to(y + LINE),
      pageup: () => to(y - page()), pagedown: () => to(y + page()),
      space: () => to(y + page()), 'shift+space': () => to(y - page()),
      home: () => to(0), end: () => { node?.scrollToEnd({ animated: true }); if (content !== Infinity) y = content - viewport },
    }),
  }
}

/** 正文入口本身才接左右键与滚动键（↑↓、翻页、空格、Home/End）；进入页签、文本框或目录后，按键归各自的控件。 */
export function ReadingPane(props: {
  nav: ReadingNav
  label: string
  firstControl?: () => (() => void) | undefined
  /** 有它时 ↑↓ 等键滚动正文（「→ 看正文」进来后能读下去） */
  scroll?: ReadingScroll
  children: JSX.Element
}) {
  let pane: ViewRef | undefined
  let unbind: (() => void) | undefined
  const release = () => {
    if (!unbind) return
    unbind()
    unbind = undefined
    props.nav.onEntryFocus(false)
  }
  cleanup(release)
  return (
    <FocusRegion id="gallery-body" order={4} class="flex-1 min-w-0" entry={() => props.firstControl?.() ?? (() => pane?.focus())}>
      <View testID="gallery-reading-pane" ref={(node) => (pane = node)} onLayout={() => { if (pane) props.nav.paneReady(pane) }}
        // 焦点环：2pt 实色内环。曾按 component-standard §15 D2 减重为 ring/50，2026-11-30 无障碍审查要求进正文后焦点明显可见，改回实色；
        // 3pt 内边仍保留，正文在环里滚，环不横切内容（2026-11-27 审查的问题）。role=region 让读屏念出页名
        role="region" focusable accessibilityLabel={props.label} class="flex-1 min-h-0 p-[3px] rounded-lg focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        onFocus={() => {
          release()
          unbind = keymap.bind({ ...(props.scroll?.keys() ?? {}), left: props.nav.backToNav, ...(props.firstControl ? { right: () => props.firstControl?.()?.() } : {}) })
          props.nav.onEntryFocus(true)
        }}
        onBlur={release}
      >
        {props.children}
      </View>
    </FocusRegion>
  )
}
