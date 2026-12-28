import { Text, effect, signal, untracked } from 'nsh'
import { uiText } from '../../text'
import { TEXT_SIZE, TOUCH } from '../textSize'

/** 表格底栏的高：桌面是一行注脚，放得下 xs 控件；手机保持 48 */
export const FOOTER_HEIGHT = TOUCH ? 48 : 28
/** 底栏一行的排法，不带顶线：接在表格下面的再加 `-mt-px pt-px` 并放一条 FooterLine，单列列表的那条自己描顶边 */
export const FOOTER_ROW = `flex-row items-center px-(--space-panel) ${TOUCH ? 'h-12' : 'h-7'}`
export const FOOTER_CONTROL = TOUCH ? 'sm' : 'xs'
/** 数据超过这么久没更新，底栏写出更新时间 */
const STALE_AFTER = 5 * 60_000

const pad = (n: number) => String(n).padStart(2, '0')

/** 「更新于 14:02:10」；还没加载成功过时没有 */
export function updatedText(at: number | null | undefined): string | undefined {
  if (!at) return undefined
  const d = new Date(at)
  return uiText('ui.table.updated_at', [`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`])
}

export type UpdateState = {
  /** 上次加载成功的时间（毫秒）：平时在计数的悬停提示里，超过 5 分钟才写在底栏左侧 */
  updatedAt?: number | null
  /** 正在重查：底栏左侧「更新中…」 */
  updating?: boolean
  /** 上一次重查失败、表里还是旧数据：底栏左侧「更新失败」 */
  updateFailed?: boolean
}

/** 更新状态：数据新鲜时什么都不显示 */
export function FooterStatus(props: UpdateState & { testID: string }) {
  const stale = signal(false)
  effect(() => {
    const at = props.updatedAt
    const left = at ? at + STALE_AFTER - Date.now() : Infinity
    untracked(() => stale.set(left <= 0))
    if (left <= 0 || left === Infinity) return
    const timer = setTimeout(() => stale.set(true), left)
    return () => clearTimeout(timer)
  })
  const failed = () => props.updateFailed === true && !props.updating
  const text = () => {
    if (props.updating) return uiText('ui.table.updating')
    if (failed()) return uiText('ui.table.update_failed')
    return stale() ? updatedText(props.updatedAt) : undefined
  }
  return (
    <If when={text()}>
      {(shown) => (
        <Text
          testID={`${props.testID}-updated`}
          accessibilityLiveRegion={props.updating || failed() ? 'polite' : 'none'}
          class={`shrink min-w-0 truncate ${TEXT_SIZE.small} tabular-nums`}
          classList={{ 'text-muted-foreground': !failed(), 'text-warning-text': failed() }}
        >
          {shown()}
        </Text>
      )}
    </If>
  )
}
