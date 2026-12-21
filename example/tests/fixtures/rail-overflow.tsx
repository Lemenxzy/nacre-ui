import { View, mount, signal } from 'nsh'
import { Tabs } from 'nacre-ui'

const tools = ['user', 'sparkles', 'search', 'pencil', 'zap', 'mail', 'bell'] as const

mount(() => {
  const current = signal<string | null>('user')
  return (
    <View class="flex-1 bg-background">
      <Tabs
        testID="tools" orientation="horizontal" variant="rail" size="sm" overflowLabel="More tools"
        items={tools.map((icon) => ({ value: icon, label: icon, shortLabel: icon, icon }))}
        value={current()} onChange={current.set}
      />
    </View>
  )
})
