import { View, host, mount } from 'nsh'
import { ComboChart } from 'nacre-ui'
import type { ComboSeries } from 'nacre-ui'

/** 只有第一个系列有数，其余全缺；many 时读数顶替图例 */
const count = host.params.many ? 16 : 2
const series: ComboSeries[] = Array.from({ length: count }, (_, k) => ({ key: `s${k}`, label: `分类 ${k}`, mark: 'line', values: k === 0 ? [3, 5, 4] : [null, null, null] }))
mount(() => (
  <View class="flex-1 bg-card p-3">
    <ComboChart testID="h" class={host.params.many ? 'h-56 w-60' : 'h-56'} labels={['一', '二', '三']} series={series} accessibilityLabel="只有一个有数" />
  </View>
))
