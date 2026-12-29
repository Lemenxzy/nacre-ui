import { Text, View, mount, signal } from 'nsh'
import { BarList, Button, ComboChart } from 'nacre-ui'
import type { BarListItem } from 'nacre-ui'

/** 前后各一个按钮，中间是两份能点的横条和一张能开关系列的图。打开了哪一行写在最下面 */
const opened = signal('无')
const bars = (id: string): BarListItem[] => [['网页', 0.9], ['电话', 0.6], ['邮件', 0.3]].map(([label, ratio], i) => ({ key: `${id}${i + 1}`, label: String(label), ratio: Number(ratio), value: `${Number(ratio) * 100}%` }))
const series = ['甲', '乙', '丙'].map((label, i) => ({ key: `s${i}`, label, mark: 'bar' as const, values: [3 + i, 5, 4] }))

mount(() => (
  <View class="flex-1 gap-4 bg-background p-4 items-start">
    <Button testID="first" onPress={() => opened.set('前')}>前</Button>
    <View class="w-80"><BarList testID="plain" items={bars('横条')} onOpen={opened.set} /></View>
    <View class="w-80"><BarList testID="goal" items={bars('目标')} target={{ label: '目标', ratio: 0.5, value: '50%' }} onOpen={opened.set} /></View>
    <ComboChart testID="chart" class="h-44 w-80" labels={['一月', '二月', '三月']} series={series} accessibilityLabel="各月数量" />
    <Button testID="last" onPress={() => opened.set('后')}>后</Button>
    <Text testID="opened">{opened()}</Text>
  </View>
))
