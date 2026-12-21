import { View, mount } from 'nsh'
import { QueryTable } from 'nacre-ui'

const cols = Array.from({ length: 3 }, (_, i) => ({ key: `c${i}`, title: `列${i}`, width: 200 }))
const rows = Array.from({ length: 3 }, (_, r) => Object.fromEntries(cols.map((c) => [c.key, `v${r}`])))

function TableGutter() {
  return (
    <View class="flex-1 bg-background">
      <View style={{ width: 500 }}><QueryTable testID="wide" sizing="content" columns={cols} rows={rows} /></View>
      <View style={{ width: 700 }}><QueryTable testID="fit" sizing="content" columns={cols} rows={rows} /></View>
    </View>
  )
}

mount(TableGutter)
