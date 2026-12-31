import { View } from 'nsh'
import type { JSX } from 'nsh'
import { uiText } from '../text'
import { ChartNote } from './chartParts'
import { EmptyState } from './EmptyState'
import { useLoadedFade } from './loadedFade'
import { RetryRow } from './RetryRow'
import { Skeleton } from './Skeleton'

/** loading 第一次加载；empty 查过了，没有数据；error 没取到；pending 数据还没生成（当月未统计完）；ready 画图 */
export type ChartState = 'loading' | 'empty' | 'error' | 'pending' | 'ready'

export type ChartFrameProps = {
  /** 只有 ready 才建里面的图。换筛选、刷新时已经有图，保持 ready，图会从旧数据变到新数据 */
  state: ChartState
  /** 重试，error 时显示按钮；不给就没有按钮 */
  onRetry?: () => void
  /** 重试正在进行 */
  retrying?: boolean
  /** 这个状态的标题，默认库内文案 */
  title?: string
  /** 标题下的一句说明，例如什么时候能看到；用于 empty、pending */
  description?: string
  /** 高度要由外面给定（类或父容器），各个状态占同一块地方，切换时页面不跳；默认 flex-1 */
  class?: string
  /** 根节点的测试标识；各个状态是 `${testID}-loading`、`-error`、`-empty`、`-pending` */
  testID?: string
  /** 图本身，只在 ready 时建 */
  children: JSX.Element
}

const BARS = [38, 52, 46, 64, 58, 72, 66, 80, 70, 62, 74, 56]

/** 图表的外框：加载、空、出错、未生成与图本身占同一块地方。包住任何一种图表都行 */
export function ChartFrame(props: ChartFrameProps) {
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  const fade = useLoadedFade(() => props.state === 'loading', () => props.state === 'ready')
  return (
    <View testID={props.testID} class={props.class ?? 'flex-1'}>
      <If when={props.state === 'ready'}>{() => <View class="flex-1" style={fade}>{props.children}</View>}</If>
      <If when={props.state === 'loading'}>
        {/* 按图的形状画淡柱，不是一块灰板 */}
        <View testID={id('loading')} class="flex-1 flex-row items-end gap-2 px-6 pb-5">
          <Each of={BARS} key={(_, k) => k}>{(h) => <Skeleton class="flex-1 rounded-sm" style={{ height: `${h()}%` }} />}</Each>
        </View>
      </If>
      <If when={props.state === 'error'}>
        <ChartNote>
          <RetryRow testID={id('error')} message={props.title ?? uiText('ui.retry.load_failed')} loading={props.retrying} onRetry={props.onRetry} />
        </ChartNote>
      </If>
      <If when={props.state === 'empty' || props.state === 'pending'}>
        <ChartNote>
          <EmptyState size="sm" testID={id(props.state)} title={props.title ?? uiText(props.state === 'empty' ? 'ui.common.no_data' : 'ui.chart.pending')} description={props.description} />
        </ChartNote>
      </If>
    </View>
  )
}
