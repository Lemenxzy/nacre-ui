// DockTabs 的「更多」：条目、当前条目、提示由测试给，页签栏的宽跟着窗口走（窗口宽减 48）；下面写着排法和报出来的事
import { Text, View, host, keymap, mount, signal } from 'nsh'
import { Button, DockTabs, TEXT_SIZE, dockDragValue } from 'nacre-ui'
import type { IconName, TabBadge } from 'nacre-ui'

const ICONS: Record<string, IconName> = { info: 'user', assist: 'ai', wiki: 'search', note: 'pencil', phrase: 'send', ticket: 'file', claim: 'bell', visit: 'clock', check: 'filter', quote: 'copy' }
const NAMES: Record<string, string> = { info: '资料', assist: '助手', wiki: '知识库', note: '小记', phrase: '快捷语', ticket: '提单', claim: '客诉', visit: '跟进登记', check: '质检', quote: '引用' }
const params = host.params as { entries?: string[][]; value?: string; badges?: Record<string, TabBadge>; more?: 'items' | 'bare' | 'none'; later?: string; mail?: number }

const entries = signal<string[][]>(params.entries ?? Object.keys(ICONS).map((panel) => [panel]))
const value = signal(params.value ?? 'info')
const badges = signal(params.badges ?? {})
const told = signal<string[]>([])
const tell = (text: string) => told.update((all) => [...all, text])
/** 页签和「更多」一共建了几次：来回收放停不下来时会一直涨 */
let built = 0
const counted = signal(0)

// 不经页签切换当前条目（快捷键、业务自己换）
if (params.later) setTimeout(() => value.set(params.later!), 1200)
if (params.mail) setTimeout(() => badges.set({ quote: { label: '1 条未读' } }), params.mail)

const without = (panel: string) => entries().map((entry) => entry.filter((one) => one !== panel)).filter((entry) => entry.length > 0)

function detach(panel: string, before: string | null) {
  tell(`${panel}>${before ?? 'end'}`)
  const from = entries().find((entry) => entry.includes(panel))!
  const rest = without(panel)
  const at = before === null ? rest.length : rest.findIndex((entry) => entry.includes(before))
  if (value() === panel && from.length > 1) value.set(from.find((one) => one !== panel)!)
  entries.set([...rest.slice(0, at), [panel], ...rest.slice(at)])
}

/** 拖到内容区：并进当前条目 */
function combine(panel: string) {
  tell(`body ${panel}`)
  entries.set(without(panel).map((entry) => (entry.includes(value()) ? [...entry, panel] : entry)))
}

const more = () => (params.more === 'none' ? undefined : {
  testID: 'more',
  viewRef: () => { built++ },
  ...(params.more === 'bare' ? {} : { items: () => [{ label: '恢复默认布局', onSelect: () => tell('reset') }] }),
})

mount(() => (
  <View class="flex-1 gap-4 p-6 bg-background">
    <View testID="bar" class="h-12 flex-row items-center">
      <DockTabs
        testID="tabs"
        accessibilityLabel="面板"
        entries={entries().map((entry) => entry.map((panel) => ({ value: panel, label: NAMES[panel]!, icon: ICONS[panel]!, badge: badges()[panel] })))}
        value={value()}
        onChange={(panel) => value.set(panel)}
        onDetach={detach}
        itemTestID={(panel) => { built++; return `tab-${panel}` }}
        groupTestID={(panel) => `group-${panel}`}
        more={more()}
        handle={(tabs) => keymap.bind('f6', tabs.focus)}
      />
    </View>
    <View testID="body" class="h-60 justify-end gap-2" canDrop={(v) => dockDragValue(v) !== null} onDrop={(e) => combine(dockDragValue(e.value)!)}>
      <Text testID="order" class={TEXT_SIZE.small}>{entries().map((entry) => entry.join('+')).join(' ')}</Text>
      <Text testID="current" class={TEXT_SIZE.small}>{value()}</Text>
      <Text testID="told" class={TEXT_SIZE.small}>{told().join(' ') || '-'}</Text>
      <Text testID="built" class={TEXT_SIZE.small}>{`${counted()}`}</Text>
      <View class="flex-row gap-2">
        <Button testID="notice" size="sm" onPress={() => badges.set({ check: { label: '3 条未读' } })}>来消息</Button>
        <Button testID="count" size="sm" onPress={() => counted.set(built)}>数一数</Button>
      </View>
    </View>
  </View>
))
