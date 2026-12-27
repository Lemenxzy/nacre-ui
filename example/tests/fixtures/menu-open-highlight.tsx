import { Text, View, mount, signal } from 'nsh'
import { ComboboxPopover, SelectMenu, SelectTrigger } from 'nacre-ui'

const LABELS = ['甲', '乙', '丙']
const options = LABELS.map((label, i) => ({ value: `${i}`, label }))
const many = Array.from({ length: 12 }, (_, i) => ({ value: `m${i}`, label: `选项 ${i}` }))
const empty = signal('')
const chosen = signal('1')
const combo = signal<string[]>([])

/** 下拉点开时没有当前行：没选过值、已选中间一项、带搜索行三种 */
mount(() => (
  <View class="flex-1 bg-background p-4 gap-4 items-start">
    <SelectMenu testID="empty" accessibilityLabel="没选过" options={options} value={empty()} onChange={(v) => empty.set(v)} trigger={<SelectTrigger testID="empty-trigger" value={options.find((o) => o.value === empty())?.label} placeholder="请选择" />} />
    <SelectMenu testID="chosen" accessibilityLabel="选过" options={options} value={chosen()} onChange={(v) => chosen.set(v)} trigger={<SelectTrigger testID="chosen-trigger" value={options.find((o) => o.value === chosen())?.label} />} />
    <Text testID="values">{`${empty() || '-'},${chosen()},${combo().join('+') || '-'}`}</Text>
    <ComboboxPopover testID="combo" title="搜索" accessibilityLabel="搜索" options={many} value={combo()} onChange={(v) => combo.set(v)}
      trigger={<SelectTrigger testID="combo-trigger" accessibilityLabel="搜索" value={many.find((o) => o.value === combo()[0])?.label ?? null} placeholder="请选择" />} />
  </View>
))
