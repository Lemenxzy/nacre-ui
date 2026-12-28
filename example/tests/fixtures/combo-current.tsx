import { Text, View, mount, signal } from 'nsh'
import { ComboChart } from 'nacre-ui'
import type { ComboChartProps } from 'nacre-ui'

/** 指定当前那一格、读数放哪、刻度几个。top 是当前那格，bottom 不给、牌子给空字符串，用来对照默认样子 */
const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00']
const now = signal(3)
const readout = signal<ComboChartProps['readout']>('auto')
const active = signal<number | null>(null)
const chart = (): Omit<ComboChartProps, 'accessibilityLabel'> => ({
  labels: HOURS,
  stacked: true,
  series: [
    { key: 'web', label: '网页', mark: 'bar', values: [10, 20, 30, 40, 30, 20] },
    { key: 'phone', label: '电话', mark: 'bar', values: [5, 10, 15, 20, 15, 10] },
    { key: 'score', label: '满意度', mark: 'line', axis: 'right', values: [90, 92, 88, 80, 91, 95] },
  ],
  left: { max: 200, tick: (v) => `${v / 100}百` },
  right: { max: 100, unit: '%' },
  references: [{ key: 'target', label: '目标', value: 85, axis: 'right', goal: 'above', tag: '底线 85%' }],
})

mount(() => (
  <View class="flex-1 gap-3 bg-background p-3">
    <ComboChart testID="top" class="h-72" {...chart()} current={now()} readout={readout()} tickCount={5} onActiveChange={active.set} accessibilityLabel="指定当前格" />
    <ComboChart testID="bottom" class="h-72" {...chart()} references={[{ ...chart().references![0], tag: '' }]} accessibilityLabel="默认" />
    <View class="flex-row gap-4">
      <Each of={[0, 5, 9]}>{(i) => <Text testID={`now-${i()}`} onPress={() => now.set(i())}>{`到第 ${i()} 格`}</Text>}</Each>
      <Each of={['auto', 'dock', 'none'] as const}>{(mode) => <Text testID={`readout-${mode()}`} onPress={() => readout.set(mode())}>{mode()}</Text>}</Each>
      <Text>{`指着：${active() ?? '无'}`}</Text>
    </View>
  </View>
))
