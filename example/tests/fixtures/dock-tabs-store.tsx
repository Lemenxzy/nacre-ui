// DockTabs：条目和当前条目从同一份布局里算出来（工作台右栏就这么接），按「下一步」整份换掉
import { Text, View, computed, host, mount, signal } from 'nsh'
import { Button, DockTabs } from 'nacre-ui'

type Layout = { entries: string[][]; active: string }
const params = host.params as { steps: Layout[]; more: boolean }
const saved = signal(params.steps[0]!)
let step = 0
const presented = computed(() => {
  const { entries, active } = saved()
  return { entries, current: entries.find((entry) => entry.includes(active)) ?? null }
})

mount(() => (
  <View class="flex-1 p-6 bg-background">
    <View class="h-12 flex-row items-center">
      <DockTabs
        accessibilityLabel="面板"
        entries={presented().entries.map((entry) => entry.map((panel) => ({ value: panel, label: panel, icon: 'user' as const })))}
        value={presented().current?.[0] ?? null}
        onChange={(active) => saved.update((layout) => ({ ...layout, active }))}
        onDetach={() => {}}
        itemTestID={(panel) => `tab-${panel}`}
        more={params.more ? { testID: 'more', items: () => [{ label: '恢复默认布局', onSelect: () => {} }] } : undefined}
      />
    </View>
    <Text testID="current">{presented().current?.join('+') ?? '-'}</Text>
    <Button testID="next" onPress={() => saved.set(params.steps[++step]!)}>下一步</Button>
  </View>
))
