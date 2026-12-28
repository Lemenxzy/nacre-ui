import { View, host, mount, signal } from 'nsh'
import { Button, Tabs } from 'nacre-ui'
import type { IconTabItem, TabBadge, TabItem } from 'nacre-ui'

/** 宽度卡在边界上的文字页签和横排图标页签：`steps` 是整栏的宽和最后一个页签的提示，按一次「下一步」换到下一档 */
type Panel = 'member' | 'ai' | 'follow' | 'reply' | 'ticket'
mount(() => {
  const p = host.params as { variant?: 'line' | 'pill' | 'row'; steps: { width?: number; badge?: TabBadge }[]; follow?: TabBadge }
  const at = signal(0)
  const panel = signal<Panel>('member')
  const step = () => p.steps[at()]!
  const texts = (): TabItem<Panel>[] => [
    { value: 'member', label: '客户资料', count: '12' },
    { value: 'ai', label: '智能回答' },
    { value: 'follow', label: '跟进登记', badge: p.follow },
    { value: 'reply', label: '快捷语' },
    { value: 'ticket', label: '工单', count: '40', badge: step().badge },
  ]
  const icons = (): IconTabItem<Panel>[] => [
    { value: 'member', label: '客户资料', shortLabel: '资料', icon: 'user' },
    { value: 'ai', label: '智能回答', shortLabel: 'AI', icon: 'ai' },
    { value: 'follow', label: '跟进登记', shortLabel: '跟进', icon: 'chat', badge: p.follow },
    { value: 'reply', label: '快捷语', shortLabel: '快捷语', icon: 'zap' },
    { value: 'ticket', label: '工单', shortLabel: '工单', icon: 'file', badge: step().badge },
  ]
  return (
    <View class="flex-1 bg-background p-4 gap-4 items-start">
      <Button testID="next" onPress={() => at.set(at() + 1)}>下一步</Button>
      <View style={{ width: step().width ?? 700 }}>
        {p.variant === 'row'
          ? <Tabs variant="rail" testID="tabs" orientation="horizontal" size="sm" overflowLabel="更多工具" accessibilityLabel="面板" items={icons()} value={panel()} onChange={(value) => { if (value) panel.set(value) }} />
          : <Tabs variant={p.variant === 'pill' ? 'pill' : undefined} testID="tabs" accessibilityLabel="分区" items={texts()} value={panel()} onChange={(value) => panel.set(value)} />}
      </View>
    </View>
  )
})
