import { Scroll, Text, View, host, mount, signal, windowSize } from 'nsh'
import { Button, ColumnChart, ComboChart, LineChart, Sparkline } from 'nacre-ui'

const labels = ['08:00', '09:00', '10:00', '11:00', '12:00']
const values = [12, 18, 32, 27, 34]
const time = (i: number | null) => i === null ? '未选择' : labels[i]
const describe = (i: number) => `${labels[i]} ${values[i]} 个`

function Charts() {
  const line = signal<number | null>(null)
  const column = signal<number | null>(null)
  const clicks = signal(0)
  return (
    <Scroll testID="page" class="flex-1 bg-background">
      <View class="p-4 gap-3">
        <Button testID="outside" onPress={() => clicks.update((n) => n + 1)}>{`图外操作 ${clicks()}`}</Button>
        <ComboChart testID="combo" class="h-56" labels={labels} current={2}
          series={[{ key: 'chats', label: '会话量', mark: 'bar', values }]} accessibilityLabel="每小时会话量" />
        <LineChart testID="line" class="h-32" labels={labels}
          series={[{ key: 'calls', label: '电话', values }]} describe={describe} onActiveChange={host.params.own ? undefined : line.set} accessibilityLabel="电话" />
        <Text testID="line-at" class="text-foreground">{time(line())}</Text>
        <ColumnChart testID="column" class="h-32" data={labels.map((label, i) => ({ key: label, label, value: values[i] }))}
          describe={(d) => `${d.label} ${d.value} 个`} onActiveChange={host.params.own ? undefined : column.set} accessibilityLabel="会话量" />
        <Text testID="column-at" class="text-foreground">{time(column())}</Text>
        <Sparkline testID="spark" class="w-40 h-12" values={[12, 18, null, 27, 34]} labels={!host.params.switchable || windowSize().width < 500 ? labels : undefined}
          accessibilityLabel="趋势" formatValue={(n) => `${n} 个`} />
        <View class="h-96" />
      </View>
    </Scroll>
  )
}
mount(Charts)
