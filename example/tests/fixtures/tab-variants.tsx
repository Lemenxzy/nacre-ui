import { View, mount, signal } from 'nsh'
import { Button, Tabs } from 'nacre-ui'

const items = [
  { value: 'member', label: '客户资料', shortLabel: '资料', icon: 'user', count: '2' },
  { value: 'note', label: '服务小记', shortLabel: '小记', icon: 'pencil' },
] as const

mount(() => {
  const rail = signal(false)
  const value = signal<'member' | 'note'>('member')
  return (
    <View class="p-4 gap-4">
      <Button testID="toggle" onPress={() => rail.update((v) => !v)}>切换外观</Button>
      <Tabs
        variant={rail() ? 'rail' : 'underline'}
        testID="panel"
        accessibilityLabel="面板"
        items={items}
        value={value()}
        onChange={(next: 'member' | 'note' | null) => { if (next !== null) value.set(next) }}
      />
    </View>
  )
})
