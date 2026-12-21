import { View, mount } from 'nsh'
import { QueryTable } from 'nacre-ui'

const many = Array.from({ length: 40 }, (_, i) => ({ customer: `客户 ${i + 1}` }))
const wide = Array.from({ length: 12 }, (_, i) => ({ key: `c${i}`, title: `列${i}`, width: 160 }))
const wideRows = many.map((row, i) => ({ ...row, ...Object.fromEntries(wide.map((c) => [c.key, `v${i}`])) }))
const pager = { page: 1, pageSize: 40, total: 120, onPage: () => {} }

function PagerSeam() {
  return (
    <View class="flex-1 flex-row gap-4 bg-background">
      <View class="flex-1"><QueryTable testID="many" columns={[{ key: 'customer', title: '客户' }]} rows={many} pager={pager} /></View>
      <View class="flex-1"><QueryTable testID="wide" columns={[{ key: 'customer', title: '客户', width: 160 }, ...wide]} rows={wideRows} pager={pager} /></View>
      <View class="flex-1"><QueryTable testID="few" columns={[{ key: 'customer', title: '客户' }]} rows={many.slice(0, 3)} pager={pager} /></View>
    </View>
  )
}

mount(PagerSeam)
