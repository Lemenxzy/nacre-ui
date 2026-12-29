import { View, mount, signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

/** 能搜的下拉：一项没填对，一项不能选、写了原因 */
const OPTIONS = [
  { value: 'plain', label: '普通客户' },
  { value: 'wealth', label: '高净值客户', error: true },
  { value: 'corp', label: '机构客户', disabled: true, disabledReason: '额度用完了' },
]
const value = signal('plain')

mount(() => (
  <View class="flex-1 bg-background p-4 items-start">
    <SelectMenu testID="kind" accessibilityLabel="客户类型" searchable options={OPTIONS} value={value()} onChange={value.set}
      trigger={<SelectTrigger testID="kind-field" value={OPTIONS.find((option) => option.value === value())?.label} />} />
  </View>
))
