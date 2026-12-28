import { Scroll, Text, View, mount, signal } from 'nsh'
import { BarList, ComboChart, DonutChart } from 'nacre-ui'

/** 图上能点的几种行，每种都挨着排至少两行：换行的图例、顶替图例的读数表、环形图的清单、横条、带目标线的横条 */
const months = ['1 月', '2 月', '3 月']
const series = (count: number) => Array.from({ length: count }, (_, i) => ({ key: `s${i}`, label: `渠道 ${i}`, mark: 'line' as const, values: [10 + i, 12 + i, 14 + i] }))
const rows = (name: string) => [
  { key: 'a', label: '在线', value: '60%', ratio: 0.6, testID: `${name}-a` },
  { key: 'b', label: '电话', value: '40%', ratio: 0.4, testID: `${name}-b` },
]
const segments = [{ key: 'a', label: '在线', value: 60 }, { key: 'b', label: '电话', value: 40 }]

mount(() => {
  const opened = signal('')
  return (
    <View class="flex-1 bg-card">
      <Scroll testID="page" class="flex-1">
        <View class="p-4 gap-6">
          <Text>{`打开 ${opened()}`}</Text>
          <View class="h-72 w-60"><ComboChart testID="wrap" labels={months} series={series(8)} accessibilityLabel="换行的图例" /></View>
          <View class="h-96 w-80"><ComboChart testID="many" labels={months} series={series(16)} accessibilityLabel="顶替图例的表" /></View>
          <DonutChart testID="ring" labels="list" segments={segments} accessibilityLabel="占比" onOpen={(key) => opened.set(`环 ${key}`)} />
          <BarList items={rows('bar')} onOpen={(key) => opened.set(`条 ${key}`)} />
          <BarList items={rows('goal')} target={{ label: '目标', ratio: 0.5, value: '50%' }} onOpen={(key) => opened.set(`标 ${key}`)} />
        </View>
      </Scroll>
    </View>
  )
})
