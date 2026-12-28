import { View, mount, signal } from 'nsh'
import { Button, QueryTable } from 'nacre-ui'

type Row = { id: string; name: string; note: string }
const rowsOf = (count: number): Row[] => Array.from({ length: count }, (_, i) => ({ id: `T${i + 1}`, name: `客户${i + 1}`, note: '备注' }))
const count = signal(3)

/** 左右都有固定列、宽度放不下的表格；按钮换行数 */
mount(() => (
  <View class="flex-1 gap-3 p-4">
    <View class="flex-row gap-2">
      <Each of={[0, 3, 40]} key={(n) => n}>{(n) => <Button testID={`rows-${n()}`} onPress={() => count.set(n())}>{`${n()} 行`}</Button>}</Each>
    </View>
    <View style={{ width: 420, height: 320 }}>
      <QueryTable
        testID="table"
        columns={[
          { key: 'id', title: '工单号', width: 100, fixed: 'left' },
          { key: 'name', title: '客户', width: 300 },
          { key: 'note', title: '备注', width: 300 },
        ]}
        rows={rowsOf(count())}
        rowActions={() => [{ key: 'edit', label: '编辑', run: () => {} }]}
      />
    </View>
  </View>
))
