// DockTabs 的拖放落点：一条放得下的页签栏，一条只有 82 宽、拖动时会自动滚动的
import { Text, View, mount, signal } from 'nsh'
import { DockTabs } from 'nacre-ui'
import type { IconName } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'note' | 'knowledge'
const ICONS: Record<Panel, IconName> = { member: 'user', copilot: 'sparkles', note: 'pencil', knowledge: 'search' }

function Bar(props: { id: string; width: number }) {
  const entries = signal<Panel[][]>([['member'], ['copilot', 'note'], ['knowledge']])
  const drops = signal<string[]>([])
  return (
    <View class="gap-2">
      <View testID={props.id} class="h-12 flex-row items-center" style={{ width: props.width }}>
        <DockTabs
          accessibilityLabel={props.id}
          entries={entries().map((entry) => entry.map((panel) => ({ value: panel, label: panel, icon: ICONS[panel] })))}
          value="member"
          onChange={() => {}}
          onDetach={(panel, before) => {
            drops.set([...drops(), `${panel}>${before ?? 'end'}`])
            const rest = entries()
              .map((entry) => entry.filter((p) => p !== panel))
              .filter((entry) => entry.length > 0)
            const at = before === null ? rest.length : rest.findIndex((entry) => entry.includes(before))
            entries.set([...rest.slice(0, at), [panel], ...rest.slice(at)])
          }}
          itemTestID={(panel) => `${props.id}-${panel}`}
        />
      </View>
      <Text testID={`${props.id}-drops`}>{`${props.id} ${drops().join(' ') || 'none'}`}</Text>
    </View>
  )
}

mount(() => (
  <View class="flex-1 gap-6 p-10 bg-background">
    <Bar id="wide" width={280} />
    <Bar id="narrow" width={82} />
  </View>
))
