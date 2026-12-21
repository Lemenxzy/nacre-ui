import { View, mount, signal } from 'nsh'
import { Tabs, Segmented, TooltipLabel } from 'nacre-ui'

mount(() => {
  const view = signal<'preview' | 'code'>('preview')
  const panel = signal<'member' | 'note' | null>('member')
  return (
    <View class="flex-1 items-center justify-center gap-4 bg-background">
      <Segmented tabs testID="view" accessibilityLabel="显示方式" value={view()} onChange={(value) => view.set(value)}
        options={[{ value: 'preview', label: '预览' }, { value: 'code', label: '代码' }]} />
      <Tabs variant="rail" testID="panel" accessibilityLabel="侧栏面板" orientation="horizontal" value={panel()} onChange={(value) => panel.set(value)}
        items={[{ value: 'member', label: '客户资料', shortLabel: '资料', icon: 'user' }, { value: 'note', label: '服务小记', shortLabel: '小记', icon: 'pencil' }]} />
      <TooltipLabel label="已同步" tooltip="同步完成" />
    </View>
  )
})
