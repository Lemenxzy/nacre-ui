import { View, mount } from 'nsh'
import { ComboChart } from 'nacre-ui'
import type { ComboSeries } from 'nacre-ui'

/** 有个系列的 key 正好叫 total，和库里「合计」那一行同名 */
const series: ComboSeries[] = [
  { key: 'total', label: '甲', mark: 'bar', values: [25, 27, 29], compare: [20, 27, 30] },
  { key: 'b', label: '乙', mark: 'bar', values: [1, 5, 8], compare: [1, 1, 1] },
]
mount(() => (
  <View class="flex-1 bg-background p-3">
    <ComboChart testID="c" class="h-64" labels={['一', '二', '三']} series={series} compareLabel="上一期" stacked accessibilityLabel="堆叠" />
  </View>
))
