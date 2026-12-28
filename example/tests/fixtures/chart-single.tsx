import { View, mount } from 'nsh'
import { ColumnChart, LineChart } from 'nacre-ui'

/** 只有一格、一格都没有 */
mount(() => (
  <View class="flex-1 gap-4 p-4 bg-background">
    <ColumnChart testID="one" class="h-28" data={[{ key: '9', label: '09:00', value: 6 }]} describe={(d) => `${d.label} ${d.value}`} accessibilityLabel="会话量" />
    <LineChart testID="one-line" class="h-28" labels={['09:00']} series={[{ key: 'v', label: '会话量', values: [6] }]} describe={() => '09:00 6'} accessibilityLabel="会话量" />
    <ColumnChart testID="none" class="h-16" data={[]} describe={(d) => d.label} accessibilityLabel="会话量" />
  </View>
))
