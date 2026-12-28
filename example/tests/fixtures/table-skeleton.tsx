import { Text, View, mount, signal } from 'nsh'
import { Button, QueryTable } from 'nacre-ui'

type Row = { id: string; name: string; amount: string }
const ROWS: Row[] = Array.from({ length: 12 }, (_, i) => ({ id: String(i), name: `客户 ${i + 1}`, amount: String(100 + i) }))
const columns = [
  { key: 'name', title: '姓名', width: 160 },
  { key: 'id', title: '编号', width: 120 },
  { key: 'amount', title: '金额', width: 120, numeric: true },
]

/** 骨架灰条和真内容对不对得齐：左边没有勾选列，右边有。first 是还没数据的首次加载，按「到了」换成真行，再按「换一份」盖上换批的骨架 */
const rows = signal<Row[]>([])
const loading = signal(true)
const replacing = signal(false)

mount(() => (
  <View class="flex-1 gap-3 p-4 bg-background">
    <View class="flex-row gap-2">
      <Button testID="arrive" onPress={() => { rows.set(ROWS); loading.set(false); replacing.set(false) }}>到了</Button>
      <Button testID="replace" onPress={() => { replacing.set(true); loading.set(true) }}>换一份</Button>
    </View>
    <View class="flex-row gap-4">
      <View style={{ width: 420, height: 300 }}>
        <QueryTable testID="plain" columns={columns} rows={rows()} loading={loading()} replacing={replacing()} />
      </View>
      <View style={{ width: 420, height: 300 }}>
        <QueryTable testID="picks" columns={columns} rows={rows()} loading={loading()} replacing={replacing()} selection={{ actions: () => [] }} />
      </View>
    </View>
    <Text testID="state">{loading() ? '加载中' : '空闲'}</Text>
  </View>
))
