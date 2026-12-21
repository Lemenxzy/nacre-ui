import { Text, View, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, ComboboxPopover, SelectTrigger } from 'nacre-ui'

const OPTIONS = [
  { value: 'a', label: '林嘉怡' },
  { value: 'b', label: '王小明' },
  { value: 'c', label: 'Chan Ka Yi' },
]

/**
 * ComboboxPopover 键盘选中后的焦点：
 * - sync-list：调用方在 onChange 里同步把焦点交给「下一个」（表单里常见），组件不该再抢回触发器；
 * - reject-list：选王小明时 onChange 返回 false（这一下不算），浮层留着、焦点回列表，方向键接着走
 */
mount(() => {
  const syncValue = signal<string[]>([])
  const rejectValue = signal<string[]>([])
  const nextPresses = signal(0)
  let next: ViewRef | undefined
  const label = (value: string[]) => OPTIONS.find((o) => o.value === value[0])?.label ?? null
  return (
    <View class="flex-1 bg-background p-6 gap-4">
      <View class="flex-row gap-3 items-center">
        <View class="w-48">
          <ComboboxPopover
            testID="sync-list"
            title="客户"
            accessibilityLabel="客户"
            options={OPTIONS}
            value={syncValue()}
            onChange={(v) => {
              syncValue.set(v)
              next?.focus()
            }}
            block
            trigger={<SelectTrigger testID="sync-trigger" accessibilityLabel="客户" block value={label(syncValue())} placeholder="请选择" />}
          />
        </View>
        <Button testID="sync-next" viewRef={(node) => { next = node }} onPress={() => nextPresses.set(nextPresses() + 1)}>下一个</Button>
        <Text testID="sync-presses">{`next ${nextPresses()}`}</Text>
      </View>
      <View class="w-48">
        <ComboboxPopover
          testID="reject-list"
          title="客户"
          accessibilityLabel="客户"
          options={OPTIONS}
          value={rejectValue()}
          onChange={(v) => {
            if (v[0] === 'b') return false
            rejectValue.set(v)
          }}
          block
          trigger={<SelectTrigger testID="reject-trigger" accessibilityLabel="客户" block value={label(rejectValue())} placeholder="请选择" />}
        />
      </View>
    </View>
  )
})
