import { View, mount, signal } from 'nsh'
import { FilterChip } from 'nacre-ui'

/** 字段名很长、值很短：值离芯片左沿几百点，菜单让出这一段后选项文字仍要读得全（宽不够时缩进夹小，文字不被挤成 0 宽） */
const OPTIONS = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
]

mount(() => {
  const value = signal('1')
  const open = signal(false)
  return (
    <View class="flex-1 p-4 items-start">
      <FilterChip
        testID="long-label"
        field={{ key: 'slow', label: 'Average response time exceeds expected resolution period', type: 'select', options: OPTIONS }}
        value={value()}
        open={open()}
        onOpenChange={(next) => open.set(next)}
        onChange={(next) => value.set(next ?? '')}
        onRemove={() => value.set('')}
      />
    </View>
  )
})
