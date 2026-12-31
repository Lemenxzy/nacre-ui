import { View, cleanup, effect, untracked } from 'nsh'
import type { ViewRef } from 'nsh'
import { uiText } from '../text'
import { Button } from './Button'
import { handFocus } from './focusMemory'
import { useOverlayWindow } from './overlayWindow'
import { RetryRow } from './RetryRow'
import { TOUCH } from './textSize'

export type LoadMoreProps = {
  /** 按钮文字。缺省时显示当前语言的「加载更多」；要带剩余条数时传完整文字。 */
  label?: string
  /** 下一页正在加载：按钮转圈，再按不重复触发；失败行的重试按钮同样。 */
  loading?: boolean
  /** 上一次加载失败：原位换成 RetryRow，重试仍调 onLoad。 */
  failed?: boolean
  /** 失败原因。缺省时显示「加载失败」。 */
  message?: string
  /** 用户点「加载更多」或「重试」时调用。 */
  onLoad: () => void
  /** 全部加载完、按钮收走那一刻键盘焦点还在上面，交给它：新加载出来的第一行。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点 */
  returnFocus?: () => { focus(): void } | undefined
  /** 按钮的 testID；失败行用同一名称加 -failed，其重试按钮再加 -retry。 */
  testID?: string
}

/**
 * 列表末尾的「加载更多」：平时一个有底的次要按钮，加载中转圈，失败原位换成 RetryRow，已加载的内容不动。
 * 桌面居中、xs；触屏撑满一行、md（拇指好点）。两种样子互换时，键盘焦点跟到新的按钮上；焦点已经在别处就不动它
 */
export function LoadMore(props: LoadMoreProps) {
  const window = useOverlayWindow()
  let button: ViewRef | undefined
  let focusRetry: (() => void) | undefined
  let focused = false
  let before = untracked(() => props.failed === true)
  effect(() => {
    const failed = props.failed === true
    if (failed === before) return
    before = failed
    // 原来那颗按钮这时刚撤下，焦点还记在它身上；等新的一颗挂好再交过去
    if (focused) setTimeout(() => (failed ? focusRetry?.() : button?.focus()), 0)
  })
  cleanup(() => {
    const to = focused ? props.returnFocus : undefined
    if (to) handFocus(window, to)
  })
  return (
    <View onFocusIn={() => { focused = true }} onFocusOut={() => { focused = false }}>
      <If
        when={props.failed}
        else={
          <Button
            viewRef={(node) => { button = node }}
            testID={props.testID}
            class={TOUCH ? 'self-stretch' : 'self-center'}
            size={TOUCH ? 'md' : 'xs'}
            variant={TOUCH ? 'secondary' : 'outline'}
            loading={props.loading}
            onPress={() => props.onLoad()}
          >
            {props.label || uiText('ui.load_more.action')}
          </Button>
        }
      >
        <RetryRow
          testID={props.testID ? `${props.testID}-failed` : undefined}
          message={props.message}
          loading={props.loading}
          focusRef={(focus) => { focusRetry = focus }}
          onRetry={() => props.onLoad()}
        />
      </If>
    </View>
  )
}
