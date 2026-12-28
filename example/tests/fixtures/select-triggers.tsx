import { Text, View, mount, signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const options = [{ value: 'a', label: 'A' }]
const picked = signal('')

mount(() => (
  <View class="flex-1 p-4 gap-3">
    <SelectMenu testID="custom" accessibilityLabel="Custom" options={options} value="a" onChange={() => {}}
      trigger={(open) => <View testID="custom-state"><Text>{open() ? 'open' : 'closed'}</Text></View>} />
    <SelectMenu testID="override" accessibilityLabel="Override" options={options} value="a" onChange={() => {}}
      trigger={<SelectTrigger testID="override-field" variant="ghost" value="A" expanded={false} />} />
    {/* 行首图标宽 10.5：值的左缘落在半点上（2× 屏上是一个物理像素），选项缩进不能取整 */}
    <SelectMenu testID="half" accessibilityLabel="Half" options={options} value="a" onChange={() => {}}
      trigger={<SelectTrigger testID="half-field" value="A" valueTestID="half-value" leading={<View style={{ width: 10.5, height: 10 }} />} />} />
    <SelectMenu testID="blank" accessibilityLabel="技能组" options={options} value={picked()} onChange={picked.set}
      trigger={<SelectTrigger testID="blank-field" placeholder="请选择" value={options.find((o) => o.value === picked())?.label} />} />
  </View>
))
