import { Text, View, mount, signal } from 'nsh'
import { Button, DropdownMenu, GrowMenu } from 'nacre-ui'
import type { MenuEntry } from 'nacre-ui'

/** 菜单项统一判断：没有 onSelect 的叶子项在 GrowMenu 与 DropdownMenu 里都是禁用行；有子菜单的项不受影响 */
mount(() => {
  const open = signal(false)
  const action = signal('')
  const entries: MenuEntry[] = [
    { label: '第一项', onSelect: () => action.set('选择第一项') },
    { label: '没有动作' },
    { label: '最后一项', onSelect: () => action.set('选择最后一项') },
  ]
  return (
    <View class="flex-1 justify-end items-start p-6 gap-2 bg-background">
      <Text testID="action" class="text-foreground">{action()}</Text>
      <Button testID="grow" onPress={() => open.set(true)}>账号</Button>
      <DropdownMenu
        items={() => [
          ...entries,
          { label: '排序方式', testID: 'sub-on', submenu: [{ label: '按时间', onSelect: () => action.set('按时间') }] },
          { label: '分组方式', testID: 'sub-off', disabled: true, submenu: [{ label: '按渠道', onSelect: () => action.set('按渠道') }] },
        ]}
        trigger={<Button testID="dropdown">更多</Button>}
      />
      <GrowMenu testID="menu" open={open()} onClose={() => open.set(false)} left={24} bottom={24} width={220}
        items={[
          ...entries,
          { label: '展开', submenu: [{ label: '子项', onSelect: () => action.set('选择子项') }] },
        ]}
      />
    </View>
  )
})
