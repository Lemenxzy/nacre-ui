import { View, host, mount } from 'nsh'
import { ComboChart } from 'nacre-ui'
import type { ComboSeries } from 'nacre-ui'

/** 有正有负的堆叠柱：净流入、净流出。decimal 给一格里的几个小数，同期给 before，不给就全是 0；limit 是上限，不给就是下限，值是 floor，默认 0；line 画成折线 */
const numbers = (text: unknown) => (text ? String(text).split(',').map(Number) : undefined)
const [decimal, before, limit, floor] = [host.params.decimal, host.params.before, host.params.limit, host.params.floor].map(numbers)
const series: ComboSeries[] = decimal?.map((v, i): ComboSeries => ({ key: `s${i}`, label: `第${i + 1}项`, mark: host.params.line ? 'line' : 'bar', values: [v], compare: [before?.[i] ?? 0] })) ?? [
  { key: 'in', label: '流入', mark: 'bar', color: '#175cd3', values: [10, 30, 25, 0, 18], compare: [8, 20, 25, 5, 20] },
  { key: 'out', label: '流出', mark: 'bar', color: '#7c3aed', values: [-4, -12, -38, -9, -6], compare: [-6, -10, -20, -5, -4] },
  { key: 'other', label: '其他', mark: 'bar', color: '#16a34a', values: [4, 6, 0, 0, -3], compare: [4, 4, 4, 0, 0] },
]
mount(() => (
  <View class="flex-1 bg-card p-3">
    <ComboChart
      testID="c"
      labels={['一', '二', '三', '四', '五'].slice(0, decimal ? 1 : 5)}
      series={host.params.dual ? [...series, { key: 'rate', label: '留存', mark: 'line', axis: 'right', values: [77, 90, 60, 82, 95] }] : series}
      left={{ unit: '万' }}
      right={host.params.dual ? { unit: '%', max: 100 } : undefined}
      references={[limit ? { key: 'cap', label: '上限', value: limit[0], goal: 'below' } : { key: 'floor', label: '下限', value: floor?.[0] ?? 0, goal: 'above' }]}
      compareLabel="上月"
      valueLabels={host.params.all ? 'all' : 'key'}
      stacked
      accessibilityLabel="资金进出"
    />
  </View>
))
