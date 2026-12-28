import { Text, View, host, mount, signal } from 'nsh'
import { Button, DockTabs, Tabs, TEXT_SIZE } from 'nacre-ui'
import type { DockTabItem, IconTabItem, TabBadge, TabItem } from 'nacre-ui'

/** 页签上的提示点：图标页签（竖排、横排、放不下）、文字页签（下划线、胶囊）、面板组的页签栏 */
type Panel = 'member' | 'ai' | 'assistant' | 'reply' | 'ticket'
mount(() => {
  const waiting = signal(host.params.quiet !== true)
  const unread = signal(host.params.quiet === true ? 0 : 3)
  const panel = signal<Panel>('member')
  const dot = (): TabBadge | undefined => (waiting() ? { label: '等你确认' } : undefined)
  const count = (): TabBadge => ({ label: `${unread()} 条未读`, count: unread() })
  const icons = (): IconTabItem<Panel>[] => [
    { value: 'member', label: '客户资料', shortLabel: '资料', icon: 'user' },
    { value: 'ai', label: '智能回答', shortLabel: 'AI', icon: 'ai' },
    { value: 'assistant', label: 'AI 助手', shortLabel: '助手', icon: 'chat', badge: dot() },
    { value: 'reply', label: '快捷语', shortLabel: '快捷语', icon: 'zap' },
    { value: 'ticket', label: '工单', shortLabel: '工单', icon: 'file', badge: count() },
  ]
  const texts = (): TabItem<Panel>[] => [
    { value: 'member', label: '客户资料', count: '12' },
    { value: 'ai', label: '智能回答' },
    { value: 'assistant', label: '跟进登记', badge: dot() },
    { value: 'reply', label: '快捷语' },
    { value: 'ticket', label: '工单', count: '40', badge: count() },
  ]
  const entries = signal<Panel[][]>([['member'], ['ai', 'assistant'], ['ticket']])
  const dock = (value: Panel): DockTabItem<Panel> => { const { label, icon, badge } = icons().find((item) => item.value === value)!; return { value, label, icon, badge } }
  const width = Number(host.params.width ?? 0)
  // 图标页签窄到放不下时，文字页签至少留 240，选中那一项不被截断
  const textWidth = width ? Math.max(width, 240) : 420
  return (
    <View class="flex-1 bg-background p-4 gap-4 items-start">
      <View class="flex-row gap-2">
        <Button testID="done" onPress={() => waiting.set(false)}>处理完</Button>
        <Button testID="read" onPress={() => unread.set(0)}>全读了</Button>
        <Text testID="current" class={`${TEXT_SIZE.small} text-foreground`}>{panel()}</Text>
      </View>
      <View class="flex-row gap-6">
        <Tabs variant="rail" testID="rail" accessibilityLabel="面板" items={icons()} value={panel()} onChange={(value) => { if (value) panel.set(value) }} />
        <View class="gap-4 items-start">
          <View style={{ width: width || 172 }}><Tabs variant="rail" testID="row" orientation="horizontal" size="sm" overflowLabel="更多工具" accessibilityLabel="面板（横排）" items={icons()} value={panel()} onChange={(value) => { if (value) panel.set(value) }} /></View>
          <View style={{ width: textWidth }}><Tabs testID="line" accessibilityLabel="分区" items={texts()} value={panel()} onChange={(value) => panel.set(value)} /></View>
          <View style={{ width: textWidth }}><Tabs testID="pill" variant="pill" accessibilityLabel="视图" items={texts()} value={panel()} onChange={(value) => panel.set(value)} /></View>
          <View class="h-12 w-60 flex-row items-center">
            <DockTabs testID="dock" accessibilityLabel="工具" entries={entries().map((entry) => entry.map(dock))} value={panel()} onChange={(value) => panel.set(value)}
              itemTestID={(value) => `dock-${value}`} groupTestID={(first) => `dock-group-${first}`}
              onDetach={(moved, before) => {
                const rest = entries().map((entry) => entry.filter((other) => other !== moved)).filter((entry) => entry.length > 0)
                const at = before === null ? rest.length : rest.findIndex((entry) => entry.includes(before))
                entries.set([...rest.slice(0, at), [moved], ...rest.slice(at)])
              }} />
          </View>
        </View>
      </View>
    </View>
  )
})
