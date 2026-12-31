import { Text, View, mount, signal } from 'nsh'
import { QueryTable } from 'nacre-ui'

const width = signal(100)
const reported = signal<number[]>([])
const rows = [{ amount: '350', date: '2026/12/29 09:00', note: '已完成' }]

mount(() => (
  <View class="flex-1 bg-background">
    <QueryTable
      testID="orders"
      columns={[
        { key: 'amount', title: '金额', width: width() },
        { key: 'date', title: '日期', autoFit: true },
        { key: 'note', title: '备注' },
      ]}
      rows={rows}
      onColumnResize={(key, value) => {
        if (key !== 'amount') return
        reported.update((list) => [...list, Math.round(value)])
        width.set(Math.round(value))
      }}
    />
    <Text testID="reported">已收到 {reported().join('、')}</Text>
  </View>
))
