import { Text, View, mount, signal } from 'nsh'
import { SelectMenu, SelectTrigger, TEXT_SIZE } from 'nacre-ui'
import { labelWidth, readableWidth } from '../../../src/dropdownFit'

// 最后一项的字数估宽比前面的数字窄，实际相邻中西文的间距会让它成为最长项。
const labels = ['余额USD', 'USD余额', '工单 #12345', 'A类V组A', '1234567890123456W', '第1组第2组第3组第4组']
const options = labels.map((label, i) => ({ label, value: String(i) }))

mount(() => {
  const value = signal(options[options.length - 1].value)
  return (
    <View class="flex-1 items-start p-4 gap-2 bg-background antialiased">
      {labels.map((label, i) => (
        <View class="flex-row items-center gap-4">
          <Text testID={`natural-${i}`} class={`shrink-0 ${TEXT_SIZE.body} text-foreground tabular-nums`}>{label}</Text>
          <View class="shrink-0" style={{ width: Math.ceil(labelWidth(label)) }}>
            <Text testID={`fitted-${i}`} class={`${TEXT_SIZE.body} text-foreground tabular-nums truncate`}>{label}</Text>
          </View>
        </View>
      ))}
      <View testID="menu-width" style={{ width: readableWidth(options) }} class="h-px bg-border" />
      <SelectMenu testID="mixed" accessibilityLabel="分组" options={options} value={value()} onChange={value.set} searchable={false}
        trigger={<SelectTrigger testID="mixed-field" value={options[Number(value())].label} />} />
    </View>
  )
})
