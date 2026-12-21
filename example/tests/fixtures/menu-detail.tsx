import { View, mount, signal } from 'nsh'
import { Button, DropdownMenu, GrowMenu } from 'nacre-ui'

// 菜单项的 detail（行尾补充说明）：GrowMenu 与 DropdownMenu 各一份，macos、ios 都用它打开
mount(() => {
  const grow = signal(false)
  return (
    <View class="flex-1 justify-end items-start p-6 gap-2 bg-background">
      <DropdownMenu
        trigger={<Button testID="dropdown-trigger">热线</Button>}
        align="start"
        items={() => [
          { label: '热线 A', detail: '登录中', checked: true, onSelect: () => {} },
          { label: '热线 B', checked: false, shortcut: '⌘1', onSelect: () => {} },
        ]}
      />
      <Button testID="grow-trigger" onPress={() => grow.set(true)}>话务状态</Button>
      <GrowMenu testID="grow-menu" open={grow()} onClose={() => grow.set(false)} left={24} bottom={24} width={240}
        items={[
          { label: '空闲', detail: '可接来电', checked: true, onSelect: () => {} },
          { label: '小休', detail: '不接呼入，可外呼', checked: false, onSelect: () => {} },
        ]}
      />
    </View>
  )
})
