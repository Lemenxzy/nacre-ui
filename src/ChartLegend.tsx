import { computed } from 'nsh'
import type { ChartTone } from './chartKit'
import { createPick } from './chartPick'
import { LegendRows } from './LegendRows'

export type ChartLegendItem = {
  key: string
  label: string
  tone?: ChartTone
  /** 任意颜色，优先于 tone；和图共用一套时取 createSeriesColors 给的 */
  color?: string
  /** 主读数（占比），右对齐、tabular；没有数据时不传，行里只留名称 */
  value?: string
  /** 行尾的次要数（人数），淡一档 */
  trailing?: string
  testID?: string
}

export type ChartLegendProps = {
  items: readonly ChartLegendItem[]
  /** 亮着的那一行的 key，null 是没有。和图用同一个值，指着哪边两边都亮 */
  active?: string | null
  /** 指向、点或聚焦的行变了；手机上靠点，要同时给 onOpen 才点得了。移出后回到键盘停着的那一行，没有就是 null；失焦、或者这一行从数据里撤走时也是 null。只撤图例自己选的：外面改选过的 active 不动；报过、外面还没照做的，撤的时候把外面亮着的那一项报回来，值和 active 一样也会报这一次，回调里有请求或埋点的先比一下 */
  onActiveChange?: (key: string | null) => void
  /** 点一行，或聚焦后按回车 */
  onOpen?: (key: string) => void
  /** 布局类。给了高度（h-60、flex-1）就能滚动：亮着的那一行会滚进来，行少时上下居中 */
  class?: string
  testID?: string
}

/**
 * 竖排图例：放在环形图旁边，一档一行——色点、名称、占比、人数。名称撑满中间，数字两列各自右对齐，
 * 上下行的占比与人数落在同一条竖线上。默认只读，读屏由图本身说（DonutChart 的 describe），这里每行再读一遍名称与数；
 * 给了 onActiveChange、onOpen 就能指向和点击，和图双向联动
 */
export function ChartLegend(props: ChartLegendProps) {
  // 调用方常把 .map(…) 直接写在属性上，每读一次就重算一遍；这里只算一次
  const items = computed(() => props.items)
  const hears = () => props.onActiveChange !== undefined
  const pick = createPick({ active: () => props.active, keys: () => items().map((item) => item.key), report: (key) => props.onActiveChange?.(key), heard: hears })
  return <LegendRows testID={props.testID} class={props.class} items={items()} active={props.active} onOpen={props.onOpen} pick={pick} pointable={hears()} />
}
