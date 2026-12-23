import { Text, View, computed, mount, signal } from 'nsh'
import { BarList, Button, ColumnChart, LineChart } from 'nacre-ui'

/** 指针停在图上时数据变短。点按钮会让指针离开图，所以按下 1 秒后才变 */
const NAMES = ['甲', '乙', '丙', '丁', '戊', '己', '庚']
const count = signal(7)
const names = computed(() => NAMES.slice(0, count()))
const line = signal<number | null>(null)
const column = signal<number | null>(null)
const bar = signal<number | null>(null)
const read = (name: string, i: number | null) => `${name}：${i === null ? '没有指着' : names()[i] ?? '指着不存在的格'}`

mount(() => (
  <View class="flex-1 gap-4 p-4 bg-background">
    <View class="flex-row items-center gap-4">
      <Button testID="shorter" onPress={() => void setTimeout(() => count.set(3), 1000)}>1 秒后只剩三格</Button>
      <Text testID="line-read">{read('折线', line())}</Text>
      <Text testID="column-read">{read('柱图', column())}</Text>
      <Text testID="bar-read">{read('横条', bar())}</Text>
    </View>
    <LineChart testID="line" class="h-28" labels={names()} yAxis={false} series={[{ key: 'v', label: '数量', values: names().map((_, i) => i + 1) }]} describe={(i) => names()[i] ?? ''} accessibilityLabel="折线" onActiveChange={line.set} />
    <ColumnChart testID="column" class="h-28" data={names().map((label, i) => ({ key: label, label, value: i + 1 }))} describe={(d) => d.label} accessibilityLabel="柱图" onActiveChange={column.set} />
    <BarList testID="bars" items={names().map((label, i) => ({ key: label, label, ratio: (i + 1) / 7, value: String(i + 1), testID: `bar-${i}` }))} onActiveChange={bar.set} />
  </View>
))
